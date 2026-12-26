const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Tên công việc không được để trống.'],
      trim: true,
      maxlength: [200, 'Tên công việc không được vượt quá 200 ký tự.'],
    },
    description: {
      type: String,
      default: '',
      trim: true,
      maxlength: [2000, 'Mô tả công việc không được vượt quá 2000 ký tự.'],
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
    deadline: {
      type: Date,
      required: [true, 'Hạn hoàn thành không được để trống.'],
    },
    priority: {
      type: String,
      enum: {
        values: ['Low', 'Medium', 'High'],
        message: 'Mức độ ưu tiên phải là Low, Medium hoặc High.',
      },
      default: 'Medium',
    },
    isCompleted: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      enum: {
        values: ['todo', 'in_progress', 'completed'],
        message: 'Trạng thái không hợp lệ.',
      },
      default: 'todo',
    },
  },
  {
    versionKey: false,
  }
);

taskSchema.pre('save', function syncStatus(next) {
  if (this.isCompleted) {
    this.status = 'completed';
  } else if (this.status === 'completed') {
    this.status = 'todo';
  }
  next();
});

module.exports = mongoose.model('Task', taskSchema);
