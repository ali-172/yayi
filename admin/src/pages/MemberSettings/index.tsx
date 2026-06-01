import React from 'react';
import { Tabs } from 'antd';
import LevelSettings from './LevelSettings';
import DiscountSettings from './DiscountSettings';

const MemberSettings: React.FC = () => {
  const items = [
    {
      key: 'level',
      label: '会员等级门槛',
      children: <LevelSettings />
    },
    {
      key: 'discount',
      label: '会员折扣配置',
      children: <DiscountSettings />
    }
  ];

  return (
    <div>
      <Tabs defaultActiveKey="level" items={items} />
    </div>
  );
};

export default MemberSettings;
