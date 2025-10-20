import React, { useState, useEffect } from 'react';
import { Card, Badge, Button, message, Space } from 'antd';
import { SyncOutlined, WifiOutlined, DisconnectOutlined } from '@ant-design/icons';
import { db } from '../database';
import { SyncStatus as SyncStatusType } from '../types';

export const SyncStatus: React.FC = () => {
  const [syncStatus, setSyncStatus] = useState<SyncStatusType | null>(null);
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    loadSyncStatus();
    
    // 監聽網絡狀態
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const loadSyncStatus = async () => {
    try {
      const status = await db.syncStatus.get('main');
      if (status) {
        setSyncStatus(status);
      }
    } catch (error) {
      console.error('載入同步狀態失敗:', error);
    }
  };

  const handleSync = async () => {
    if (!isOnline) {
      message.warning('目前處於離線狀態，無法同步');
      return;
    }

    try {
      message.loading('正在同步數據...', 0);
      
      // 這裡可以實現實際的同步邏輯
      // 例如上傳到GitHub或其他雲端服務
      
      // 模擬同步過程
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // 更新同步狀態
      const now = new Date().toISOString();
      await db.syncStatus.put({
        id: 'main',
        lastSync: now,
        pendingCount: 0,
        isOnline: true
      });
      
      // 標記所有記錄為已同步
      await db.expenses.toCollection().modify({ isSynced: true });
      
      message.destroy();
      message.success('數據同步成功');
      loadSyncStatus();
      
      // 觸發列表更新
      window.dispatchEvent(new CustomEvent('expenseUpdated'));
    } catch (error) {
      message.destroy();
      console.error('同步失敗:', error);
      message.error('同步失敗，請重試');
    }
  };

  const getStatusColor = () => {
    if (!isOnline) return 'red';
    if (syncStatus?.pendingCount && syncStatus.pendingCount > 0) return 'orange';
    return 'green';
  };

  const getStatusText = () => {
    if (!isOnline) return '離線';
    if (syncStatus?.pendingCount && syncStatus.pendingCount > 0) return '待同步';
    return '已同步';
  };

  return (
    <Card className="sync-status">
      <Space align="center" style={{ width: '100%', justifyContent: 'space-between' }}>
        <Space>
          <Badge 
            status={getStatusColor() as any} 
            text={
              <Space>
                {isOnline ? <WifiOutlined /> : <DisconnectOutlined />}
                {getStatusText()}
              </Space>
            }
          />
          {syncStatus && (
            <span style={{ color: '#666', fontSize: 12 }}>
              上次同步：{new Date(syncStatus.lastSync).toLocaleString()}
            </span>
          )}
        </Space>
        
        <Button
          type="primary"
          icon={<SyncOutlined />}
          onClick={handleSync}
          disabled={!isOnline}
        >
          同步數據
        </Button>
      </Space>
    </Card>
  );
};
