---
description: DashboardPage 測試案例
---

> 狀態：初始為 [ ]、完成為 [x]
> 注意：狀態只能在測試通過後由流程更新。
> 測試類型：前端元素、function 邏輯、Mock API、驗證權限

---

## [] 【Mock API】初始狀態顯示載入中
**範例輸入**：組件剛掛載，API 尚未回傳結果
**期待輸出**：商品列表區塊顯示「載入商品中...」及 Loading spinner。

---

## [] 【Mock API】API 成功取得商品列表
**範例輸入**：Mock `productApi.getProducts()` 成功回傳商品陣列
**期待輸出**：畫面不顯示載入中與錯誤訊息，並正確渲染出商品卡片（包含商品名稱、描述及格式化後的價格）。

---

## [] 【Mock API】API 取得商品失敗顯示錯誤訊息
**範例輸入**：Mock `productApi.getProducts()` 拋出錯誤 (status: 500, message: '無法連接伺服器')
**期待輸出**：商品列表區塊顯示「無法連接伺服器」的錯誤提示卡片。

---

## [] 【Mock API】API 回傳 401 錯誤時不顯示元件內錯誤
**範例輸入**：Mock `productApi.getProducts()` 拋出 401 Unauthorized 錯誤
**期待輸出**：元件的 catch 區塊中直接 return（交由攔截器處理），畫面錯誤狀態維持 null。

---

## [] 【function 邏輯】點擊登出按鈕
**範例輸入**：點擊「登出」按鈕
**期待輸出**：觸發 `logout()` 方法，並使用 `navigate('/login', { replace: true, state: null })` 進行路由導向。

---

## [] 【驗證權限】身分為 admin 時的使用者介面
**範例輸入**：Mock `useAuth` 的 `user` (role: 'admin', username: 'AdminUser')
**期待輸出**：
1. 歡迎文字顯示「Welcome, AdminUser 👋」，頭像為 'A'。
2. 顯示「管理員」角色標籤。
3. Header 導覽列出現「🛠️ 管理後台」的連結。

---

## [] 【驗證權限】身分為 user 時的使用者介面
**範例輸入**：Mock `useAuth` 的 `user` (role: 'user', username: 'NormalUser')
**期待輸出**：
1. 歡迎文字顯示「Welcome, NormalUser 👋」，頭像為 'N'。
2. 顯示「一般用戶」角色標籤。
3. Header 導覽列**不顯示**「🛠️ 管理後台」的連結。
