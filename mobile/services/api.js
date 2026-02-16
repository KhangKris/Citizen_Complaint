import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { API_BASE_URL } from '../config';

export const API_URL = API_BASE_URL;

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor to add JWT token
api.interceptors.request.use(async (config) => {
    try {
        const userStr = await AsyncStorage.getItem('user');
        if (userStr) {
            const user = JSON.parse(userStr);
            if (user.access_token) {
                config.headers.Authorization = `Bearer ${user.access_token}`;
            }
        }
    } catch (error) {
        console.error('API Interceptor error:', error);
    }
    return config;
}, (error) => {
    return Promise.reject(error);
});

export const reportService = {
    createReport: async (reportData) => {
        const response = await api.post('/reports', reportData);
        return response.data;
    },
    getReports: async (params = {}) => {
        const response = await api.get('/reports', { params });
        return response.data;
    },
    getReportById: async (id) => {
        const response = await api.get(`/reports/${id}`);
        return response.data;
    },
    updateReport: async (id, data) => {
        const response = await api.patch(`/reports/${id}`, data);
        return response.data;
    },
    getStats: async () => {
        const response = await api.get('/stats');
        return response.data;
    },
};

export default api;
