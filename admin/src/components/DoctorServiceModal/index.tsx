import React, { useState, useEffect } from 'react';
import { Modal, Checkbox, Button, Space, message, Alert, Spin, Empty, Card } from 'antd';
import type { Service } from '../../types';
import * as doctorService from '../../services/doctor';
import * as serviceService from '../../services/service';

interface DoctorServiceModalProps {
  visible: boolean;
  doctorId: number;
  doctorName: string;
  onSuccess: () => void;
  onCancel: () => void;
}

const DoctorServiceModal: React.FC<DoctorServiceModalProps> = ({
  visible,
  doctorId,
  doctorName,
  onSuccess,
  onCancel
}) => {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [allServices, setAllServices] = useState<Service[]>([]);
  const [selectedServiceIds, setSelectedServiceIds] = useState<number[]>([]);

  // 加载所有服务项目和医师已配置的项目
  const fetchData = React.useCallback(async () => {
    try {
      setLoading(true);
      
      // 并行请求所有服务项目和医师已配置的项目
      const [servicesResponse, doctorServicesResponse] = await Promise.all([
        serviceService.getServiceList({ page: 1, pageSize: 100 }),
        doctorService.getDoctorServices(doctorId)
      ]);
      
      if (servicesResponse.success && servicesResponse.data) {
        setAllServices(servicesResponse.data.list);
      }
      
      if (doctorServicesResponse.success && doctorServicesResponse.data) {
        const selectedIds = doctorServicesResponse.data.map((service: Service) => service.id);
        setSelectedServiceIds(selectedIds);
      }
    } catch (error) {
      const err = error as Error;
      message.error(err.message || '加载数据失败');
    } finally {
      setLoading(false);
    }
  }, [doctorId]);

  // 当弹窗打开时，加载数据
  useEffect(() => {
    if (visible) {
      fetchData();
    } else {
      // 关闭时重置状态
      setAllServices([]);
      setSelectedServiceIds([]);
    }
  }, [visible, fetchData]);

  // 处理保存
  const handleSave = async () => {
    try {
      setSaving(true);
      const response = await doctorService.updateDoctorServices(doctorId, {
        service_ids: selectedServiceIds
      });
      
      if (response.success) {
        message.success('配置服务项目成功');
        onSuccess();
      }
    } catch (error) {
      const err = error as Error;
      message.error(err.message || '配置服务项目失败');
    } finally {
      setSaving(false);
    }
  };

  // 处理全选/取消全选
  const handleSelectAll = () => {
    if (selectedServiceIds.length === allServices.length) {
      setSelectedServiceIds([]);
    } else {
      setSelectedServiceIds(allServices.map(service => service.id));
    }
  };

  return (
    <Modal
      title={`配置服务项目 - ${doctorName}`}
      open={visible}
      onCancel={onCancel}
      width={700}
      footer={
        <Space>
          <Button onClick={onCancel}>取消</Button>
          <Button type="primary" loading={saving} onClick={handleSave}>
            保存配置
          </Button>
        </Space>
      }
      destroyOnClose
    >
      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px 0' }}>
          <Spin size="large" tip="加载中..." />
        </div>
      ) : (
        <>
          <Alert
            message="提示"
            description={`请选择 ${doctorName} 可以提供的服务项目。选中后，该医师将可以为这些项目提供服务。`}
            type="info"
            showIcon
            style={{ marginBottom: 16 }}
          />
          
          <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ color: '#666' }}>
              已选择 {selectedServiceIds.length} / {allServices.length} 个服务项目
            </span>
            <Button size="small" onClick={handleSelectAll}>
              {selectedServiceIds.length === allServices.length ? '取消全选' : '全选'}
            </Button>
          </div>

          {allServices.length === 0 ? (
            <Empty description="暂无服务项目，请先创建服务项目" />
          ) : (
            <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
              <Checkbox.Group
                value={selectedServiceIds}
                onChange={(values) => setSelectedServiceIds(values as number[])}
                style={{ width: '100%' }}
              >
                <Space direction="vertical" style={{ width: '100%' }} size="small">
                  {allServices.map(service => (
                    <Card
                      key={service.id}
                      size="small"
                      style={{ 
                        cursor: 'pointer',
                        transition: 'all 0.3s',
                        border: selectedServiceIds.includes(service.id) ? '1px solid #1890ff' : '1px solid #d9d9d9'
                      }}
                      bodyStyle={{ padding: '12px' }}
                      onClick={() => {
                        if (selectedServiceIds.includes(service.id)) {
                          setSelectedServiceIds(selectedServiceIds.filter(id => id !== service.id));
                        } else {
                          setSelectedServiceIds([...selectedServiceIds, service.id]);
                        }
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'flex-start' }}>
                        <Checkbox
                          value={service.id}
                          style={{ marginTop: 2 }}
                          onClick={(e) => e.stopPropagation()}
                        />
                        <div style={{ marginLeft: 12, flex: 1 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ fontWeight: 500, fontSize: 14 }}>{service.name}</span>
                            {service.price && (
                              <span style={{ color: '#ff4d4f', fontWeight: 500 }}>
                                ¥{typeof service.price === 'string' ? parseFloat(service.price).toFixed(2) : service.price.toFixed(2)}
                              </span>
                            )}
                          </div>
                          {service.introduction && (
                            <div style={{ color: '#666', fontSize: 12, marginTop: 4 }}>
                              {service.introduction}
                            </div>
                          )}
                          <div style={{ color: '#999', fontSize: 12, marginTop: 4 }}>
                            服务时间：{service.service_start_time} - {service.service_end_time}
                          </div>
                        </div>
                      </div>
                    </Card>
                  ))}
                </Space>
              </Checkbox.Group>
            </div>
          )}
        </>
      )}
    </Modal>
  );
};

export default DoctorServiceModal;

