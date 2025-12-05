import axios from 'axios';
import Constants from 'expo-constants';

const BACKEND_URL = Constants.expoConfig?.extra?.backendUrl || 'http://192.168.47.86:3000';

const api = axios.create({
    baseURL: `${BACKEND_URL}/api/weather`,
    timeout: 10000,
});

export const weatherAPI = {
    getLatestReadings: async (limit = 20) => {
        try {
            const response = await api.get(`/readings?limit=${limit}`);
            return response.data;
        } catch (error) {
            console.error('Error fetching readings:', error);
            throw error;
        }
    },

    getReadingById: async (id) => {
        try {
            const response = await api.get(`/readings/${id}`);
            return response.data;
        } catch (error) {
            console.error('Error fetching reading:', error);
            throw error;
        }
    },

    getStatistics: async (hours = 24) => {
        try {
            const response = await api.get(`/statistics?hours=${hours}`);
            return response.data;
        } catch (error) {
            console.error('Error fetching statistics:', error);
            throw error;
        }
    },

    getAllLocations: async () => {
        try {
            const response = await api.get('/locations');
            return response.data;
        } catch (error) {
            console.error('Error fetching locations:', error);
            throw error;
        }
    },

    getReadingsByLocation: async (location, limit = 20) => {
        try {
            const response = await api.get(`/locations/${encodeURIComponent(location)}?limit=${limit}`);
            return response.data;
        } catch (error) {
            console.error('Error fetching location readings:', error);
            throw error;
        }
    },

    getAlerts: async () => {
        try {
            const response = await api.get('/alerts');
            return response.data;
        } catch (error) {
            console.error('Error fetching alerts:', error);
            throw error;
        }
    },

    updateAlert: async (id, data) => {
        try {
            const response = await api.put(`/alerts/${id}`, data);
            return response.data;
        } catch (error) {
            console.error('Error updating alert:', error);
            throw error;
        }
    }
};

export default api;