import React, { useState, useRef } from 'react';
import { Card, Button, message, Spin } from 'antd';
import { AudioOutlined, StopOutlined } from '@ant-design/icons';
import { VoiceRecognition } from '../utils/voiceRecognition';
import { NaturalLanguageParser } from '../utils/naturalLanguageParser';
import { db } from '../database';
import { v4 as uuidv4 } from 'uuid';

export const VoiceInput: React.FC = () => {
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [lastResult, setLastResult] = useState<string>('');
  
  const voiceRecognition = useRef(new VoiceRecognition());
  const parser = useRef(new NaturalLanguageParser());

  const handleStartListening = () => {
    if (!voiceRecognition.current.isSupported()) {
      message.error('您的瀏覽器不支持語音識別功能');
      return;
    }

    setIsListening(true);
    setLastResult('');

    voiceRecognition.current.startListening(
      async (result) => {
        setIsListening(false);
        setIsProcessing(true);
        setLastResult(result.text);

        try {
          // 解析語音輸入
          const parsedExpense = parser.current.parseVoiceInput(result.text);
          
          if (parsedExpense) {
            // 保存到數據庫
            const expense = {
              id: uuidv4(),
              amount: parsedExpense.amount,
              category: parsedExpense.category,
              description: parsedExpense.description,
              date: parsedExpense.date || new Date().toISOString().split('T')[0],
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
              isSynced: false
            };

            await db.expenses.add(expense);
            message.success(`已記錄：${parsedExpense.description} ${parsedExpense.amount}元`);
          } else {
            message.warning('無法解析語音內容，請重試或手動輸入');
          }
        } catch (error) {
          console.error('保存記錄失敗:', error);
          message.error('保存記錄失敗，請重試');
        } finally {
          setIsProcessing(false);
        }
      },
      (error) => {
        setIsListening(false);
        setIsProcessing(false);
        message.error(`語音識別錯誤: ${error}`);
      }
    );
  };

  const handleStopListening = () => {
    voiceRecognition.current.stopListening();
    setIsListening(false);
  };

  return (
    <Card className="voice-input-card">
      <h3 style={{ color: 'white', marginBottom: 16 }}>語音記帳</h3>
      <p style={{ color: 'rgba(255,255,255,0.8)', marginBottom: 20 }}>
        點擊按鈕開始語音輸入，例如：「今天午餐花了150元」
      </p>
      
      <div style={{ textAlign: 'center' }}>
        {isProcessing ? (
          <Spin size="large" style={{ color: 'white' }} />
        ) : (
          <Button
            className={`voice-button ${isListening ? 'listening' : ''}`}
            onClick={isListening ? handleStopListening : handleStartListening}
            icon={isListening ? <StopOutlined /> : <AudioOutlined />}
          />
        )}
        
        <div style={{ marginTop: 16, color: 'white' }}>
          {isListening ? '正在聆聽...' : isProcessing ? '處理中...' : '點擊開始語音輸入'}
        </div>
        
        {lastResult && (
          <div style={{ 
            marginTop: 16, 
            padding: 12, 
            background: 'rgba(255,255,255,0.1)', 
            borderRadius: 8,
            color: 'white'
          }}>
            識別結果：{lastResult}
          </div>
        )}
      </div>
    </Card>
  );
};
