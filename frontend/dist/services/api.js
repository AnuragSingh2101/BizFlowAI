import axios from 'axios';
// API base URL - configured to point to the FastAPI backend
// In production, this would be the deployed backend URL
const apiClient = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8001',
    timeout: 30000,
    headers: {
        'Content-Type': 'application/json',
    },
});
// Request interceptor for loading states and error handling
apiClient.interceptors.request.use((config) => {
    // Add auth token if available
    const token = localStorage.getItem('bizflow_token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
}, (error) => {
    return Promise.reject(error);
});
// Response interceptor for consistent error handling
apiClient.interceptors.response.use((response) => response, (error) => {
    // Handle authentication errors
    if (error.response?.status === 401) {
        // Clear invalid token
        localStorage.removeItem('bizflow_token');
    }
    // Handle not found errors
    if (error.response?.status === 404) {
        error.config.__retried = true;
    }
    // User-friendly error messages
    const errorMessage = error.response?.data?.detail || error.message || 'An unexpected error occurred';
    // In a real app, show toast notification here
    console.error('API Error:', errorMessage);
    return Promise.reject(error);
});
export default apiClient;
export { apiClient };
