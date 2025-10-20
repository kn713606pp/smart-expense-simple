import React, { useState, useEffect } from 'react';
import { Card, List, Button, Popconfirm, message, Empty, Tag, Space, Statistic, Row, Col } from 'antd';
import { DeleteOutlined, EditOutlined } from '@ant-design/icons';
import { db } from '../database';
import { Expense } from '../types';
import dayjs from 'dayjs';

export const ExpenseList: React.FC = () => {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalAmount, setTotalAmount] = useState(0);

  useEffect(() => {
    loadExpenses();
    
    // 監聽更新事件
    const handleUpdate = () => {
      loadExpenses();
    };
    
    window.addEventListener('expenseUpdated', handleUpdate);
    return () => window.removeEventListener('expenseUpdated', handleUpdate);
  }, []);

  const loadExpenses = async () => {
    try {
      setLoading(true);
      const allExpenses = await db.expenses.orderBy('date').reverse().toArray();
      setExpenses(allExpenses);
      
      // 計算總金額
      const total = allExpenses.reduce((sum, expense) => sum + expense.amount, 0);
      setTotalAmount(total);
    } catch (error) {
      console.error('載入記錄失敗:', error);
      message.error('載入記錄失敗');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await db.expenses.delete(id);
      message.success('記錄已刪除');
      loadExpenses();
    } catch (error) {
      console.error('刪除記錄失敗:', error);
      message.error('刪除記錄失敗');
    }
  };

  const formatAmount = (amount: number) => {
    return `NT$ ${amount.toLocaleString()}`;
  };

  const getCategoryColor = (category: string) => {
    const colors: { [key: string]: string } = {
      '餐飲': '#ff7875',
      '交通': '#40a9ff',
      '購物': '#73d13d',
      '娛樂': '#ffc53d',
      '醫療': '#ff9c6e',
      '教育': '#b37feb',
      '其他': '#d9d9d9'
    };
    return colors[category] || '#d9d9d9';
  };

  return (
    <div>
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={12}>
          <Card>
            <Statistic
              title="總支出"
              value={totalAmount}
              formatter={(value) => formatAmount(Number(value))}
              valueStyle={{ color: '#ff4d4f' }}
            />
          </Card>
        </Col>
        <Col span={12}>
          <Card>
            <Statistic
              title="記錄筆數"
              value={expenses.length}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
      </Row>

      <Card title="支出記錄" loading={loading}>
        {expenses.length === 0 ? (
          <Empty description="暫無記錄" />
        ) : (
          <List
            dataSource={expenses}
            renderItem={(expense) => (
              <List.Item
                actions={[
                  <Popconfirm
                    title="確定要刪除這筆記錄嗎？"
                    onConfirm={() => handleDelete(expense.id)}
                    okText="確定"
                    cancelText="取消"
                  >
                    <Button
                      type="text"
                      danger
                      icon={<DeleteOutlined />}
                      size="small"
                    >
                      刪除
                    </Button>
                  </Popconfirm>
                ]}
              >
                <List.Item.Meta
                  title={
                    <Space>
                      <span style={{ fontSize: 18, fontWeight: 'bold', color: '#ff4d4f' }}>
                        {formatAmount(expense.amount)}
                      </span>
                      <Tag color={getCategoryColor(expense.category)}>
                        {expense.category}
                      </Tag>
                    </Space>
                  }
                  description={
                    <div>
                      <div style={{ marginBottom: 4 }}>{expense.description}</div>
                      <div style={{ color: '#999', fontSize: 12 }}>
                        {dayjs(expense.date).format('YYYY年MM月DD日')}
                        {!expense.isSynced && (
                          <Tag color="orange" size="small" style={{ marginLeft: 8 }}>
                            未同步
                          </Tag>
                        )}
                      </div>
                    </div>
                  }
                />
              </List.Item>
            )}
          />
        )}
      </Card>
    </div>
  );
};
