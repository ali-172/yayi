import React, { useState, useEffect } from 'react';
import { Upload, message } from 'antd';
import { LoadingOutlined, PlusOutlined } from '@ant-design/icons';
import type { UploadChangeParam, UploadProps } from 'antd/es/upload';
import type { RcFile, UploadFile } from 'antd/es/upload/interface';
import imageCompression from 'browser-image-compression';
import { uploadImageToOss } from '../../services/ossUpload';

interface ImageUploadProps {
  value?: string;
  onChange?: (url: string) => void;
}

const beforeUpload = (file: RcFile) => {
  const isImage = file.type.startsWith('image/');
  if (!isImage) {
    message.error('只能上传图片文件！');
    return false;
  }
  const isLt10M = file.size / 1024 / 1024 < 10;
  if (!isLt10M) {
    message.error('图片大小不能超过10MB！');
    return false;
  }
  return true;
};

/**
 * 压缩图片
 */
const compressImage = async (file: File): Promise<File> => {
  const options = {
    maxSizeMB: 1, // 最大文件大小1MB
    maxWidthOrHeight: 1920, // 最大宽度或高度
    useWebWorker: true,
    fileType: 'image/jpeg' // 统一转为jpeg格式
  };
  
  try {
    const compressedFile = await imageCompression(file, options);

    // 确保压缩后的文件有正确的文件名（改为.jpg扩展名）
    const originalName = file.name.replace(/\.[^/.]+$/, '');
    const newFile = new File([compressedFile], `${originalName}.jpg`, {
      type: 'image/jpeg',
      lastModified: Date.now()
    });
    
    return newFile;
  } catch (error) {
    console.error('图片压缩失败:', error);
    return file;
  }
};

const ImageUpload: React.FC<ImageUploadProps> = ({ value, onChange }) => {
  const [loading, setLoading] = useState(false);
  const [imageUrl, setImageUrl] = useState<string | undefined>(value);

  // 监听value变化，用于编辑时回显图片
  useEffect(() => {
    setImageUrl(value);
  }, [value]);

  const handleChange: UploadProps['onChange'] = (info: UploadChangeParam<UploadFile>) => {
    if (info.file.status === 'uploading') {
      setLoading(true);
      return;
    }
    if (info.file.status === 'done') {
      setLoading(false);
    }
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const customRequest = async (options: any) => {
    const { file, onSuccess, onError } = options;
    
    try {
      setLoading(true);
      message.loading({ content: '正在压缩图片...', key: 'compress' });
      
      // 压缩图片
      const compressedFile = await compressImage(file as File);
      
      message.loading({ content: '正在上传...', key: 'compress' });
      const response = await uploadImageToOss(compressedFile);
      
      if (response.success && response.data) {
        const url = response.data.url;
        setImageUrl(url);
        onChange?.(url);
        onSuccess(response, file);
        message.success({ content: '上传成功', key: 'compress' });
      } else {
        throw new Error(response.message || '上传失败');
      }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      console.error('上传失败:', error);
      const errorMessage = error instanceof Error ? error.message : '上传失败';
      onError(error instanceof Error ? error : new Error(errorMessage));
      message.error({ content: errorMessage, key: 'compress' });
    } finally {
      setLoading(false);
    }
  };

  const uploadButton = (
    <div>
      {loading ? <LoadingOutlined /> : <PlusOutlined />}
      <div style={{ marginTop: 8 }}>上传图片</div>
    </div>
  );

  return (
    <Upload
      name="file"
      listType="picture-card"
      className="avatar-uploader"
      showUploadList={false}
      beforeUpload={beforeUpload}
      onChange={handleChange}
      customRequest={customRequest}
    >
      {imageUrl ? (
        <img src={imageUrl} alt="avatar" style={{ width: '100%' }} />
      ) : (
        uploadButton
      )}
    </Upload>
  );
};

export default ImageUpload;

