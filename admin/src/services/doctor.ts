import api from './api';
import type { ApiResponse, PaginatedResponse, Doctor, DoctorFormData, User, DoctorAccountFormData, DoctorAccountUpdatePasswordData, Service, DoctorServiceUpdateData } from '../types';

/**
 * 获取医师列表
 */
export const getDoctorList = (params?: {
  page?: number;
  pageSize?: number;
  store_id?: number;
  keyword?: string;
}): Promise<ApiResponse<PaginatedResponse<Doctor>>> => {
  return api.get('/doctors', { params });
};

/**
 * 获取医师详情
 */
export const getDoctorDetail = (id: number): Promise<ApiResponse<Doctor>> => {
  return api.get(`/doctors/${id}`);
};

/**
 * 创建医师
 */
export const createDoctor = (data: DoctorFormData): Promise<ApiResponse<Doctor>> => {
  return api.post('/doctors', data);
};

/**
 * 更新医师
 */
export const updateDoctor = (id: number, data: DoctorFormData): Promise<ApiResponse<Doctor>> => {
  return api.put(`/doctors/${id}`, data);
};

/**
 * 删除医师
 */
export const deleteDoctor = (id: number): Promise<ApiResponse<void>> => {
  return api.delete(`/doctors/${id}`);
};

/**
 * 获取医师账号信息
 */
export const getDoctorAccount = (doctorId: number): Promise<ApiResponse<User>> => {
  return api.get(`/doctors/${doctorId}/account`);
};

/**
 * 为医师创建账号
 */
export const createDoctorAccount = (doctorId: number, data: DoctorAccountFormData): Promise<ApiResponse<User>> => {
  return api.post(`/doctors/${doctorId}/account`, data);
};

/**
 * 修改医师账号密码
 */
export const updateDoctorAccountPassword = (doctorId: number, data: DoctorAccountUpdatePasswordData): Promise<ApiResponse<void>> => {
  return api.put(`/doctors/${doctorId}/account/password`, data);
};

/**
 * 删除医师账号
 */
export const deleteDoctorAccount = (doctorId: number): Promise<ApiResponse<void>> => {
  return api.delete(`/doctors/${doctorId}/account`);
};

/**
 * 获取医师的服务项目列表
 */
export const getDoctorServices = (doctorId: number): Promise<ApiResponse<Service[]>> => {
  return api.get(`/doctors/${doctorId}/services`);
};

/**
 * 更新医师的服务项目配置
 */
export const updateDoctorServices = (doctorId: number, data: DoctorServiceUpdateData): Promise<ApiResponse<void>> => {
  return api.put(`/doctors/${doctorId}/services`, data);
};

