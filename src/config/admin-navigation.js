import {
  IconApps,
  IconCode,
  IconHistory,
  IconSchedule,
  IconSettings,
  IconUser,
  IconUserGroup,
} from '@arco-design/web-react/icon';

export const adminNavigation = [
  { path: '/admin/users', labelKey: 'navigation.users', icon: IconUserGroup },
  { path: '/admin/balance-logs', labelKey: 'navigation.balanceLogs', icon: IconHistory },
  { path: '/admin/operation-logs', labelKey: 'navigation.operationLogs', icon: IconHistory },
  { path: '/admin/categories', labelKey: 'navigation.categories', icon: IconApps },
  { path: '/admin/settings', labelKey: 'navigation.settings', icon: IconSettings },
  { path: '/admin/jobs', labelKey: 'navigation.jobs', icon: IconSchedule },
  { path: '/admin/api-docs', labelKey: 'navigation.apiDocs', icon: IconCode },
  { path: '/admin/profile', labelKey: 'navigation.profile', icon: IconUser },
];
