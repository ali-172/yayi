import api from './api';
import type { ApiResponse, PaginatedResponse, User } from '../types';

/**
 * 获取用户列表
 */
export const getUserList = (params?: {
  page?: number;
  pageSize?: number;
  role?: string;
  store_id?: number;
  openid?: string;
}): Promise<ApiResponse<PaginatedResponse<User>>> => {
  return api.get('/users', { params });
};

/**
 * 获取用户详情
 */
export const getUserDetail = (id: number): Promise<ApiResponse<User>> => {
  return api.get(`/users/${id}`);
};

/**
 * 创建用户
 */
export const createUser = (data: {
  username: string;
  password: string;
  role?: string;
  store_id?: number;
}): Promise<ApiResponse<User>> => {
  return api.post('/users', data);
};

/**
 * 更新用户
 */
export const updateUser = (id: number, data: {
  username?: string;
  password?: string;
  role?: string;
  store_id?: number;
  nickname?: string;
  avatar?: string;
}): Promise<ApiResponse<User>> => {
  return api.put(`/users/${id}`, data);
};

/**
 * 删除用户
 */
export const deleteUser = (id: number): Promise<ApiResponse<void>> => {
  return api.delete(`/users/${id}`);
};

