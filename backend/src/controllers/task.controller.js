const { prisma } = require('../config/db');
const { AppError } = require('../utils/AppError');
const { successResponse } = require('../utils/apiResponse');

const userSelect = { id: true, name: true, email: true };

const taskInclude = {
  createdBy: { select: userSelect },
  assignee: { select: userSelect },
};

const getAllTasks = async (req, res, next) => {
  try {
    const { page, limit, status, priority, search, sortBy, order } = req.query;
    const skip = (page - 1) * limit;

    const where = {};

    if (req.user.role === 'ADMIN') {
      if (req.query.assigneeId) {
        where.assigneeId = req.query.assigneeId;
      }
    } else {
      where.assigneeId = req.user.id;
    }

    if (status) where.status = status;
    if (priority) where.priority = priority;

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [tasks, total] = await Promise.all([
      prisma.task.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [sortBy]: order },
        include: taskInclude,
      }),
      prisma.task.count({ where }),
    ]);

    return successResponse(res, {
      tasks,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    }, 'Tasks retrieved successfully');
  } catch (error) {
    next(error);
  }
};

const getTaskById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const task = await prisma.task.findUnique({
      where: { id },
      include: taskInclude,
    });

    if (!task) {
      throw AppError.notFound('Task not found');
    }

    if (req.user.role !== 'ADMIN' && task.assigneeId !== req.user.id) {
      throw AppError.forbidden('You can only view tasks assigned to you');
    }

    return successResponse(res, { task }, 'Task retrieved successfully');
  } catch (error) {
    next(error);
  }
};

const createTask = async (req, res, next) => {
  try {
    const { title, description, status, priority, dueDate, assigneeId } = req.body;

    if (assigneeId) {
      const assignee = await prisma.user.findUnique({ where: { id: assigneeId } });
      if (!assignee) {
        throw AppError.notFound('Assignee user not found');
      }
    }

    const task = await prisma.task.create({
      data: {
        title,
        description,
        status,
        priority,
        dueDate: dueDate ? new Date(dueDate) : null,
        createdById: req.user.id,
        assigneeId: assigneeId || null,
      },
      include: taskInclude,
    });

    return successResponse(res, { task }, 'Task created successfully', 201);
  } catch (error) {
    next(error);
  }
};

const updateTask = async (req, res, next) => {
  try {
    const { id } = req.params;

    const existingTask = await prisma.task.findUnique({ where: { id } });

    if (!existingTask) {
      throw AppError.notFound('Task not found');
    }

    const { title, description, status, priority, dueDate, assigneeId } = req.body;

    if (assigneeId) {
      const assignee = await prisma.user.findUnique({ where: { id: assigneeId } });
      if (!assignee) {
        throw AppError.notFound('Assignee user not found');
      }
    }

    const updateData = {};
    if (title !== undefined) updateData.title = title;
    if (description !== undefined) updateData.description = description;
    if (status !== undefined) updateData.status = status;
    if (priority !== undefined) updateData.priority = priority;
    if (dueDate !== undefined) updateData.dueDate = dueDate ? new Date(dueDate) : null;
    if (assigneeId !== undefined) updateData.assigneeId = assigneeId || null;

    const task = await prisma.task.update({
      where: { id },
      data: updateData,
      include: taskInclude,
    });

    return successResponse(res, { task }, 'Task updated successfully');
  } catch (error) {
    next(error);
  }
};

const updateTaskStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const existingTask = await prisma.task.findUnique({ where: { id } });

    if (!existingTask) {
      throw AppError.notFound('Task not found');
    }

    if (existingTask.assigneeId !== req.user.id) {
      throw AppError.forbidden('You can only update status of tasks assigned to you');
    }

    const task = await prisma.task.update({
      where: { id },
      data: { status },
      include: taskInclude,
    });

    return successResponse(res, { task }, 'Task status updated successfully');
  } catch (error) {
    next(error);
  }
};

const deleteTask = async (req, res, next) => {
  try {
    const { id } = req.params;

    const existingTask = await prisma.task.findUnique({ where: { id } });

    if (!existingTask) {
      throw AppError.notFound('Task not found');
    }

    await prisma.task.delete({ where: { id } });

    return successResponse(res, null, 'Task deleted successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = { getAllTasks, getTaskById, createTask, updateTask, updateTaskStatus, deleteTask };
