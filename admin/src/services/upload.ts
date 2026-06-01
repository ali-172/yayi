import api from './api';
import { uploadImageToOss } from './ossUpload';
import type { ApiResponse, UploadResponse } from '../types';

/**
 * 旧上传接口（保留兼容，默认不使用）
 */
export const uploadImageLegacy = async (file: File): Promise<ApiResponse<UploadResponse>> => {
  const formData = new FormData();
  formData.append('file', file);

  return api.post<never, ApiResponse<UploadResponse>>('/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });
};

/**
 * 上传图片（默认走 OSS STS 直传）
 */
export const uploadImage = async (file: File): Promise<ApiResponse<UploadResponse>> => {
  return uploadImageToOss(file);
};

