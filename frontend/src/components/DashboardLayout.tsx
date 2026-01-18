import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './DashboardLayout.css';

export default function DashboardLayout() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    return (
        <div className="dashboard">
            <aside className="sidebar">
                <div className="sidebar-header">
                    <h1 className="logo">🔐 Cypher</h1>
                </div>

                <nav className="sidebar-nav">
                    <NavLink to="/profile" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                        <span className="nav-icon">👤</span>
                        <span>Профиль</span>
                    </NavLink>

                    {user?.is_admin && (
                        <>
                            <NavLink to="/users" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                                <span className="nav-icon">👥</span>
                                <span>Пользователи</span>
                            </NavLink>

                            <NavLink to="/caesar" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                                <span className="nav-icon">🔤</span>
                                <span>Шифр Цезаря</span>
                            </NavLink>

                            <NavLink to="/stegano" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                                <span className="nav-icon">🔏</span>
                                <span>Стеганография</span>
                            </NavLink>

                            <NavLink to="/storage" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                                <span className="nav-icon">📁</span>
                                <span>Хранилище</span>
                            </NavLink>
                        </>
                    )}

                    <NavLink to="/utils" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                        <span className="nav-icon">⚙️</span>
                        <span>Инструменты</span>
                    </NavLink>
                </nav>

                <div className="sidebar-footer">
                    <div className="user-info">
                        <span className="user-name">{user?.username}</span>
                        <span className={`badge ${user?.is_admin ? 'badge-admin' : 'badge-user'}`}>
                            {user?.is_admin ? 'admin' : 'user'}
                        </span>
                    </div>
                    <button className="btn btn-secondary" onClick={handleLogout}>
                        Выйти
                    </button>
                </div>
            </aside>

            <main className="main-content">
                <Outlet />
            </main>
        </div>
    );
}
