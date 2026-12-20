import api from './api';
import { apiRequest } from './apiRequest';

export function getHabitLogHistory(filters = {}) {
  return apiRequest(() => api.get('/habit-logs', { params: filters }));
}

export function getHabitsForDate(date) {
  return apiRequest(() => api.get(`/habit-logs/date/${date}`));
}

export function completeHabit(habitId, date, details = {}) {
  return apiRequest(() => api.put(`/habit-logs/${habitId}/${date}`, details));
}

export function undoHabitCompletion(habitId, date) {
  return apiRequest(() => api.delete(`/habit-logs/${habitId}/${date}`));
}

export function getCalendarActivity(month) {
  return apiRequest(() => api.get('/habit-logs/calendar', { params: { month } }));
}
