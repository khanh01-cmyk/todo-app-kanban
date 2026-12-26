const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/+$/, '');

const handleResponse = async (response) => {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || 'Đã xảy ra lỗi kết nối đến máy chủ.');
  }
  return data;
};

export const fetchTasks = async ({ filter = 'all', search = '' } = {}) => {
  const params = new URLSearchParams();
  if (filter && filter !== 'all') params.set('filter', filter);
  if (search && search.trim()) params.set('search', search.trim());

  const queryString = params.toString();
  const url = `${API_BASE_URL}/api/tasks${queryString ? `?${queryString}` : ''}`;
  const response = await fetch(url);
  return handleResponse(response);
};

export const createTask = async (payload) => {
  const response = await fetch(`${API_BASE_URL}/api/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return handleResponse(response);
};

export const updateTask = async (id, payload) => {
  const response = await fetch(`${API_BASE_URL}/api/tasks/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return handleResponse(response);
};

export const toggleTaskCompletion = async (id) => {
  const response = await fetch(`${API_BASE_URL}/api/tasks/${id}/toggle`, {
    method: 'PATCH',
  });
  return handleResponse(response);
};

export const updateTaskStatus = async (id, status) => {
  const response = await fetch(`${API_BASE_URL}/api/tasks/${id}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });
  return handleResponse(response);
};

export const deleteTask = async (id) => {
  const response = await fetch(`${API_BASE_URL}/api/tasks/${id}`, {
    method: 'DELETE',
  });
  return handleResponse(response);
};
