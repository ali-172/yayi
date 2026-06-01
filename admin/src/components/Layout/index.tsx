import React, { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { Layout as AntLayout, Menu, Button, Dropdown } from 'antd';
import {
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  DashboardOutlined,
  PictureOutlined,
  ShopOutlined,
  UserOutlined,
  MedicineBoxOutlined,
  CustomerServiceOutlined,
  TeamOutlined,
  CalendarOutlined,
  LogoutOutlined,
  SolutionOutlined,
  GiftOutlined,
  TrophyOutlined,
  CrownOutlined,
  SmileOutlined
} from '@ant-design/icons';
import { useAuth } from '../../contexts/AuthContext';
import styles from './index.module.scss';

const { Header, Sider, Content } = AntLayout;

const Layout: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();

  const menuItems = [
    {
      key: '/dashboard',
      icon: <DashboardOutlined />,
      label: '仪表盘'
    },
    {
      key: '/banners',
      icon: <PictureOutlined />,
      label: '轮播图管理'
    },
    {
      key: '/activities',
      icon: <GiftOutlined />,
      label: '活动管理'
    },
    {
      key: '/stores',
      icon: <ShopOutlined />,
      label: '门店管理'
    },
    {
      key: '/doctors',
      icon: <UserOutlined />,
      label: '医师管理'
    },
    {
      key: '/services',
      icon: <MedicineBoxOutlined />,
      label: '服务项目'
    },
    {
      key: '/users',
      icon: <TeamOutlined />,
      label: '用户管理'
    },
    {
      key: '/receptionists',
      icon: <SolutionOutlined />,
      label: '前台账号'
    },
    {
      key: '/customer-profiles',
      icon: <CustomerServiceOutlined />,
      label: '客户管理'
    },
    {
      key: '/appointments',
      icon: <CalendarOutlined />,
      label: '预约管理'
    },
    {
      key: '/point-settings',
      icon: <TrophyOutlined />,
      label: '积分管理'
    },
    {
      key: '/member-settings',
      icon: <CrownOutlined />,
      label: '会员管理'
    },
    {
      key: '/teeth-settings',
      icon: <SmileOutlined />,
      label: '牙齿配置'
    }
  ];

  const handleMenuClick = ({ key }: { key: string }) => {
    navigate(key);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const userMenuItems = [
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: '退出登录',
      onClick: handleLogout
    }
  ];

  // 获取当前选中的菜单key
  const selectedKey = location.pathname.split('/').slice(0, 2).join('/') || '/dashboard';

  return (
    <AntLayout className={styles.layout}>
      <Sider trigger={null} collapsible collapsed={collapsed} className={styles.sider}>
        <div className={styles.logo}>
          {collapsed ? '医' : '医师预约系统'}
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[selectedKey]}
          items={menuItems}
          onClick={handleMenuClick}
        />
      </Sider>
      <AntLayout>
        <Header className={styles.header}>
          <Button
            type="text"
            icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            onClick={() => setCollapsed(!collapsed)}
            className={styles.trigger}
          />
          <div className={styles.userInfo}>
            <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
              <div className={styles.userMenu}>
                <UserOutlined />
                <span>{user?.username}</span>
              </div>
            </Dropdown>
          </div>
        </Header>
        <Content className={styles.content}>
          <div className={styles.contentInner}>
            <Outlet />
          </div>
        </Content>
      </AntLayout>
    </AntLayout>
  );
};

export default Layout;

