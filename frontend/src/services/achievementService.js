import api from './api';
import { apiRequest } from './apiRequest';

export function getAchievementDefinitions() {
  return apiRequest(() => api.get('/achievements'));
}

export function getMyAchievements() {
  return apiRequest(() => api.get('/achievements/me'));
}
