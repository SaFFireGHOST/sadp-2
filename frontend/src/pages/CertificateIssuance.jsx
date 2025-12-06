import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { institutionAPI } from '../api/client';
import './Dashboard.css';

const CertificateIssuance = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [certificates, setCertificates] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });

    const [formData, setFormData] = useState({
        student_email: '',
        course_name: '',
        skill_name: '',
    });

    useEffect(() => {
        fetchCertificates();
    }, []);

    const fetchCertificates = async () => {
        try {
            const response = await institutionAPI.getIssuedCertificates(user?.id);
            setCertificates(response.certificates || []);
        } catch (err) {
            console.error('Failed to fetch certificates:', err);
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
            const response = await institutionAPI.issueCertificate(
                user?.id,
                formData.student_email,
                formData.course_name,
                formData.skill_name
            );

            setMessage({ type: 'success', text: response.message });
            setFormData({ student_email: '', course_name: '', skill_name: '' });
            fetchCertificates();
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

    const formatDate = (dateStr) => {
        if (!dateStr) return 'N/A';
        return new Date(dateStr).toLocaleDateString();
    };

    return (
        <div className="dashboard-container">
            <nav className="dashboard-nav">
                <div className="nav-brand">
                    <Link to="/institution/dashboard" className="nav-back">← Back</Link>
                    <span>Certificate Issuance</span>
                </div>
                <div className="nav-user">
                    <span className="user-name">{user?.name}</span>
                    <button onClick={handleLogout} className="btn-logout">Logout</button>
                </div>
            </nav>

            <div className="dashboard-content">
                <div className="dashboard-header">
                    <h1>📜 Issue Certificates</h1>
                    <p>Issue digital certificates and skill claims to students</p>
                </div>

                <div className="skills-layout">
                    {/* Issue Certificate Form */}
                    <div className="skills-form-card">
                        <h2>Issue New Certificate</h2>

                        {message.text && (
                            <div className={`message ${message.type}`}>
                                {message.text}
                            </div>
                        )}

                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label htmlFor="student_email">Student Email</label>
                                <input
                                    type="email"
                                    id="student_email"
                                    name="student_email"
                                    value={formData.student_email}
                                    onChange={handleChange}
                                    placeholder="student@example.com"
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="course_name">Course Name</label>
                                <input
                                    type="text"
                                    id="course_name"
                                    name="course_name"
                                    value={formData.course_name}
                                    onChange={handleChange}
                                    placeholder="e.g., Advanced Python Programming"
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="skill_name">Skill Certified</label>
                                <input
                                    type="text"
                                    id="skill_name"
                                    name="skill_name"
                                    value={formData.skill_name}
                                    onChange={handleChange}
                                    placeholder="e.g., Python"
                                    required
                                />
                            </div>

                            <button type="submit" className="btn-primary" disabled={submitting}>
                                {submitting ? 'Issuing...' : 'Issue Certificate'}
                            </button>
                        </form>
                    </div>

                    {/* Issued Certificates List */}
                    <div className="skills-list-card">
                        <h2>Issued Certificates ({certificates.length})</h2>

                        {loading ? (
                            <div className="loading">Loading certificates...</div>
                        ) : certificates.length === 0 ? (
                            <div className="empty-state">
                                <span className="empty-icon">🎓</span>
                                <p>No certificates issued yet.</p>
                            </div>
                        ) : (
                            <div className="table-responsive">
                                <table className="verification-table">
                                    <thead>
                                        <tr>
                                            <th>Certificate ID</th>
                                            <th>Student Email</th>
                                            <th>Course</th>
                                            <th>Skill</th>
                                            <th>Issue Date</th>
                                            <th>Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {certificates.map((cert, index) => (
                                            <tr key={index}>
                                                <td className="cert-id-cell">{cert.certificate_id}</td>
                                                <td>{cert.student_email}</td>
                                                <td>{cert.course_name}</td>
                                                <td>{cert.skill_name}</td>
                                                <td>{formatDate(cert.issue_date)}</td>
                                                <td>
                                                    <span className="status-badge verified">{cert.status}</span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CertificateIssuance;
