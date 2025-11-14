import axios from 'axios';

const api = axios.create({
    baseURL: '/api',
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    },
});

// Add CSRF token to requests
api.interceptors.request.use((config) => {
    const token = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
    if (token) {
        config.headers['X-CSRF-TOKEN'] = token;
    }
    return config;
});

export const getApiKeys = async () => {
    const response = await api.get('/eimzo/api-keys');
    return response.data;
};

export const getChallenge = async () => {
    const response = await api.get('/eimzo/challenge');
    return response.data;
};

export const signDocument = async (data) => {
    const response = await api.post('/documents/sign', data);
    return response.data;
};

export const getDocumentStatus = async (documentId) => {
    const response = await api.get(`/documents/${documentId}/status`);
    return response.data;
};

export default api;
