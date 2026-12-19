// All communication with the backend lives here.
// Pages import these functions instead of writing fetch() everywhere.
async function request(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || 'Something went wrong. Please try again.');
    err.errors = data.errors || {};
    err.status = res.status;
    throw err;
  }
  return data;
}

export const getStats = () => request('/api/stats');

export function getStudents({ search = '', department = '' } = {}) {
  const params = new URLSearchParams();
  if (search) params.set('search', search);
  if (department) params.set('department', department);
  const qs = params.toString();
  return request(`/api/students${qs ? `?${qs}` : ''}`);
}

export const getStudent = (id) => request(`/api/students/${id}`);
export const createStudent = (data) =>
  request('/api/students', { method: 'POST', body: JSON.stringify(data) });
export const updateStudent = (id, data) =>
  request(`/api/students/${id}`, { method: 'PUT', body: JSON.stringify(data) });
export const deleteStudent = (id) =>
  request(`/api/students/${id}`, { method: 'DELETE' });
