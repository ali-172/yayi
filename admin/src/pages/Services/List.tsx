import React, { useState, useEffect } from 'react';
import { Table, Button, Space, Popconfirm, message, Image } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import type { Service } from '../../types';
import * as serviceService from '../../services/service';

const ServiceList: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [dataSource, setDataSource] = useState<Service[]>([]);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });
  const navigate = useNavigate();

  const fetchData = async (page = 1, pageSize = 10) => {
    try {
      setLoading(true);
      const response = await serviceService.getServiceList({ page, pageSize });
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
      const response = await serviceService.deleteService(id);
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
      width: 100,
      render: (url: string) => url && <Image src={url} width={60} />
    },
    { title: '项目名称', dataIndex: 'name', key: 'name' },
    { title: '介绍', dataIndex: 'introduction', key: 'introduction', ellipsis: true },
    { 
      title: '服务时间段', 
      key: 'service_time',
      render: (_: any, record: Service) => (
        <span>{record.service_start_time} - {record.service_end_time}</span>
      )
    },
    { 
      title: '时间槽时长', 
      dataIndex: 'slot_duration', 
      key: 'slot_duration',
      width: 100,
      render: (duration: number) => `${duration}分钟`
    },
    { 
      title: '价格', 
      dataIndex: 'price', 
      key: 'price',
      width: 120,
      render: (price: number | string) => {
        if (price == null) return '-';
        const numPrice = typeof price === 'string' ? parseFloat(price) : price;
        return isNaN(numPrice) ? '-' : `¥${numPrice.toFixed(2)}`;
      }
    },
    {
      title: '项目类型',
      dataIndex: 'project_type',
      key: 'project_type',
      width: 100,
      render: (type: string) => {
        const typeMap: Record<string, string> = {
          'advanced': '高端项目',
          'basic': '基础项目'
        };
        return typeMap[type] || type;
      }
    },
    {
      title: '会员价格',
      key: 'member_prices',
      width: 280,
      render: (_: any, record: any) => {
        const prices = record.member_prices;
        if (!prices) return '-';
        const levelNames: Record<string, string> = {
          normal: '普通',
          vip: 'VIP',
          platinum: '白金',
          gold: '黄金'
        };
        return (
          <div style={{ fontSize: 12, lineHeight: 1.6 }}>
            {Object.entries(prices).map(([level, price]) => (
              <div key={level}>
                <span style={{ color: '#666' }}>{levelNames[level]}:</span>
                <span style={{ color: '#f5222d', marginLeft: 4 }}>¥{(price as number).toFixed(2)}</span>
              </div>
            ))}
          </div>
        );
      }
    },
    {
      title: '操作',
      key: 'action',
      width: 150,
      fixed: 'right' as const,
      render: (_: any, record: Service) => (
        <Space>
          <Button 
            type="link" 
            size="small" 
            icon={<EditOutlined />}
            onClick={() => navigate(`/services/${record.id}/edit`)}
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
          onClick={() => navigate('/services/create')}
        >
          创建服务项目
        </Button>
      </div>
      <Table
        loading={loading}
        dataSource={dataSource}
        columns={columns}
        rowKey="id"
        scroll={{ x: 1000 }}
        pagination={{
          ...pagination,
          onChange: (page, pageSize) => fetchData(page, pageSize)
        }}
      />
    </div>
  );
};

export default ServiceList;
