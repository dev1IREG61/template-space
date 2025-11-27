import axios from 'axios';
import type { User, DeploymentStatus } from '../types';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

export const api = {
  async createUser(email: string, templateId: string): Promise<User> {
    const { data } = await axios.post(`${API_BASE}/users`, { email, templateId });
    return data;
  },

  async deployToVercel(userId: string, templateId: string): Promise<DeploymentStatus> {
    const { data } = await axios.post(`${API_BASE}/deploy`, { userId, templateId });
    return data;
  },

  async getDeploymentStatus(userId: string): Promise<DeploymentStatus> {
    const { data } = await axios.get(`${API_BASE}/deploy/${userId}`);
    return data;
  },

  async setupCustomDomain(userId: string, domain: string): Promise<{ success: boolean }> {
    const { data } = await axios.post(`${API_BASE}/domain`, { userId, domain });
    return data;
  }
};
