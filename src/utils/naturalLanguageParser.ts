import { ParsedExpense } from '../types';

export class NaturalLanguageParser {
  private categoryKeywords: { [key: string]: string[] } = {
    '餐飲': ['吃', '飯', '餐廳', '咖啡', '早餐', '午餐', '晚餐', '宵夜', '飲料', '食物'],
    '交通': ['車', '計程車', '公車', '捷運', '油錢', '停車', '機票', '火車', '高鐵'],
    '購物': ['買', '購物', '衣服', '鞋子', '包包', '化妝品', '超市', '網購'],
    '娛樂': ['電影', '唱歌', '遊戲', '旅遊', '門票', 'KTV', '看電影', '玩'],
    '醫療': ['看病', '藥', '醫院', '診所', '健檢', '牙醫', '檢查'],
    '教育': ['學費', '書', '課程', '補習', '學', '教育', '培訓'],
    '其他': ['其他', '雜項', '費用', '支出']
  };

  parseVoiceInput(text: string): ParsedExpense | null {
    try {
      // 清理輸入文本
      const cleanText = text.trim().toLowerCase();
      
      // 提取金額
      const amount = this.extractAmount(cleanText);
      if (amount === 0) return null;

      // 提取分類
      const category = this.extractCategory(cleanText);

      // 提取描述
      const description = this.extractDescription(cleanText, amount);

      // 提取日期（如果有的話）
      const date = this.extractDate(cleanText);

      return {
        amount,
        category,
        description,
        date: date || new Date().toISOString().split('T')[0]
      };
    } catch (error) {
      console.error('解析語音輸入失敗:', error);
      return null;
    }
  }

  private extractAmount(text: string): number {
    // 匹配各種金額格式
    const patterns = [
      /(\d+)\s*元/,           // "100元"
      /(\d+)\s*塊/,           // "100塊"
      /(\d+)\s*塊錢/,         // "100塊錢"
      /(\d+)\s*台幣/,        // "100台幣"
      /(\d+)\s*ntd/,         // "100ntd"
      /(\d+)\s*nt/,          // "100nt"
      /花\s*了?\s*(\d+)/,     // "花了100"
      /(\d+)\s*塊錢/,        // "100塊錢"
      /(\d+)\s*元整/,        // "100元整"
    ];

    for (const pattern of patterns) {
      const match = text.match(pattern);
      if (match) {
        return parseInt(match[1], 10);
      }
    }

    // 嘗試提取純數字
    const numberMatch = text.match(/(\d+)/);
    if (numberMatch) {
      const num = parseInt(numberMatch[1], 10);
      // 如果數字在合理範圍內，認為是金額
      if (num > 0 && num < 1000000) {
        return num;
      }
    }

    return 0;
  }

  private extractCategory(text: string): string {
    for (const [category, keywords] of Object.entries(this.categoryKeywords)) {
      for (const keyword of keywords) {
        if (text.includes(keyword)) {
          return category;
        }
      }
    }
    return '其他';
  }

  private extractDescription(text: string, amount: number): string {
    // 移除金額相關詞彙
    let description = text
      .replace(/\d+\s*[元塊錢台幣ntdnt整]/, '')
      .replace(/花\s*了?\s*\d+/, '')
      .replace(/\d+/, '')
      .trim();

    // 如果描述太短或為空，使用默認描述
    if (description.length < 2) {
      description = `語音記錄 ${amount}元`;
    }

    return description;
  }

  private extractDate(text: string): string | null {
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];
    
    // 檢查是否包含日期相關詞彙
    if (text.includes('今天') || text.includes('今日')) {
      return todayStr;
    }
    
    if (text.includes('昨天') || text.includes('昨日')) {
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);
      return yesterday.toISOString().split('T')[0];
    }

    // 可以擴展更多日期解析邏輯
    return null;
  }
}
