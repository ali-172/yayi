import React, { useState, useEffect } from 'react';
import { Table, Space, Popconfirm, message, Image, Card, Button, Tag } from 'antd';
import { DeleteOutlined, PlusOutlined, EditOutlined } from '@ant-design/icons';
import type { User, Store } from '../../types';
import * as userService from '../../services/user';
import ReceptionistModal from '../../components/ReceptionistModal';
import dayjs from 'dayjs';

const ReceptionistList: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [dataSource, setDataSource] = useState<User[]>([]);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });
  const [modalVisible, setModalVisible] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  const fetchData = async (page = 1, pageSize = 10) => {
    try {
      setLoading(true);
      // 只获取role为'receptionist'的用户
      const response = await userService.getUserList({ page, pageSize, role: 'receptionist' });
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
      const response = await userService.deleteUser(id);
      if (response.success) {
        message.success('删除成功');
        fetchData(pagination.current, pagination.pageSize);
      }
    } catch (error: any) {
      message.error(error.message || '删除失败');
    }
  };

  const handleEdit = (user: User) => {
    setCurrentUser(user);
    setModalVisible(true);
  };

  const handleCloseModal = () => {
    setModalVisible(false);
    setCurrentUser(null);
  };

  const handleSuccess = () => {
    setModalVisible(false);
    setCurrentUser(null);
    fetchData(pagination.current, pagination.pageSize);
  };

  const columns = [
    { 
      title: 'ID', 
      dataIndex: 'id', 
      key: 'id', 
      width: 80 
    },
    { 
      title: '头像', 
      dataIndex: 'avatar', 
      key: 'avatar',
      width: 80,
      render: (url: string) => url ? (
        <Image src={url} width={50} height={50} style={{ borderRadius: '50%' }} />
      ) : (
        <div style={{ 
          width: 50, 
          height: 50, 
          borderRadius: '50%', 
          backgroundColor: '#f0f0f0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#999',
          fontSize: 24
        }}>
          👔
        </div>
      )
    },
    { 
      title: '姓名', 
      dataIndex: 'nickname', 
      key: 'nickname',
      render: (text: string) => text || '-'
    },
    { 
      title: '用户名', 
      dataIndex: 'username', 
      key: 'username',
      render: (text: string) => text || '-'
    },
    { 
      title: '所属门店', 
      dataIndex: 'store', 
      key: 'store',
      render: (store: Store) => store ? (
        <Tag color="blue">{store.name}</Tag>
      ) : (
        <Tag color="default">未分配</Tag>
      )
    },
    { 
      title: '创建时间', 
      dataIndex: 'created_at', 
      key: 'created_at',
      width: 180,
      render: (text: string) => text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : '-'
    },
    {
      title: '操作',
      key: 'action',
      width: 180,
      fixed: 'right' as const,
      render: (_: any, record: User) => (
        <Space>
          <a onClick={() => handleEdit(record)}>
            <EditOutlined /> 编辑
          </a>
          <Popconfirm
            title="确定要删除该前台账号吗？"
            description="删除后将无法恢复"
            onConfirm={() => handleDelete(record.id)}
            okText="确定"
            cancelText="取消"
          >
            <a style={{ color: '#ff4d4f' }}>
              <DeleteOutlined /> 删除
            </a>
          </Popconfirm>
        </Space>
      )
    }
  ];

  return (
    <>
      <Card 
        title="前台账号管理" 
        extra={<span style={{ fontSize: 14, fontWeight: 'normal', color: '#666' }}>共 {pagination.total} 个前台账号</span>}
      >
        <Table
          loading={loading}
          dataSource={dataSource}
          columns={columns}
          rowKey="id"
          scroll={{ x: 1100 }}
          pagination={{
            ...pagination,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `共 ${total} 条记录`,
            onChange: (page, pageSize) => fetchData(page, pageSize)
          }}
        />
      </Card>

      <ReceptionistModal
        visible={modalVisible}
        user={currentUser}
        onCancel={handleCloseModal}
        onSuccess={handleSuccess}
      />
    </>
  );
};

export default ReceptionistList;

