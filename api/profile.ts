import { getRequest, postRequest } from './base';

export interface ProfileStats {
  new: number;
  cancelled: number;
  apply: number;
}

export interface UpdateProfileData {
  email?: string;
  password?: string;
  image?: any;
}

export interface Meet {
  id: number;
  title: string;
  description: string;
  date_at: string;
  location: string;
  created_at: string;
  updated_at: string;
}

export const getProfileStats = async (): Promise<ProfileStats> => {
  const response = await getRequest<{ data: ProfileStats }>('/profile');
  return response.data;
};

export const updateProfile = async (data: FormData): Promise<any> => {
  const response = await postRequest<any>('/update-profile', data);
  return response;
};

export const getMeets = async (): Promise<Meet[]> => {
  const response = await getRequest<Meet[]>('/meets');
  return response;
};