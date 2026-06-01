import React, { useState, useEffect } from 'react';
import { Modal, Form, Input, DatePicker, Select, message, Row, Col, ConfigProvider } from 'antd';
import dayjs from 'dayjs';
import 'dayjs/locale/zh-cn';
import locale from 'antd/locale/zh_CN';
import ImageUpload from '../ImageUpload';
import type { CustomerProfile, CustomerProfileFormData } from '../../types';
import * as customerProfileService from '../../services/customerProfile';

// 设置 dayjs 为中文
dayjs.locale('zh-cn');

const { TextArea } = Input;
const { Option } = Select;

interface CustomerProfileModalProps {
  visible: boolean;
  userId: number;
  profile?: CustomerProfile | null;
  onCancel: () => void;
  onSuccess: () => void;
}

const CustomerProfileModal: React.FC<CustomerProfileModalProps> = ({
  visible,
  userId,
  profile,
  onCancel,
  onSuccess
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [age, setAge] = useState<number | undefined>(undefined);

  // 当模态框打开且有档案数据时，填充表单
  useEffect(() => {
    if (visible && profile) {
      const formData = {
        customer_avatar: profile.customer_avatar || undefined,
        customer_phone: profile.customer_phone || '',
        customer_name: profile.customer_name || '',
        medical_history: profile.medical_history || undefined,
        birth_date: profile.birth_date ? dayjs(profile.birth_date) : undefined,
        gender: profile.gender || undefined,
        email: profile.email || undefined,
        home_address: profile.home_address || undefined,
        source_channel: profile.source_channel || undefined
      };
      console.log('设置表单数据:', formData); // 调试日志
      form.setFieldsValue(formData);
      setAge(profile.age);
    } else if (visible && !profile) {
      form.resetFields();
      setAge(undefined);
    }
  }, [visible, profile, form]);

  // 计算年龄
  const calculateAge = (birthDate: dayjs.Dayjs) => {
    const today = dayjs();
    const birth = dayjs(birthDate);
    let calculatedAge = today.year() - birth.year();
    const monthDiff = today.month() - birth.month();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.date() < birth.date())) {
      calculatedAge--;
    }
    
    return calculatedAge;
  };

  // 出生日期变化时自动计算年龄
  const handleBirthDateChange = (date: dayjs.Dayjs | null) => {
    if (date) {
      const calculatedAge = calculateAge(date);
      setAge(calculatedAge);
    } else {
      setAge(undefined);
    }
  };

  // 提交表单
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      const formData: CustomerProfileFormData = {
        user_id: userId,
        customer_avatar: values.customer_avatar,
        customer_phone: values.customer_phone,
        customer_name: values.customer_name,
        medical_history: values.medical_history,
        birth_date: values.birth_date.format('YYYY-MM-DD'),
        gender: values.gender,
        email: values.email,
        home_address: values.home_address,
        source_channel: values.source_channel
      };

      if (profile) {
        // 更新档案
        const response = await customerProfileService.updateCustomerProfile(profile.id, formData);
        if (response.success) {
          message.success('更新客户档案成功');
          onSuccess();
        }
      } else {
        // 创建档案
        const response = await customerProfileService.createCustomerProfile(formData);
        if (response.success) {
          message.success('创建客户档案成功');
          onSuccess();
        }
      }
    } catch (error: any) {
      if (error.errorFields) {
        message.error('请检查表单填写是否完整');
      } else {
        message.error(error.message || '操作失败');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <ConfigProvider locale={locale}>
      <Modal
        title={profile ? '编辑客户档案' : '创建客户档案'}
        open={visible}
        onCancel={onCancel}
        onOk={handleSubmit}
        confirmLoading={loading}
        width={800}
        destroyOnHidden
      >
        <Form
          form={form}
          layout="vertical"
        >
        <Row gutter={16}>
          <Col span={24}>
            <Form.Item
              label="客户头像"
              name="customer_avatar"
            >
              <ImageUpload />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              label="客户手机号"
              name="customer_phone"
              rules={[
                { required: true, message: '请输入客户手机号' },
                { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号' }
              ]}
            >
              <Input placeholder="请输入客户手机号" maxLength={11} />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="客户名字"
              name="customer_name"
              rules={[{ required: true, message: '请输入客户名字' }]}
            >
              <Input placeholder="请输入客户名字" maxLength={50} />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              label="出生日期"
              name="birth_date"
              rules={[{ required: true, message: '请选择出生日期' }]}
            >
              <DatePicker
                style={{ width: '100%' }}
                placeholder="请选择出生日期"
                onChange={handleBirthDateChange}
                disabledDate={(current) => current && current > dayjs().endOf('day')}
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label="年龄">
              <Input
                value={age !== undefined ? `${age} 岁` : ''}
                placeholder="根据出生日期自动计算"
                disabled
              />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              label="性别"
              name="gender"
              rules={[{ required: true, message: '请选择性别' }]}
            >
              <Select placeholder="请选择性别">
                <Option value="男">男</Option>
                <Option value="女">女</Option>
                <Option value="其他">其他</Option>
              </Select>
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="电子邮箱"
              name="email"
              rules={[
                { type: 'email', message: '请输入正确的邮箱格式' }
              ]}
            >
              <Input placeholder="请输入电子邮箱" maxLength={100} />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={24}>
            <Form.Item
              label="来源渠道"
              name="source_channel"
              rules={[{ required: true, message: '请选择来源渠道' }]}
            >
              <Select placeholder="请选择来源渠道">
                <Option value="会员推荐">会员推荐</Option>
                <Option value="直接到店">直接到店</Option>
                <Option value="商家推荐">商家推荐</Option>
                <Option value="朋友介绍">朋友介绍</Option>
                <Option value="直系亲属">直系亲属</Option>
                <Option value="优抚人员">优抚人员</Option>
              </Select>
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={24}>
            <Form.Item
              label="家庭住址"
              name="home_address"
            >
              <Input placeholder="请输入家庭住址" maxLength={500} />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={24}>
            <Form.Item
              label="就诊情况"
              name="medical_history"
            >
              <TextArea
                rows={4}
                placeholder="请输入就诊情况"
                maxLength={1000}
                showCount
              />
            </Form.Item>
          </Col>
        </Row>

        {profile && (
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item label="档案编号">
                <Input value={profile.profile_number} disabled />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="登记日期">
                <Input
                  value={profile.registration_date ? dayjs(profile.registration_date).format('YYYY-MM-DD HH:mm:ss') : ''}
                  disabled
                />
              </Form.Item>
            </Col>
          </Row>
        )}
      </Form>
    </Modal>
    </ConfigProvider>
  );
};

export default CustomerProfileModal;

