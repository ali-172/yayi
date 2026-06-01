import api from './api';
import type { ApiResponse, PaginatedResponse, Appointment, AppointmentFormData } from '../types';

/**
 * 获取预约列表
 */
export const getAppointmentList = (params?: {
  page?: number;
  pageSize?: number;
  service_id?: number;
  store_id?: number;
  status?: string;
  date?: string;
}): Promise<ApiResponse<PaginatedResponse<Appointment>>> => {
  return api.get('/appointments', { params });
};

/**
 * 获取预约详情
 */
export const getAppointmentDetail = (id: number): Promise<ApiResponse<Appointment>> => {
  return api.get(`/appointments/${id}`);
};

/**
 * 创建预约
 */
export const createAppointment = (data: AppointmentFormData): Promise<ApiResponse<Appointment>> => {
  return api.post('/appointments', data);
};

/**
 * 更新预约
 */
export const updateAppointment = (id: number, data: {
  status?: string;
  remark?: string;
}): Promise<ApiResponse<Appointment>> => {
  return api.put(`/appointments/${id}`, data);
};

/**
 * 删除预约
 */
export const deleteAppointment = (id: number): Promise<ApiResponse<void>> => {
  return api.delete(`/appointments/${id}`);
};

