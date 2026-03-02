import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';
const OPENAI_API_KEY = import.meta.env.VITE_OPENAI_API_KEY;

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor to add auth token
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Response interceptor for error handling
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response && error.response.status === 401) {
            // Token expired or invalid
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

// Auth endpoints
export const authService = {
    login: async (username, password) => {
        try {
            const response = await api.post('/auth/login', { username, password });
            if (response.data.data.accessToken) {
                localStorage.setItem('token', response.data.data.accessToken);
                localStorage.setItem('user', JSON.stringify(response.data.data));
            }
            return response.data.data;
        } catch (error) {
            if (error.code === 'ERR_NETWORK' || error.message === 'Network Error') {
                console.warn('Backend disconnected, using Mock Auth');
                const mockUser = {
                    accessToken: 'mock-token-' + Date.now(),
                    username: username,
                    email: username + '@example.com',
                    fullName: 'Mock User',
                    role: 'ROLE_ADMIN'
                };
                localStorage.setItem('token', mockUser.accessToken);
                localStorage.setItem('user', JSON.stringify(mockUser));
                return mockUser;
            }
            throw error;
        }
    },
    register: async (userData) => {
        try {
            const response = await api.post('/auth/register', userData);
            return response.data.data;
        } catch (error) {
            if (error.code === 'ERR_NETWORK' || error.message === 'Network Error') {
                console.warn('Backend disconnected, using Mock Registration');
                return {
                    accessToken: 'mock-token-' + Date.now(),
                    username: userData.username,
                    email: userData.email,
                    fullName: userData.fullName,
                    role: 'ROLE_ADMIN'
                };
            }
            throw error;
        }
    },
    logout: () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
    },
};

// Chat endpoints
export const chatService = {
    createSession: async (title) => {
        try {
            const response = await api.post(`/chat/sessions?title=${title}`);
            return response.data.data;
        } catch (error) {
            if (error.code === 'ERR_NETWORK' || error.message === 'Network Error') {
                return { id: Date.now(), title: title || 'New Chat', lastMessageTime: new Date().toISOString() };
            }
            throw error;
        }
    },
    getUserSessions: async () => {
        try {
            const response = await api.get('/chat/sessions');
            return response.data.data;
        } catch (error) {
            if (error.code === 'ERR_NETWORK' || error.message === 'Network Error') {
                return [];
            }
            throw error;
        }
    },
    getSessionHistory: async (sessionId) => {
        try {
            const response = await api.get(`/chat/sessions/${sessionId}/history`);
            return response.data.data;
        } catch (error) {
            if (error.code === 'ERR_NETWORK' || error.message === 'Network Error') {
                return [];
            }
            throw error;
        }
    },
    deleteSession: async (sessionId) => {
        try {
            const response = await api.delete(`/chat/sessions/${sessionId}`);
            return response.data;
        } catch (error) {
            if (error.code === 'ERR_NETWORK' || error.message === 'Network Error') return;
            throw error;
        }
    },
    sendMessage: async (message, sessionId) => {
        try {
            const response = await api.post('/chat/send', {
                message,
                sessionId,
                useContext: true
            });
            return response.data.data;
        } catch (error) {
            // Check if backend is down (Network Error) and we have OpenAI key
            // Note: error.code is often ERR_NETWORK in Axios v1+
            if ((error.code === 'ERR_NETWORK' || error.message === 'Network Error') && OPENAI_API_KEY) {
                console.log("Backend unreachable, falling back to OpenAI");
                // Fall through to OpenAI logic below
            } else if ((error.code === 'ERR_NETWORK' || error.message === 'Network Error') && !OPENAI_API_KEY) {
                // Mock response if no backend AND no OpenAI key
                return Promise.resolve({
                    message: "I am currently in Offline Mode. The backend server is unreachable and no OpenAI key was provided properly. Configuring the API key in .env will enable direct AI responses.",
                    role: 'ASSISTANT',
                    timestamp: new Date().toISOString(),
                    sessionId: sessionId,
                    confidenceScore: 0.0,
                    sourceDocuments: []
                });
            } else {
                throw error;
            }
        }

        // Direct OpenAI Fallback
        try {
            const openaiResponse = await axios.post(
                'https://api.openai.com/v1/chat/completions',
                {
                    model: "gpt-3.5-turbo",
                    messages: [
                        { role: "system", content: "You are DocuMind, an intelligent research assistant. " },
                        { role: "user", content: message }
                    ]
                },
                {
                    headers: {
                        'Authorization': `Bearer ${OPENAI_API_KEY}`,
                        'Content-Type': 'application/json'
                    }
                }
            );

            return {
                message: openaiResponse.data.choices[0].message.content,
                role: 'ASSISTANT',
                timestamp: new Date().toISOString(),
                sessionId: sessionId,
                confidenceScore: 1.0,
                sourceDocuments: []
            };
        } catch (err) {
            console.error(err);
            throw err;
        }
    },
    getDocumentPreview: async (id) => {
        try {
            const response = await api.get(`/chat/documents/${id}/preview`);
            return response.data.data;
        } catch (error) {
            if (error.code === 'ERR_NETWORK' || error.message === 'Network Error') {
                return "This is a mock document content preview for offline mode. In production, this would be the actual extracted text from the uploaded document.";
            }
            throw error;
        }
    }
};

// Admin endpoints
export const adminService = {
    uploadDocument: async (file) => {
        const formData = new FormData();
        formData.append('file', file);
        const response = await api.post('/admin/documents/upload', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        return response.data.data;
    },
    getAllDocuments: async () => {
        const response = await api.get('/admin/documents');
        return response.data.data;
    },
    deleteDocument: async (id) => {
        await api.delete(`/admin/documents/${id}`);
    },
    getStatistics: async () => {
        const response = await api.get('/admin/statistics');
        return response.data.data;
    }
};

export default api;
