const express = require('express');
const router = express.Router();
const taskController = require('../../controllers/task.controller');
const { validate } = require('../../middleware/validate');
const { authenticate, authorize } = require('../../middleware/auth');
const {
  createTaskSchema,
  updateTaskSchema,
  updateTaskStatusSchema,
  taskQuerySchema,
} = require('../../validations/task.validation');

router.use(authenticate);

router.get('/', validate(taskQuerySchema, 'query'), taskController.getAllTasks);
router.get('/:id', taskController.getTaskById);

router.post('/', authorize('ADMIN'), validate(createTaskSchema), taskController.createTask);
router.put('/:id', authorize('ADMIN'), validate(updateTaskSchema), taskController.updateTask);
router.delete('/:id', authorize('ADMIN'), taskController.deleteTask);

router.patch('/:id/status', authorize('USER'), validate(updateTaskStatusSchema), taskController.updateTaskStatus);

module.exports = router;
