import React, { useState, useEffect } from 'react';
import { Form, Input, InputNumber, TimePicker, Button, message, Card, Space, Select } from 'antd';
import { useNavigate, useParams } from 'react-router-dom';
import dayjs from 'dayjs';
import ImageUpload from '../../components/ImageUpload';
import type { ServiceFormData } from '../../types';
import * as serviceService from '../../services/service';

const { TextArea } = Input;

const PROJECT_TYPE_OPTIONS = [
  { value: 'advanced', label: '高级项目' },
  { value: 'basic', label: '基础项目' },
];

const ServiceForm: React.FC = () => {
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
      const response = await serviceService.getServiceDetail(Number(id));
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
      
      const formData: ServiceFormData = {
        ...values,
        service_start_time: values.service_start_time.format('HH:mm:ss'),
        service_end_time: values.service_end_time.format('HH:mm:ss'),
      };
      
      let response;
      if (isEdit) {
        response = await serviceService.updateService(Number(id), formData);
      } else {
        response = await serviceService.createService(formData);
      }
      
      if (response.success) {
        message.success(isEdit ? '更新成功' : '创建成功');
        navigate('/services');
      }
    } catch (error: any) {
      message.error(error.message || '操作失败');
      setLoading(false);
    }
  };

  return (
    <Card title={isEdit ? '编辑服务项目' : '创建服务项目'}>
      <Form
        form={form}
        layout="vertical"
        onFinish={onFinish}
        initialValues={{ slot_duration: 30 }}
      >
        <Form.Item
          label="项目名称"
          name="name"
          rules={[{ required: true, message: '请输入项目名称' }]}
        >
          <Input placeholder="请输入项目名称" />
        </Form.Item>

        <Form.Item label="项目图片" name="image_url">
          <ImageUpload />
        </Form.Item>

        <Form.Item label="项目介绍" name="introduction">
          <TextArea rows={4} placeholder="请输入项目介绍" />
        </Form.Item>

        <Form.Item
          label="服务开始时间"
          name="service_start_time"
          rules={[{ required: true, message: '请选择服务开始时间' }]}
          tooltip="每天服务的开始时间，例如：12:00"
        >
          <TimePicker format="HH:mm" style={{ width: '100%' }} />
        </Form.Item>

        <Form.Item
          label="服务结束时间"
          name="service_end_time"
          rules={[{ required: true, message: '请选择服务结束时间' }]}
          tooltip="每天服务的结束时间，例如：16:00"
        >
          <TimePicker format="HH:mm" style={{ width: '100%' }} />
        </Form.Item>

        <Form.Item
          label="时间槽时长（分钟）"
          name="slot_duration"
          tooltip="每个预约时间槽的长度，默认30分钟"
        >
          <InputNumber min={15} max={120} step={15} style={{ width: '100%' }} />
        </Form.Item>

        <Form.Item
          label="服务价格（元）"
          name="price"
          tooltip="服务项目的价格，可选填"
        >
          <InputNumber 
            min={0} 
            max={100000} 
            precision={2}
            step={0.01}
            style={{ width: '100%' }} 
            placeholder="请输入价格"
          />
        </Form.Item>

        <Form.Item
          label="项目类型"
          name="project_type"
          rules={[{ required: true, message: '请选择项目类型' }]}
        >
          <Select
            placeholder="请选择项目类型"
            options={PROJECT_TYPE_OPTIONS}
          />
        </Form.Item>

        <Form.Item>
          <Space>
            <Button type="primary" htmlType="submit" loading={loading}>
              提交
            </Button>
            <Button onClick={() => navigate('/services')}>
              取消
            </Button>
          </Space>
        </Form.Item>
      </Form>
    </Card>
  );
};

export default ServiceForm;

