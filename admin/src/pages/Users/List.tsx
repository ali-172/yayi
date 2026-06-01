import React, { useState, useEffect } from 'react';
import { Table, Space, Popconfirm, message, Image, Tag, Card, Input, Button, Tooltip } from 'antd';
import { DeleteOutlined, SearchOutlined, CopyOutlined, FileTextOutlined, EyeOutlined } from '@ant-design/icons';
import type { User, CustomerProfile } from '../../types';
import * as userService from '../../services/user';
import * as customerProfileService from '../../services/customerProfile';
import CustomerProfileModal from '../../components/CustomerProfileModal';
import dayjs from 'dayjs';

const UserList: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [dataSource, setDataSource] = useState<User[]>([]);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });
  const [searchOpenid, setSearchOpenid] = useState('');
  const [profileModalVisible, setProfileModalVisible] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<number>(0);
  const [currentProfile, setCurrentProfile] = useState<CustomerProfile | null>(null);

  const fetchData = async (page = 1, pageSize = 10, openid?: string) => {
    try {
      setLoading(true);
      // 只获取role为'user'的用户
      const params: any = { page, pageSize, role: 'user' };
      if (openid) {
        params.openid = openid;
      }
      const response = await userService.getUserList(params);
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
        fetchData(pagination.current, pagination.pageSize, searchOpenid);
      }
    } catch (error: any) {
      message.error(error.message || '删除失败');
    }
  };

  const handleSearch = () => {
    setPagination({ ...pagination, current: 1 });
    fetchData(1, pagination.pageSize, searchOpenid);
  };

  const handleReset = () => {
    setSearchOpenid('');
    setPagination({ ...pagination, current: 1 });
    fetchData(1, pagination.pageSize, '');
  };

  const handleCopyOpenid = (openid: string) => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(openid).then(() => {
        message.success('OpenID已复制到剪贴板');
      }).catch(() => {
        message.error('复制失败');
      });
    } else {
      message.error('浏览器不支持复制功能');
    }
  };

  const formatOpenid = (openid: string) => {
    if (!openid) return '-';
    if (openid.length <= 16) return openid;
    return `${openid.substring(0, 8)}...${openid.substring(openid.length - 8)}`;
  };

  // 打开客户档案模态框（创建）
  const handleCreateProfile = (userId: number) => {
    setCurrentUserId(userId);
    setCurrentProfile(null);
    setProfileModalVisible(true);
  };

  // 打开客户档案模态框（查看/编辑）
  const handleViewProfile = async (userId: number, profileId: number) => {
    try {
      const response = await customerProfileService.getCustomerProfileDetail(profileId);
      if (response.success && response.data) {
        setCurrentUserId(userId);
        setCurrentProfile(response.data);
        setProfileModalVisible(true);
      }
    } catch (error: any) {
      message.error(error.message || '获取客户档案失败');
    }
  };

  // 关闭客户档案模态框
  const handleCloseProfileModal = () => {
    setProfileModalVisible(false);
    setCurrentUserId(0);
    setCurrentProfile(null);
  };

  // 客户档案操作成功回调
  const handleProfileSuccess = () => {
    setProfileModalVisible(false);
    setCurrentUserId(0);
    setCurrentProfile(null);
    fetchData(pagination.current, pagination.pageSize, searchOpenid);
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
        <div 
          style={{ 
            width: 50, 
            height: 50, 
            borderRadius: '50%', 
            overflow: 'hidden',
            backgroundColor: '#F1F5F9'
          }}
          dangerouslySetInnerHTML={{
            __html: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" width="50" height="50"><circle cx="100" cy="100" r="90" fill="#F1F5F9"/><path d="M100 40C75 40 55 55 50 80C50 80 60 110 100 110C140 110 150 80 150 80C145 55 125 40 100 40Z" fill="#1E293B"/><circle cx="100" cy="95" r="35" fill="#FFDBAC"/><circle cx="85" cy="90" r="4" fill="#1E293B"/><circle cx="115" cy="90" r="4" fill="#1E293B"/><path d="M90 105Q100 115 110 105" stroke="#1E293B" stroke-width="3" stroke-linecap="round"/><path d="M50 190Q100 140 150 190" fill="#3B82F6"/></svg>`
          }}
        />
      )
    },
    { 
      title: '昵称', 
      dataIndex: 'nickname', 
      key: 'nickname',
      render: (text: string) => text || '-'
    },
    { 
      title: '手机号', 
      dataIndex: 'phone', 
      key: 'phone',
      render: (text: string) => text || '-'
    },
    { 
      title: 'OpenID', 
      dataIndex: 'openid', 
      key: 'openid',
      width: 200,
      render: (text: string) => {
        if (!text) return '-';
        return (
          <Tooltip title={text}>
            <Space>
              <span style={{ cursor: 'pointer' }}>{formatOpenid(text)}</span>
              <CopyOutlined 
                style={{ cursor: 'pointer', color: '#1890ff' }}
                onClick={() => handleCopyOpenid(text)}
              />
            </Space>
          </Tooltip>
        );
      }
    },
    { 
      title: '用户来源', 
      key: 'source',
      width: 100,
      render: (_: any, record: User) => {
        if (record.openid) {
          return <Tag color="green">微信用户</Tag>;
        } else if (record.phone) {
          return <Tag color="blue">手机号</Tag>;
        } else {
          return <Tag>未知</Tag>;
        }
      }
    },
    { 
      title: '客户档案', 
      key: 'customer_profile',
      width: 100,
      render: (_: any, record: User) => {
        if (record.customer_profile) {
          return <Tag color="success">已绑定</Tag>;
        } else {
          return <Tag color="default">未绑定</Tag>;
        }
      }
    },
    { 
      title: '注册时间', 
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
          {record.customer_profile ? (
            <a onClick={() => handleViewProfile(record.id, record.customer_profile!.id)}>
              <EyeOutlined /> 查看档案
            </a>
          ) : (
            <a onClick={() => handleCreateProfile(record.id)}>
              <FileTextOutlined /> 客户建档
            </a>
          )}
          <Popconfirm
            title="确定要删除该用户吗？"
            description="删除后将无法恢复，该用户的所有数据都将被清除。"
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
      <Card title="用户管理" extra={<span style={{ fontSize: 14, fontWeight: 'normal', color: '#666' }}>共 {pagination.total} 位用户</span>}>
        <div style={{ marginBottom: 16 }}>
          <Space>
            <Input 
              placeholder="输入 OpenID 搜索" 
              value={searchOpenid}
              onChange={(e) => setSearchOpenid(e.target.value)}
              onPressEnter={handleSearch}
              style={{ width: 300 }}
              allowClear
            />
            <Button type="primary" icon={<SearchOutlined />} onClick={handleSearch}>
              搜索
            </Button>
            <Button onClick={handleReset}>
              重置
            </Button>
          </Space>
        </div>
        <Table
          loading={loading}
          dataSource={dataSource}
          columns={columns}
          rowKey="id"
          scroll={{ x: 1300 }}
          pagination={{
            ...pagination,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `共 ${total} 条记录`,
            onChange: (page, pageSize) => fetchData(page, pageSize, searchOpenid)
          }}
        />
      </Card>

      <CustomerProfileModal
        visible={profileModalVisible}
        userId={currentUserId}
        profile={currentProfile}
        onCancel={handleCloseProfileModal}
        onSuccess={handleProfileSuccess}
      />
    </>
  );
};

export default UserList;

