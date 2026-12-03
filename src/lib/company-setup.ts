type Profile = {
  company_name?: string | null;
  company_email?: string | null;
  admin_first_name?: string | null;
  admin_last_name?: string | null;
  country?: string | null;
};

export function companySetup(profile: Profile, emailVerified: boolean, hasEmployees: boolean | null) {
  return [
    {
      title: 'Review your company profile',
      description: 'Confirm your organisation name, HR contact and country. Ask Support if a saved detail needs updating.',
      href: '#company-profile',
      action: 'Review profile',
      complete: [profile.company_name, profile.company_email, profile.admin_first_name, profile.admin_last_name, profile.country]
        .every(field => typeof field === 'string' && field.trim().length > 0),
    },
    {
      title: 'Verify your work email',
      description: 'Confirm access to your registered inbox. Company identity verification is a separate review.',
      href: '#employer-verification',
      action: 'Check verification',
      complete: emailVerified,
    },
    {
      title: 'Add your first team member',
      description: 'Create a staff record to start building your employee directory.',
      href: hasEmployees ? '/dashboard/employer/employees' : '/dashboard/employer/employees/new',
      action: hasEmployees ? 'Review people' : 'Open employee setup',
      complete: hasEmployees,
    },
  ];
}
