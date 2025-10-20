import React, { useState, useEffect } from 'react';
import { ConfigProvider, Layout, message } from 'antd';
import zhTW from 'antd/locale/zh_TW';
import { ExpenseList } from './components/ExpenseList';
import { AddExpenseForm } from './components/AddExpenseForm';
import { VoiceInput } from './components/VoiceInput';
import { SyncStatus } from './components/SyncStatus';
import { ExportImport } from './components/ExportImport';
import { initializeDefaultCategories } from './database';
import './App.css';

const { Header, Content, Footer } = Layout;

const App: React.FC = () => {
  const [messageApi, contextHolder] = message.useMessage();

  useEffect(() => {
    // 初始化數據庫
    initializeDefaultCategories().catch(console.error);
  }, []);

  return (
    <ConfigProvider locale={zhTW}>
      <Layout className="app-layout">
        <Header className="app-header">
          <h1 style={{ color: 'white', margin: 0 }}>智能記帳軟體</h1>
        </Header>
        
        <Content className="app-content">
          <div className="content-wrapper">
            <SyncStatus />
            
            <div className="input-section">
              <VoiceInput />
              <AddExpenseForm />
            </div>
            
            <ExpenseList />
            
            <ExportImport />
          </div>
        </Content>
        
        <Footer className="app-footer">
          智能記帳軟體 ©2024 - 支持語音輸入和離線操作
        </Footer>
        
        {contextHolder}
      </Layout>
    </ConfigProvider>
  );
};

export default App;
