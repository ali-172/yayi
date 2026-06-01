import api from './api';
import type { ApiResponse, PaginatedResponse, Banner, BannerFormData } from '../types';

/**
 * 获取轮播图列表
 */
export const getBannerList = (params?: {
  page?: number;
  pageSize?: number;
  status?: string;
}): Promise<ApiResponse<PaginatedResponse<Banner>>> => {
  return api.get('/banners', { params });
};

/**
 * 获取轮播图详情
 */
export const getBannerDetail = (id: number): Promise<ApiResponse<Banner>> => {
  return api.get(`/banners/${id}`);
};

/**
 * 创建轮播图
 */
export const createBanner = (data: BannerFormData): Promise<ApiResponse<Banner>> => {
  return api.post('/banners', data);
};

/**
 * 更新轮播图
 */
export const updateBanner = (id: number, data: BannerFormData): Promise<ApiResponse<Banner>> => {
  return api.put(`/banners/${id}`, data);
};

/**
 * 删除轮播图
 */
export const deleteBanner = (id: number): Promise<ApiResponse<void>> => {
  return api.delete(`/banners/${id}`);
};

