import React, { useState, useEffect } from 'react';
import { Table, Button, Space, Popconfirm, message, Image, Tag } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import type { Activity } from '../../types';
import * as activityService from '../../services/activity';

const ActivityList: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [dataSource, setDataSource] = useState<Activity[]>([]);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });
  const navigate = useNavigate();

  const fetchData = async (page = 1, pageSize = 10) => {
    try {
      setLoading(true);
      const response = await activityService.getActivityList({ page, pageSize });
      if (response.success && response.data) {
        setDataSource(response.data.list);
        setPagination({
          current: response.data.page,
          pageSize: response.data.pageSize,
          total: response.data.total
        });
      }
    } catch (error: any) {
      message.error(error.message || '获取数据失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDelete = async (id: number) => {
    try {
      const response = await activityService.deleteActivity(id);
      if (response.success) {
        message.success('删除成功');
        fetchData(pagination.current, pagination.pageSize);
      }
    } catch (error: any) {
      message.error(error.message || '删除失败');
    }
  };

  const columns = [
    { title: 'ID', dataIndex: 'id', key: 'id', width: 80 },
    { 
      title: '图片', 
      dataIndex: 'image_url', 
      key: 'image_url',
      width: 120,
      render: (url: string) => <Image src={url} width={80} />
    },
    { title: '活动名称', dataIndex: 'title', key: 'title' },
    { title: '描述', dataIndex: 'description', key: 'description' },
    { title: '排序', dataIndex: 'sort_order', key: 'sort_order', width: 80 },
    {
      title: '关联服务',
      dataIndex: 'services',
      key: 'services',
      width: 200,
      render: (services: any[]) =>
        services && services.length > 0 ? (
          <Space wrap>
            {services.map((s: any) => (
              <Tag color="blue" key={s.id}>
                {s.name}
              </Tag>
            ))}
          </Space>
        ) : (
          <span style={{ color: '#999' }}>未关联</span>
        )
    },
    { 
      title: '状态', 
      dataIndex: 'status', 
      key: 'status',
      width: 100,
      render: (status: string) => (
        <Tag color={status === 'active' ? 'green' : 'red'}>
          {status === 'active' ? '启用' : '禁用'}
        </Tag>
      )
    },
    {
      title: '操作',
      key: 'action',
      width: 150,
      render: (_: any, record: Activity) => (
        <Space>
          <Button 
            type="link" 
            size="small" 
            icon={<EditOutlined />}
            onClick={() => navigate(`/activities/${record.id}/edit`)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确定要删除吗？"
            onConfirm={() => handleDelete(record.id)}
            okText="确定"
            cancelText="取消"
          >
            <Button type="link" size="small" danger icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      )
    }
  ];

  return (
    <div>
      <div style={{ marginBottom: 16 }}>
        <Button 
          type="primary" 
          icon={<PlusOutlined />}
          onClick={() => navigate('/activities/create')}
        >
          创建活动
        </Button>
      </div>
      <Table
        loading={loading}
        dataSource={dataSource}
        columns={columns}
        rowKey="id"
        pagination={{
          ...pagination,
          onChange: (page, pageSize) => fetchData(page, pageSize)
        }}
      />
    </div>
  );
};

export default ActivityList;

