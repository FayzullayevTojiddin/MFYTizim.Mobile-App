import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { postRequest } from './base';

type AuthResponse = {
  success: boolean;
  message: string;
  data: {
    token: string;
    user: any;
  } | null;
}

export const login = async (login: string, password: string) => {
  try {
    const data = await postRequest<AuthResponse>('/auth', {
      login,
      password,
    });

    if (!data.data) {
      throw new Error("Server javob bermadi");
    }

    const user = data.data.user;
    
    if (!user) {
      throw new Error("Foydalanuvchi ma'lumotlari topilmadi");
    }

    if (user.role !== "ishchi") {
      throw new Error("Sizning rolingiz tizimga kirish huquqiga ega emas");
    }

    await AsyncStorage.setItem('token', String(data.data.token));
    await AsyncStorage.setItem('user', JSON.stringify(user));
  } catch (error: any) {
    if (error.response) {
      const status = error.response.status;
      const data = error.response.data;
      
      if (status === 401) {
        throw new Error("Email yoki parol noto'g'ri");
      } else if (status === 403) {
        throw new Error(data?.message || "Kirish taqiqlanangan");
      } else if (status === 500) {
        throw new Error("Server xatosi. Keyinroq urinib ko'ring");
      } else if (data?.message) {
        throw new Error(data.message);
      }
    } else if (error.request) {
      throw new Error("Internetga ulanishda xatolik");
    }    
    throw error;
  }
};

export const logout = async () => {
  try {
    await postRequest('/logout');
    await AsyncStorage.removeItem('token');
    await AsyncStorage.removeItem('user');
    router.replace('/login');
  } catch (error: any) {
    await AsyncStorage.removeItem('token');
    await AsyncStorage.removeItem('user');
    router.replace('/login');
  }
};

export const getUser = async () => {
  const json = await AsyncStorage.getItem("user");
  if (!json) return null;
  return JSON.parse(json);
};