import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authAPI } from '../api/client';
import { useAuth } from '../context/AuthContext';
import './Auth.css';

const Login = () => {
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        role: 'student',
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const { login } = useAuth();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const response = await authAPI.login(
                formData.email,
                formData.password,
                formData.role
            );

            login(response.user, response.token);

            // Navigate based on role
            switch (formData.role) {
                case 'student':
                    navigate('/student/dashboard');
                    break;
                case 'industry':
                    navigate('/industry/dashboard');
                    break;
                case 'institution':
                    navigate('/institution/dashboard');
                    break;
                default:
                    navigate('/');
            }
        } catch (err) {
            setError(err.message || 'Login failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card">
                <div className="auth-header">
                    <div className="logo">
                        <span className="logo-icon">🎓</span>
                        <h1>National Skills Database</h1>
                    </div>
                    <p className="subtitle">TA-1 Stakeholder Portals</p>
                </div>

                <form onSubmit={handleSubmit} className="auth-form">
                    <h2>Sign In</h2>

                    {error && <div className="error-message">{error}</div>}

                    <div className="form-group">
                        <label htmlFor="role">Login As</label>
                        <select
                            id="role"
                            name="role"
                            value={formData.role}
                            onChange={handleChange}
                            className="form-select"
                        >
                            <option value="student">Student</option>
                            <option value="industry">Industry</option>
                            <option value="institution">Institution</option>
                        </select>
                    </div>

                    <div className="form-group">
                        <label htmlFor="email">Email</label>
                        <input
                            type="email"
                            id="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            placeholder="Enter your email"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="password">Password</label>
                        <input
                            type="password"
                            id="password"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            placeholder="Enter your password"
                            required
                        />
                    </div>

                    <button type="submit" className="btn-primary" disabled={loading}>
                        {loading ? 'Signing in...' : 'Sign In'}
                    </button>

                    <div className="auth-links">
                        <p className="auth-link">
                            Don't have an account? <Link to="/signup">Sign up as Student</Link>
                        </p>
                        <p className="auth-link-secondary">
                            Represent an Institution? <Link to="/signup/institution">Register Here</Link>
                        </p>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default Login;
