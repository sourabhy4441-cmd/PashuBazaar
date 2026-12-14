import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

// Create configured axios instance
export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor to attach Authorization header if token exists in localStorage
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('pashu_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor for consistent error extraction
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.message || error.message || 'An unexpected error occurred';
    return Promise.reject(new Error(message));
  }
);

// Generic wrapper
export const apiRequest = async (endpoint, options = {}) => {
  const method = options.method || 'GET';
  const data = options.body ? (typeof options.body === 'string' ? JSON.parse(options.body) : options.body) : undefined;
  
  const response = await api({
    url: endpoint,
    method,
    data,
    headers: options.headers,
    params: options.params
  });
  return response.data;
};

// ================= AUTH APIs =================
export const registerUser = async (userData) => {
  const response = await api.post('/auth/register', userData);
  return response.data;
};

export const loginUser = async (credentials) => {
  const response = await api.post('/auth/login', credentials);
  return response.data;
};

export const getCurrentUser = async () => {
  const response = await api.get('/auth/me');
  return response.data;
};

export const logoutUser = async () => {
  const response = await api.post('/auth/logout');
  return response.data;
};

// ================= ANIMAL LISTING APIs =================
export const getCategories = async () => {
  try {
    const response = await api.get('/animals/categories');
    return response.data.data || [];
  } catch (error) {
    console.error('Failed to fetch categories:', error);
    return [];
  }
};

export const getAnimals = async (params = {}) => {
  const response = await api.get('/animals', { params });
  return response.data;
};

export const getAnimalById = async (id) => {
  const response = await api.get(`/animals/${id}`);
  return response.data.data;
};

export const createAnimal = async (formData) => {
  const isFormData = formData instanceof FormData;
  const response = await api.post('/animals', formData, {
    headers: isFormData ? { 'Content-Type': 'multipart/form-data' } : {},
  });
  return response.data;
};

export const updateAnimal = async (id, formData) => {
  const isFormData = formData instanceof FormData;
  const response = await api.put(`/animals/${id}`, formData, {
    headers: isFormData ? { 'Content-Type': 'multipart/form-data' } : {},
  });
  return response.data;
};

export const deleteAnimal = async (id) => {
  const response = await api.delete(`/animals/${id}`);
  return response.data;
};

export const markAnimalAsSold = async (id) => {
  const response = await api.patch(`/animals/${id}/sold`);
  return response.data;
};

export const archiveAnimal = async (id) => {
  const response = await api.patch(`/animals/${id}/archive`);
  return response.data;
};

export const compareAnimals = async (animalIds = []) => {
  if (!animalIds.length) return [];
  const ids = animalIds.join(',');
  const response = await api.get(`/animals/batch/compare?ids=${ids}`);
  return response.data.data || [];
};

// ================= BUYER APIs =================
export const addToFavorites = async (animalId) => {
  const response = await api.post('/favorites', { animalId });
  return response.data;
};

export const getFavorites = async () => {
  const response = await api.get('/favorites');
  return response.data.data || [];
};

export const removeFavorite = async (favoriteId) => {
  const response = await api.delete(`/favorites/${favoriteId}`);
  return response.data;
};

export const removeFavoriteByAnimal = async (animalId) => {
  const response = await api.delete(`/favorites/animal/${animalId}`);
  return response.data;
};

export const sendInquiry = async (inquiryData) => {
  const response = await api.post('/messages', inquiryData);
  return response.data.data;
};

export const getBuyerInquiries = async () => {
  const response = await api.get('/messages/buyer/inquiries');
  return response.data.data || [];
};

export const reportListing = async (reportData) => {
  const response = await api.post('/reports', reportData);
  return response.data;
};

// ================= SELLER APIs =================
export const getSellerListings = async () => {
  const response = await api.get('/animals/seller/my-listings');
  return response.data.data || [];
};

export const getSellerStats = async () => {
  const response = await api.get('/animals/seller/stats');
  return response.data.data;
};

export const getSellerInquiries = async () => {
  const response = await api.get('/messages/seller/inquiries');
  return response.data.data || [];
};

