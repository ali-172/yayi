import api from './api';
import type { ApiResponse, PaginatedResponse, Service, ServiceFormData, AvailableSlots } from '../types';

/**
 * 获取服务项目列表
 */
export const getServiceList = (params?: {
  page?: number;
  pageSize?: number;
  keyword?: string;
}): Promise<ApiResponse<PaginatedResponse<Service>>> => {
  return api.get('/services', { params });
};

/**
 * 获取服务项目详情
 */
export const getServiceDetail = (id: number): Promise<ApiResponse<Service>> => {
  return api.get(`/services/${id}`);
};

/**
 * 创建服务项目
 */
export const createService = (data: ServiceFormData): Promise<ApiResponse<Service>> => {
  return api.post('/services', data);
};

/**
 * 更新服务项目
 */
export const updateService = (id: number, data: ServiceFormData): Promise<ApiResponse<Service>> => {
  return api.put(`/services/${id}`, data);
};

/**
 * 删除服务项目
 */
export const deleteService = (id: number): Promise<ApiResponse<void>> => {
  return api.delete(`/services/${id}`);
};

/**
 * 获取服务项目的可用时间槽
 */
export const getAvailableSlots = (id: number, date: string): Promise<ApiResponse<AvailableSlots>> => {
  return api.get(`/services/${id}/available-slots`, { params: { date } });
};

