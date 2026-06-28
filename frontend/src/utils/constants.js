export const CATEGORY_OPTIONS = [
  { value: 'IT_SUPPORT', label: 'IT Support' },
  { value: 'ACCOUNT_ACCESS', label: 'Account Access' },
  { value: 'PASSWORD_LOGIN', label: 'Password / Login Issue' },
  { value: 'SOFTWARE_ISSUE', label: 'Software Issue' },
  { value: 'HARDWARE_ISSUE', label: 'Hardware Issue' },
  { value: 'HR_REQUEST', label: 'HR Request' },
  { value: 'FINANCE_REQUEST', label: 'Finance Request' },
  { value: 'GENERAL_SUPPORT', label: 'General Support' },
];

export const PRIORITY_OPTIONS = [
  { value: 'LOW', label: 'Low' },
  { value: 'MEDIUM', label: 'Medium' },
  { value: 'HIGH', label: 'High' },
  { value: 'URGENT', label: 'Urgent' },
];

export const STATUS_OPTIONS = [
  { value: 'NEW', label: 'New' },
  { value: 'IN_PROGRESS', label: 'In Progress' },
  { value: 'WAITING_FOR_USER', label: 'Waiting for User' },
  { value: 'RESOLVED', label: 'Resolved' },
  { value: 'CLOSED', label: 'Closed' },
  { value: 'DUPLICATE', label: 'Duplicate' },
];

export const ROLE_LABELS = {
  EMPLOYEE: 'Employee / Client',
  SUPPORT: 'Support Staff',
  MANAGER: 'Manager / Admin',
};

export function labelFor(options, value) {
  return options.find((o) => o.value === value)?.label || value;
}

export function formatDate(date) {
  if (!date) return '—';
  return new Date(date).toLocaleString();
}

export function formatDateShort(date) {
  if (!date) return '—';
  return new Date(date).toLocaleDateString();
}

export function dashboardPath(role) {
  if (role === 'MANAGER') return '/admin/dashboard';
  if (role === 'SUPPORT') return '/support/dashboard';
  return '/employee/dashboard';
}
