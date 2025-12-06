import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { institutionAPI } from '../api/client';
import './Dashboard.css';

const CertificateVerification = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [verifications, setVerifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState({ type: '', text: '' });

    useEffect(() => {
        fetchVerifications();
    }, []);

    const fetchVerifications = async () => {
        try {
            const response = await institutionAPI.getPendingVerifications();
            setVerifications(response.verifications || []);
        } catch (err) {
            console.error('Failed to fetch verifications:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleAction = async (studentId, skillName, action) => {
        try {
            const response = await institutionAPI.verifyClaim(studentId, skillName, action);
            setMessage({ type: 'success', text: response.message });
            fetchVerifications(); // Refresh list

            // Clear message after 3 seconds
            setTimeout(() => setMessage({ type: '', text: '' }), 3000);
        } catch (err) {
            setMessage({ type: 'error', text: err.message });
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="dashboard-container">
            <nav className="dashboard-nav">
                <div className="nav-brand">
                    <Link to="/institution/dashboard" className="nav-back">← Back</Link>
                    <span>Certificate Verification</span>
                </div>
                <div className="nav-user">
                    <span className="user-name">{user?.name}</span>
                    <button onClick={handleLogout} className="btn-logout">Logout</button>
                </div>
            </nav>

            <div className="dashboard-content">
                <div className="dashboard-header">
                    <h1>✅ Verify Skill Claims</h1>
                    <p>Review and approve skill claims from students referencing your institution's certificates.</p>
                </div>

                {message.text && (
                    <div className={`message ${message.type}`}>
                        {message.text}
                    </div>
                )}

                <div className="verifications-container">
                    {loading ? (
                        <div className="loading">Loading pending requests...</div>
                    ) : verifications.length === 0 ? (
                        <div className="empty-state">
                            <span className="empty-icon">✓</span>
                            <p>No pending verifications. All caught up!</p>
                        </div>
                    ) : (
                        <div className="verification-cards">
                            {verifications.map((item, index) => (
                                <div key={index} className="verification-card">
                                    <div className="verification-card-header">
                                        <div className="student-info">
                                            <h3>{item.name}</h3>
                                            <p className="student-email">{item.email}</p>
                                        </div>
                                        <div className="skill-badge">
                                            <span className="skill-name">{item.skill.name}</span>
                                            <span className="proficiency-badge">{item.skill.proficiency}</span>
                                        </div>
                                    </div>

                                    <div className="verification-card-body">
                                        <div className="cert-info">
                                            <span className="cert-label">Certificate ID</span>
                                            <span className="cert-id">{item.skill.certificate_id}</span>
                                        </div>
                                    </div>

                                    <div className="verification-card-actions">
                                        <button
                                            className="btn-approve"
                                            onClick={() => handleAction(item._id, item.skill.name, 'approve')}
                                        >
                                            ✓ Approve
                                        </button>
                                        <button
                                            className="btn-reject"
                                            onClick={() => handleAction(item._id, item.skill.name, 'reject')}
                                        >
                                            ✕ Reject
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default CertificateVerification;

