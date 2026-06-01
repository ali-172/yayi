import React, { useState, useEffect } from 'react';
import { Card, Table, Button, Modal, Form, Input, InputNumber, Switch, message, Popconfirm, Space } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { getTeethAbnormalReasonList, createTeethAbnormalReason, updateTeethAbnormalReason, deleteTeethAbnormalReason } from '../../services/teethAbnormalReason';
import type { TeethAbnormalReason } from '../../types';

const TeethSettings: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [reasons, setReasons] = useState<TeethAbnormalReason[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingReason, setEditingReason] = useState<TeethAbnormalReason | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [form] = Form.useForm();

  const loadReasons = async () => {
    setLoading(true);
    try {
      const res: any = await getTeethAbnormalReasonList();
      if (res.success) {
        setReasons(res.data);
      }
    } catch (error: any) {
      message.error(error.message || '加载数据失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReasons();
  }, []);

  const handleAdd = () => {
    setEditingReason(null);
    form.resetFields();
    form.setFieldsValue({ sort_order: 0, is_enabled: true });
    setModalVisible(true);
  };

  const handleEdit = (record: TeethAbnormalReason) => {
    setEditingReason(record);
    form.setFieldsValue(record);
    setModalVisible(true);
  };

  const handleDelete = async (id: number) => {
    try {
      const res: any = await deleteTeethAbnormalReason(id);
      if (res.success) {
        message.success('删除成功');
        loadReasons();
      }
    } catch (error: any) {
      message.error(error.message || '删除失败');
    }
  };

  const handleSubmit = async (values: any) => {
    setSubmitting(true);
    try {
      if (editingReason) {
        const res: any = await updateTeethAbnormalReason(editingReason.id, values);
        if (res.success) {
          message.success('更新成功');
          setModalVisible(false);
          loadReasons();
        }
      } else {
        const res: any = await createTeethAbnormalReason(values);
        if (res.success) {
          message.success('创建成功');
          setModalVisible(false);
          loadReasons();
        }
      }
    } catch (error: any) {
      message.error(error.message || '操作失败');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleEnabled = async (record: TeethAbnormalReason) => {
    try {
      const res: any = await updateTeethAbnormalReason(record.id, {
        is_enabled: !record.is_enabled
      });
      if (res.success) {
        message.success(record.is_enabled ? '已禁用' : '已启用');
        loadReasons();
      }
    } catch (error: any) {
      message.error(error.message || '操作失败');
    }
  };

  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 80
    },
    {
      title: '异常原因名称',
      dataIndex: 'name',
      key: 'name'
    },
    {
      title: '排序',
      dataIndex: 'sort_order',
      key: 'sort_order',
      width: 100
    },
    {
      title: '状态',
      dataIndex: 'is_enabled',
      key: 'is_enabled',
      width: 100,
      render: (enabled: boolean, record: TeethAbnormalReason) => (
        <Switch 
          checked={enabled} 
          onChange={() => handleToggleEnabled(record)}
          checkedChildren="启用"
          unCheckedChildren="禁用"
        />
      )
    },
    {
      title: '操作',
      key: 'action',
      width: 150,
      render: (_: any, record: TeethAbnormalReason) => (
        <Space>
          <Button 
            type="link" 
            icon={<EditOutlined />} 
            onClick={() => handleEdit(record)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确定要删除这个异常原因吗？"
            onConfirm={() => handleDelete(record.id)}
            okText="确定"
            cancelText="取消"
          >
            <Button type="link" danger icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      )
    }
  ];

  return (
    <div>
      <Card 
        title="牙齿异常原因配置" 
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
            添加异常原因
          </Button>
        }
      >
        <p style={{ color: '#999', marginBottom: 16 }}>
          配置检查报告中牙齿标记为异常时可选择的原因选项，医师端会按排序顺序显示启用的选项。
        </p>
        <Table
          columns={columns}
          dataSource={reasons}
          rowKey="id"
          loading={loading}
          pagination={false}
        />
      </Card>

      <Modal
        title={editingReason ? '编辑异常原因' : '添加异常原因'}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
        destroyOnClose
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
        >
          <Form.Item
            name="name"
            label="异常原因名称"
            rules={[{ required: true, message: '请输入异常原因名称' }]}
          >
            <Input placeholder="如：智齿、缺损、义齿等" maxLength={50} />
          </Form.Item>
          <Form.Item
            name="sort_order"
            label="排序"
            rules={[{ required: true, message: '请输入排序值' }]}
          >
            <InputNumber min={0} style={{ width: '100%' }} placeholder="数字越小越靠前" />
          </Form.Item>
          <Form.Item
            name="is_enabled"
            label="是否启用"
            valuePropName="checked"
          >
            <Switch checkedChildren="启用" unCheckedChildren="禁用" />
          </Form.Item>
          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button onClick={() => setModalVisible(false)}>取消</Button>
              <Button type="primary" htmlType="submit" loading={submitting}>
                {editingReason ? '更新' : '创建'}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default TeethSettings;
