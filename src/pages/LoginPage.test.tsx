import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { MemoryRouter, useNavigate } from 'react-router-dom';
import { LoginPage } from './LoginPage';
import { useAuth } from '../context/AuthContext';
import { AxiosError } from 'axios';

// Mock context and hooks
vi.mock('../context/AuthContext', () => ({
    useAuth: vi.fn(),
}));

const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
    const actual = await vi.importActual('react-router-dom');
    return {
        ...actual,
        useNavigate: () => mockNavigate,
    };
});

const defaultAuthContext = {
    login: vi.fn(),
    isAuthenticated: false,
    authExpiredMessage: null,
    clearAuthExpiredMessage: vi.fn(),
};

describe('LoginPage 測試案例', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        vi.mocked(useAuth).mockReturnValue(defaultAuthContext);
        // 預設將 VITE_API_URL 設為有值，這樣比較符合一般狀況
        vi.stubEnv('VITE_API_URL', 'http://localhost:3000');
    });

    afterEach(() => {
        vi.unstubAllEnvs();
    });

    const renderWithRouter = () => {
        return render(
            <MemoryRouter>
                <LoginPage />
            </MemoryRouter>
        );
    };

    describe('前端元素', () => {
        it('初始畫面渲染', () => {
            renderWithRouter();

            expect(screen.getByText('歡迎回來')).toBeInTheDocument();
            expect(screen.getByText('請登入以繼續')).toBeInTheDocument();

            // 驗證 input 是否存在而且有正確的 placeholder
            expect(screen.getByLabelText('電子郵件')).toHaveAttribute('placeholder', 'you@example.com');
            expect(screen.getByLabelText('密碼')).toHaveAttribute('placeholder', '至少 8 個字元，需包含英數');

            expect(screen.getByRole('button', { name: '登入' })).toBeInTheDocument();
        });

        it('未設定環境變數時顯示測試帳號提示', () => {
            // 模擬未設定 VITE_API_URL
            vi.stubEnv('VITE_API_URL', '');

            renderWithRouter();

            expect(screen.getByText('測試帳號：任意 email 格式 / 密碼需包含英數且8位以上')).toBeInTheDocument();
        });
    });

    describe('function 邏輯', () => {
        it('Email 格式驗證失敗', async () => {
            const user = userEvent.setup();
            renderWithRouter();

            const emailInput = screen.getByLabelText('電子郵件');
            const passwordInput = screen.getByLabelText('密碼');
            const submitButton = screen.getByRole('button', { name: '登入' });

            await user.type(emailInput, 'invalid-email');
            await user.type(passwordInput, 'Valid123'); // 密碼有效
            await user.click(submitButton);

            expect(screen.getByText('請輸入有效的 Email 格式')).toBeInTheDocument();
            expect(defaultAuthContext.login).not.toHaveBeenCalled();
        });

        it('密碼長度不足驗證失敗', async () => {
            const user = userEvent.setup();
            renderWithRouter();

            const emailInput = screen.getByLabelText('電子郵件');
            const passwordInput = screen.getByLabelText('密碼');
            const submitButton = screen.getByRole('button', { name: '登入' });

            await user.type(emailInput, 'valid@example.com');
            await user.type(passwordInput, 'a1'); // 有英數但長度不足 8
            await user.click(submitButton);

            expect(screen.getByText('密碼必須至少 8 個字元')).toBeInTheDocument();
            expect(defaultAuthContext.login).not.toHaveBeenCalled();
        });

        it('密碼未包含英數驗證失敗', async () => {
            const user = userEvent.setup();
            renderWithRouter();

            const emailInput = screen.getByLabelText('電子郵件');
            const passwordInput = screen.getByLabelText('密碼');
            const submitButton = screen.getByRole('button', { name: '登入' });

            await user.type(emailInput, 'valid@example.com');
            await user.type(passwordInput, '12345678'); // 長度大於 8 但全數字
            await user.click(submitButton);

            expect(screen.getByText('密碼必須包含英文字母和數字')).toBeInTheDocument();
            expect(defaultAuthContext.login).not.toHaveBeenCalled();
        });
    });

    describe('Mock API', () => {
        it('登入狀態與成功流程', async () => {
            const user = userEvent.setup();

            // 模擬登入 API 是個慢速的 Promise 來測試 loading 狀態
            let resolveLogin: (value: void | PromiseLike<void>) => void;
            const loginPromise = new Promise<void>((resolve) => {
                resolveLogin = resolve;
            });
            vi.mocked(defaultAuthContext.login).mockReturnValue(loginPromise);

            renderWithRouter();

            const emailInput = screen.getByLabelText('電子郵件');
            const passwordInput = screen.getByLabelText('密碼');
            const submitButton = screen.getByRole('button', { name: '登入' });

            await user.type(emailInput, 'valid@example.com');
            await user.type(passwordInput, 'Valid123');

            // 點擊登入 (不加 await 讓它停留在 loading)
            user.click(submitButton);

            // 驗證按鈕文字變化與 disabled
            await waitFor(() => {
                expect(screen.getByRole('button', { name: '登入中...' })).toBeDisabled();
            });
            expect(emailInput).toBeDisabled();
            expect(passwordInput).toBeDisabled();

            // 讓 login promise 成功
            resolveLogin!();

            // 驗證導向
            await waitFor(() => {
                expect(mockNavigate).toHaveBeenCalledWith('/dashboard', { replace: true });
            });
            expect(defaultAuthContext.login).toHaveBeenCalledWith('valid@example.com', 'Valid123');
        });

        it('登入失敗時顯示 API 錯誤訊息', async () => {
            const user = userEvent.setup();

            const error = new Error('AxiosError') as AxiosError<{ message: string }>;
            error.response = {
                data: { message: '密碼錯誤' },
                status: 401,
                statusText: 'Unauthorized',
                headers: {},
                config: {} as any,
            };
            vi.mocked(defaultAuthContext.login).mockRejectedValue(error);

            renderWithRouter();

            const emailInput = screen.getByLabelText('電子郵件');
            const passwordInput = screen.getByLabelText('密碼');
            const submitButton = screen.getByRole('button', { name: '登入' });

            await user.type(emailInput, 'valid@example.com');
            await user.type(passwordInput, 'Valid123');
            await user.click(submitButton);

            // 驗證 API 錯誤提示顯示，按鈕與 input 恢復狀態
            await waitFor(() => {
                expect(screen.getByText('密碼錯誤')).toBeInTheDocument();
            });
            expect(submitButton).not.toBeDisabled();
            expect(submitButton).toHaveTextContent('登入');
            // 注意：jsdom 裡不支援直接檢查被 alert 包含，只要知道元件在畫面即可。
        });
    });

    describe('驗證權限', () => {
        it('已登入狀態下自動導向', () => {
            // 模擬已登入
            vi.mocked(useAuth).mockReturnValue({
                ...defaultAuthContext,
                isAuthenticated: true,
            });

            renderWithRouter();

            // 應該會直接呼叫 navigate
            expect(mockNavigate).toHaveBeenCalledWith('/dashboard', { replace: true });
        });

        it('接收並顯示授權過期訊息', () => {
            // 模擬 authExpiredMessage
            const clearAuthExpiredMessageMock = vi.fn();
            vi.mocked(useAuth).mockReturnValue({
                ...defaultAuthContext,
                authExpiredMessage: '登入這節點已過期，請重新登入',
                clearAuthExpiredMessage: clearAuthExpiredMessageMock,
            });

            renderWithRouter();

            expect(screen.getByText('登入這節點已過期，請重新登入')).toBeInTheDocument();
            expect(clearAuthExpiredMessageMock).toHaveBeenCalled();
        });
    });
});
