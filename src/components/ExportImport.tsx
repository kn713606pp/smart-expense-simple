import React, { useState } from 'react';
import { Card, Button, Upload, message, Space, Divider } from 'antd';
import { DownloadOutlined, UploadOutlined, FileTextOutlined } from '@ant-design/icons';
import { db } from '../database';
import { ExportData } from '../types';
import dayjs from 'dayjs';

export const ExportImport: React.FC = () => {
  const [loading, setLoading] = useState(false);

  const handleExport = async () => {
    try {
      setLoading(true);
      
      // 獲取所有數據
      const expenses = await db.expenses.toArray();
      const categories = await db.categories.toArray();
      
      const exportData: ExportData = {
        expenses,
        categories,
        exportDate: new Date().toISOString(),
        version: '1.0.0'
      };
      
      // 創建下載鏈接
      const dataStr = JSON.stringify(exportData, null, 2);
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(dataBlob);
      
      const link = document.createElement('a');
      link.href = url;
      link.download = `expense-data-${dayjs().format('YYYY-MM-DD')}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      message.success('數據導出成功');
    } catch (error) {
      console.error('導出失敗:', error);
      message.error('導出失敗，請重試');
    } finally {
      setLoading(false);
    }
  };

  const handleImport = async (file: File) => {
    try {
      setLoading(true);
      
      const text = await file.text();
      const importData: ExportData = JSON.parse(text);
      
      // 驗證數據格式
      if (!importData.expenses || !importData.categories) {
        throw new Error('無效的數據格式');
      }
      
      // 清空現有數據
      await db.expenses.clear();
      await db.categories.clear();
      
      // 導入新數據
      await db.expenses.bulkAdd(importData.expenses);
      await db.categories.bulkAdd(importData.categories);
      
      message.success('數據導入成功');
      
      // 觸發列表更新
      window.dispatchEvent(new CustomEvent('expenseUpdated'));
    } catch (error) {
      console.error('導入失敗:', error);
      message.error('導入失敗，請檢查文件格式');
    } finally {
      setLoading(false);
    }
    
    return false; // 阻止默認上傳行為
  };

  const beforeUpload = (file: File) => {
    const isJson = file.type === 'application/json' || file.name.endsWith('.json');
    if (!isJson) {
      message.error('只能上傳JSON格式的文件');
      return false;
    }
    handleImport(file);
    return false;
  };

  return (
    <Card className="export-import" title="數據管理">
      <Space direction="vertical" style={{ width: '100%' }}>
        <div>
          <h4>導出數據</h4>
          <p style={{ color: '#666', marginBottom: 16 }}>
            將所有記帳數據導出為JSON文件，方便備份和遷移
          </p>
          <Button
            type="primary"
            icon={<DownloadOutlined />}
            onClick={handleExport}
            loading={loading}
          >
            導出數據
          </Button>
        </div>
        
        <Divider />
        
        <div>
          <h4>導入數據</h4>
          <p style={{ color: '#666', marginBottom: 16 }}>
            從JSON文件導入記帳數據，會覆蓋現有數據
          </p>
          <Upload
            beforeUpload={beforeUpload}
            showUploadList={false}
            accept=".json"
          >
            <Button
              icon={<UploadOutlined />}
              loading={loading}
            >
              選擇文件導入
            </Button>
          </Upload>
        </div>
        
        <div style={{ 
          background: '#f5f5f5', 
          padding: 12, 
          borderRadius: 6,
          fontSize: 12,
          color: '#666'
        }}>
          <FileTextOutlined style={{ marginRight: 8 }} />
          支持離線操作，數據會自動保存到本地，上線後可同步到雲端
        </div>
      </Space>
    </Card>
  );
};
