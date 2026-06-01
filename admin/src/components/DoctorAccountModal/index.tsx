import React, { useState, useEffect } from 'react';
import { Modal, Form, Input, Button, Space, message, Popconfirm, Alert } from 'antd';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import type { User } from '../../types';
import * as doctorService from '../../services/doctor';

interface DoctorAccountModalProps {
  visible: boolean;
  doctorId: number;
  doctorName: string;
  onSuccess: () => void;
  onCancel: () => void;
}

type ModalMode = 'create' | 'update' | 'view';

const DoctorAccountModal: React.FC<DoctorAccountModalProps> = ({
  visible,
  doctorId,
  doctorName,
  onSuccess,
  onCancel
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [accountInfo, setAccountInfo] = useState<User | null>(null);
  const [modalMode, setModalMode] = useState<ModalMode>('view');
  const [fetchingAccount, setFetchingAccount] = useState(false);

  // 当弹窗打开时，查询是否已有账号
  useEffect(() => {
    if (visible) {
      fetchAccountInfo();
    } else {
      // 关闭时重置状态
      setAccountInfo(null);
      setModalMode('view');
      form.resetFields();
    }
  }, [visible, doctorId]);

  // 查询医师账号信息
  const fetchAccountInfo = async () => {
    try {
      setFetchingAccount(true);
      const response = await doctorService.getDoctorAccount(doctorId);
      if (response.success && response.data) {
        setAccountInfo(response.data);
        setModalMode('view');
      }
    } catch (error: any) {
      // 如果返回404，说明未配置账号，进入创建模式
      if (error.message?.includes('尚未配置') || error.response?.status === 404) {
        setAccountInfo(null);
        setModalMode('create');
      } else {
        message.error(error.message || '获取账号信息失败');
      }
    } finally {
      setFetchingAccount(false);
    }
  };

  // 创建账号
  const handleCreateAccount = async (values: any) => {
    try {
      setLoading(true);
      const response = await doctorService.createDoctorAccount(doctorId, {
        username: values.username,
        password: values.password
      });
      
      if (response.success) {
        message.success('创建账号成功');
        form.resetFields();
        onSuccess();
      }
    } catch (error: any) {
      message.error(error.message || '创建账号失败');
    } finally {
      setLoading(false);
    }
  };

  // 修改密码
  const handleUpdatePassword = async (values: any) => {
    try {
      setLoading(true);
      const response = await doctorService.updateDoctorAccountPassword(doctorId, {
        password: values.password,
        newPassword: values.newPassword
      });
      
      if (response.success) {
        message.success('修改密码成功');
        form.resetFields();
        setModalMode('view');
      }
    } catch (error: any) {
      message.error(error.message || '修改密码失败');
    } finally {
      setLoading(false);
    }
  };

  // 删除账号
  const handleDeleteAccount = async () => {
    try {
      setLoading(true);
      const response = await doctorService.deleteDoctorAccount(doctorId);
      
      if (response.success) {
        message.success('删除账号成功');
        onSuccess();
      }
    } catch (error: any) {
      message.error(error.message || '删除账号失败');
    } finally {
      setLoading(false);
    }
  };

  // 提交表单
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      
      if (modalMode === 'create') {
        await handleCreateAccount(values);
      } else if (modalMode === 'update') {
        await handleUpdatePassword(values);
      }
    } catch (error) {
      // 表单验证失败
    }
  };

  // 渲染查看模式
  const renderViewMode = () => {
    if (!accountInfo) return null;

    return (
      <div>
        <Alert
          message="账号信息"
          description={
            <div style={{ marginTop: 8 }}>
              <p><strong>用户名：</strong>{accountInfo.username}</p>
              <p><strong>角色：</strong>医师</p>
              <p style={{ marginBottom: 0 }}><strong>状态：</strong>已配置</p>
            </div>
          }
          type="success"
          showIcon
        />
        <div style={{ marginTop: 16, textAlign: 'center' }}>
          <Space>
            <Button onClick={() => setModalMode('update')}>
              修改密码
            </Button>
            <Popconfirm
              title="确定要删除该医师的登录账号吗？"
              description="删除后医师将无法登录系统"
              onConfirm={handleDeleteAccount}
              okText="确定"
              cancelText="取消"
            >
              <Button danger loading={loading}>
                删除账号
              </Button>
            </Popconfirm>
          </Space>
        </div>
      </div>
    );
  };

  // 渲染创建表单
  const renderCreateForm = () => {
    return (
      <Form
        form={form}
        layout="vertical"
        onFinish={handleCreateAccount}
      >
        <Alert
          message="该医师尚未配置登录账号"
          description="请为该医师创建登录账号，创建后医师可使用账号密码登录系统"
          type="info"
          showIcon
          style={{ marginBottom: 16 }}
        />
        
        <Form.Item
          label="用户名"
          name="username"
          rules={[
            { required: true, message: '请输入用户名' },
            { min: 3, max: 20, message: '用户名长度为3-20个字符' },
            { pattern: /^[a-zA-Z0-9_]+$/, message: '用户名只能包含字母、数字和下划线' }
          ]}
        >
          <Input 
            prefix={<UserOutlined />} 
            placeholder="请输入用户名" 
            autoComplete="off"
          />
        </Form.Item>

        <Form.Item
          label="密码"
          name="password"
          rules={[
            { required: true, message: '请输入密码' },
            { min: 6, max: 20, message: '密码长度为6-20个字符' }
          ]}
        >
          <Input.Password 
            prefix={<LockOutlined />} 
            placeholder="请输入密码" 
            autoComplete="new-password"
          />
        </Form.Item>

        <Form.Item
          label="确认密码"
          name="confirmPassword"
          dependencies={['password']}
          rules={[
            { required: true, message: '请确认密码' },
            ({ getFieldValue }) => ({
              validator(_, value) {
                if (!value || getFieldValue('password') === value) {
                  return Promise.resolve();
                }
                return Promise.reject(new Error('两次输入的密码不一致'));
              }
            })
          ]}
        >
          <Input.Password 
            prefix={<LockOutlined />} 
            placeholder="请再次输入密码" 
            autoComplete="new-password"
          />
        </Form.Item>
      </Form>
    );
  };

  // 渲染修改密码表单
  const renderUpdateForm = () => {
    return (
      <Form
        form={form}
        layout="vertical"
        onFinish={handleUpdatePassword}
      >
        <Alert
          message={`正在为 ${accountInfo?.username} 修改密码`}
          type="warning"
          showIcon
          style={{ marginBottom: 16 }}
        />
        
        <Form.Item
          label="旧密码"
          name="password"
          rules={[
            { required: true, message: '请输入旧密码' }
          ]}
        >
          <Input.Password 
            prefix={<LockOutlined />} 
            placeholder="请输入旧密码" 
            autoComplete="off"
          />
        </Form.Item>

        <Form.Item
          label="新密码"
          name="newPassword"
          rules={[
            { required: true, message: '请输入新密码' },
            { min: 6, max: 20, message: '密码长度为6-20个字符' }
          ]}
        >
          <Input.Password 
            prefix={<LockOutlined />} 
            placeholder="请输入新密码" 
            autoComplete="new-password"
          />
        </Form.Item>

        <Form.Item
          label="确认新密码"
          name="confirmNewPassword"
          dependencies={['newPassword']}
          rules={[
            { required: true, message: '请确认新密码' },
            ({ getFieldValue }) => ({
              validator(_, value) {
                if (!value || getFieldValue('newPassword') === value) {
                  return Promise.resolve();
                }
                return Promise.reject(new Error('两次输入的密码不一致'));
              }
            })
          ]}
        >
          <Input.Password 
            prefix={<LockOutlined />} 
            placeholder="请再次输入新密码" 
            autoComplete="new-password"
          />
        </Form.Item>
      </Form>
    );
  };

  // 渲染弹窗底部按钮
  const renderFooter = () => {
    if (modalMode === 'view') {
      return (
        <Button onClick={onCancel}>关闭</Button>
      );
    }

    return (
      <Space>
        <Button onClick={() => {
          if (modalMode === 'update') {
            setModalMode('view');
            form.resetFields();
          } else {
            onCancel();
          }
        }}>
          取消
        </Button>
        <Button type="primary" loading={loading} onClick={handleSubmit}>
          {modalMode === 'create' ? '创建账号' : '修改密码'}
        </Button>
      </Space>
    );
  };

  return (
    <Modal
      title={`配置登录账号 - ${doctorName}`}
      open={visible}
      onCancel={onCancel}
      footer={renderFooter()}
      width={500}
      destroyOnClose
    >
      {fetchingAccount ? (
        <div style={{ textAlign: 'center', padding: '20px 0' }}>
          加载中...
        </div>
      ) : (
        <>
          {modalMode === 'view' && renderViewMode()}
          {modalMode === 'create' && renderCreateForm()}
          {modalMode === 'update' && renderUpdateForm()}
        </>
      )}
    </Modal>
  );
};

export default DoctorAccountModal;

