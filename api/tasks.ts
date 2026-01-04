import { getRequest, postRequest } from './base';

export interface Task {
  id: number;
  task_category_id: number;
  neighborood_id: number;
  description: string;
  status: 'new' | 'apply' | 'cancelled';
  file?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  created_at: string;
  updated_at: string;

  category?: {
    id: number;
    name: string;
  };

  neighborood?: {
    id: number;
    name: string;
  };
}

export interface CreateTaskPayload {
  task_category_id: number;
  neighborood_id: number;
  description: string;
  status?: 'new' | 'apply' | 'cancelled';
  file?: string;
  latitude?: number;
  longitude?: number;
}

interface ApiListResponse<T> {
  data: T[];
}

export const getTasks = async (params?: {
  status?: string;
  neighborood_id?: number;
  task_category_id?: number;
}): Promise<Task[]> => {
  const response = await getRequest<ApiListResponse<Task>>('/tasks', params);
  return response.data || [];
};

export const createTask = async (
  data: CreateTaskPayload | FormData
): Promise<Task> => {
  const response = await postRequest<{ data: Task }>('/tasks', data);
  console.log(response)
  return response.data;
};

export interface TaskCategory {
  id: number;
  title: string;
}

export const getTaskCategories = async (): Promise<TaskCategory[]> => {
  const res = await getRequest<ApiListResponse<TaskCategory>>('/task-categories');
  return res.data || [];
};