import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { institutionAPI } from '../api/client';
import './Dashboard.css';

const CourseManagement = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        skills_taught: '',
    });

    useEffect(() => {
        fetchCourses();
    }, []);

    const fetchCourses = async () => {
        try {
            const response = await institutionAPI.getCourses(user?.id);
            setCourses(response.courses || []);
        } catch (err) {
            console.error('Failed to fetch courses:', err);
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
            // Convert skills_taught from comma-separated string to array
            const skillsArray = formData.skills_taught.split(',').map(s => s.trim()).filter(s => s);

            const response = await institutionAPI.addCourse(
                user?.id,
                formData.title,
                formData.description,
                skillsArray
            );

            setMessage({ type: 'success', text: response.message });
            setFormData({ title: '', description: '', skills_taught: '' });
            fetchCourses();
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

    return (
        <div className="dashboard-container">
            <nav className="dashboard-nav">
                <div className="nav-brand">
                    <Link to="/institution/dashboard" className="nav-back">← Back</Link>
                    <span>Course Management</span>
                </div>
                <div className="nav-user">
                    <span className="user-name">{user?.name}</span>
                    <button onClick={handleLogout} className="btn-logout">Logout</button>
                </div>
            </nav>

            <div className="dashboard-content">
                <div className="dashboard-header">
                    <h1>📚 Course Catalog</h1>
                    <p>Add and manage your institution's courses and curriculum</p>
                </div>

                <div className="skills-layout">
                    {/* Add Course Form */}
                    <div className="skills-form-card">
                        <h2>Add New Course</h2>

                        {message.text && (
                            <div className={`message ${message.type}`}>
                                {message.text}
                            </div>
                        )}

                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label htmlFor="title">Course Title</label>
                                <input
                                    type="text"
                                    id="title"
                                    name="title"
                                    value={formData.title}
                                    onChange={handleChange}
                                    placeholder="e.g., Advanced Python Programming"
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="description">Description</label>
                                <textarea
                                    id="description"
                                    name="description"
                                    value={formData.description}
                                    onChange={handleChange}
                                    placeholder="Course description and learning outcomes..."
                                    rows="3"
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="skills_taught">Skills Taught (comma-separated)</label>
                                <input
                                    type="text"
                                    id="skills_taught"
                                    name="skills_taught"
                                    value={formData.skills_taught}
                                    onChange={handleChange}
                                    placeholder="e.g., Python, Data Structures, Algorithms"
                                    required
                                />
                            </div>

                            <button type="submit" className="btn-primary" disabled={submitting}>
                                {submitting ? 'Adding Course...' : 'Add Course'}
                            </button>
                        </form>
                    </div>

                    {/* Courses List */}
                    <div className="skills-list-card">
                        <h2>Your Courses ({courses.length})</h2>

                        {loading ? (
                            <div className="loading">Loading courses...</div>
                        ) : courses.length === 0 ? (
                            <div className="empty-state">
                                <span className="empty-icon">📖</span>
                                <p>No courses added yet. Add your first course!</p>
                            </div>
                        ) : (
                            <div className="skills-grid">
                                {courses.map((course, index) => (
                                    <div key={index} className="skill-card">
                                        <div className="skill-header">
                                            <h3>{course.title}</h3>
                                        </div>
                                        <div className="skill-evidence">
                                            <p>{course.description}</p>
                                            <span className="evidence-label">Skills Taught:</span>
                                            <div className="skills-tags">
                                                {course.skills_taught?.map((skill, i) => (
                                                    <span key={i} className="skill-tag">{skill}</span>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CourseManagement;
