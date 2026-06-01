import React, { useState, useEffect } from 'react';
import { Form, Input, InputNumber, Button, message, Card, Space } from 'antd';
import { useNavigate, useParams } from 'react-router-dom';
import ImageUpload from '../../components/ImageUpload';
import type { StoreFormData } from '../../types';
import * as storeService from '../../services/store';

const StoreForm: React.FC = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEdit = !!id;

  useEffect(() => {
    if (isEdit) {
      fetchData();
    }
  }, [id]);

  const fetchData = async () => {
    try {
      const response = await storeService.getStoreDetail(Number(id));
      if (response.success && response.data) {
        form.setFieldsValue(response.data);
      }
    } catch (error: any) {
      message.error(error.message || '获取数据失败');
    }
  };

  const onFinish = async (values: StoreFormData) => {
    if (loading) return; // 防止重复提交
    
    try {
      setLoading(true);
      let response;
      if (isEdit) {
        response = await storeService.updateStore(Number(id), values);
      } else {
        response = await storeService.createStore(values);
      }
      
      if (response.success) {
        message.success(isEdit ? '更新成功' : '创建成功');
        navigate('/stores');
      }
    } catch (error: any) {
      message.error(error.message || '操作失败');
      setLoading(false);
    }
  };

  return (
    <Card title={isEdit ? '编辑门店' : '创建门店'}>
      <Form
        form={form}
        layout="vertical"
        onFinish={onFinish}
        initialValues={{ sales_count: 0, rating: 5 }}
      >
        <Form.Item
          label="门店名称"
          name="name"
          rules={[{ required: true, message: '请输入门店名称' }]}
        >
          <Input placeholder="请输入门店名称" />
        </Form.Item>

        <Form.Item label="门店图片" name="image_url">
          <ImageUpload />
        </Form.Item>

        <Form.Item
          label="联系电话"
          name="contact_phone"
          rules={[{ required: true, message: '请输入联系电话' }]}
        >
          <Input placeholder="请输入联系电话" />
        </Form.Item>

        <Form.Item
          label="门店地址"
          name="address"
          rules={[{ required: true, message: '请输入门店地址' }]}
        >
          <Input placeholder="请输入门店地址" />
        </Form.Item>

        <Form.Item label="销量" name="sales_count">
          <InputNumber min={0} style={{ width: '100%' }} />
        </Form.Item>

        <Form.Item label="评分" name="rating">
          <InputNumber min={0} max={5} step={0.1} style={{ width: '100%' }} />
        </Form.Item>

        <Form.Item>
          <Space>
            <Button type="primary" htmlType="submit" loading={loading}>
              提交
            </Button>
            <Button onClick={() => navigate('/stores')}>
              取消
            </Button>
          </Space>
        </Form.Item>
      </Form>
    </Card>
  );
};

export default StoreForm;

