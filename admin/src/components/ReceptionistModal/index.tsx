import React, { useState, useEffect } from 'react';
import { Modal, Form, Input, message } from 'antd';
import ImageUpload from '../ImageUpload';
import type { User } from '../../types';
import * as userService from '../../services/user';

interface ReceptionistModalProps {
  visible: boolean;
  user: User | null;
  onCancel: () => void;
  onSuccess: () => void;
}

const ReceptionistModal: React.FC<ReceptionistModalProps> = ({
  visible,
  user,
  onCancel,
  onSuccess
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible && user) {
      form.setFieldsValue({
        nickname: user.nickname || '',
        avatar: user.avatar || ''
      });
    } else {
      form.resetFields();
    }
  }, [visible, user, form]);

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      if (user) {
        const response = await userService.updateUser(user.id, {
          nickname: values.nickname,
          avatar: values.avatar
        });

        if (response.success) {
          message.success('更新成功');
          onSuccess();
        }
      }
    } catch (error: any) {
      if (error.errorFields) {
        // 表单验证错误
        return;
      }
      message.error(error.message || '操作失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      title="编辑前台账号信息"
      open={visible}
      onCancel={onCancel}
      onOk={handleSubmit}
      confirmLoading={loading}
      width={600}
      destroyOnClose
    >
      <Form
        form={form}
        layout="vertical"
        preserve={false}
      >
        <Form.Item
          label="姓名"
          name="nickname"
          rules={[{ required: true, message: '请输入姓名' }]}
        >
          <Input placeholder="请输入姓名" />
        </Form.Item>

        <Form.Item
          label="头像"
          name="avatar"
        >
          <ImageUpload />
        </Form.Item>

        {user && (
          <Form.Item label="用户名">
            <Input value={user.username} disabled />
          </Form.Item>
        )}

        {user?.store && (
          <Form.Item label="所属门店">
            <Input value={user.store.name} disabled />
          </Form.Item>
        )}
      </Form>
    </Modal>
  );
};

export default ReceptionistModal;

