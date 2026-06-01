import api from './api';
import type { ApiResponse, FollowUpRecord, FollowUpRecordFormData } from '../types';

/**
 * 创建跟进记录
 */
export const createFollowUpRecord = (data: FollowUpRecordFormData): Promise<ApiResponse<FollowUpRecord>> => {
  return api.post('/follow-up-records', data);
};

/**
 * 根据客户档案ID获取跟进记录列表
 */
export const getFollowUpRecordsByProfileId = (profileId: number): Promise<ApiResponse<FollowUpRecord[]>> => {
  return api.get(`/follow-up-records/profile/${profileId}`);
};

/**
 * 获取跟进记录详情
 */
export const getFollowUpRecordDetail = (id: number): Promise<ApiResponse<FollowUpRecord>> => {
  return api.get(`/follow-up-records/${id}`);
};

/**
 * 更新跟进记录
 */
export const updateFollowUpRecord = (id: number, data: Partial<FollowUpRecordFormData>): Promise<ApiResponse<FollowUpRecord>> => {
  return api.put(`/follow-up-records/${id}`, data);
};

/**
 * 删除跟进记录
 */
export const deleteFollowUpRecord = (id: number): Promise<ApiResponse<void>> => {
  return api.delete(`/follow-up-records/${id}`);
};

