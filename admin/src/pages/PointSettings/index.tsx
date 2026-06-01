import React, { useState, useEffect } from 'react';
import { Card, Form, InputNumber, Button, message, Spin, Descriptions, Table, Input } from 'antd';
import { SaveOutlined, ReloadOutlined } from '@ant-design/icons';
import api from '../../services/api';

interface PointConfig {
  id: number;
  key: string;
  value: string;
  description: string;
}

interface UserPoint {
  id: number;
  user_id: number;
  balance: number;
  total_earned: number;
  total_spent: number;
  user: {
    id: number;
    nickname: string;
    phone: string;
    avatar: string;
  };
}

const PointSettings: React.FC = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [userPoints, setUserPoints] = useState<UserPoint[]>([]);
  const [userLoading, setUserLoading] = useState(false);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });
  const [keyword, setKeyword] = useState('');

  // 加载积分配置
  const loadConfigs = async () => {
    setLoading(true);
    try {
      const res: any = await api.get('/points/configs');
      if (res.success) {
        const configs: PointConfig[] = res.data;
        const formValues: any = {};
        configs.forEach(cfg => {
          formValues[cfg.key] = parseFloat(cfg.value);
        });
        form.setFieldsValue(formValues);
      }
    } catch (error: any) {
      message.error(error.message || '加载配置失败');
    } finally {
      setLoading(false);
    }
  };

  // 保存配置
  const handleSave = async (values: any) => {
    setSaving(true);
    try {
      // 保存自购比例
      await api.put('/points/configs', {
        key: 'self_purchase_ratio',
        value: values.self_purchase_ratio.toString()
      });
      
      // 保存分享返利比例
      await api.put('/points/configs', {
        key: 'share_reward_ratio',
        value: values.share_reward_ratio.toString()
      });
      
      message.success('配置保存成功');
    } catch (error: any) {
      message.error(error.message || '保存配置失败');
    } finally {
      setSaving(false);
    }
  };

  // 加载用户积分列表
  const loadUserPoints = async (page = 1, search = '') => {
    setUserLoading(true);
    try {
      const res: any = await api.get('/points/users', {
        params: { page, pageSize: pagination.pageSize, keyword: search }
      });
      if (res.success) {
        setUserPoints(res.data.list);
        setPagination(prev => ({ ...prev, current: page, total: res.data.total }));
      }
    } catch (error: any) {
      message.error(error.message || '加载用户积分失败');
    } finally {
      setUserLoading(false);
    }
  };

  useEffect(() => {
    loadConfigs();
    loadUserPoints();
  }, []);

  const columns = [
    {
      title: '用户',
      dataIndex: ['user', 'nickname'],
      key: 'nickname',
      render: (text: string, record: UserPoint) => text || record.user?.phone || '-'
    },
    {
      title: '手机号',
      dataIndex: ['user', 'phone'],
      key: 'phone',
      render: (text: string) => text || '-'
    },
    {
      title: '当前积分',
      dataIndex: 'balance',
      key: 'balance',
      sorter: (a: UserPoint, b: UserPoint) => a.balance - b.balance
    },
    {
      title: '累计获得',
      dataIndex: 'total_earned',
      key: 'total_earned'
    },
    {
      title: '累计消费',
      dataIndex: 'total_spent',
      key: 'total_spent'
    }
  ];

  return (
    <div>
      <Card title="积分规则配置" style={{ marginBottom: 24 }}>
        <Spin spinning={loading}>
          <Form
            form={form}
            layout="vertical"
            onFinish={handleSave}
            initialValues={{
              self_purchase_ratio: 1,
              share_reward_ratio: 0.2
            }}
          >
            <Descriptions bordered column={1} style={{ marginBottom: 24 }}>
              <Descriptions.Item label="自购积分比例">
                <Form.Item
                  name="self_purchase_ratio"
                  rules={[{ required: true, message: '请输入自购积分比例' }]}
                  style={{ marginBottom: 0 }}
                >
                  <InputNumber
                    min={0}
                    max={10}
                    step={0.1}
                    precision={2}
                    addonAfter="积分/元"
                    style={{ width: 200 }}
                  />
                </Form.Item>
                <div style={{ color: '#999', fontSize: 12, marginTop: 4 }}>
                  用户自己购买商品核销后获得的积分比例，如设置为1，则消费100元获得100积分
                </div>
              </Descriptions.Item>
              <Descriptions.Item label="分享返利比例">
                <Form.Item
                  name="share_reward_ratio"
                  rules={[{ required: true, message: '请输入分享返利比例' }]}
                  style={{ marginBottom: 0 }}
                >
                  <InputNumber
                    min={0}
                    max={10}
                    step={0.1}
                    precision={2}
                    addonAfter="积分/元"
                    style={{ width: 200 }}
                  />
                </Form.Item>
                <div style={{ color: '#999', fontSize: 12, marginTop: 4 }}>
                  分享者获得的积分比例，如设置为0.2，则被邀请人消费100元，邀请者获得20积分
                </div>
              </Descriptions.Item>
            </Descriptions>
            
            <Form.Item>
              <Button type="primary" htmlType="submit" loading={saving} icon={<SaveOutlined />}>
                保存配置
              </Button>
              <Button style={{ marginLeft: 8 }} onClick={loadConfigs} icon={<ReloadOutlined />}>
                重新加载
              </Button>
            </Form.Item>
          </Form>
        </Spin>
      </Card>

      <Card title="用户积分管理">
        <div style={{ marginBottom: 16 }}>
          <Input.Search
            placeholder="搜索用户昵称或手机号"
            allowClear
            style={{ width: 300 }}
            value={keyword}
            onChange={e => setKeyword(e.target.value)}
            onSearch={value => loadUserPoints(1, value)}
          />
        </div>
        <Table
          columns={columns}
          dataSource={userPoints}
          rowKey="id"
          loading={userLoading}
          pagination={{
            ...pagination,
            showSizeChanger: true,
            showTotal: total => `共 ${total} 条`
          }}
          onChange={(pag) => loadUserPoints(pag.current, keyword)}
        />
      </Card>
    </div>
  );
};

export default PointSettings;
