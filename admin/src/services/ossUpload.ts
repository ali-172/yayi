import OSS from 'ali-oss';
import api from './api';
import type { ApiResponse, UploadResponse } from '../types';

interface StsTokenResponse {
  accessKeyId: string;
  accessKeySecret: string;
  securityToken: string;
  expiration: string;
  region: string;
  bucket: string;
  endpoint: string;
  bucketDomain: string;
  dirPrefix: string;
}

const normalizePrefix = (prefix: string): string => {
  const safePrefix = (prefix || 'designs/').replace(/^\/+/, '');
  return safePrefix.endsWith('/') ? safePrefix : `${safePrefix}/`;
};

const getFileExtension = (fileName: string): string => {
  const ext = fileName.split('.').pop();
  return ext ? ext.toLowerCase() : 'jpg';
};

const buildObjectKey = (dirPrefix: string, file: File): string => {
  const extension = getFileExtension(file.name);
  return `${normalizePrefix(dirPrefix)}${crypto.randomUUID()}.${extension}`;
};

const joinPublicUrl = (bucketDomain: string, objectKey: string): string => {
  const cleanDomain = bucketDomain.replace(/\/+$/, '');
  return `${cleanDomain}/${objectKey}`;
};

/**
 * 通过后端 STS 接口获取临时凭证
 */
const getStsToken = async (): Promise<StsTokenResponse> => {
  const response = await api.get<never, ApiResponse<StsTokenResponse>>('/upload/sts');

  if (!response.success || !response.data) {
    throw new Error(response.message || '获取 OSS 临时凭证失败');
  }

  return response.data;
};

/**
 * 使用 STS 临时凭证直传 OSS
 */
export const uploadImageToOss = async (file: File): Promise<ApiResponse<UploadResponse>> => {
  const sts = await getStsToken();
  const objectKey = buildObjectKey(sts.dirPrefix, file);
  const endpoint = sts.endpoint.startsWith('http') ? sts.endpoint : `https://${sts.endpoint}`;

  const client = new OSS({
    region: sts.region,
    bucket: sts.bucket,
    accessKeyId: sts.accessKeyId,
    accessKeySecret: sts.accessKeySecret,
    stsToken: sts.securityToken,
    endpoint,
    secure: true
  });

  await client.put(objectKey, file);
  const url = joinPublicUrl(sts.bucketDomain, objectKey);

  return {
    success: true,
    message: '上传成功',
    data: {
      url,
      filename: objectKey,
      size: file.size,
      mimetype: file.type
    }
  };
};
