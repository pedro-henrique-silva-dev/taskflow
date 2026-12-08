import { api } from './api.js';

function toTaskData(values) {
  return {
    title: values.title.trim(),
    description: values.description.trim(),
    priority: values.priority,
    categoryId: values.categoryId || null,
    dueDate: values.dueDate || null,
  };
}

export async function listTasks(filters = {}) {
  const params = new URLSearchParams();
  if (filters.search) params.append('search', filters.search);
  if (filters.status) params.append('status', filters.status);
  if (filters.category) params.append('category', filters.category);
  if (filters.sort) params.append('sort', filters.sort);

  const query = params.toString();
  const data = await api.get(`/tasks${query ? `?${query}` : ''}`);
  return data.tasks || [];
}

export async function getTask(id) {
  const data = await api.get(`/tasks/${id}`);
  return data.task;
}

export async function createTask(values) {
  const data = await api.post('/tasks', toTaskData(values));
  return data.task;
}

export async function updateTask(id, values) {
  const data = await api.put(`/tasks/${id}`, toTaskData(values));
  return data.task;
}

export async function setTaskStatus(id, status) {
  const data = await api.patch(`/tasks/${id}/status`, { status });
  return data.task;
}

export async function deleteTask(id) {
  await api.delete(`/tasks/${id}`);
}
