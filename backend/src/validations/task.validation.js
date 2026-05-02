const { z } = require('zod');

const createTaskSchema = z.object({
  title: z
    .string({ required_error: 'Title is required' })
    .trim()
    .min(1, 'Title cannot be empty')
    .max(200, 'Title must not exceed 200 characters'),

  description: z
    .string()
    .trim()
    .max(2000, 'Description must not exceed 2000 characters')
    .optional()
    .nullable(),

  status: z
    .enum(['TODO', 'IN_PROGRESS', 'DONE'], {
      invalid_type_error: 'Status must be TODO, IN_PROGRESS, or DONE',
    })
    .optional(),

  priority: z
    .enum(['LOW', 'MEDIUM', 'HIGH'], {
      invalid_type_error: 'Priority must be LOW, MEDIUM, or HIGH',
    })
    .optional(),

  dueDate: z
    .string()
    .datetime({ message: 'Invalid date format' })
    .optional()
    .nullable(),

  assigneeId: z
    .string()
    .uuid('Invalid assignee ID')
    .optional()
    .nullable(),
});

const updateTaskSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Title cannot be empty')
    .max(200, 'Title must not exceed 200 characters')
    .optional(),

  description: z
    .string()
    .trim()
    .max(2000, 'Description must not exceed 2000 characters')
    .optional()
    .nullable(),

  status: z
    .enum(['TODO', 'IN_PROGRESS', 'DONE'], {
      invalid_type_error: 'Status must be TODO, IN_PROGRESS, or DONE',
    })
    .optional(),

  priority: z
    .enum(['LOW', 'MEDIUM', 'HIGH'], {
      invalid_type_error: 'Priority must be LOW, MEDIUM, or HIGH',
    })
    .optional(),

  dueDate: z
    .string()
    .datetime({ message: 'Invalid date format' })
    .optional()
    .nullable(),

  assigneeId: z
    .string()
    .uuid('Invalid assignee ID')
    .optional()
    .nullable(),
});

const updateTaskStatusSchema = z.object({
  status: z
    .enum(['TODO', 'IN_PROGRESS', 'DONE'], {
      required_error: 'Status is required',
      invalid_type_error: 'Status must be TODO, IN_PROGRESS, or DONE',
    }),
});

const taskQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(10),
  status: z.enum(['TODO', 'IN_PROGRESS', 'DONE']).optional(),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH']).optional(),
  search: z.string().trim().optional(),
  sortBy: z.enum(['createdAt', 'updatedAt', 'dueDate', 'priority', 'status', 'title']).default('createdAt'),
  order: z.enum(['asc', 'desc']).default('desc'),
});

module.exports = { createTaskSchema, updateTaskSchema, updateTaskStatusSchema, taskQuerySchema };
