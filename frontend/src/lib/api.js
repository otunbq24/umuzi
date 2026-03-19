const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

async function request(endpoint, options = {}) {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

  const headers = { 'Content-Type': 'application/json', ...options.headers };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${API_URL}${endpoint}`, { ...options, headers });
  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || 'Request failed');
  }
  return data;
}

export const api = {
  // Auth
  register: (body) => request('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body) => request('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  getMe: () => request('/auth/me'),
  updateWeeklyGoal: (weeklyGoal) => request('/auth/weekly-goal', { method: 'PATCH', body: JSON.stringify({ weeklyGoal }) }),

  // Activities
  createActivity: (body) => request('/activities', { method: 'POST', body: JSON.stringify(body) }),
  getActivities: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/activities${query ? `?${query}` : ''}`);
  },
  deleteActivity: (id) => request(`/activities/${id}`, { method: 'DELETE' }),
  getSummary: () => request('/activities/summary'),
  getEmissionFactors: () => request('/activities/emission-factors'),

  // Community
  getCommunityAverage: () => request('/community/average'),
  getInsights: () => request('/community/insights'),
};
