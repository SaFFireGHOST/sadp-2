import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { studentAPI } from '../api/client';
import './Dashboard.css';

const PrivacySettings = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [settings, setSettings] = useState({
        shareWithIndustry: false,
        shareWithInstitution: false,
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });

    useEffect(() => {
        fetchSettings();
    }, []);

    const fetchSettings = async () => {
        try {
            const response = await studentAPI.getPrivacy();
            setSettings(response.privacy || {
                shareWithIndustry: false,
                shareWithInstitution: false,
            });
        } catch (err) {
            console.error('Failed to fetch privacy settings:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleToggle = async (setting) => {
        const newSettings = {
            ...settings,
            [setting]: !settings[setting],
        };

        setSettings(newSettings);
        setSaving(true);
        setMessage({ type: '', text: '' });

        try {
            const response = await studentAPI.updatePrivacy(
                newSettings.shareWithIndustry,
                newSettings.shareWithInstitution
            );
            setMessage({ type: 'success', text: 'Privacy settings updated successfully!' });
        } catch (err) {
            // Revert on error
            setSettings(settings);
            setMessage({ type: 'error', text: err.message });
        } finally {
            setSaving(false);
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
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
                    <Link to="/student/dashboard" className="nav-back">← Back</Link>
                    <span>Privacy Settings (F9)</span>
                </div>
                <div className="nav-user">
                    <span className="user-name">{user?.name}</span>
                    <button onClick={handleLogout} className="btn-logout">Logout</button>
                </div>
            </nav>

            <div className="dashboard-content">
                <div className="dashboard-header">
                    <h1>🔒 Consent & Privacy Settings</h1>
                    <p>Control who can access your skill profile information</p>
                </div>

                {message.text && (
                    <div className={`message ${message.type}`}>
                        {message.text}
                    </div>
                )}

                <div className="privacy-container">
                    <div className="privacy-card">
                        <div className="privacy-header">
                            <div className="privacy-icon">🏭</div>
                            <div className="privacy-info">
                                <h3>Share with Industries</h3>
                                <p>Allow industry partners to view your skill profile for recruitment and job matching purposes.</p>
                            </div>
                        </div>
                        <label className="toggle-switch">
                            <input
                                type="checkbox"
                                checked={settings.shareWithIndustry}
                                onChange={() => handleToggle('shareWithIndustry')}
                                disabled={saving}
                            />
                            <span className="toggle-slider"></span>
                        </label>
                    </div>

                    <div className="privacy-card">
                        <div className="privacy-header">
                            <div className="privacy-icon">🏛️</div>
                            <div className="privacy-info">
                                <h3>Share with Institutions</h3>
                                <p>Allow educational institutions to view your skill profile for academic purposes and certifications.</p>
                            </div>
                        </div>
                        <label className="toggle-switch">
                            <input
                                type="checkbox"
                                checked={settings.shareWithInstitution}
                                onChange={() => handleToggle('shareWithInstitution')}
                                disabled={saving}
                            />
                            <span className="toggle-slider"></span>
                        </label>
                    </div>

                    <div className="privacy-summary">
                        <h3>Current Settings Summary</h3>
                        <div className="summary-grid">
                            <div className="summary-item">
                                <span className="summary-label">Industries can view:</span>
                                <span className={`summary-value ${settings.shareWithIndustry ? 'enabled' : 'disabled'}`}>
                                    {settings.shareWithIndustry ? '✓ Yes' : '✗ No'}
                                </span>
                            </div>
                            <div className="summary-item">
                                <span className="summary-label">Institutions can view:</span>
                                <span className={`summary-value ${settings.shareWithInstitution ? 'enabled' : 'disabled'}`}>
                                    {settings.shareWithInstitution ? '✓ Yes' : '✗ No'}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="privacy-note">
                    <span className="note-icon">ℹ️</span>
                    <span>Your privacy preferences are saved automatically when you toggle the switches.</span>
                </div>
            </div>
        </div>
    );
};

export default PrivacySettings;
