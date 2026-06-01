import api from './api';
import type { ApiResponse, TeethAbnormalReason, TeethAbnormalReasonFormData } from '../types';

/**
 * 获取牙齿异常原因列表
 */
export const getTeethAbnormalReasonList = (): Promise<ApiResponse<TeethAbnormalReason[]>> => {
  return api.get('/teeth-abnormal-reasons');
};

/**
 * 创建牙齿异常原因
 */
export const createTeethAbnormalReason = (data: TeethAbnormalReasonFormData): Promise<ApiResponse<TeethAbnormalReason>> => {
  return api.post('/teeth-abnormal-reasons', data);
};

/**
 * 更新牙齿异常原因
 */
export const updateTeethAbnormalReason = (id: number, data: TeethAbnormalReasonFormData): Promise<ApiResponse<TeethAbnormalReason>> => {
  return api.put(`/teeth-abnormal-reasons/${id}`, data);
};

/**
 * 删除牙齿异常原因
 */
export const deleteTeethAbnormalReason = (id: number): Promise<ApiResponse<void>> => {
  return api.delete(`/teeth-abnormal-reasons/${id}`);
};
