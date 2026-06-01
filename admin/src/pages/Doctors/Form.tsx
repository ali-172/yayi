import React, { useState, useEffect } from 'react';
import { Form, Input, Select, TimePicker, Button, message, Card, Space } from 'antd';
import { useNavigate, useParams } from 'react-router-dom';
import dayjs from 'dayjs';
import ImageUpload from '../../components/ImageUpload';
import type { DoctorFormData } from '../../types';
import * as doctorService from '../../services/doctor';
import * as storeService from '../../services/store';

const { TextArea } = Input;

const DoctorForm: React.FC = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [stores, setStores] = useState<any[]>([]);
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEdit = !!id;

  useEffect(() => {
    fetchStores();
    if (isEdit) {
      fetchData();
    }
  }, [id]);

  const fetchStores = async () => {
    try {
      const response = await storeService.getStoreList({ page: 1, pageSize: 100 });
      if (response.success && response.data) {
        setStores(response.data.list);
      }
    } catch (error: any) {
      message.error('获取门店列表失败');
    }
  };

  const fetchData = async () => {
    try {
      const response = await doctorService.getDoctorDetail(Number(id));
      if (response.success && response.data) {
        const data = response.data;
        form.setFieldsValue({
          ...data,
          service_start_time: data.service_start_time ? dayjs(data.service_start_time, 'HH:mm') : null,
          service_end_time: data.service_end_time ? dayjs(data.service_end_time, 'HH:mm') : null,
        });
      }
    } catch (error: any) {
      message.error(error.message || '获取数据失败');
    }
  };

  const onFinish = async (values: any) => {
    if (loading) return;
    
    try {
      setLoading(true);
      
      const formData: DoctorFormData = {
        ...values,
        service_start_time: values.service_start_time.format('HH:mm:ss'),
        service_end_time: values.service_end_time.format('HH:mm:ss'),
      };
      
      let response;
      if (isEdit) {
        response = await doctorService.updateDoctor(Number(id), formData);
      } else {
        response = await doctorService.createDoctor(formData);
      }
      
      if (response.success) {
        message.success(isEdit ? '更新成功' : '创建成功');
        navigate('/doctors');
      }
    } catch (error: any) {
      message.error(error.message || '操作失败');
      setLoading(false);
    }
  };

  return (
    <Card title={isEdit ? '编辑医师' : '创建医师'}>
      <Form
        form={form}
        layout="vertical"
        onFinish={onFinish}
      >
        <Form.Item
          label="所属门店"
          name="store_id"
          rules={[{ required: true, message: '请选择所属门店' }]}
        >
          <Select placeholder="请选择门店">
            {stores.map(store => (
              <Select.Option key={store.id} value={store.id}>
                {store.name}
              </Select.Option>
            ))}
          </Select>
        </Form.Item>

        <Form.Item
          label="医师姓名"
          name="name"
          rules={[{ required: true, message: '请输入医师姓名' }]}
        >
          <Input placeholder="请输入医师姓名" />
        </Form.Item>

        <Form.Item label="医师头像" name="image_url">
          <ImageUpload />
        </Form.Item>

        <Form.Item label="医师介绍" name="introduction">
          <TextArea rows={4} placeholder="请输入医师介绍" />
        </Form.Item>

        <Form.Item
          label="服务开始时间"
          name="service_start_time"
          rules={[{ required: true, message: '请选择服务开始时间' }]}
        >
          <TimePicker format="HH:mm" style={{ width: '100%' }} />
        </Form.Item>

        <Form.Item
          label="服务结束时间"
          name="service_end_time"
          rules={[{ required: true, message: '请选择服务结束时间' }]}
        >
          <TimePicker format="HH:mm" style={{ width: '100%' }} />
        </Form.Item>

        <Form.Item>
          <Space>
            <Button type="primary" htmlType="submit" loading={loading}>
              提交
            </Button>
            <Button onClick={() => navigate('/doctors')}>
              取消
            </Button>
          </Space>
        </Form.Item>
      </Form>
    </Card>
  );
};

export default DoctorForm;

