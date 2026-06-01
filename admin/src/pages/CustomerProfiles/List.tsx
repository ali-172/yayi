import React, { useState, useEffect } from 'react';
import { Table, Space, Popconfirm, message, Image, Tag, Card, Input, Button } from 'antd';
import { DeleteOutlined, SearchOutlined, EyeOutlined, HistoryOutlined } from '@ant-design/icons';
import type { CustomerProfile } from '../../types';
import * as customerProfileService from '../../services/customerProfile';
import CustomerProfileModal from '../../components/CustomerProfileModal';
import FollowUpRecordModal from '../../components/FollowUpRecordModal';
import dayjs from 'dayjs';

const CustomerProfileList: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [dataSource, setDataSource] = useState<CustomerProfile[]>([]);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });
  const [searchText, setSearchText] = useState('');
  const [profileModalVisible, setProfileModalVisible] = useState(false);
  const [selectedProfile, setSelectedProfile] = useState<CustomerProfile | null>(null);
  const [followUpModalVisible, setFollowUpModalVisible] = useState(false);
  const [followUpProfile, setFollowUpProfile] = useState<CustomerProfile | null>(null);

  const fetchData = async (page = 1, pageSize = 10, search?: string) => {
    try {
      setLoading(true);
      const params: any = { page, pageSize };
      if (search) {
        params.search = search;
      }
      const response = await customerProfileService.getCustomerProfileList(params);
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
      const response = await customerProfileService.deleteCustomerProfile(id);
      if (response.success) {
        message.success('删除成功');
        fetchData(pagination.current, pagination.pageSize, searchText);
      }
    } catch (error: any) {
      message.error(error.message || '删除失败');
    }
  };

  const handleSearch = () => {
    setPagination({ ...pagination, current: 1 });
    fetchData(1, pagination.pageSize, searchText);
  };

  const handleReset = () => {
    setSearchText('');
    setPagination({ ...pagination, current: 1 });
    fetchData(1, pagination.pageSize, '');
  };

  const handleViewProfile = async (profileId: number) => {
    try {
      const response = await customerProfileService.getCustomerProfileDetail(profileId);
      if (response.success && response.data) {
        setSelectedProfile(response.data);
        setProfileModalVisible(true);
      }
    } catch (error: any) {
      message.error(error.message || '获取客户档案失败');
    }
  };

  const handleCloseProfileModal = () => {
    setProfileModalVisible(false);
    setSelectedProfile(null);
  };

  const handleProfileSuccess = () => {
    setProfileModalVisible(false);
    setSelectedProfile(null);
    fetchData(pagination.current, pagination.pageSize, searchText);
  };

  const handleOpenFollowUpModal = (profile: CustomerProfile) => {
    setFollowUpProfile(profile);
    setFollowUpModalVisible(true);
  };

  const handleCloseFollowUpModal = () => {
    setFollowUpModalVisible(false);
    setFollowUpProfile(null);
  };

  const getGenderColor = (gender: string) => {
    switch (gender) {
      case '男': return 'blue';
      case '女': return 'pink';
      default: return 'default';
    }
  };

  const getSourceChannelColor = (channel: string) => {
    const colorMap: Record<string, string> = {
      '会员推荐': 'gold',
      '直接到店': 'green',
      '商家推荐': 'blue',
      '朋友介绍': 'purple',
      '直系亲属': 'orange',
      '优抚人员': 'red'
    };
    return colorMap[channel] || 'default';
  };

  const columns = [
    { 
      title: 'ID', 
      dataIndex: 'id', 
      key: 'id', 
      width: 70 
    },
    {
      title: '档案编号',
      dataIndex: 'profile_number',
      key: 'profile_number',
      width: 150
    },
    { 
      title: '客户头像', 
      dataIndex: 'customer_avatar', 
      key: 'customer_avatar',
      width: 100,
      render: (url: string) => url ? (
        <Image src={url} width={50} height={50} style={{ borderRadius: '50%', objectFit: 'cover' }} />
      ) : (
        <div style={{ 
          width: 50, 
          height: 50, 
          borderRadius: '50%', 
          backgroundColor: '#f0f0f0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#999'
        }}>
          无
        </div>
      )
    },
    { 
      title: '客户名字', 
      dataIndex: 'customer_name', 
      key: 'customer_name',
      width: 120
    },
    { 
      title: '手机号', 
      dataIndex: 'customer_phone', 
      key: 'customer_phone',
      width: 130
    },
    { 
      title: '性别', 
      dataIndex: 'gender', 
      key: 'gender',
      width: 80,
      render: (gender: string) => (
        <Tag color={getGenderColor(gender)}>{gender}</Tag>
      )
    },
    { 
      title: '年龄', 
      dataIndex: 'age', 
      key: 'age',
      width: 80,
      render: (age: number) => age !== null && age !== undefined ? `${age} 岁` : '-'
    },
    { 
      title: '来源渠道', 
      dataIndex: 'source_channel', 
      key: 'source_channel',
      width: 120,
      render: (channel: string) => (
        <Tag color={getSourceChannelColor(channel)}>{channel}</Tag>
      )
    },
    { 
      title: '登记日期', 
      dataIndex: 'registration_date', 
      key: 'registration_date',
      width: 180,
      render: (text: string) => text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : '-'
    },
    {
      title: '操作',
      key: 'action',
      width: 250,
      fixed: 'right' as const,
      render: (_: any, record: CustomerProfile) => (
        <Space>
          <Button
            type="link"
            size="small"
            icon={<EyeOutlined />}
            onClick={() => handleViewProfile(record.id)}
          >
            查看/编辑
          </Button>
          <Button
            type="link"
            size="small"
            icon={<HistoryOutlined />}
            onClick={() => handleOpenFollowUpModal(record)}
          >
            跟进记录
          </Button>
          <Popconfirm
            title="确定要删除该客户档案吗？"
            description="删除后将无法恢复。"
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
    <>
      <Card 
        title="客户管理" 
        extra={
          <span style={{ fontSize: 14, fontWeight: 'normal', color: '#666' }}>
            共 {pagination.total} 位客户
          </span>
        }
      >
        <div style={{ marginBottom: 16 }}>
          <Space>
            <Input 
              placeholder="输入客户名字、手机号或档案编号搜索" 
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              onPressEnter={handleSearch}
              style={{ width: 350 }}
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
          scroll={{ x: 1400 }}
          pagination={{
            ...pagination,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `共 ${total} 条记录`,
            onChange: (page, pageSize) => fetchData(page, pageSize, searchText)
          }}
        />
      </Card>

      {selectedProfile && (
        <CustomerProfileModal
          visible={profileModalVisible}
          userId={selectedProfile.user_id}
          profile={selectedProfile}
          onCancel={handleCloseProfileModal}
          onSuccess={handleProfileSuccess}
        />
      )}

      {followUpProfile && (
        <FollowUpRecordModal
          visible={followUpModalVisible}
          profile={followUpProfile}
          onCancel={handleCloseFollowUpModal}
        />
      )}
    </>
  );
};

export default CustomerProfileList;

