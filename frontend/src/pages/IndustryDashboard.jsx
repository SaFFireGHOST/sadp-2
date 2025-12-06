import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Dashboard.css';

const IndustryDashboard = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="dashboard-container">
            <nav className="dashboard-nav">
                <div className="nav-brand">
                    <span className="nav-icon">🏭</span>
                    <span>Industry Portal</span>
                </div>
                <div className="nav-user">
                    <span className="user-name">{user?.name || 'Industry User'}</span>
                    <button onClick={handleLogout} className="btn-logout">Logout</button>
                </div>
            </nav>

            <div className="dashboard-content">
                <div className="coming-soon-container">
                    <div className="coming-soon-icon">🚧</div>
                    <h1>Coming Soon</h1>
                    <p className="coming-soon-subtitle">Industry Dashboard</p>
                    <p className="coming-soon-description">
                        This feature is currently under development. The Industry Portal will include:
                    </p>

                    <div className="feature-list">
                        <div className="feature-item">
                            <span className="feature-icon">👥</span>
                            <span>Browse Skilled Candidates</span>
                        </div>
                        <div className="feature-item">
                            <span className="feature-icon">📋</span>
                            <span>Post Job Requirements</span>
                        </div>
                        <div className="feature-item">
                            <span className="feature-icon">🔍</span>
                            <span>Skill-based Matching</span>
                        </div>
                        <div className="feature-item">
                            <span className="feature-icon">📊</span>
                            <span>Analytics Dashboard</span>
                        </div>
                    </div>

                    <div className="mock-stats">
                        <h3>Preview Stats (Mock Data)</h3>
                        <div className="stats-grid">
                            <div className="stat-card">
                                <span className="stat-value">1,250</span>
                                <span className="stat-label">Total Candidates</span>
                            </div>
                            <div className="stat-card">
                                <span className="stat-value">87</span>
                                <span className="stat-label">Matched Profiles</span>
                            </div>
                            <div className="stat-card">
                                <span className="stat-value">12</span>
                                <span className="stat-label">Pending Reviews</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default IndustryDashboard;