export const updateInquiryStatus = async (id, status) => {
  const response = await api.patch(`/messages/${id}/status`, { status });
  return response.data.data;
};

export const replyToInquiry = async (id, messageText) => {
  const response = await api.post(`/messages/${id}/reply`, { message: messageText });
  return response.data.data;
};

export const requestSellerVerification = async () => {
  const response = await api.post('/users/request-verification');
  return response.data;
};

export const updateUserProfile = async (profileData) => {
  const response = await api.put('/users/profile', profileData);
  return response.data.data;
};

export const getUserProfile = async () => {
  const response = await api.get('/users/profile');
  return response.data.data;
};

export const changeUserPassword = async (passwords) => {
  const response = await api.put('/users/change-password', passwords);
  return response.data;
};

// ================= ADMIN APIs =================
export const getAdminStats = async () => {
  const response = await api.get('/admin/stats');
  return response.data.data;
};

export const getAdminUsers = async (params = {}) => {
  const response = await api.get('/admin/users', { params });
  return response.data;
};

export const getAdminUserDetails = async (id) => {
  const response = await api.get(`/admin/users/${id}`);
  return response.data.data;
};

export const toggleUserBlock = async (id, reason = '') => {
  const response = await api.patch(`/admin/users/${id}/block`, { reason });
  return response.data;
};

export const toggleSellerVerification = async (id) => {
  const response = await api.patch(`/admin/users/${id}/verify-seller`);
  return response.data;
};

export const getAdminAnimals = async (params = {}) => {
  const response = await api.get('/admin/animals', { params });
  return response.data;
};

export const getAdminAnimalDetails = async (id) => {
  const response = await api.get(`/admin/animals/${id}`);
  return response.data.data;
};

export const updateListingStatus = async (id, status, reason = '') => {
  const response = await api.patch(`/admin/animals/${id}/status`, { status, reason });
  return response.data;
};

export const deleteAdminAnimal = async (id) => {
  const response = await api.delete(`/admin/animals/${id}`);
  return response.data;
};

export const getAdminReports = async (params = {}) => {
  const response = await api.get('/admin/reports', { params });
  return response.data;
};

export const updateReportStatus = async (id, status, adminNotes = '') => {
  const response = await api.patch(`/admin/reports/${id}/status`, { status, adminNotes });
  return response.data;
};

export const deleteAdminReport = async (id) => {
  const response = await api.delete(`/admin/reports/${id}`);
  return response.data;
};

export const getAdminCategories = async () => {
  const response = await api.get('/admin/categories');
  return response.data.data || [];
};

export const createAdminCategory = async (categoryData) => {
  const response = await api.post('/admin/categories', categoryData);
  return response.data;
};

export const updateAdminCategory = async (id, categoryData) => {
  const response = await api.put(`/admin/categories/${id}`, categoryData);
  return response.data;
};

export const toggleAdminCategory = async (id) => {
  const response = await api.patch(`/admin/categories/${id}/toggle`);
  return response.data;
};

export const deleteAdminCategory = async (id) => {
  const response = await api.delete(`/admin/categories/${id}`);
  return response.data;
};

export const getAdminLogs = async (params = {}) => {
  const response = await api.get('/admin/logs', { params });
  return response.data;
};

// ================= NOTIFICATION APIs =================
export const getNotifications = async (params = {}) => {
  const response = await api.get('/notifications', { params });
  return response.data;
};

export const getUnreadNotificationCount = async () => {
  const response = await api.get('/notifications/unread-count');
  return response.data?.unreadCount || 0;
};

export const markNotificationAsRead = async (id) => {
  const response = await api.patch(`/notifications/${id}/read`);
  return response.data;
};

export const markAllNotificationsAsRead = async () => {
  const response = await api.patch('/notifications/mark-all-read');
  return response.data;
};

export const deleteNotification = async (id) => {
  const response = await api.delete(`/notifications/${id}`);
  return response.data;
};

export const clearAllNotifications = async () => {
  const response = await api.delete('/notifications/clear-all');
  return response.data;
};

export default api;
