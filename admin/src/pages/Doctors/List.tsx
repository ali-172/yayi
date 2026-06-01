import React, { useState, useEffect } from 'react';
import { Table, Button, Space, Popconfirm, message, Image, Tag } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, KeyOutlined, ToolOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import type { Doctor } from '../../types';
import * as doctorService from '../../services/doctor';
import DoctorAccountModal from '../../components/DoctorAccountModal';
import DoctorServiceModal from '../../components/DoctorServiceModal';

const DoctorList: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [dataSource, setDataSource] = useState<Doctor[]>([]);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });
  const [accountModalVisible, setAccountModalVisible] = useState(false);
  const [serviceModalVisible, setServiceModalVisible] = useState(false);
  const [selectedDoctorId, setSelectedDoctorId] = useState<number>(0);
  const [selectedDoctorName, setSelectedDoctorName] = useState<string>('');
  const navigate = useNavigate();

  const fetchData = async (page = 1, pageSize = 10) => {
    try {
      setLoading(true);
      const response = await doctorService.getDoctorList({ page, pageSize });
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
      const response = await doctorService.deleteDoctor(id);
      if (response.success) {
        message.success('删除成功');
        fetchData(pagination.current, pagination.pageSize);
      }
    } catch (error: any) {
      message.error(error.message || '删除失败');
    }
  };

  const handleConfigAccount = (doctor: Doctor) => {
    setSelectedDoctorId(doctor.id);
    setSelectedDoctorName(doctor.name);
    setAccountModalVisible(true);
  };

  const handleAccountModalSuccess = () => {
    setAccountModalVisible(false);
    fetchData(pagination.current, pagination.pageSize);
  };

  const handleConfigService = (doctor: Doctor) => {
    setSelectedDoctorId(doctor.id);
    setSelectedDoctorName(doctor.name);
    setServiceModalVisible(true);
  };

  const handleServiceModalSuccess = () => {
    setServiceModalVisible(false);
    fetchData(pagination.current, pagination.pageSize);
  };

  const columns = [
    { title: 'ID', dataIndex: 'id', key: 'id', width: 80 },
    { 
      title: '头像', 
      dataIndex: 'image_url', 
      key: 'image_url',
      width: 100,
      render: (url: string) => url && <Image src={url} width={60} />
    },
    { title: '姓名', dataIndex: 'name', key: 'name' },
    { 
      title: '所属门店', 
      dataIndex: 'store', 
      key: 'store',
      render: (store: any) => store?.name || '-'
    },
    { title: '介绍', dataIndex: 'introduction', key: 'introduction', ellipsis: true },
    { 
      title: '服务时间', 
      key: 'service_time',
      render: (_: any, record: Doctor) => (
        <span>{record.service_start_time} - {record.service_end_time}</span>
      )
    },
    {
      title: '账号状态',
      key: 'account_status',
      width: 100,
      render: (_: any, record: Doctor) => (
        record.user ? (
          <Tag color="success">已配置</Tag>
        ) : (
          <Tag color="default">未配置</Tag>
        )
      )
    },
    {
      title: '操作',
      key: 'action',
      width: 320,
      fixed: 'right' as const,
      render: (_: any, record: Doctor) => (
        <Space wrap>
          <Button 
            type="link" 
            size="small" 
            icon={<KeyOutlined />}
            onClick={() => handleConfigAccount(record)}
          >
            登录账号
          </Button>
          <Button 
            type="link" 
            size="small" 
            icon={<ToolOutlined />}
            onClick={() => handleConfigService(record)}
          >
            服务项目
          </Button>
          <Button 
            type="link" 
            size="small" 
            icon={<EditOutlined />}
            onClick={() => navigate(`/doctors/${record.id}/edit`)}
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
          onClick={() => navigate('/doctors/create')}
        >
          创建医师
        </Button>
      </div>
      <Table
        loading={loading}
        dataSource={dataSource}
        columns={columns}
        rowKey="id"
        scroll={{ x: 1200 }}
        pagination={{
          ...pagination,
          onChange: (page, pageSize) => fetchData(page, pageSize)
        }}
      />
      <DoctorAccountModal
        visible={accountModalVisible}
        doctorId={selectedDoctorId}
        doctorName={selectedDoctorName}
        onSuccess={handleAccountModalSuccess}
        onCancel={() => setAccountModalVisible(false)}
      />
      <DoctorServiceModal
        visible={serviceModalVisible}
        doctorId={selectedDoctorId}
        doctorName={selectedDoctorName}
        onSuccess={handleServiceModalSuccess}
        onCancel={() => setServiceModalVisible(false)}
      />
    </div>
  );
};

export default DoctorList;
