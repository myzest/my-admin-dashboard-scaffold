export const OPERATION_ACTION_KEYS = {
  USER_CREATED: 'users.create',
  USER_UPDATED: 'users.edit',
  USER_ENABLED: 'users.enableUser',
  USER_DISABLED: 'users.disableUser',
  USER_PASSWORD_RESET: 'operationLogs.reset',
  USER_DELETED: 'users.delete',
  CATEGORY_CREATED: 'categories.create',
  CATEGORY_UPDATED: 'categories.edit',
  CATEGORY_DELETED: 'categories.delete',
  REGISTRATION_UPDATED: 'operationLogs.registration',
};

export const OPERATION_TARGET_KEYS = {
  user: 'common.user',
  category: 'operationLogs.category',
  settings: 'navigation.settings',
};

export const OPERATION_FIELD_KEYS = {
  username: 'common.username',
  displayName: 'common.displayName',
  isEnabled: 'categories.enabled',
  name: 'categories.name',
  description: 'operationLogs.description',
  allowRegistration: 'operationLogs.registrationField',
};
