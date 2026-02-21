---
description: LoginPage 測試案例
---

> 狀態：初始為 [ ]、完成為 [x]
> 注意：狀態只能在測試通過後由流程更新。
> 測試類型：前端元素、function 邏輯、Mock API、驗證權限

---

## [x] 【前端元素】初始畫面渲染
**範例輸入**：開啟網頁進入 LoginPage
**期待輸出**：顯示 email 輸入框、密碼輸入框、登入按鈕、以及「歡迎回來」等文字。

---

## [x] 【前端元素】未設定環境變數時顯示測試帳號提示
**範例輸入**：`import.meta.env.VITE_API_URL` 為 undefined
**期待輸出**：畫面底部顯示「測試帳號：任意 email 格式 / 密碼需包含英數且8位以上」文字。

---

## [x] 【function 邏輯】Email 格式驗證失敗
**範例輸入**：Email 輸入 `invalid-email`，密碼輸入有效值，點擊登入
**期待輸出**：顯示「請輸入有效的 Email 格式」錯誤提示，不呼叫登入 API。

---

## [x] 【function 邏輯】密碼長度不足驗證失敗
**範例輸入**：輸入有效的 Email，密碼輸入 `a1`，點擊登入
**期待輸出**：顯示「密碼必須至少 8 個字元」錯誤提示，不呼叫登入 API。

---

## [x] 【function 邏輯】密碼未包含英數驗證失敗
**範例輸入**：輸入有效的 Email，密碼輸入純數字 `12345678`，點擊登入
**期待輸出**：顯示「密碼必須包含英文字母和數字」錯誤提示，不呼叫登入 API。

---

## [x] 【Mock API】登入狀態與成功流程
**範例輸入**：輸入正確 Email 與密碼，Mock API 成功回應
**期待輸出**：
1. 點擊登入後，按鈕顯示「登入中...」，輸入框與按鈕皆套用 disabled 狀態。
2. 成功登入後，自動導向至 `/dashboard` (`replace: true`)。

---

## [] 【Mock API】登入失敗時顯示 API 錯誤訊息
**範例輸入**：輸入正確 Email 與密碼，Mock API 拋出錯誤（`message: '登入失敗，請稍後再試'`）
**期待輸出**：畫面上方顯示警告 banner 及對應 API 錯誤訊息，輸入框與按鈕解除 disabled 狀態。

---

## [] 【驗證權限】已登入狀態下自動導向
**範例輸入**：Mock `useAuth` 的 `isAuthenticated` 為 `true` 時進入此頁面
**期待輸出**：組件渲染後直接導向至 `/dashboard` (`replace: true`)。

---

## [] 【驗證權限】接收並顯示授權過期訊息
**範例輸入**：Mock `useAuth` 的 `authExpiredMessage` 為 `請重新登入` 時進入此頁面
**期待輸出**：畫面顯示包含此訊息的錯誤 banner，並且呼叫 `clearAuthExpiredMessage`。
