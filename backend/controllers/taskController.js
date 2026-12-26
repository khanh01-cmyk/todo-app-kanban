const mongoose = require('mongoose');
const Task = require('../models/Task');

const VALID_PRIORITIES = ['Low', 'Medium', 'High'];
const VALID_STATUSES = ['todo', 'in_progress', 'completed'];

const computeStats = async () => {
  const now = new Date();
  const [total, completed, incomplete, overdue] = await Promise.all([
    Task.countDocuments({}),
    Task.countDocuments({ isCompleted: true }),
    Task.countDocuments({ isCompleted: false }),
    Task.countDocuments({ isCompleted: false, deadline: { $lt: now } }),
  ]);

  return { total, completed, incomplete, overdue };
};

const validateTaskPayload = ({ title, deadline, priority, status }) => {
  if (!title || typeof title !== 'string' || !title.trim()) {
    return 'Tên công việc không được để trống.';
  }

  if (!deadline) {
    return 'Hạn hoàn thành không được để trống.';
  }

  const parsedDeadline = new Date(deadline);
  if (Number.isNaN(parsedDeadline.getTime())) {
    return 'Hạn hoàn thành không đúng định dạng ngày.';
  }

  if (priority !== undefined && !VALID_PRIORITIES.includes(priority)) {
    return 'Mức độ ưu tiên không hợp lệ (chỉ chấp nhận Low, Medium, High).';
  }

  if (status !== undefined && !VALID_STATUSES.includes(status)) {
    return 'Trạng thái công việc không hợp lệ.';
  }

  return null;
};

exports.getTaskStats = async (req, res) => {
  try {
    const stats = await computeStats();
    return res.status(200).json(stats);
  } catch (error) {
    return res.status(500).json({ message: 'Không thể tải thống kê công việc.', error: error.message });
  }
};

exports.getTasks = async (req, res) => {
  try {
    const { filter = 'all', search = '', priority = '' } = req.query;
    const now = new Date();
    const query = {};

    if (filter === 'completed') {
      query.isCompleted = true;
    } else if (filter === 'incomplete') {
      query.isCompleted = false;
    } else if (filter === 'high') {
      query.priority = 'High';
    } else if (filter === 'overdue') {
      query.isCompleted = false;
      query.deadline = { $lt: now };
    }

    if (priority && VALID_PRIORITIES.includes(priority)) {
      query.priority = priority;
    }

    if (search && typeof search === 'string' && search.trim()) {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      query.$or = [{ title: regex }, { description: regex }];
    }

    const [tasks, stats] = await Promise.all([
      Task.find(query).sort({ deadline: 1, createdAt: -1 }),
      computeStats(),
    ]);

    return res.status(200).json({ tasks, stats });
  } catch (error) {
    return res.status(500).json({ message: 'Không thể tải danh sách công việc.', error: error.message });
  }
};

exports.getTaskById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Mã công việc không hợp lệ.' });
    }

    const task = await Task.findById(id);
    if (!task) {
      return res.status(404).json({ message: 'Không tìm thấy công việc.' });
    }

    return res.status(200).json(task);
  } catch (error) {
    return res.status(500).json({ message: 'Không thể tải chi tiết công việc.', error: error.message });
  }
};

exports.createTask = async (req, res) => {
  try {
    const { title, description = '', deadline, priority = 'Medium', status = 'todo', isCompleted = false } = req.body;
    const validationError = validateTaskPayload({ title, deadline, priority, status });
    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const completedFlag = Boolean(isCompleted) || status === 'completed';
    const normalizedStatus = completedFlag ? 'completed' : status === 'in_progress' ? 'in_progress' : 'todo';

    const task = await Task.create({
      title: title.trim(),
      description: typeof description === 'string' ? description.trim() : '',
      deadline: new Date(deadline),
      priority,
      isCompleted: completedFlag,
      status: normalizedStatus,
    });

    const stats = await computeStats();
    return res.status(201).json({ task, stats, message: 'Thêm công việc thành công.' });
  } catch (error) {
    return res.status(500).json({ message: 'Không thể tạo công việc mới.', error: error.message });
  }
};

exports.updateTask = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Mã công việc không hợp lệ.' });
    }

    const task = await Task.findById(id);
    if (!task) {
      return res.status(404).json({ message: 'Không tìm thấy công việc.' });
    }

    const nextTitle = req.body.title !== undefined ? req.body.title : task.title;
    const nextDeadline = req.body.deadline !== undefined ? req.body.deadline : task.deadline;
    const nextPriority = req.body.priority !== undefined ? req.body.priority : task.priority;
    const nextStatus = req.body.status !== undefined ? req.body.status : task.status;

    const validationError = validateTaskPayload({
      title: nextTitle,
      deadline: nextDeadline,
      priority: nextPriority,
      status: nextStatus,
    });
    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    task.title = nextTitle.trim();
    if (req.body.description !== undefined) {
      task.description = typeof req.body.description === 'string' ? req.body.description.trim() : '';
    }
    task.deadline = new Date(nextDeadline);
    task.priority = nextPriority;

    if (req.body.isCompleted !== undefined) {
      task.isCompleted = Boolean(req.body.isCompleted);
      task.status = task.isCompleted ? 'completed' : nextStatus === 'in_progress' ? 'in_progress' : 'todo';
    } else if (req.body.status !== undefined) {
      task.status = nextStatus;
      task.isCompleted = nextStatus === 'completed';
    }

    await task.save();
    const stats = await computeStats();
    return res.status(200).json({ task, stats, message: 'Cập nhật công việc thành công.' });
  } catch (error) {
    return res.status(500).json({ message: 'Không thể cập nhật công việc.', error: error.message });
  }
};

exports.toggleTaskCompletion = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Mã công việc không hợp lệ.' });
    }

    const task = await Task.findById(id);
    if (!task) {
      return res.status(404).json({ message: 'Không tìm thấy công việc.' });
    }

    task.isCompleted = !task.isCompleted;
    task.status = task.isCompleted ? 'completed' : 'todo';
    await task.save();

    const stats = await computeStats();
    return res.status(200).json({
      task,
      stats,
      message: task.isCompleted ? 'Đã đánh dấu hoàn thành công việc.' : 'Đã chuyển công việc về chưa hoàn thành.',
    });
  } catch (error) {
    return res.status(500).json({ message: 'Không thể thay đổi trạng thái hoàn thành.', error: error.message });
  }
};

exports.updateTaskStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Mã công việc không hợp lệ.' });
    }

    if (!VALID_STATUSES.includes(status)) {
      return res.status(400).json({ message: 'Trạng thái công việc không hợp lệ.' });
    }

    const task = await Task.findById(id);
    if (!task) {
      return res.status(404).json({ message: 'Không tìm thấy công việc.' });
    }

    task.status = status;
    task.isCompleted = status === 'completed';
    await task.save();

    const stats = await computeStats();
    return res.status(200).json({ task, stats, message: 'Đã cập nhật trạng thái công việc.' });
  } catch (error) {
    return res.status(500).json({ message: 'Không thể cập nhật trạng thái công việc.', error: error.message });
  }
};

exports.deleteTask = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Mã công việc không hợp lệ.' });
    }

    const deleted = await Task.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ message: 'Không tìm thấy công việc để xóa.' });
    }

    const stats = await computeStats();
    return res.status(200).json({ id, stats, message: 'Đã xóa công việc thành công.' });
  } catch (error) {
    return res.status(500).json({ message: 'Không thể xóa công việc.', error: error.message });
  }
};
