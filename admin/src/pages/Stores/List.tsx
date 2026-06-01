import React, { useState, useEffect } from 'react';
import { Table, Button, Space, Popconfirm, message, Image, Rate, Modal, Form, Input, Select } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, UserOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import type { Store, User } from '../../types';
import * as storeService from '../../services/store';
import * as userService from '../../services/user';

const StoreList: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [dataSource, setDataSource] = useState<Store[]>([]);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });
  const [accountModalVisible, setAccountModalVisible] = useState(false);
  const [currentStore, setCurrentStore] = useState<Store | null>(null);
  const [accountList, setAccountList] = useState<User[]>([]);
  const [accountForm] = Form.useForm();
  const navigate = useNavigate();

  const fetchData = async (page = 1, pageSize = 10) => {
    try {
      setLoading(true);
      const response = await storeService.getStoreList({ page, pageSize });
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
      const response = await storeService.deleteStore(id);
      if (response.success) {
        message.success('删除成功');
        fetchData(pagination.current, pagination.pageSize);
      }
    } catch (error: any) {
      message.error(error.message || '删除失败');
    }
  };

  // 打开前台账号管理弹窗
  const handleManageAccounts = async (store: Store) => {
    setCurrentStore(store);
    setAccountModalVisible(true);
    await fetchAccountList(store.id);
  };

  // 获取前台账号列表
  const fetchAccountList = async (storeId: number) => {
    try {
      const response = await userService.getUserList();
      if (response.success && response.data) {
        // 筛选出属于该门店的前台账号
        const accounts = response.data.list.filter(
          (user: User) => user.role === 'receptionist' && user.store_id === storeId
        );
        setAccountList(accounts);
      }
    } catch (error: any) {
      message.error(error.message || '获取账号列表失败');
    }
  };

  // 创建前台账号
  const handleCreateAccount = async () => {
    try {
      const values = await accountForm.validateFields();
      const response = await userService.createUser({
        ...values,
        role: 'receptionist',
        store_id: currentStore?.id
      });
      if (response.success) {
        message.success('创建成功');
        accountForm.resetFields();
        await fetchAccountList(currentStore!.id);
      }
    } catch (error: any) {
      if (error.errorFields) {
        // 表单验证错误
        return;
      }
      message.error(error.message || '创建失败');
    }
  };

  // 删除前台账号
  const handleDeleteAccount = async (userId: number) => {
    try {
      const response = await userService.deleteUser(userId);
      if (response.success) {
        message.success('删除成功');
        await fetchAccountList(currentStore!.id);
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
    { title: '名称', dataIndex: 'name', key: 'name' },
    { title: '联系电话', dataIndex: 'contact_phone', key: 'contact_phone' },
    { title: '地址', dataIndex: 'address', key: 'address' },
    { title: '销量', dataIndex: 'sales_count', key: 'sales_count', width: 80 },
    { 
      title: '评分', 
      dataIndex: 'rating', 
      key: 'rating',
      width: 150,
      render: (rating: number) => <Rate disabled value={rating} />
    },
    {
      title: '操作',
      key: 'action',
      width: 250,
      render: (_: any, record: Store) => (
        <Space>
          <Button 
            type="link" 
            size="small" 
            icon={<EditOutlined />}
            onClick={() => navigate(`/stores/${record.id}/edit`)}
          >
            编辑
          </Button>
          <Button 
            type="link" 
            size="small" 
            icon={<UserOutlined />}
            onClick={() => handleManageAccounts(record)}
          >
            前台账号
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
          onClick={() => navigate('/stores/create')}
        >
          创建门店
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

      {/* 前台账号管理弹窗 */}
      <Modal
        title={`管理前台账号 - ${currentStore?.name}`}
        open={accountModalVisible}
        onCancel={() => {
          setAccountModalVisible(false);
          accountForm.resetFields();
        }}
        footer={null}
        width={800}
      >
        {/* 创建账号表单 */}
        <Form
          form={accountForm}
          layout="inline"
          style={{ marginBottom: 16 }}
        >
          <Form.Item
            name="username"
            rules={[{ required: true, message: '请输入用户名' }]}
          >
            <Input placeholder="用户名" style={{ width: 150 }} />
          </Form.Item>
          <Form.Item
            name="password"
            rules={[{ required: true, message: '请输入密码' }]}
          >
            <Input.Password placeholder="密码" style={{ width: 150 }} />
          </Form.Item>
          <Form.Item>
            <Button type="primary" onClick={handleCreateAccount}>
              创建账号
            </Button>
          </Form.Item>
        </Form>

        {/* 账号列表 */}
        <Table
          dataSource={accountList}
          rowKey="id"
          pagination={false}
          columns={[
            { title: 'ID', dataIndex: 'id', key: 'id', width: 60 },
            { title: '用户名', dataIndex: 'username', key: 'username' },
            {
              title: '操作',
              key: 'action',
              width: 100,
              render: (_: any, record: User) => (
                <Popconfirm
                  title="确定要删除该账号吗？"
                  onConfirm={() => handleDeleteAccount(record.id)}
                  okText="确定"
                  cancelText="取消"
                >
                  <Button type="link" size="small" danger>
                    删除
                  </Button>
                </Popconfirm>
              )
            }
          ]}
        />
      </Modal>
    </div>
  );
};

export default StoreList;

