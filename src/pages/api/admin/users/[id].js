import {
  getManagedUserById,
  updateUser,
  deleteUser,
  userIdSchema,
} from '@/modules/users/admin/server';
import { createApiHandler } from '@/server/api-handler';
import { HttpError } from '@/server/errors';

export const config = { api: { bodyParser: false } };

export default createApiHandler(
  {
    GET: async ({ req }) => {
      const user = await getManagedUserById(req.query.id);
      if (!user) {
        throw new HttpError(404, 'USER_NOT_FOUND', 'errors.userNotFound');
      }
      return user;
    },
    PUT: ({ req, body, user }) => updateUser(userIdSchema.parse(req.query.id), body, user.id),
    DELETE: ({ req, user }) => deleteUser(userIdSchema.parse(req.query.id), user.id),
  },
  { role: 'admin' },
);
