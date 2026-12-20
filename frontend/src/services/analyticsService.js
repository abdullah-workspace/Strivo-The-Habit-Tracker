import api from './api';
import { apiRequest } from './apiRequest';

export function getDashboardAnalytics() {
  return apiRequest(() => api.get('/analytics/dashboard'));
}

export function getWeeklyAnalytics(date) {
  return apiRequest(() => api.get('/analytics/weekly', { params: date ? { date } : {} }));
}

export function getMonthlyAnalytics(month) {
  return apiRequest(() => api.get('/analytics/monthly', { params: month ? { month } : {} }));
}

export function getCategoryAnalytics(range = {}) {
  return apiRequest(() => api.get('/analytics/categories', { params: range }));
}

export function getHabitAnalytics(habitId, range = {}) {
  return apiRequest(() => api.get(`/analytics/habits/${habitId}`, { params: range }));
}
