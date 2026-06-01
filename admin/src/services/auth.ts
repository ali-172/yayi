import api from './api';
import type { ApiResponse, LoginRequest, LoginResponse, User } from '../types';

/**
 * 用户登录
 */
export const login = (data: LoginRequest): Promise<ApiResponse<LoginResponse>> => {
  return api.post('/auth/login', data);
};

/**
 * 获取当前用户信息
 */
export const getCurrentUser = (): Promise<ApiResponse<User>> => {
  return api.get('/auth/me');
};

