import {
  getCategoryById,
  updateCategory,
  deleteCategory,
  categoryIdSchema,
  categorySchema,
} from '@/modules/categories/server';
import { createApiHandler } from '@/server/api-handler';
import { HttpError } from '@/server/errors';

export const config = { api: { bodyParser: false } };

export default createApiHandler(
  {
    GET: async ({ req }) => {
      const category = await getCategoryById(categoryIdSchema.parse(req.query.id));
      if (!category) throw new HttpError(404, 'CATEGORY_NOT_FOUND', 'errors.categoryNotFound');
      return category;
    },
    PUT: ({ req, body, user }) =>
      updateCategory(categoryIdSchema.parse(req.query.id), categorySchema.parse(body), user.id),
    DELETE: ({ req, user }) => deleteCategory(categoryIdSchema.parse(req.query.id), user.id),
  },
  { role: 'admin' },
);
