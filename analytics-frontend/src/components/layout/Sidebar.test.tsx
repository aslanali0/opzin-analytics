import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Sidebar } from './Sidebar';
import { useAuth } from '../../features/auth/AuthContext';

vi.mock('../../features/auth/AuthContext', () => ({
    useAuth: vi.fn()
}));

describe('Sidebar', () => {
    const mockProps = {
        tab: 'dashboard' as any,
        setTab: vi.fn(),
        openNewSale: vi.fn(),
        isOpen: true,
        onClose: vi.fn(),
    };

    it('renders navigation items', () => {
        (useAuth as any).mockReturnValue({
            user: { sub: 'testuser' },
            logout: vi.fn(),
            isAdmin: false
        });

        render(<Sidebar {...mockProps} />);

        expect(screen.getByText('Dashboard')).toBeInTheDocument();
        expect(screen.getByText('Sales')).toBeInTheDocument();
        expect(screen.getByText('testuser')).toBeInTheDocument();
    });

    it('renders admin panel when user is admin', () => {
        (useAuth as any).mockReturnValue({
            user: { sub: 'adminuser' },
            logout: vi.fn(),
            isAdmin: true
        });

        render(<Sidebar {...mockProps} />);

        expect(screen.getByText('Admin Panel')).toBeInTheDocument();
    });

    it('calls logout when logout button is clicked', () => {
        const logout = vi.fn();
        (useAuth as any).mockReturnValue({
            user: { sub: 'testuser' },
            logout,
            isAdmin: false
        });

        render(<Sidebar {...mockProps} />);

        const logoutBtn = screen.getByTitle('Logout');
        fireEvent.click(logoutBtn);

        expect(logout).toHaveBeenCalled();
    });
});
