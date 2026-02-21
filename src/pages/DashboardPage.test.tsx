import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { DashboardPage } from './DashboardPage';
import { useAuth } from '../context/AuthContext';
import { productApi } from '../api/productApi';
import { AxiosError } from 'axios';

// Mock dependencies
vi.mock('../context/AuthContext', () => ({
    useAuth: vi.fn(),
}));

vi.mock('../api/productApi', () => ({
    productApi: {
        getProducts: vi.fn(),
    },
}));

const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
    const actual = await vi.importActual('react-router-dom');
    return {
        ...actual,
        useNavigate: () => mockNavigate,
    };
});

describe('DashboardPage 測試案例', () => {
    const mockLogout = vi.fn();

    const mockAdminUser = { id: 1, email: 'admin@example.com', username: 'AdminUser', role: 'admin' };
    const mockNormalUser = { id: 2, email: 'user@example.com', username: 'NormalUser', role: 'user' };

    const mockProducts = [
        { id: 1, name: '商品 A', description: '這是商品 A', price: 1000 },
        { id: 2, name: '商品 B', description: '這是商品 B', price: 2500 },
    ];

    beforeEach(() => {
        vi.clearAllMocks();
        // 預設為一般用戶登入
        vi.mocked(useAuth).mockReturnValue({
            user: mockNormalUser,
            logout: mockLogout,
        } as any);
        // 預設 API 回傳空陣列
        vi.mocked(productApi.getProducts).mockResolvedValue([]);
    });

    const renderWithRouter = () => {
        return render(
            <MemoryRouter>
                <DashboardPage />
            </MemoryRouter>
        );
    };

    describe('Mock API', () => {
        it('初始狀態顯示載入中', () => {
            // 讓 API Promise 先不要 resolve
            let resolveApi: any;
            vi.mocked(productApi.getProducts).mockReturnValue(new Promise((resolve) => {
                resolveApi = resolve;
            }));

            renderWithRouter();

            expect(screen.getByText('載入商品中...')).toBeInTheDocument();

            // cleanup
            resolveApi([]);
        });

        it('API 成功取得商品列表', async () => {
            vi.mocked(productApi.getProducts).mockResolvedValue(mockProducts);

            renderWithRouter();

            // 等待載入完成
            await waitFor(() => {
                expect(screen.queryByText('載入商品中...')).not.toBeInTheDocument();
            });

            // 驗證商品渲染
            expect(screen.getByText('商品 A')).toBeInTheDocument();
            expect(screen.getByText('這是商品 A')).toBeInTheDocument();
            expect(screen.getByText('NT$ 1,000')).toBeInTheDocument();

            expect(screen.getByText('商品 B')).toBeInTheDocument();
            expect(screen.getByText('這是商品 B')).toBeInTheDocument();
            expect(screen.getByText('NT$ 2,500')).toBeInTheDocument();
        });

        it('API 取得商品失敗顯示錯誤訊息', async () => {
            const error = new Error('AxiosError') as AxiosError<{ message: string }>;
            error.response = {
                data: { message: '無法連接伺服器' },
                status: 500,
                statusText: 'Internal Server Error',
                headers: {},
                config: {} as any,
            };
            vi.mocked(productApi.getProducts).mockRejectedValue(error);

            renderWithRouter();

            await waitFor(() => {
                expect(screen.getByText('無法連接伺服器')).toBeInTheDocument();
            });
            // 載入狀態應該消失
            expect(screen.queryByText('載入商品中...')).not.toBeInTheDocument();
        });

        it('API 回傳 401 錯誤時不顯示元件內錯誤', async () => {
            const error = new Error('AxiosError') as AxiosError<{ message: string }>;
            error.response = {
                data: { message: 'Token Expired' },
                status: 401,
                statusText: 'Unauthorized',
                headers: {},
                config: {} as any,
            };
            vi.mocked(productApi.getProducts).mockRejectedValue(error);

            renderWithRouter();

            await waitFor(() => {
                // 401 也會觸發 loading 結束
                expect(screen.queryByText('載入商品中...')).not.toBeInTheDocument();
            });
            // 並且不應該顯示錯誤提示 (因為交給 axios interceptor 處理)
            expect(screen.queryByText('Token Expired')).not.toBeInTheDocument();
            expect(screen.queryByText('無法載入商品資料')).not.toBeInTheDocument();
        });
    });

    describe('function 邏輯', () => {
        it('點擊登出按鈕', async () => {
            const userEventSetup = userEvent.setup();
            renderWithRouter();

            const logoutButton = screen.getByRole('button', { name: '登出' });
            await userEventSetup.click(logoutButton);

            expect(mockLogout).toHaveBeenCalled();
            expect(mockNavigate).toHaveBeenCalledWith('/login', { replace: true, state: null });
        });
    });

    describe('驗證權限', () => {
        it('身分為 admin 時的使用者介面', () => {
            vi.mocked(useAuth).mockReturnValue({
                user: mockAdminUser,
                logout: mockLogout,
            } as any);

            renderWithRouter();

            // 1. 歡迎文字顯示「Welcome, AdminUser 👋」，頭像為 'A'。
            expect(screen.getByText('Welcome, AdminUser 👋')).toBeInTheDocument();
            // 透過 text finding 頭像，因為它可能是唯一的 A
            const avatar = screen.getByText('A');
            expect(avatar).toHaveClass('avatar');

            // 2. 顯示「管理員」角色標籤。
            expect(screen.getByText('管理員')).toBeInTheDocument();

            // 3. Header 導覽列出現「🛠️ 管理後台」的連結。
            expect(screen.getByRole('link', { name: '🛠️ 管理後台' })).toBeInTheDocument();
        });

        it('身分為 user 時的使用者介面', () => {
            // beforeEach 已經設定為 user
            renderWithRouter();

            // 1. 歡迎文字顯示「Welcome, NormalUser 👋」，頭像為 'N'。
            expect(screen.getByText('Welcome, NormalUser 👋')).toBeInTheDocument();
            const avatar = screen.getByText('N');
            expect(avatar).toHaveClass('avatar');

            // 2. 顯示「一般用戶」角色標籤。
            expect(screen.getByText('一般用戶')).toBeInTheDocument();

            // 3. Header 導覽列不顯示「🛠️ 管理後台」的連結。
            expect(screen.queryByRole('link', { name: '🛠️ 管理後台' })).not.toBeInTheDocument();
        });
    });
});
