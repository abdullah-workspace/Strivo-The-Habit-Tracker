import api from './api';
import { apiRequest } from './apiRequest';

export function getCurrentUserProfile() {
  return apiRequest(() => api.get('/users/me'));
}

export function updateCurrentUserProfile(changes) {
  return apiRequest(() => api.patch('/users/me', changes));
}
