
import api from './api';

// Get all tasks
export const getTasks = () => {
    return api.get('/tasks');
};

export const getTask = (id) => api.get(`/tasks/${id}`);

// Create a task
export const createTask = (taskData) => {
    return api.post('/tasks', taskData);
};

export const updateTask = (id, taskData) =>
    api.put(`/tasks/${id}`, taskData);

export const deleteTask = (id) => api.delete(`/tasks/${id}`);

// Get all members (Admin only)
export const getMembers = () => {
    return api.get('/admin/members');
};

