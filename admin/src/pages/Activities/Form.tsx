import React, { useState, useEffect } from 'react';
import { Form, Input, InputNumber, Select, Button, message, Card, Space } from 'antd';
import { useNavigate, useParams } from 'react-router-dom';
import ImageUpload from '../../components/ImageUpload';
import type { ActivityFormData, Service } from '../../types';
import * as activityService from '../../services/activity';
import * as serviceService from '../../services/service';

const { TextArea } = Input;

const ActivityForm: React.FC = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [services, setServices] = useState<Service[]>([]);
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEdit = !!id;

  useEffect(() => {
    fetchServices();
    if (isEdit) {
      fetchData();
    }
  }, [id]);

  const fetchServices = async () => {
    try {
      const response = await serviceService.getServiceList({ pageSize: 100 });
      if (response.success && response.data) {
        setServices(response.data.list);
      }
    } catch (error: any) {
      console.error('获取服务列表失败:', error);
    }
  };

  const fetchData = async () => {
    try {
      const response = await activityService.getActivityDetail(Number(id));
      if (response.success && response.data) {
        const data = response.data;
        // 将 services 数组转换为 service_ids
        const service_ids = data.services?.map((s: Service) => s.id) || [];
        form.setFieldsValue({
          ...data,
          service_ids
        });
      }
    } catch (error: any) {
      message.error(error.message || '获取数据失败');
    }
  };

  const onFinish = async (values: ActivityFormData) => {
    if (loading) return;

    try {
      setLoading(true);
      let response;
      if (isEdit) {
        response = await activityService.updateActivity(Number(id), values);
      } else {
        response = await activityService.createActivity(values);
      }

      if (response.success) {
        message.success(isEdit ? '更新成功' : '创建成功');
        navigate('/activities');
      } else {
        message.error(response.message || '操作失败');
      }
    } catch (error: any) {
      message.error(error.message || '操作失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card title={isEdit ? '编辑活动' : '创建活动'}>
      <Form
        form={form}
        layout="vertical"
        onFinish={onFinish}
        initialValues={{ sort_order: 0, status: 'active' }}
      >
        <Form.Item
          label="活动名称"
          name="title"
          rules={[{ required: true, message: '请输入活动名称' }]}
        >
          <Input placeholder="请输入活动名称" />
        </Form.Item>

        <Form.Item
          label="卡片图片"
          name="image_url"
          rules={[{ required: true, message: '请上传图片' }]}
        >
          <ImageUpload />
        </Form.Item>

        <Form.Item 
          label="展示内容/描述" 
          name="description"
          rules={[{ required: true, message: '请输入活动描述' }]}
        >
          <TextArea rows={2} placeholder="请输入简短描述（显示在卡片上）" />
        </Form.Item>

        <Form.Item label="活动详情" name="detail_content">
          <TextArea rows={6} placeholder="请输入活动详情内容" />
        </Form.Item>

        <Form.Item
          label="关联服务项目"
          name="service_ids"
          tooltip="选择后，用户在活动详情页可查看关联的服务项目并预约"
        >
          <Select
            mode="multiple"
            allowClear
            placeholder="请选择关联的服务项目（可多选）"
            options={services.map((s) => ({ label: s.name, value: s.id }))}
          />
        </Form.Item>

        <Form.Item label="排序" name="sort_order">
          <InputNumber min={0} style={{ width: '100%' }} />
        </Form.Item>

        <Form.Item label="状态" name="status" rules={[{ required: true }]}>
          <Select>
            <Select.Option value="active">启用</Select.Option>
            <Select.Option value="inactive">禁用</Select.Option>
          </Select>
        </Form.Item>

        <Form.Item>
          <Space>
            <Button type="primary" htmlType="submit" loading={loading}>
              提交
            </Button>
            <Button onClick={() => navigate('/activities')}>取消</Button>
          </Space>
        </Form.Item>
      </Form>
    </Card>
  );
};

export default ActivityForm;

