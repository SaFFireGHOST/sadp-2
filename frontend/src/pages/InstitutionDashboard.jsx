import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { institutionAPI } from '../api/client';
import './Dashboard.css';

const InstitutionDashboard = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [stats, setStats] = useState({
        courses: 0,
        certificates: 0,
        pending_verifications: 0
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const response = await institutionAPI.getDashboardStats(user?.id);
                if (response.success) {
                    setStats(response.stats);
                }
            } catch (err) {
                console.error('Failed to fetch dashboard stats:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, [user]);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="dashboard-container">
            <nav className="dashboard-nav">
                <div className="nav-brand">
                    <span className="nav-icon">🎓</span>
                    <span>Institution Portal</span>
                </div>
                <div className="nav-user">
                    <span className="user-name">{user?.name || 'Institution Admin'}</span>
                    <button onClick={handleLogout} className="btn-logout">Logout</button>
                </div>
            </nav>

            <div className="dashboard-content">
                <div className="dashboard-header">
                    <h1>Welcome, {user?.name || 'Institution Admin'}</h1>
                    <p className="role-badge">Institution Portal (M2)</p>
                </div>

                {/* Real Stats Grid */}
                <div className="stats-grid" style={{ marginBottom: '40px' }}>
                    <div className="stat-card mock-stats">
                        <span className="stat-value">{stats.courses}</span>
                        <span className="stat-label">Active Courses</span>
                    </div>
                    <div className="stat-card mock-stats">
                        <span className="stat-value">{stats.certificates}</span>
                        <span className="stat-label">Certificates Issued</span>
                    </div>
                    <div className="stat-card mock-stats">
                        <span className="stat-value" style={{ color: stats.pending_verifications > 0 ? '#fbbf24' : '#667eea' }}>
                            {stats.pending_verifications}
                        </span>
                        <span className="stat-label">Pending Verifications</span>
                    </div>
                </div>

                <div className="dashboard-grid">
                    <Link to="/institution/courses" className="dashboard-card">
                        <div className="card-icon">📚</div>
                        <h3>Course Catalog</h3>
                        <p>Add and manage courses, curriculum, and skill mappings</p>
                        <div className="card-stats">
                            <span>{stats.courses} Courses</span>
                        </div>
                    </Link>

                    <Link to="/institution/issue-certificate" className="dashboard-card">
                        <div className="card-icon">📜</div>
                        <h3>Issue Certificates</h3>
                        <p>Issue digital certificates and skill claims to students</p>
                        <div className="card-stats">
                            <span>{stats.certificates} Issued</span>
                        </div>
                    </Link>

                    <Link to="/institution/verification" className="dashboard-card">
                        <div className="card-icon">✅</div>
                        <h3>Verify Skills</h3>
                        <p>Review and approve pending skill verification requests</p>
                        <div className="card-stats">
                            <span>{stats.pending_verifications} Pending</span>
                        </div>
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default InstitutionDashboard;
