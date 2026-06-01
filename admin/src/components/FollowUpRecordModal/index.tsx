import React, { useState, useEffect } from 'react';
import { Modal, Form, Input, DatePicker, Button, Timeline, Card, Space, Popconfirm, message, Empty, ConfigProvider } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, HistoryOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import 'dayjs/locale/zh-cn';
import locale from 'antd/locale/zh_CN';
import type { CustomerProfile, FollowUpRecord } from '../../types';
import * as followUpRecordService from '../../services/followUpRecord';

// 设置 dayjs 为中文
dayjs.locale('zh-cn');

const { TextArea } = Input;

interface FollowUpRecordModalProps {
  visible: boolean;
  profile: CustomerProfile;
  onCancel: () => void;
}

const FollowUpRecordModal: React.FC<FollowUpRecordModalProps> = ({
  visible,
  profile,
  onCancel
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [records, setRecords] = useState<FollowUpRecord[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingRecord, setEditingRecord] = useState<FollowUpRecord | null>(null);

  // 获取跟进记录列表
  const fetchRecords = async () => {
    try {
      setLoading(true);
      const response = await followUpRecordService.getFollowUpRecordsByProfileId(profile.id);
      if (response.success && response.data) {
        setRecords(response.data);
      }
    } catch (error: any) {
      message.error(error.message || '获取跟进记录失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (visible) {
      fetchRecords();
      setShowAddForm(false);
      setEditingRecord(null);
      form.resetFields();
    }
  }, [visible, profile.id]);

  // 显示添加表单
  const handleShowAddForm = () => {
    setEditingRecord(null);
    form.resetFields();
    form.setFieldsValue({
      follow_up_date: dayjs(),
      follower_name: '系统管理员' // 默认值，实际应用中应该是当前登录用户
    });
    setShowAddForm(true);
  };

  // 显示编辑表单
  const handleShowEditForm = (record: FollowUpRecord) => {
    setEditingRecord(record);
    form.setFieldsValue({
      follow_up_date: dayjs(record.follow_up_date),
      follower_name: record.follower_name,
      content: record.content
    });
    setShowAddForm(true);
  };

  // 取消添加/编辑
  const handleCancelForm = () => {
    setShowAddForm(false);
    setEditingRecord(null);
    form.resetFields();
  };

  // 提交表单
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      const formData = {
        customer_profile_id: profile.id,
        follow_up_date: values.follow_up_date.format('YYYY-MM-DD HH:mm:ss'),
        follower_name: values.follower_name,
        content: values.content
      };

      if (editingRecord) {
        // 更新记录
        const response = await followUpRecordService.updateFollowUpRecord(editingRecord.id, formData);
        if (response.success) {
          message.success('更新跟进记录成功');
          handleCancelForm();
          fetchRecords();
        }
      } else {
        // 创建记录
        const response = await followUpRecordService.createFollowUpRecord(formData);
        if (response.success) {
          message.success('添加跟进记录成功');
          handleCancelForm();
          fetchRecords();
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

  // 删除记录
  const handleDelete = async (id: number) => {
    try {
      setLoading(true);
      const response = await followUpRecordService.deleteFollowUpRecord(id);
      if (response.success) {
        message.success('删除跟进记录成功');
        fetchRecords();
      }
    } catch (error: any) {
      message.error(error.message || '删除失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ConfigProvider locale={locale}>
      <Modal
        title={
          <Space>
            <HistoryOutlined />
            <span>跟进记录</span>
          </Space>
        }
        open={visible}
        onCancel={onCancel}
        footer={null}
        width={900}
        destroyOnClose
      >
        {/* 客户信息卡片 */}
        <Card 
          size="small" 
          style={{ marginBottom: 16, backgroundColor: '#f5f5f5' }}
        >
          <Space size="large">
            <div>
              <strong>档案编号：</strong>{profile.profile_number}
            </div>
            <div>
              <strong>客户姓名：</strong>{profile.customer_name}
            </div>
            <div>
              <strong>手机号：</strong>{profile.customer_phone}
            </div>
          </Space>
        </Card>

        {/* 添加按钮 */}
        {!showAddForm && (
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleShowAddForm}
            style={{ marginBottom: 16 }}
            block
          >
            添加跟进记录
          </Button>
        )}

        {/* 添加/编辑表单 */}
        {showAddForm && (
          <Card 
            size="small" 
            title={editingRecord ? '编辑跟进记录' : '添加跟进记录'}
            style={{ marginBottom: 16 }}
            extra={
              <Button size="small" onClick={handleCancelForm}>
                取消
              </Button>
            }
          >
            <Form
              form={form}
              layout="vertical"
            >
              <Form.Item
                label="跟进日期"
                name="follow_up_date"
                rules={[{ required: true, message: '请选择跟进日期' }]}
              >
                <DatePicker
                  showTime
                  style={{ width: '100%' }}
                  placeholder="请选择跟进日期"
                  format="YYYY-MM-DD HH:mm:ss"
                />
              </Form.Item>

              <Form.Item
                label="跟进人"
                name="follower_name"
                rules={[{ required: true, message: '请输入跟进人姓名' }]}
              >
                <Input placeholder="请输入跟进人姓名" maxLength={50} />
              </Form.Item>

              <Form.Item
                label="跟进内容"
                name="content"
                rules={[{ required: true, message: '请输入跟进内容' }]}
              >
                <TextArea
                  rows={4}
                  placeholder="请输入跟进内容"
                  maxLength={1000}
                  showCount
                />
              </Form.Item>

              <Form.Item>
                <Button
                  type="primary"
                  onClick={handleSubmit}
                  loading={loading}
                  block
                >
                  {editingRecord ? '保存' : '添加'}
                </Button>
              </Form.Item>
            </Form>
          </Card>
        )}

        {/* 跟进记录时间线 */}
        <div style={{ maxHeight: 500, overflowY: 'auto', paddingRight: 8 }}>
          {records.length === 0 ? (
            <Empty
              description="暂无跟进记录"
              image={Empty.PRESENTED_IMAGE_SIMPLE}
            />
          ) : (
            <Timeline
              items={records.map((record) => ({
                children: (
                  <Card 
                    size="small"
                    style={{ marginBottom: 8 }}
                    extra={
                      !record.is_initial && (
                        <Space>
                          <Button
                            type="link"
                            size="small"
                            icon={<EditOutlined />}
                            onClick={() => handleShowEditForm(record)}
                          >
                            编辑
                          </Button>
                          <Popconfirm
                            title="确定要删除这条跟进记录吗？"
                            onConfirm={() => handleDelete(record.id)}
                            okText="确定"
                            cancelText="取消"
                          >
                            <Button
                              type="link"
                              size="small"
                              danger
                              icon={<DeleteOutlined />}
                            >
                              删除
                            </Button>
                          </Popconfirm>
                        </Space>
                      )
                    }
                  >
                    <div style={{ marginBottom: 8 }}>
                      <Space>
                        <strong style={{ color: '#1890ff' }}>
                          {dayjs(record.follow_up_date).format('YYYY-MM-DD HH:mm:ss')}
                        </strong>
                        <span style={{ color: '#666' }}>
                          跟进人：{record.follower_name}
                        </span>
                        {record.is_initial && (
                          <span style={{ 
                            color: '#52c41a', 
                            fontSize: 12,
                            backgroundColor: '#f6ffed',
                            border: '1px solid #b7eb8f',
                            padding: '0 8px',
                            borderRadius: 2
                          }}>
                            初始记录
                          </span>
                        )}
                      </Space>
                    </div>
                    <div style={{ 
                      whiteSpace: 'pre-wrap', 
                      wordBreak: 'break-word',
                      color: '#333',
                      lineHeight: 1.6
                    }}>
                      {record.content}
                    </div>
                  </Card>
                ),
                color: record.is_initial ? 'green' : 'blue'
              }))}
            />
          )}
        </div>
      </Modal>
    </ConfigProvider>
  );
};

export default FollowUpRecordModal;

