import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

// Pages
import Login from './pages/Login';
import Signup from './pages/Signup';
import InstitutionSignup from './pages/InstitutionSignup';
import StudentDashboard from './pages/StudentDashboard';
import SkillProfile from './pages/SkillProfile';
import PrivacySettings from './pages/PrivacySettings';
import IndustryDashboard from './pages/IndustryDashboard';
import InstitutionDashboard from './pages/InstitutionDashboard';
import CertificateVerification from './pages/CertificateVerification';
import CourseManagement from './pages/CourseManagement';
import CertificateIssuance from './pages/CertificateIssuance';

// Protected Route Component
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

// Public Route Component (redirects if authenticated)
const PublicRoute = ({ children }) => {
  const { user, isAuthenticated } = useAuth();

  if (isAuthenticated) {
    // Redirect based on role
    switch (user?.role) {
      case 'student':
        return <Navigate to="/student/dashboard" replace />;
      case 'industry':
        return <Navigate to="/industry/dashboard" replace />;
      case 'institution':
        return <Navigate to="/institution/dashboard" replace />;
      default:
        return <Navigate to="/login" replace />;
    }
  }

  return children;
};

function AppRoutes() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={
        <PublicRoute>
          <Login />
        </PublicRoute>
      } />
      <Route path="/signup" element={
        <PublicRoute>
          <Signup />
        </PublicRoute>
      } />
      <Route path="/signup/institution" element={
        <PublicRoute>
          <InstitutionSignup />
        </PublicRoute>
      } />

      {/* Student Routes - Full Implementation */}
      <Route path="/student/dashboard" element={
        <ProtectedRoute allowedRoles={['student']}>
          <StudentDashboard />
        </ProtectedRoute>
      } />
      <Route path="/student/skills" element={
        <ProtectedRoute allowedRoles={['student']}>
          <SkillProfile />
        </ProtectedRoute>
      } />
      <Route path="/student/privacy" element={
        <ProtectedRoute allowedRoles={['student']}>
          <PrivacySettings />
        </ProtectedRoute>
      } />

      {/* Industry Routes - Skeleton/Dummy */}
      <Route path="/industry/dashboard" element={
        <ProtectedRoute allowedRoles={['industry']}>
          <IndustryDashboard />
        </ProtectedRoute>
      } />

      {/* Institution Routes */}
      <Route
        path="/institution/dashboard"
        element={
          <ProtectedRoute allowedRoles={['institution']}>
            <InstitutionDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/institution/verification"
        element={
          <ProtectedRoute allowedRoles={['institution']}>
            <CertificateVerification />
          </ProtectedRoute>
        }
      />
      <Route
        path="/institution/courses"
        element={
          <ProtectedRoute allowedRoles={['institution']}>
            <CourseManagement />
          </ProtectedRoute>
        }
      />
      <Route
        path="/institution/issue-certificate"
        element={
          <ProtectedRoute allowedRoles={['institution']}>
            <CertificateIssuance />
          </ProtectedRoute>
        }
      />
      {/* Default redirect */}
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </Router>
  );
}

export default App;
