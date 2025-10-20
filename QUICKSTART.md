# 快速開始指南

## 安裝和運行

1. **安裝依賴**
   ```bash
   npm install
   ```

2. **啟動開發服務器**
   ```bash
   npm run dev
   ```

3. **打開瀏覽器**
   訪問 `http://localhost:5173`

## 功能測試

### 語音記帳測試
1. 點擊語音按鈕（需要授權麥克風）
2. 說出消費內容，例如：
   - "今天午餐花了150元"
   - "買咖啡花了80塊"
   - "計程車費120元"
3. 系統會自動解析並保存記錄

### 手動記帳測試
1. 填寫金額、分類、描述
2. 選擇日期（默認今天）
3. 點擊"添加記錄"

### 數據管理測試
1. 點擊"導出數據"下載JSON文件
2. 點擊"選擇文件導入"上傳JSON文件
3. 測試離線/在線同步功能

## 部署到GitHub Pages

1. **推送代碼到GitHub**
   ```bash
   git add .
   git commit -m "Initial commit"
   git push origin main
   ```

2. **啟用GitHub Pages**
   - 進入Repository Settings
   - 找到Pages設置
   - 選擇GitHub Actions作為源

3. **自動部署**
   - 每次推送到main分支都會自動部署
   - 部署完成後可在 `https://yourusername.github.io/smart-expense-simple` 訪問

## 注意事項

- 語音識別需要HTTPS環境
- 建議使用Chrome瀏覽器
- 首次使用需要授權麥克風權限
- 數據會自動保存到本地瀏覽器
