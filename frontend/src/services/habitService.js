import api from './api';
import { apiRequest } from './apiRequest';

export function getHabits(filters = {}) {
  return apiRequest(() => api.get('/habits', { params: filters }));
}

export function createHabit(habit) {
  return apiRequest(() => api.post('/habits', habit));
}

export function getHabit(habitId) {
  return apiRequest(() => api.get(`/habits/${habitId}`));
}

export function updateHabit(habitId, changes) {
  return apiRequest(() => api.patch(`/habits/${habitId}`, changes));
}

export function updateHabitStatus(habitId, status) {
  return apiRequest(() => api.patch(`/habits/${habitId}/status`, { status }));
}

export function deleteHabit(habitId) {
  return apiRequest(() => api.delete(`/habits/${habitId}`));
}
