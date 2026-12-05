export const ROLE_LABELS = {
  ADMIN: 'Administrator',
  USER: 'Normal User',
  STORE_OWNER: 'Store Owner',
};

export const ROLE_HOME_ROUTES = {
  ADMIN: '/admin',
  USER: '/user',
  STORE_OWNER: '/owner',
};

export const formatRoleLabel = (role) => ROLE_LABELS[role] || role;

export const getRoleBadgeClass = (role) => {
  if (role === 'ADMIN') return 'badge badge-admin';
  if (role === 'STORE_OWNER') return 'badge badge-owner';
  return 'badge badge-user';
};

export const formatDate = (dateValue) => {
  if (!dateValue) return '—';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

export const formatRating = (value) => {
  if (value === null || value === undefined) return 'No ratings yet';
  return `${Number(value).toFixed(1)} / 5`;
};
