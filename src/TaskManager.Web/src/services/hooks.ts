import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from './api';
import { 
  Task, 
  CreateTaskRequest, 
  UpdateTaskRequest, 
  TaskFilterRequest,
  LoginRequest,
  RegisterRequest 
} from '@/types';

const TASKS_KEY = 'tasks';
const TASK_KEY = 'task';
const STATISTICS_KEY = 'statistics';

// Auth hooks
export const useLogin = () => {
  return useMutation({
    mutationFn: apiClient.login.bind(apiClient),
  });
};

export const useRegister = () => {
  return useMutation({
    mutationFn: apiClient.register.bind(apiClient),
  });
};

// Task hooks
export const useTasks = (filters?: TaskFilterRequest) => {
  return useQuery({
    queryKey: [TASKS_KEY, filters],
    queryFn: () => apiClient.getTasks(filters),
  });
};

export const useTask = (id: number) => {
  return useQuery({
    queryKey: [TASK_KEY, id],
    queryFn: () => apiClient.getTask(id),
    enabled: !!id,
  });
};

export const useCreateTask = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateTaskRequest) => apiClient.createTask(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [TASKS_KEY] });
      queryClient.invalidateQueries({ queryKey: [STATISTICS_KEY] });
    },
  });
};

export const useUpdateTask = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateTaskRequest }) => 
      apiClient.updateTask(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [TASKS_KEY] });
      queryClient.invalidateQueries({ queryKey: [TASK_KEY, variables.id] });
      queryClient.invalidateQueries({ queryKey: [STATISTICS_KEY] });
    },
  });
};

export const useDeleteTask = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: apiClient.deleteTask.bind(apiClient),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [TASKS_KEY] });
      queryClient.invalidateQueries({ queryKey: [STATISTICS_KEY] });
    },
  });
};

export const useTaskStatistics = () => {
  return useQuery({
    queryKey: [STATISTICS_KEY],
    queryFn: apiClient.getTaskStatistics.bind(apiClient),
  });
};

export const useOverdueTasks = () => {
  return useQuery({
    queryKey: [TASKS_KEY, 'overdue'],
    queryFn: apiClient.getOverdueTasks.bind(apiClient),
  });
};

export const useSearchTasks = (searchTerm: string) => {
  return useQuery({
    queryKey: [TASKS_KEY, 'search', searchTerm],
    queryFn: () => apiClient.searchTasks(searchTerm),
    enabled: searchTerm.length > 2,
  });
};
