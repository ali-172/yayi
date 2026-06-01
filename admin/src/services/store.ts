import api from './api';
import type { ApiResponse, PaginatedResponse, Store, StoreFormData } from '../types';

/**
 * 获取门店列表
 */
export const getStoreList = (params?: {
  page?: number;
  pageSize?: number;
  keyword?: string;
}): Promise<ApiResponse<PaginatedResponse<Store>>> => {
  return api.get('/stores', { params });
};

/**
 * 获取门店详情
 */
export const getStoreDetail = (id: number): Promise<ApiResponse<Store>> => {
  return api.get(`/stores/${id}`);
};

/**
 * 创建门店
 */
export const createStore = (data: StoreFormData): Promise<ApiResponse<Store>> => {
  return api.post('/stores', data);
};

/**
 * 更新门店
 */
export const updateStore = (id: number, data: StoreFormData): Promise<ApiResponse<Store>> => {
  return api.put(`/stores/${id}`, data);
};

/**
 * 删除门店
 */
export const deleteStore = (id: number): Promise<ApiResponse<void>> => {
  return api.delete(`/stores/${id}`);
};

