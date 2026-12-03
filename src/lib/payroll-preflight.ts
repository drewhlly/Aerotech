import { calculatePayrollForCountry, payrollJurisdiction } from "./country-payroll";

const payrollCountryCodes: Record<string, string> = {
  nigeria: "NG", ng: "NG", ghana: "GH", gh: "GH", kenya: "KE", ke: "KE",
  "united states": "US", us: "US", usa: "US", "united kingdom": "GB", uk: "GB", gb: "GB",
};

export type PayrollException = {
  code: string;
  message: string;
  severity: "blocking" | "warning";
};
type PayrollEmployeeRecord = {
  id: string;
  full_name: string;
  monthly_gross_ngn: string | number | null;
  basic_salary_ngn: string | number | null;
  housing_allowance_ngn: string | number | null;
  transport_allowance_ngn: string | number | null;
  annual_rent_relief_ngn: string | number | null;
  other_deductions_ngn: string | number | null;
  pension_enabled: boolean | null;
  nhf_enabled: boolean | null;
  tax_exempt: boolean | null;
};
type PayrollItem = ReturnType<typeof calculatePayrollForCountry> & { id: string };

export function checkPayrollInputs({
  country, employees, missingCompensation, sanctions, missingApprovers,
}: {
  country: string;
  employees: PayrollEmployeeRecord[];
  missingCompensation: number;
  sanctions: Map<string, number>;
  missingApprovers: string[];
}) {
  const exceptions: PayrollException[] = [];
  const items: PayrollItem[] = [];
  const jurisdiction = payrollCountryCodes[country.toLowerCase()] || country.toUpperCase();
  const verifiedJurisdiction = payrollJurisdiction(jurisdiction).ready;
  if (!verifiedJurisdiction) exceptions.push({
    code: "UNVERIFIED_JURISDICTION", severity: "blocking",
    message: `Payroll cannot run for ${country || "this company"}: verified local statutory rules must be configured first.`,
  });
  if (missingCompensation > 0) exceptions.push({
    code: "MISSING_COMPENSATION", severity: "blocking",
    message: `${missingCompensation} employee(s) need compensation setup. Enter their salaries before preparing payroll.`,
  });
  if (employees.length === 0) exceptions.push({
    code: "EMPTY_PAYROLL", severity: "blocking",
    message: "No employees are included in payroll. Open Payroll setup to enter compensation or review inclusion settings.",
  });
  if (missingApprovers.length) exceptions.push({
    code: "MISSING_APPROVAL_ASSIGNMENTS", severity: "warning",
    message: `No payroll approver is assigned for: ${missingApprovers.join(", ")}. The run cannot complete approval until these roles are assigned.`,
  });
  const seen = new Set<string>();
  for (const employee of employees) {
    const name = employee.full_name || "An employee";
    if (seen.has(employee.id)) {
      exceptions.push({
        code: "DUPLICATE_PAYROLL_IDENTITY", severity: "blocking",
        message: `${name} matched more than one workforce record. Review their payroll identity.`,
      });
      continue;
    }
    seen.add(employee.id);
    if (!verifiedJurisdiction) continue;
    try {
      items.push({
        id: employee.id,
        ...calculatePayrollForCountry(jurisdiction, {
          monthlyGross: Number(employee.monthly_gross_ngn ?? Number.NaN),
          basic: Number(employee.basic_salary_ngn ?? 0),
          housing: Number(employee.housing_allowance_ngn ?? 0),
          transport: Number(employee.transport_allowance_ngn ?? 0),
          annualRentRelief: Number(employee.annual_rent_relief_ngn ?? 0),
          otherDeductions: Number(employee.other_deductions_ngn ?? 0),
          sanctions: sanctions.get(employee.id) ?? 0,
          pensionEnabled: employee.pension_enabled !== false,
          nhfEnabled: employee.nhf_enabled === true,
          taxExempt: employee.tax_exempt === true,
        }),
      });
    } catch (error) {
      const safeReasons = ["Invalid compensation", "Basic, housing and transport required for pension", "Deductions exceed monthly gross"];
      const reason = error instanceof Error && safeReasons.includes(error.message)
        ? error.message : "Payroll calculation could not be validated";
      exceptions.push({ code: "INVALID_COMPENSATION", severity: "blocking", message: `${name}: ${reason}.` });
    }
  }
  return { exceptions, items, includedEmployees: seen.size };
}
