const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

class ApiClient {
  constructor() {
    this.baseURL = API_BASE_URL;
  }

  getAuthHeaders() {
    const token = localStorage.getItem('token');
    return {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` })
    };
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const config = {
      ...options,
      headers: {
        ...this.getAuthHeaders(),
        ...options.headers
      }
    };

    try {
      const response = await fetch(url, config);
      
      // Check if response is JSON
      const contentType = response.headers.get('content-type');
      let data;
      
      if (contentType && contentType.includes('application/json')) {
        data = await response.json();
      } else {
        // If not JSON, get text or blob
        const text = await response.text();
        try {
          data = JSON.parse(text);
        } catch {
          throw new Error(text || 'Invalid response from server');
        }
      }

      if (!response.ok) {
        // If unauthorized, clear token and redirect to login
        if (response.status === 401) {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          localStorage.removeItem('role');
          window.location.href = '/login';
        }
        throw new Error(data.message || `Server error: ${response.status}`);
      }

      return data;
    } catch (error) {
      console.error('API Error:', error);
      // Better error messages for network issues
      if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
        throw new Error('Backend sunucusuna bağlanılamıyor. Lütfen backend\'in çalıştığından emin olun.');
      }
      throw error;
    }
  }

  // Auth endpoints
  async login(email, password) {
    const response = await this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
    // Debug: Log the response structure
    console.log('API Login Response:', response);
    console.log('Response.data:', response.data);
    return response.data;
  }

  async register(userData) {
    const response = await this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData)
    });
    return response.data;
  }

  async getMe() {
    const response = await this.request('/auth/me');
    return response.data;
  }

  async logout() {
    await this.request('/auth/logout', {
      method: 'POST'
    });
  }

  // User endpoints
  async getUsers(filters = {}) {
    const queryParams = new URLSearchParams(filters).toString();
    const response = await this.request(`/users${queryParams ? `?${queryParams}` : ''}`);
    return response.data;
  }

  async getUserById(id) {
    const response = await this.request(`/users/${id}`);
    return response.data;
  }

  async updateProfile(profileData) {
    const response = await this.request('/users/profile', {
      method: 'PUT',
      body: JSON.stringify(profileData)
    });
    return response.data;
  }

  // Application endpoints
  async createApplication(applicationData) {
    const response = await this.request('/applications', {
      method: 'POST',
      body: JSON.stringify(applicationData)
    });
    return response.data;
  }

  async getApplications(filters = {}) {
    // Remove undefined values from filters
    const cleanFilters = Object.fromEntries(
      Object.entries(filters).filter(([_, value]) => value !== undefined && value !== null && value !== '')
    );
    const queryParams = new URLSearchParams(cleanFilters).toString();
    const response = await this.request(`/applications${queryParams ? `?${queryParams}` : ''}`);
    // Handle both response formats
    return Array.isArray(response.data) ? response.data : (response.data?.data || response.data || []);
  }

  async getApplicationById(id) {
    const response = await this.request(`/applications/${id}`);
    return response.data;
  }

  async updateApplicationStatus(id, statusData) {
    const response = await this.request(`/applications/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify(statusData)
    });
    return response.data;
  }

  // Document endpoints
  async uploadDocument(file, type, applicationId = null) {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', type);
    if (applicationId) {
      formData.append('applicationId', applicationId);
    }

    const response = await fetch(`${this.baseURL}/documents/upload`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${localStorage.getItem('token')}`
      },
      body: formData
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || 'Upload failed');
    }

    return data.data;
  }

  async getDocuments(filters = {}) {
    const queryParams = new URLSearchParams(filters).toString();
    const response = await this.request(`/documents${queryParams ? `?${queryParams}` : ''}`);
    return response.data;
  }

  async deleteDocument(id) {
    const response = await this.request(`/documents/${id}`, {
      method: 'DELETE'
    });
    return response;
  }

  async downloadDocument(id) {
    const token = localStorage.getItem('token');
    const url = `${this.baseURL}/documents/${id}/download`;
    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    if (!response.ok) {
      throw new Error('Download failed');
    }

    const blob = await response.blob();
    return blob;
  }

  // Notification endpoints
  async getNotifications(filters = {}) {
    const queryParams = new URLSearchParams(filters).toString();
    const response = await this.request(`/notifications${queryParams ? `?${queryParams}` : ''}`);
    return response.data;
  }

  async getUnreadCount() {
    const response = await this.request('/notifications/unread-count');
    return response.data.unreadCount;
  }

  async markNotificationAsRead(id) {
    const response = await this.request(`/notifications/${id}/read`, {
      method: 'PATCH'
    });
    return response;
  }

  async markAllNotificationsAsRead() {
    const response = await this.request('/notifications/read-all', {
      method: 'PATCH'
    });
    return response;
  }

  async deleteNotification(id) {
    const response = await this.request(`/notifications/${id}`, {
      method: 'DELETE'
    });
    return response;
  }

  // Statistics endpoints
  async getStatistics() {
    const response = await this.request('/statistics');
    return response.data;
  }

  async getApplicationTrend(months = 6) {
    const response = await this.request(`/statistics/trend?months=${months}`);
    return response.data;
  }

  async getDepartmentStats(limit = 10) {
    const response = await this.request(`/statistics/departments?limit=${limit}`);
    return response.data;
  }

  // User by role
  async getUsersByRole(role) {
    const response = await this.request(`/users/role/${role}`);
    return response.data;
  }

  async deleteUser(id) {
    const response = await this.request(`/users/${id}`, {
      method: 'DELETE'
    });
    return response;
  }

  async approveUser(id) {
    const response = await this.request(`/users/${id}/approve`, {
      method: 'PATCH'
    });
    return response;
  }

  // Chat endpoints
  async sendChatMessage(message) {
    const response = await this.request('/chat/message', {
      method: 'POST',
      body: JSON.stringify({ message })
    });
    return response.data;
  }
}

export default new ApiClient();

