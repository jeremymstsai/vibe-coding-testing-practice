---
description: AdminPage 測試案例
---

> 狀態：初始為 [ ]、完成為 [x]
> 注意：狀態只能在測試通過後由流程更新。
> 測試類型：前端元素、function 邏輯、驗證權限

---

## [] 【前端元素】初始畫面渲染
**範例輸入**：組件渲染 (Mock `user` 有基礎資料)
**期待輸出**：畫面顯示「返回」連結、「管理後台」標題、角色標籤(Badge)、登出按鈕，以及畫面中央的管理員專屬說明卡片。

---

## [] 【function 邏輯】點擊登出按鈕
**範例輸入**：點擊「登出」按鈕
**期待輸出**：觸發 `logout()` 方法，並使用 `navigate('/login', { replace: true, state: null })` 進行路由導向。

---

## [] 【驗證權限】角色為 admin 時顯示正確標籤
**範例輸入**：Mock `useAuth` 的 `user.role` 為 `admin`
**期待輸出**：Header 的角色標籤 (Role badge) 顯示「管理員」，且包含 `admin` 樣式類別。

---

## [] 【驗證權限】角色為 user 時顯示正確標籤
**範例輸入**：Mock `useAuth` 的 `user.role` 為 `user`
**期待輸出**：Header 的角色標籤 (Role badge) 顯示「一般用戶」，且包含 `user` 樣式類別（雖然實務上可能被路由擋下，但確認組件本身的渲染正確）。
