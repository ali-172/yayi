import React, { useState, useEffect } from 'react';
import { Card, Table, InputNumber, Button, message, Spin } from 'antd';
import { SaveOutlined, ReloadOutlined } from '@ant-design/icons';
import api from '../../services/api';

interface DiscountItem {
  id?: number;
  member_level: string;
  project_type: string;
  discount_rate: number;
}

const LEVEL_NAMES: Record<string, string> = {
  normal: '普通会员',
  vip: 'VIP会员',
  platinum: '白金会员',
  gold: '黄金会员'
};

const PROJECT_TYPE_NAMES: Record<string, string> = {
  basic: '基础项目',
  advanced: '高端项目'
};

const DiscountSettings: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [discounts, setDiscounts] = useState<DiscountItem[]>([]);

  const loadDiscounts = async () => {
    setLoading(true);
    try {
      const res: any = await api.get('/member/discounts');
      if (res.success) {
        setDiscounts(res.data);
      }
    } catch (error: any) {
      message.error(error.message || '加载配置失败');
    } finally {
      setLoading(false);
    }
  };

  const handleDiscountChange = (memberLevel: string, projectType: string, value: number | null) => {
    setDiscounts(prev => prev.map(d => 
      d.member_level === memberLevel && d.project_type === projectType
        ? { ...d, discount_rate: value || 1 }
        : d
    ));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.put('/member/discounts/batch', { discounts });
      message.success('配置保存成功');
    } catch (error: any) {
      message.error(error.message || '保存配置失败');
    } finally {
      setSaving(false);
    }
  };

  useEffect(() => {
    loadDiscounts();
  }, []);


  // 转换数据为表格格式
  const tableData = ['normal', 'vip', 'platinum', 'gold'].map(level => {
    const basicDiscount = discounts.find(d => d.member_level === level && d.project_type === 'basic');
    const advancedDiscount = discounts.find(d => d.member_level === level && d.project_type === 'advanced');
    return {
      key: level,
      member_level: level,
      basic_rate: basicDiscount?.discount_rate || 1,
      advanced_rate: advancedDiscount?.discount_rate || 1
    };
  });

  const columns = [
    {
      title: '会员等级',
      dataIndex: 'member_level',
      key: 'member_level',
      render: (level: string) => LEVEL_NAMES[level]
    },
    {
      title: '基础项目折扣',
      dataIndex: 'basic_rate',
      key: 'basic_rate',
      render: (rate: number, record: any) => (
        <InputNumber
          min={0.01}
          max={1}
          step={0.01}
          precision={2}
          value={rate}
          onChange={(value) => handleDiscountChange(record.member_level, 'basic', value)}
          addonAfter={`(${Math.round(rate * 100)}折)`}
          style={{ width: 150 }}
        />
      )
    },
    {
      title: '高端项目折扣',
      dataIndex: 'advanced_rate',
      key: 'advanced_rate',
      render: (rate: number, record: any) => (
        <InputNumber
          min={0.01}
          max={1}
          step={0.01}
          precision={2}
          value={rate}
          onChange={(value) => handleDiscountChange(record.member_level, 'advanced', value)}
          addonAfter={`(${Math.round(rate * 100)}折)`}
          style={{ width: 150 }}
        />
      )
    }
  ];

  return (
    <Card title="会员折扣配置">
      <Spin spinning={loading}>
        <div style={{ marginBottom: 16, color: '#666' }}>
          折扣率说明：0.9 表示9折，0.85 表示85折，0.75 表示75折
        </div>
        <Table
          dataSource={tableData}
          columns={columns}
          pagination={false}
          style={{ marginBottom: 24 }}
        />
        <Button type="primary" onClick={handleSave} loading={saving} icon={<SaveOutlined />}>
          保存配置
        </Button>
        <Button style={{ marginLeft: 8 }} onClick={loadDiscounts} icon={<ReloadOutlined />}>
          重新加载
        </Button>
      </Spin>
    </Card>
  );
};

export default DiscountSettings;
