import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { studentAPI } from '../api/client';
import './Dashboard.css';

const StudentDashboard = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [recommendations, setRecommendations] = useState([]);
    const [applying, setApplying] = useState(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [profileRes, recommendationsRes] = await Promise.all([
                    studentAPI.getProfile(),
                    studentAPI.getRecommendations()
                ]);
                setProfile(profileRes.profile);
                setRecommendations(recommendationsRes.recommendations || []);
            } catch (err) {
                console.error('Failed to fetch data:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const handleApply = async (jobId) => {
        setApplying(jobId);
        try {
            await studentAPI.applyForJob(jobId);
            alert('Application submitted successfully!');
        } catch (err) {
            console.error('Failed to apply:', err);
            alert('Failed to apply. Please try again.');
        } finally {
            setApplying(null);
        }
    };

    if (loading) {
        return (
            <div className="dashboard-container">
                <div className="loading-spinner">Loading...</div>
            </div>
        );
    }

    return (
        <div className="dashboard-container">
            <nav className="dashboard-nav">
                <div className="nav-brand">
                    <span className="nav-icon">🎓</span>
                    <span>National Skills Database</span>
                </div>
                <div className="nav-user">
                    <span className="user-name">{user?.name || 'Student'}</span>
                    <button onClick={handleLogout} className="btn-logout">
                        Logout
                    </button>
                </div>
            </nav>

            <div className="dashboard-content">
                <div className="dashboard-header">
                    <h1>Welcome, {profile?.name || user?.name}!</h1>
                    <p className="role-badge">Student Portal</p>
                </div>

                <div className="dashboard-grid">
                    <Link to="/student/skills" className="dashboard-card">
                        <div className="card-icon">💡</div>
                        <h3>Skill Profile</h3>
                        <p>Manage your skills, proficiency levels, and evidence</p>
                        <div className="card-stats">
                            <span>{profile?.skills?.length || 0} Skills Added</span>
                        </div>
                        <span className="card-badge">F8</span>
                    </Link>

                    <Link to="/student/privacy" className="dashboard-card">
                        <div className="card-icon">🔒</div>
                        <h3>Privacy Settings</h3>
                        <p>Control who can view your profile and skills</p>
                        <div className="card-stats">
                            <span>Manage Consent</span>
                        </div>
                        <span className="card-badge">F9</span>
                    </Link>

                    <div className="dashboard-card info-card">
                        <div className="card-icon">📊</div>
                        <h3>Profile Overview</h3>
                        <div className="profile-info">
                            <div className="info-row">
                                <span className="info-label">Email:</span>
                                <span className="info-value">{profile?.email || user?.email}</span>
                            </div>
                            <div className="info-row">
                                <span className="info-label">Role:</span>
                                <span className="info-value">Student</span>
                            </div>
                            <div className="info-row">
                                <span className="info-label">Skills:</span>
                                <span className="info-value">{profile?.skills?.length || 0}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Recommendations Section */}
                <div className="recommendations-section" style={{ marginTop: '40px' }}>
                    <h2 style={{ color: '#fff', marginBottom: '20px' }}>Recommended Jobs & Training</h2>
                    <div className="dashboard-grid">
                        {recommendations.map((item) => (
                            <div key={item.id} className="dashboard-card" style={{ cursor: 'default' }}>
                                <div className="card-icon">{item.type === 'Job' ? '💼' : '🎓'}</div>
                                <h3>{item.title}</h3>
                                <p style={{ color: '#667eea', fontWeight: '600' }}>{item.company || item.provider}</p>
                                <p>{item.location || item.duration}</p>
                                <div className="skills-matched" style={{ marginBottom: '16px' }}>
                                    {item.skills_matched.map((skill, idx) => (
                                        <span key={idx} style={{
                                            display: 'inline-block',
                                            background: 'rgba(255,255,255,0.1)',
                                            padding: '2px 8px',
                                            borderRadius: '4px',
                                            fontSize: '0.8rem',
                                            marginRight: '4px',
                                            marginBottom: '4px',
                                            color: '#fff'
                                        }}>
                                            {skill}
                                        </span>
                                    ))}
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span style={{ color: '#10b981', fontWeight: 'bold' }}>{item.match_score}% Match</span>
                                    <button
                                        onClick={() => handleApply(item.id)}
                                        disabled={applying === item.id}
                                        style={{
                                            background: 'linear-gradient(135deg, #667eea, #764ba2)',
                                            border: 'none',
                                            padding: '8px 16px',
                                            borderRadius: '8px',
                                            color: '#fff',
                                            cursor: 'pointer',
                                            opacity: applying === item.id ? 0.7 : 1
                                        }}
                                    >
                                        {applying === item.id ? 'Applying...' : 'Apply'}
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StudentDashboard;
