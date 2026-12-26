require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Task = require('../models/Task');

const addDays = (days) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(17, 0, 0, 0);
  return date;
};

const getSampleTasks = () => [
  {
    title: 'Thiết kế đặc tả API quản lý nhân sự',
    description:
      'Hoàn thiện tài liệu OpenAPI cho các endpoint tạo, cập nhật và phân quyền tài khoản nhân viên mới.',
    createdAt: addDays(-2),
    deadline: addDays(3),
    priority: 'High',
    isCompleted: false,
    status: 'todo',
  },
  {
    title: 'Cập nhật bộ giao diện bảng điều khiển',
    description:
      'Chuẩn hóa khoảng cách, kích thước chữ và màu sắc trạng thái theo hệ thống thiết kế nội bộ.',
    createdAt: addDays(-1),
    deadline: addDays(5),
    priority: 'Medium',
    isCompleted: false,
    status: 'todo',
  },
  {
    title: 'Viết tài liệu hướng dẫn cài đặt môi trường',
    description:
      'Bổ sung hướng dẫn cấu hình Node.js, biến môi trường và quy trình chạy dự án cho lập trình viên mới.',
    createdAt: addDays(-1),
    deadline: addDays(7),
    priority: 'Low',
    isCompleted: false,
    status: 'todo',
  },
  {
    title: 'Tối ưu truy vấn báo cáo doanh thu theo tháng',
    description:
      'Đánh chỉ mục các trường ngày tạo và trạng thái đơn hàng trên MongoDB để giảm thời gian phản hồi xuống dưới 200ms.',
    createdAt: addDays(-4),
    deadline: addDays(2),
    priority: 'High',
    isCompleted: false,
    status: 'in_progress',
  },
  {
    title: 'Kiểm thử tích hợp luồng thông báo email',
    description:
      'Rà soát mẫu email nhắc hạn công việc và kiểm tra xử lý lỗi khi máy chủ SMTP phản hồi chậm.',
    createdAt: addDays(-3),
    deadline: addDays(4),
    priority: 'Medium',
    isCompleted: false,
    status: 'in_progress',
  },
  {
    title: 'Rà soát quyền truy cập kho lưu trữ GitHub',
    description:
      'Kiểm tra nhánh bảo vệ main và quy tắc duyệt mã nguồn cho nhóm phát triển backend.',
    createdAt: addDays(-2),
    deadline: addDays(6),
    priority: 'Low',
    isCompleted: false,
    status: 'in_progress',
  },
  {
    title: 'Thiết lập quy trình triển khai tự động lên Render',
    description:
      'Cấu hình biến môi trường production, kiểm tra health check và xác nhận kết nối MongoDB Atlas ổn định.',
    createdAt: addDays(-7),
    deadline: addDays(-1),
    priority: 'High',
    isCompleted: true,
    status: 'completed',
  },
  {
    title: 'Chuẩn hóa phản hồi lỗi REST API',
    description:
      'Thống nhất cấu trúc JSON trả về khi dữ liệu đầu vào không hợp lệ hoặc không tìm thấy bản ghi.',
    createdAt: addDays(-6),
    deadline: addDays(1),
    priority: 'Medium',
    isCompleted: true,
    status: 'completed',
  },
  {
    title: 'Khắc phục lỗi hiển thị biểu đồ trên màn hình nhỏ',
    description:
      'Điều chỉnh bố cục lưới và thanh cuộn ngang cho thiết bị di động ở trang báo cáo tiến độ.',
    createdAt: addDays(-8),
    deadline: addDays(-2),
    priority: 'High',
    isCompleted: false,
    status: 'in_progress',
  },
  {
    title: 'Đối chiếu danh sách lỗi tồn đọng Sprint 12',
    description:
      'Phân loại các lỗi còn tồn đọng từ nhóm QA và gán lại thời hạn xử lý cho từng thành viên.',
    createdAt: addDays(-9),
    deadline: addDays(-3),
    priority: 'Medium',
    isCompleted: false,
    status: 'todo',
  },
];

const seedIfEmpty = async () => {
  const existingCount = await Task.countDocuments({});
  if (existingCount === 0) {
    const sampleTasks = getSampleTasks();
    await Task.insertMany(sampleTasks);
    console.log(`Đã khởi tạo ${sampleTasks.length} công việc mẫu vào MongoDB.`);
    return sampleTasks.length;
  }
  return 0;
};

const runSeed = async () => {
  try {
    await connectDB();
    const shouldReset = process.argv.includes('--reset');
    if (shouldReset) {
      const sampleTasks = getSampleTasks();
      await Task.deleteMany({});
      await Task.insertMany(sampleTasks);
      console.log(`Đã xóa dữ liệu cũ và khởi tạo ${sampleTasks.length} công việc mẫu.`);
    } else {
      const inserted = await seedIfEmpty();
      if (inserted === 0) {
        const count = await Task.countDocuments({});
        console.log(`Cơ sở dữ liệu đã có ${count} công việc. Bỏ qua bước seed (dùng --reset để tạo lại).`);
      }
    }
  } catch (error) {
    console.error('Lỗi khi chạy seed dữ liệu:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

if (require.main === module) {
  runSeed();
}

module.exports = { seedIfEmpty, getSampleTasks };
