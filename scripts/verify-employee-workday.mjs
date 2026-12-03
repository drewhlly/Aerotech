import assert from 'node:assert/strict';

const workspaceRoute = '**/api/employee/workspace';
const openShortcuts = [
  ['Clock in or out', '/employee/attendance', 'My attendance'],
  ['Request leave', '/employee/leave', 'Leave'],
  ['Open documents', '/employee/documents', 'Document library'],
];

export async function verifyEmployeeWorkday(context) {
  const page = await context.newPage();
  await page.setViewportSize({ width: 360, height: 800 });
  const initial = Promise.withResolvers();
  const retried = Promise.withResolvers();
  let calls = 0;

  try {
    await page.route(workspaceRoute, async (route) => {
      calls += 1;
      if (calls === 1) {
        await initial.promise;
        await route.fulfill({ status: 503, body: '' });
        return;
      }
      await retried.promise;
      await route.fulfill({
        json: { employee: { firstName: 'Test', department: 'Workday QA' }, requests: [], shifts: [] },
      });
    });

    await page.goto('/employee');
    await page.getByRole('heading', { name: 'My workday', exact: true }).waitFor();
    const shiftsLoading = page.getByText('Loading shifts…', { exact: true });
    const requestsLoading = page.getByText('Loading requests…', { exact: true });
    const noShifts = page.getByText('No shifts scheduled.', { exact: true });
    const noRequests = page.getByText('No pending requests.', { exact: true });
    const shortcuts = page.getByRole('region', { name: 'Workday shortcuts', exact: true });
    const retry = page.getByRole('button', { name: 'Retry workspace', exact: true });
    const shiftsUnavailable = page.getByText('Shifts are temporarily unavailable.', { exact: true });
    const requestsUnavailable = page.getByText('Requests are temporarily unavailable.', { exact: true });

    await shiftsLoading.waitFor();
    await requestsLoading.waitFor();
    assert.equal(await noShifts.count(), 0, 'Loading is not an empty schedule');
    assert.equal(await noRequests.count(), 0, 'Loading is not an empty request list');
    for (const [label, destination] of openShortcuts) {
      const target = shortcuts.getByRole('link', { name: label, exact: true });
      await target.waitFor({ state: 'visible' });
      assert.equal(await target.getAttribute('href'), destination);
      const bounds = await target.boundingBox();
      assert.ok(bounds && bounds.height >= 44 && bounds.x >= 0 && bounds.x + bounds.width <= 360,
        `${label} stays in the mobile viewport and is at least 44px high`);
    }
    initial.resolve();
    await shiftsUnavailable.waitFor();
    await requestsUnavailable.waitFor();
    assert.equal(await noShifts.count(), 0, 'An outage is not an empty schedule');
    assert.equal(await noRequests.count(), 0, 'An outage is not an empty request list');
    await retry.click();
    await shiftsLoading.waitFor();
    await requestsLoading.waitFor();
    retried.resolve();
    await noShifts.waitFor();
    await noRequests.waitFor();
    await retry.waitFor({ state: 'hidden' });
    assert.equal(calls, 2, 'Retry makes exactly one additional workspace request');

    for (const [label, destination, heading] of openShortcuts) {
      await shortcuts.getByRole('link', { name: label, exact: true }).click();
      await page.waitForURL((url) => url.pathname === destination);
      await page.getByRole('heading', { name: heading, exact: true }).waitFor();
      await page.goto('/employee');
    }
  } finally {
    initial.resolve();
    retried.resolve();
    await page.unrouteAll({ behavior: 'wait' });
    await page.close();
  }
}
