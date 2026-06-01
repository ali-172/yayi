import React, { useState, useEffect, useCallback } from 'react';
import {
  Card,
  Table,
  Tag,
  Button,
  Space,
  Modal,
  Select,
  DatePicker,
  message,
  Popconfirm,
  Form,
  Input,
  Descriptions,
  Tooltip
} from 'antd';
import type { TablePaginationConfig } from 'antd/es/table';
import { ReloadOutlined, EyeOutlined, EditOutlined, DeleteOutlined, CloseCircleOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import type { Appointment } from '../../types';
import { getAppointmentList, updateAppointment, deleteAppointment } from '../../services/appointment';

const { Option } = Select;
const { TextArea } = Input;

// 状态标签配置
const STATUS_CONFIG: Record<string, { text: string; color: string }> = {
  booked: { text: '已预约', color: 'green' },
  verified: { text: '已核销', color: 'blue' },
  cancelled: { text: '已取消', color: 'red' }
};

const AppointmentList: React.FC = () => {
  // 状态定义
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0
  });
  const [filters, setFilters] = useState<{
    status?: string;
    date?: string;
  }>({});
  const [detailModalVisible, setDetailModalVisible] = useState<boolean>(false);
  const [remarkModalVisible, setRemarkModalVisible] = useState<boolean>(false);
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const [remarkForm] = Form.useForm();

  // 获取预约列表
  const fetchAppointments = useCallback(async () => {
    setLoading(true);
    try {
      const response = await getAppointmentList({
        page: pagination.current,
        pageSize: pagination.pageSize,
        ...filters
      });

      if (response.success && response.data) {
        const data = response.data;
        setAppointments(data.list || []);
        setPagination(prev => ({
          ...prev,
          total: data.total || 0
        }));
      }
    } catch (error) {
      message.error('获取预约列表失败');
      console.error('获取预约列表错误:', error);
    } finally {
      setLoading(false);
    }
  }, [pagination.current, pagination.pageSize, filters]);

  // 组件挂载和筛选条件变化时获取数据
  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  // 渲染状态标签
  const renderStatusTag = (status: string) => {
    const config = STATUS_CONFIG[status] || { text: status, color: 'default' };
    return <Tag color={config.color}>{config.text}</Tag>;
  };

  // 处理表格变化
  const handleTableChange = (newPagination: TablePaginationConfig) => {
    setPagination({
      current: newPagination.current || 1,
      pageSize: newPagination.pageSize || 10,
      total: pagination.total
    });
  };

  // 取消预约
  const handleCancelAppointment = async (record: Appointment) => {
    // 如果已经是取消状态，不允许再次取消
    if (record.status === 'cancelled') {
      message.warning('该预约已是取消状态');
      return;
    }

    Modal.confirm({
      title: '确认取消预约',
      content: `确定要取消"${record.customer_name}"的预约吗？`,
      okText: '确定',
      cancelText: '取消',
      onOk: async () => {
        try {
          const response = await updateAppointment(record.id, { status: 'cancelled' });
          if (response.success) {
            message.success('取消预约成功');
            fetchAppointments();
          } else {
            message.error(response.message || '取消预约失败');
          }
        } catch (error) {
          message.error('取消预约失败');
          console.error('取消预约错误:', error);
        }
      }
    });
  };

  // 删除预约
  const handleDelete = async (id: number) => {
    try {
      const response = await deleteAppointment(id);
      if (response.success) {
        message.success('删除成功');
        fetchAppointments();
      } else {
        message.error(response.message || '删除失败');
      }
    } catch (error) {
      message.error('删除失败');
      console.error('删除预约错误:', error);
    }
  };

  // 打开备注弹窗
  const handleAddRemark = (appointment: Appointment) => {
    setSelectedAppointment(appointment);
    remarkForm.setFieldsValue({ remark: appointment.remark || '' });
    setRemarkModalVisible(true);
  };

  // 提交备注
  const handleRemarkSubmit = async () => {
    try {
      const values = await remarkForm.validateFields();
      if (!selectedAppointment) return;

      const response = await updateAppointment(selectedAppointment.id, {
        remark: values.remark
      });

      if (response.success) {
        message.success('备注更新成功');
        setRemarkModalVisible(false);
        remarkForm.resetFields();
        fetchAppointments();
      } else {
        message.error(response.message || '备注更新失败');
      }
    } catch (error) {
      console.error('更新备注错误:', error);
    }
  };

  // 查看详情
  const handleViewDetail = (appointment: Appointment) => {
    setSelectedAppointment(appointment);
    setDetailModalVisible(true);
  };

  // 处理筛选条件变化
  const handleFilterChange = (key: string, value: any) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
    setPagination(prev => ({
      ...prev,
      current: 1 // 重置到第一页
    }));
  };

  // 表格列定义
  const columns = [
    {
      title: '序号',
      key: 'index',
      width: 60,
      render: (_: any, __: any, index: number) => {
        return (pagination.current - 1) * pagination.pageSize + index + 1;
      }
    },
    {
      title: '客户姓名',
      dataIndex: 'customer_name',
      key: 'customer_name',
      width: 100
    },
    {
      title: '客户电话',
      dataIndex: 'customer_phone',
      key: 'customer_phone',
      width: 120
    },
    {
      title: '预约日期',
      dataIndex: 'appointment_date',
      key: 'appointment_date',
      width: 110,
      render: (date: string) => date ? dayjs(date).format('YYYY-MM-DD') : '-'
    },
    {
      title: '预约时间',
      dataIndex: 'appointment_time',
      key: 'appointment_time',
      width: 90
    },
    {
      title: '服务项目',
      key: 'service',
      width: 120,
      render: (_: any, record: Appointment) => record.service?.name || '-'
    },
    {
      title: '医师',
      key: 'doctor',
      width: 100,
      render: (_: any, record: Appointment) => record.doctor?.name || '-'
    },
    {
      title: '门店',
      key: 'store',
      width: 120,
      render: (_: any, record: Appointment) => record.store?.name || '-'
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 90,
      render: (status: string) => renderStatusTag(status)
    },
    {
      title: '操作',
      key: 'action',
      fixed: 'right' as const,
      width: 280,
      render: (_: any, record: Appointment) => (
        <Space size="small">
          <Button
            type="link"
            size="small"
            icon={<EyeOutlined />}
            onClick={() => handleViewDetail(record)}
          >
            详情
          </Button>
          <Tooltip title={record.status === 'cancelled' ? '该预约已取消' : '取消此预约'}>
            <Button
              type="link"
              size="small"
              icon={<CloseCircleOutlined />}
              onClick={() => handleCancelAppointment(record)}
              disabled={record.status === 'cancelled'}
              danger={record.status !== 'cancelled'}
            >
              取消
            </Button>
          </Tooltip>
          <Button
            type="link"
            size="small"
            icon={<EditOutlined />}
            onClick={() => handleAddRemark(record)}
          >
            备注
          </Button>
          <Popconfirm
            title="确定要删除这条预约吗？"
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
  ];

  return (
    <Card title="预约管理">
      {/* 筛选区域 */}
      <Space style={{ marginBottom: 16 }}>
        <span>状态筛选：</span>
        <Select
          style={{ width: 120 }}
          placeholder="全部状态"
          allowClear
          value={filters.status}
          onChange={(value) => handleFilterChange('status', value)}
        >
          <Option value="booked">已预约</Option>
          <Option value="verified">已核销</Option>
          <Option value="cancelled">已取消</Option>
        </Select>

        <span style={{ marginLeft: 16 }}>日期筛选：</span>
        <DatePicker
          placeholder="选择日期"
          value={filters.date ? dayjs(filters.date) : null}
          onChange={(date) => handleFilterChange('date', date ? date.format('YYYY-MM-DD') : undefined)}
        />

        <Button
          icon={<ReloadOutlined />}
          onClick={fetchAppointments}
        >
          刷新
        </Button>
      </Space>

      {/* 表格 */}
      <Table
        columns={columns}
        dataSource={appointments}
        rowKey="id"
        loading={loading}
        pagination={{
          current: pagination.current,
          pageSize: pagination.pageSize,
          total: pagination.total,
          showSizeChanger: true,
          showQuickJumper: true,
          showTotal: (total) => `共 ${total} 条记录`
        }}
        onChange={handleTableChange}
        scroll={{ x: 1200 }}
      />

      {/* 详情弹窗 */}
      <Modal
        title="预约详情"
        open={detailModalVisible}
        onCancel={() => setDetailModalVisible(false)}
        footer={[
          <Button key="close" onClick={() => setDetailModalVisible(false)}>
            关闭
          </Button>
        ]}
        width={700}
      >
        {selectedAppointment && (
          <Descriptions bordered column={2}>
            <Descriptions.Item label="预约编号" span={2}>
              {selectedAppointment.id}
            </Descriptions.Item>
            <Descriptions.Item label="客户姓名">
              {selectedAppointment.customer_name}
            </Descriptions.Item>
            <Descriptions.Item label="客户电话">
              {selectedAppointment.customer_phone}
            </Descriptions.Item>
            <Descriptions.Item label="预约日期">
              {dayjs(selectedAppointment.appointment_date).format('YYYY-MM-DD')}
            </Descriptions.Item>
            <Descriptions.Item label="预约时间">
              {selectedAppointment.appointment_time}
            </Descriptions.Item>
            <Descriptions.Item label="服务项目">
              {selectedAppointment.service?.name || '-'}
            </Descriptions.Item>
            <Descriptions.Item label="医师">
              {selectedAppointment.doctor?.name || '-'}
            </Descriptions.Item>
            <Descriptions.Item label="门店" span={2}>
              {selectedAppointment.store?.name || '-'}
            </Descriptions.Item>
            <Descriptions.Item label="门店地址" span={2}>
              {selectedAppointment.store?.address || '-'}
            </Descriptions.Item>
            <Descriptions.Item label="状态">
              {renderStatusTag(selectedAppointment.status)}
            </Descriptions.Item>
            <Descriptions.Item label="创建时间">
              {selectedAppointment.created_at ? dayjs(selectedAppointment.created_at).format('YYYY-MM-DD HH:mm:ss') : '-'}
            </Descriptions.Item>
            <Descriptions.Item label="备注" span={2}>
              {selectedAppointment.remark || '-'}
            </Descriptions.Item>
          </Descriptions>
        )}
      </Modal>

      {/* 备注弹窗 */}
      <Modal
        title="添加/修改备注"
        open={remarkModalVisible}
        onCancel={() => {
          setRemarkModalVisible(false);
          remarkForm.resetFields();
        }}
        onOk={handleRemarkSubmit}
        okText="保存"
        cancelText="取消"
      >
        <Form form={remarkForm} layout="vertical">
          <Form.Item
            name="remark"
            label="备注内容"
            rules={[{ max: 500, message: '备注内容不能超过500个字符' }]}
          >
            <TextArea
              rows={4}
              placeholder="请输入备注内容"
              maxLength={500}
              showCount
            />
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
};

export default AppointmentList;

