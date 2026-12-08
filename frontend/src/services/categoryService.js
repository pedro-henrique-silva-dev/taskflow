import { api } from './api.js';

export async function listCategories() {
  const data = await api.get('/categories');
  return data.categories || [];
}

export async function createCategory({ name, color }) {
  const data = await api.post('/categories', { name: name.trim(), color });
  return data.category;
}

export async function updateCategory(id, { name, color }) {
  const data = await api.put(`/categories/${id}`, { name: name.trim(), color });
  return data.category;
}

export async function deleteCategory(id) {
  await api.delete(`/categories/${id}`);
}
