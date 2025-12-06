import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { studentAPI } from '../api/client';
import './Dashboard.css';

const SkillProfile = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [skills, setSkills] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });

    const [formData, setFormData] = useState({
        name: '',
        proficiency: 'Beginner',
        evidence: '',
        certificate_id: '',
    });

    useEffect(() => {
        fetchSkills();
    }, []);

    const fetchSkills = async () => {
        try {
            const response = await studentAPI.getSkills();
            setSkills(response.skills || []);
        } catch (err) {
            console.error('Failed to fetch skills:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage({ type: '', text: '' });
        setSubmitting(true);

        try {
            const response = await studentAPI.addSkill(
                formData.name,
                formData.proficiency,
                formData.evidence,
                formData.certificate_id
            );

            setMessage({ type: 'success', text: response.message });
            setFormData({ name: '', proficiency: 'Beginner', evidence: '', certificate_id: '' });
            fetchSkills(); // Refresh skills list

            // Clear message after 3 seconds
            setTimeout(() => setMessage({ type: '', text: '' }), 3000);
        } catch (err) {
            setMessage({ type: 'error', text: err.message });
        } finally {
            setSubmitting(false);
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const getProficiencyColor = (proficiency) => {
        switch (proficiency) {
            case 'Beginner': return '#fbbf24';
            case 'Intermediate': return '#3b82f6';
            case 'Advanced': return '#10b981';
            default: return '#6b7280';
        }
    };
    const getStatusColor = (status) => {
        switch (status) {
            case 'Pending': return '#fbbf24';
            case 'Verified': return '#22c55e';
            case 'Rejected': return '#ef4444';
            default: return '#6b7280';
        }
    };

    return (
        <div className="dashboard-container">
            <nav className="dashboard-nav">
                <div className="nav-brand">
                    <Link to="/student/dashboard" className="nav-back">← Back</Link>
                    <span>Skill Profile (F8)</span>
                </div>
                <div className="nav-user">
                    <span className="user-name">{user?.name}</span>
                    <button onClick={handleLogout} className="btn-logout">Logout</button>
                </div>
            </nav>

            <div className="dashboard-content">
                <div className="dashboard-header">
                    <h1>💡 Skill Profile Management</h1>
                    <p>Add and manage your skills with proficiency levels and evidence</p>
                </div>

                <div className="skills-layout">
                    {/* Add Skill Form */}
                    <div className="skills-form-card">
                        <h2>Add New Skill</h2>

                        {message.text && (
                            <div className={`message ${message.type}`}>
                                {message.text}
                            </div>
                        )}

                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label htmlFor="name">Skill Name</label>
                                <input
                                    type="text"
                                    id="name"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    placeholder="e.g., Python, Data Analysis, React.js"
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="proficiency">Proficiency Level</label>
                                <select
                                    id="proficiency"
                                    name="proficiency"
                                    value={formData.proficiency}
                                    onChange={handleChange}
                                    className="form-select"
                                >
                                    <option value="Beginner">Beginner</option>
                                    <option value="Intermediate">Intermediate</option>
                                    <option value="Advanced">Advanced</option>
                                </select>
                            </div>

                            <div className="form-group">
                                <label htmlFor="evidence">Evidence (URL or Description)</label>
                                <textarea
                                    id="evidence"
                                    name="evidence"
                                    value={formData.evidence}
                                    onChange={handleChange}
                                    placeholder="e.g., https://github.com/yourproject"
                                    rows="2"
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="certificate_id">Certificate ID (Required for Verification)</label>
                                <input
                                    type="text"
                                    id="certificate_id"
                                    name="certificate_id"
                                    value={formData.certificate_id}
                                    onChange={handleChange}
                                    placeholder="e.g., CERT-2024-001"
                                    required
                                />
                            </div>

                            <button type="submit" className="btn-primary" disabled={submitting}>
                                {submitting ? 'Adding Skill...' : 'Add Skill'}
                            </button>
                        </form>
                    </div>

                    {/* Skills List */}
                    <div className="skills-list-card">
                        <h2>Your Skills ({skills.length})</h2>

                        {loading ? (
                            <div className="loading">Loading skills...</div>
                        ) : skills.length === 0 ? (
                            <div className="empty-state">
                                <span className="empty-icon">📚</span>
                                <p>No skills added yet. Add your first skill!</p>
                            </div>
                        ) : (
                            <div className="skills-grid-improved">
                                {skills.map((skill, index) => (
                                    <div key={index} className="skill-card-improved">
                                        <div className="skill-card-top">
                                            <div className="skill-title-section">
                                                <h3>{skill.name}</h3>
                                                <span
                                                    className="proficiency-badge"
                                                    style={{ backgroundColor: getProficiencyColor(skill.proficiency) }}
                                                >
                                                    {skill.proficiency}
                                                </span>
                                            </div>
                                            <span
                                                className="status-badge"
                                                style={{ backgroundColor: getStatusColor(skill.status || 'Pending') }}
                                            >
                                                {skill.status || 'Pending'}
                                            </span>
                                        </div>

                                        <div className="skill-card-body">
                                            <div className="skill-info-row">
                                                <span className="info-label">Certificate ID</span>
                                                <span className="cert-id">{skill.certificate_id || 'N/A'}</span>
                                            </div>
                                            <div className="skill-info-row">
                                                <span className="info-label">Evidence</span>
                                                <span className="evidence-text">{skill.evidence}</span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                <div className="sync-note">
                    <span className="sync-icon">🔄</span>
                    <span>Skills are automatically synced to TA-2 Core Platform when added</span>
                </div>
            </div>
        </div>
    );
};

export default SkillProfile;

