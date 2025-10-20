import React, { useState, useEffect } from 'react';
import { Card, Form, Input, InputNumber, Select, DatePicker, Button, message } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { db } from '../database';
import { v4 as uuidv4 } from 'uuid';
import dayjs from 'dayjs';

const { Option } = Select;

export const AddExpenseForm: React.FC = () => {
  const [form] = Form.useForm();
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      const cats = await db.categories.toArray();
      setCategories(cats);
    } catch (error) {
      console.error('載入分類失敗:', error);
    }
  };

  const handleSubmit = async (values: any) => {
    setLoading(true);
    try {
      const expense = {
        id: uuidv4(),
        amount: values.amount,
        category: values.category,
        description: values.description,
        date: values.date ? values.date.format('YYYY-MM-DD') : dayjs().format('YYYY-MM-DD'),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        isSynced: false
      };

      await db.expenses.add(expense);
      message.success('記錄已保存');
      form.resetFields();
      
      // 觸發列表更新
      window.dispatchEvent(new CustomEvent('expenseUpdated'));
    } catch (error) {
      console.error('保存記錄失敗:', error);
      message.error('保存記錄失敗，請重試');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card title="手動記帳" style={{ height: 'fit-content' }}>
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        initialValues={{
          date: dayjs(),
          category: '餐飲'
        }}
      >
        <Form.Item
          label="金額"
          name="amount"
          rules={[{ required: true, message: '請輸入金額' }]}
        >
          <InputNumber
            style={{ width: '100%' }}
            placeholder="請輸入金額"
            min={0}
            precision={0}
            formatter={(value) => `NT$ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
            parser={(value) => value!.replace(/NT\$\s?|(,*)/g, '')}
          />
        </Form.Item>

        <Form.Item
          label="分類"
          name="category"
          rules={[{ required: true, message: '請選擇分類' }]}
        >
          <Select placeholder="請選擇分類">
            {categories.map(cat => (
              <Option key={cat.id} value={cat.name}>
                <span style={{ marginRight: 8 }}>{cat.icon}</span>
                {cat.name}
              </Option>
            ))}
          </Select>
        </Form.Item>

        <Form.Item
          label="描述"
          name="description"
          rules={[{ required: true, message: '請輸入描述' }]}
        >
          <Input placeholder="請輸入描述" />
        </Form.Item>

        <Form.Item
          label="日期"
          name="date"
        >
          <DatePicker style={{ width: '100%' }} />
        </Form.Item>

        <Form.Item>
          <Button
            type="primary"
            htmlType="submit"
            icon={<PlusOutlined />}
            loading={loading}
            block
          >
            添加記錄
          </Button>
        </Form.Item>
      </Form>
    </Card>
  );
};
