
import api from './api';

export const loginUser = async (credentials) => {
  const response = await api.post('/auth/login', credentials);

  return response.data;
};

export const registerOrganization = async (organization) => {
  const response = await api.post('/auth/organization', organization);
  return response.data;
};

export const registerEmployee = async (employee) => {
  const response = await api.post(
    '/employee-requests/employee-registration',
    employee,
  );
  return response.data;
};

export const getPendingEmployeeRequests = async () => {
  const response = await api.get('/employee-requests');
  return response.data;
};

export const approveEmployeeRequest = async (requestId) => {
  const response = await api.patch(
    `/employee-requests/${requestId}/approve`,
  );
  return response.data;
};

export const getTodayAttendance = async () => {
  const response = await api.get('/attendance/today');
  return response.data;
};

export const getMyAttendanceHistory = async () => {
  const response = await api.get('/attendance/history');
  return response.data;
};

export const checkIn = async () => {
  const response = await api.post('/attendance/check-in');
  return response.data;
};
