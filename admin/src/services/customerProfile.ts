import api from './api';
import type { ApiResponse, CustomerProfile, CustomerProfileFormData, PaginatedResponse } from '../types';

/**
 * 获取客户档案列表
 */
export const getCustomerProfileList = (params?: { 
  page?: number; 
  pageSize?: number; 
  search?: string 
}): Promise<ApiResponse<PaginatedResponse<CustomerProfile>>> => {
  return api.get('/customer-profiles', { params });
};

/**
 * 创建客户档案
 */
export const createCustomerProfile = (data: CustomerProfileFormData): Promise<ApiResponse<CustomerProfile>> => {
  return api.post('/customer-profiles', data);
};

/**
 * 根据用户ID获取客户档案
 */
export const getCustomerProfileByUserId = (userId: number): Promise<ApiResponse<CustomerProfile>> => {
  return api.get(`/customer-profiles/user/${userId}`);
};

/**
 * 获取客户档案详情（根据档案ID）
 */
export const getCustomerProfileDetail = (id: number): Promise<ApiResponse<CustomerProfile>> => {
  return api.get(`/customer-profiles/${id}`);
};

/**
 * 更新客户档案
 */
export const updateCustomerProfile = (id: number, data: Partial<CustomerProfileFormData>): Promise<ApiResponse<CustomerProfile>> => {
  return api.put(`/customer-profiles/${id}`, data);
};

/**
 * 删除客户档案
 */
export const deleteCustomerProfile = (id: number): Promise<ApiResponse<void>> => {
  return api.delete(`/customer-profiles/${id}`);
};

