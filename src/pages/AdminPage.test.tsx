import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { MemoryRouter, useNavigate } from 'react-router-dom';
import { AdminPage } from './AdminPage';
import { useAuth } from '../context/AuthContext';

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

describe('AdminPage 測試案例', () => {
    const mockLogout = vi.fn();

    const defaultAuthContext = {
        user: { id: 1, email: 'admin@example.com', username: 'Admin', role: 'admin' },
        logout: mockLogout,
    };

    beforeEach(() => {
        vi.clearAllMocks();
        vi.mocked(useAuth).mockReturnValue(defaultAuthContext as any);
    });

    const renderWithRouter = () => {
        return render(
            <MemoryRouter>
                <AdminPage />
            </MemoryRouter>
        );
    };

    describe('前端元素', () => {
        it('初始畫面渲染', () => {
            renderWithRouter();

            // 驗證標題與連結
            expect(screen.getByText('← 返回')).toBeInTheDocument();
            expect(screen.getByText('🛠️ 管理後台')).toBeInTheDocument();

            // 驗證角色標籤與登出按鈕
            expect(screen.getByText('管理員')).toBeInTheDocument();
            expect(screen.getByRole('button', { name: '登出' })).toBeInTheDocument();

            // 驗證說明卡片內容
            expect(screen.getByText('管理員專屬頁面')).toBeInTheDocument();
            expect(screen.getByText('只有 admin 角色可以訪問')).toBeInTheDocument();
            expect(screen.getByText('user 角色會被重定向')).toBeInTheDocument();
            expect(screen.getByText('受路由守衛保護')).toBeInTheDocument();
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
        it('角色為 admin 時顯示正確標籤', () => {
            renderWithRouter();

            const badge = screen.getByText('管理員');
            expect(badge).toBeInTheDocument();
            expect(badge).toHaveClass('role-badge', 'admin');
        });

        it('角色為 user 時顯示正確標籤', () => {
            // 模擬 user 角色
            vi.mocked(useAuth).mockReturnValue({
                user: { id: 2, email: 'user@example.com', username: 'User', role: 'user' },
                logout: mockLogout,
            } as any);

            renderWithRouter();

            const badge = screen.getByText('一般用戶');
            expect(badge).toBeInTheDocument();
            expect(badge).toHaveClass('role-badge', 'user');
        });
    });
});
