const API_BASE_URL = 'http://localhost:5000/api';

/**
 * API Client for National Skills Database
 */

// Helper to get auth header
const getAuthHeader = () => {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

// Generic request handler
const handleResponse = async (response) => {
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Request failed');
  }
  return data;
};

// Auth API
export const authAPI = {
  signup: async (email, password, name) => {
    console.log('Attempting signup with:', { email, name });
    console.log('API URL:', `${API_BASE_URL}/auth/signup`);

    try {
      const response = await fetch(`${API_BASE_URL}/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, name }),
      });
      console.log('Response received:', response.status);
      return handleResponse(response);
    } catch (error) {
      console.error('Fetch error:', error);
      throw error;
    }
  },

  signupInstitution: async (email, password, name) => {
    const response = await fetch(`${API_BASE_URL}/auth/signup/institution`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, name }),
    });
    return handleResponse(response);
  },

  login: async (email, password, role) => {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, role }),
    });
    return handleResponse(response);
  },
};

// Student API
export const studentAPI = {
  getProfile: async () => {
    const response = await fetch(`${API_BASE_URL}/student/profile`, {
      headers: { ...getAuthHeader() },
    });
    return handleResponse(response);
  },

  getSkills: async () => {
    const response = await fetch(`${API_BASE_URL}/student/skills`, {
      headers: { ...getAuthHeader() },
    });
    return handleResponse(response);
  },

  addSkill: async (name, proficiency, evidence, certificate_id) => {
    const response = await fetch(`${API_BASE_URL}/student/skills`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify({ name, proficiency, evidence, certificate_id }),
    });
    return handleResponse(response);
  },

  getPrivacy: async () => {
    const response = await fetch(`${API_BASE_URL}/student/privacy`, {
      headers: { ...getAuthHeader() },
    });
    return handleResponse(response);
  },

  updatePrivacy: async (shareWithIndustry, shareWithInstitution) => {
    const response = await fetch(`${API_BASE_URL}/student/privacy`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify({ shareWithIndustry, shareWithInstitution }),
    });
    return handleResponse(response);
  },

  getRecommendations: async () => {
    const response = await fetch(`${API_BASE_URL}/student/recommendations`, {
      headers: { ...getAuthHeader() },
    });
    return handleResponse(response);
  },

  applyForJob: async (jobId) => {
    const response = await fetch(`${API_BASE_URL}/student/apply`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify({ jobId }),
    });
    return handleResponse(response);
  },
};

// Industry API (Dummy)
export const industryAPI = {
  getDashboard: async () => {
    const response = await fetch(`${API_BASE_URL}/industry/dashboard`, {
      headers: { ...getAuthHeader() },
    });
    return handleResponse(response);
  },
};

// Institution API
export const institutionAPI = {
  getDashboard: async () => {
    const response = await fetch(`${API_BASE_URL}/institution/dashboard`, {
      headers: { ...getAuthHeader() },
    });
    return handleResponse(response);
  },

  getPendingVerifications: async () => {
    const response = await fetch(`${API_BASE_URL}/institution/verifications`, {
      headers: { ...getAuthHeader() },
    });
    return handleResponse(response);
  },

  verifyClaim: async (student_id, skill_name, action) => {
    const response = await fetch(`${API_BASE_URL}/institution/verifications`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify({ student_id, skill_name, action }),
    });
    return handleResponse(response);
  },

  // Course Management
  getCourses: async (institution_id) => {
    const response = await fetch(`${API_BASE_URL}/institution/courses?institution_id=${institution_id}`, {
      headers: { ...getAuthHeader() },
    });
    return handleResponse(response);
  },

  addCourse: async (institution_id, title, description, skills_taught) => {
    const response = await fetch(`${API_BASE_URL}/institution/courses`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify({ institution_id, title, description, skills_taught }),
    });
    return handleResponse(response);
  },

  // Certificate Issuance
  issueCertificate: async (institution_id, student_email, course_name, skill_name) => {
    const response = await fetch(`${API_BASE_URL}/institution/issue-certificate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify({ institution_id, student_email, course_name, skill_name }),
    });
    return handleResponse(response);
  },

  getIssuedCertificates: async (institution_id) => {
    const response = await fetch(`${API_BASE_URL}/institution/issued-certificates?institution_id=${institution_id}`, {
      headers: { ...getAuthHeader() },
    });
    return handleResponse(response);
  },

  getDashboardStats: async (institution_id) => {
    const response = await fetch(`${API_BASE_URL}/institution/dashboard?institution_id=${institution_id}`, {
      headers: { ...getAuthHeader() },
    });
    return handleResponse(response);
  },
};
