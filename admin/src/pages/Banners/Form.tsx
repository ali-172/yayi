import React, { useState, useEffect } from 'react';
import { Form, Input, InputNumber, Select, Button, message, Card, Space } from 'antd';
import { useNavigate, useParams } from 'react-router-dom';
import ImageUpload from '../../components/ImageUpload';
import type { BannerFormData, Service } from '../../types';
import * as bannerService from '../../services/banner';
import * as serviceService from '../../services/service';

const { TextArea } = Input;

const BannerForm: React.FC = () => {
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
      const response = await bannerService.getBannerDetail(Number(id));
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

  const onFinish = async (values: BannerFormData) => {
    if (loading) return;

    try {
      setLoading(true);
      let response;
      if (isEdit) {
        response = await bannerService.updateBanner(Number(id), values);
      } else {
        response = await bannerService.createBanner(values);
      }

      if (response.success) {
        message.success(isEdit ? '更新成功' : '创建成功');
        navigate('/banners');
      }
    } catch (error: any) {
      message.error(error.message || '操作失败');
      setLoading(false);
    }
  };

  return (
    <Card title={isEdit ? '编辑轮播图' : '创建轮播图'}>
      <Form
        form={form}
        layout="vertical"
        onFinish={onFinish}
        initialValues={{ sort_order: 0, status: 'active' }}
      >
        <Form.Item
          label="标题"
          name="title"
          rules={[{ required: true, message: '请输入标题' }]}
        >
          <Input placeholder="请输入标题" />
        </Form.Item>

        <Form.Item
          label="图片"
          name="image_url"
          rules={[{ required: true, message: '请上传图片' }]}
        >
          <ImageUpload />
        </Form.Item>

        <Form.Item label="详情内容" name="detail_content">
          <TextArea rows={6} placeholder="请输入详情内容" />
        </Form.Item>

        <Form.Item
          label="关联服务项目"
          name="service_ids"
          tooltip="选择后，用户在轮播图详情页可查看关联的服务项目"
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
            <Button onClick={() => navigate('/banners')}>取消</Button>
          </Space>
        </Form.Item>
      </Form>
    </Card>
  );
};

export default BannerForm;
