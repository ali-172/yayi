import api from './api';

export interface Activity {
  id: number;
  title: string;
  description: string;
  image_url: string;
  detail_content: string;
  sort_order: number;
  status: 'active' | 'inactive';
  services?: any[];
  service_ids?: number[];
  createdAt: string;
  updatedAt: string;
}

export const getActivityList = async (params?: any) => {
  return api.get('/activities', { params });
};

export const getActivityDetail = async (id: number) => {
  return api.get(`/activities/${id}`);
};

export const createActivity = async (data: any) => {
  return api.post('/activities', data);
};

export const updateActivity = async (id: number, data: any) => {
  return api.put(`/activities/${id}`, data);
};

export const deleteActivity = async (id: number) => {
  return api.delete(`/activities/${id}`);
};

