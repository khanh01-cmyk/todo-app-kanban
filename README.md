# Ứng dụng Quản lý Công việc (Todo App — Kanban)

Ứng dụng web Full-Stack hỗ trợ nhân viên công ty phần mềm quản lý công việc, theo dõi hạn hoàn thành, phân loại mức độ ưu tiên và thống kê tiến độ trực quan theo bảng Kanban.

## Kiến trúc dự án
- `backend/`: Node.js, Express.js, Mongoose (mô hình MVC), kết nối MongoDB Atlas.
- `frontend/`: React (Vite) + Tailwind CSS, giao diện 100% tiếng Việt.

## Biến môi trường
### Backend (`backend/.env`)
```env
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/todo_app?retryWrites=true&w=majority
CORS_ORIGIN=http://localhost:5173
AUTO_SEED=true
```

### Frontend (`frontend/.env`)
```env
VITE_API_URL=http://localhost:5000
```

## Chạy cục bộ
```bash
# Backend
cd backend && npm install && npm run seed && npm start

# Frontend
cd frontend && npm install && npm run dev
```
