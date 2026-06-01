import React, { useState, useEffect } from 'react';
import { Card, Form, InputNumber, Button, message, Spin, Descriptions } from 'antd';
import { SaveOutlined, ReloadOutlined } from '@ant-design/icons';
import api from '../../services/api';

interface LevelThresholds {
  normal: number;
  vip: number;
  platinum: number;
  gold: number;
}

const LEVEL_NAMES: Record<string, string> = {
  normal: '普通会员',
  vip: 'VIP会员',
  platinum: '白金会员',
  gold: '黄金会员'
};

const LevelSettings: React.FC = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const loadThresholds = async () => {
    setLoading(true);
    try {
      const res: any = await api.get('/member/level-thresholds');
      if (res.success) {
        form.setFieldsValue(res.data);
      }
    } catch (error: any) {
      message.error(error.message || '加载配置失败');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (values: LevelThresholds) => {
    setSaving(true);
    try {
      await api.put('/member/level-thresholds', { thresholds: values });
      message.success('配置保存成功');
    } catch (error: any) {
      message.error(error.message || '保存配置失败');
    } finally {
      setSaving(false);
    }
  };

  useEffect(() => {
    loadThresholds();
  }, []);


  return (
    <Card title="会员等级积分门槛配置">
      <Spin spinning={loading}>
        <Form form={form} layout="vertical" onFinish={handleSave}>
          <Descriptions bordered column={1} style={{ marginBottom: 24 }}>
            {(['normal', 'vip', 'platinum', 'gold'] as const).map(level => (
              <Descriptions.Item key={level} label={LEVEL_NAMES[level]}>
                <Form.Item
                  name={level}
                  rules={[{ required: true, message: `请输入${LEVEL_NAMES[level]}所需积分` }]}
                  style={{ marginBottom: 0 }}
                >
                  <InputNumber
                    min={0}
                    step={1}
                    precision={0}
                    addonAfter="积分"
                    style={{ width: 200 }}
                    disabled={level === 'normal'}
                  />
                </Form.Item>
                <div style={{ color: '#999', fontSize: 12, marginTop: 4 }}>
                  {level === 'normal' ? '普通会员无门槛要求' : `累计获得积分达到此值自动升级为${LEVEL_NAMES[level]}`}
                </div>
              </Descriptions.Item>
            ))}
          </Descriptions>
          
          <Form.Item>
            <Button type="primary" htmlType="submit" loading={saving} icon={<SaveOutlined />}>
              保存配置
            </Button>
            <Button style={{ marginLeft: 8 }} onClick={loadThresholds} icon={<ReloadOutlined />}>
              重新加载
            </Button>
          </Form.Item>
        </Form>
      </Spin>
    </Card>
  );
};

export default LevelSettings;
