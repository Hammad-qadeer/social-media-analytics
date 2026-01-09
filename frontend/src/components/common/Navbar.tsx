import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { Button } from './Button';
import { BarChart3, FileText, TrendingUp, LogOut } from 'lucide-react';
import './Navbar.css';

export const Navbar: React.FC = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    if (!user) return null;

    return (
        <nav className="navbar">
            <div className="navbar-container">
                <Link to="/" className="navbar-brand">
                    <BarChart3 size={24} />
                    <span>Social Analytics</span>
                </Link>

                <div className="navbar-links">
                    <Link to="/" className="nav-link">
                        <BarChart3 size={18} />
                        Dashboard
                    </Link>
                    <Link to="/posts" className="nav-link">
                        <FileText size={18} />
                        Posts
                    </Link>
                    <Link to="/analytics" className="nav-link">
                        <TrendingUp size={18} />
                        Analytics
                    </Link>
                </div>

                <div className="navbar-user">
                    <span className="user-email">{user.email}</span>
                    <Button variant="secondary" size="sm" onClick={handleLogout}>
                        <LogOut size={16} />
                        Logout
                    </Button>
                </div>
            </div>
        </nav>
    );
};
