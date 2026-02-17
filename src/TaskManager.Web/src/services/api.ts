import axios, { AxiosError, AxiosInstance, AxiosResponse } from 'axios';
import { 
  AuthResponse, 
  LoginRequest, 
  RegisterRequest, 
  Task, 
  CreateTaskRequest, 
  UpdateTaskRequest,
  TaskFilterRequest,
  TaskStatistics 
} from '@/types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor to add auth token
    this.client.interceptors.request.use(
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
    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => {
        if (error.response?.status === 401) {
          localStorage.removeItem('token');
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );
  }

  // Auth endpoints
  async login(data: LoginRequest): Promise<AuthResponse> {
    const response: AxiosResponse<AuthResponse> = await this.client.post('/auth/login', data);
    this.setToken(response.data.token);
    return response.data;
  }

  async register(data: RegisterRequest): Promise<AuthResponse> {
    const response: AxiosResponse<AuthResponse> = await this.client.post('/auth/register', data);
    this.setToken(response.data.token);
    return response.data;
  }

  async refreshToken(refreshToken: string): Promise<AuthResponse> {
    const response: AxiosResponse<AuthResponse> = await this.client.post('/auth/refresh', refreshToken);
    this.setToken(response.data.token);
    return response.data;
  }

  // Task endpoints
  async getTasks(filters?: TaskFilterRequest): Promise<Task[]> {
    const response: AxiosResponse<Task[]> = await this.client.get('/tasks', { params: filters });
    return response.data;
  }

  async getTask(id: number): Promise<Task> {
    const response: AxiosResponse<Task> = await this.client.get(`/tasks/${id}`);
    return response.data;
  }

  async createTask(data: CreateTaskRequest): Promise<Task> {
    const response: AxiosResponse<Task> = await this.client.post('/tasks', data);
    return response.data;
  }

  async updateTask(id: number, data: UpdateTaskRequest): Promise<Task> {
    const response: AxiosResponse<Task> = await this.client.put(`/tasks/${id}`, data);
    return response.data;
  }

  async deleteTask(id: number): Promise<void> {
    await this.client.delete(`/tasks/${id}`);
  }

  async getTaskStatistics(): Promise<TaskStatistics> {
    const response: AxiosResponse<TaskStatistics> = await this.client.get('/tasks/statistics');
    return response.data;
  }

  async getOverdueTasks(): Promise<Task[]> {
    const response: AxiosResponse<Task[]> = await this.client.get('/tasks/overdue');
    return response.data;
  }

  async searchTasks(term: string): Promise<Task[]> {
    const response: AxiosResponse<Task[]> = await this.client.get('/tasks/search', {
      params: { term }
    });
    return response.data;
  }

  private setToken(token: string): void {
    localStorage.setItem('token', token);
  }
}

export const apiClient = new ApiClient();
