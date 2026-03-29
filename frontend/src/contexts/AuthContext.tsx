import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authAPI } from '@/services/api';

export interface HealthDetails {
  currentMedications: string;
  allergies: string;
  sleepPatterns: string;
  stressLevels: string;
  physicalActivity: string;
  dietaryHabits: string;
  familyHistory: string;
}

export interface Doctor {
  id: string;
  _id?: string;
  name: string;
  email: string;
  phone: string;
  hospital: string;
  hospitalAddress: string;
  district: string;
  specialties: string;
  specialization?: string;
  experience?: number;
  fees?: number;
}

export interface Patient {
  id: string;
  _id?: string;
  name: string;
  email: string;
  phone: string;
  age: number;
  gender: string;
  bloodGroup: string;
  address: string;
  disease: string;
  symptoms: string;
  medicalHistory: string;
  hospitalName: string;
  doctorId: string;
  healthDetails?: HealthDetails;
  registeredAt?: string;
}

type UserType = 'doctor' | 'patient' | null;

interface AuthContextType {
  user: Doctor | Patient | null;
  userType: UserType;
  token: string | null;
  login: (user: Doctor | Patient, type: 'doctor' | 'patient', token?: string) => void;
  logout: () => void;
  isAuthenticated: boolean;
  loginDoctor: (email: string, password: string) => Promise<any>;
  registerDoctor: (data: any) => Promise<any>;
  loginPatient: (email: string, password: string) => Promise<any>;
  registerPatient: (data: any) => Promise<any>;
  updateUserData: (data: Doctor | Patient) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<Doctor | Patient | null>(() => {
    const savedUser = localStorage.getItem('ayurveda-user');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const [userType, setUserType] = useState<UserType>(() => {
    return localStorage.getItem('ayurveda-userType') as UserType;
  });

  const [token, setToken] = useState<string | null>(() => {
    return localStorage.getItem('ayurveda-token');
  });

  const isAuthenticated = !!user && !!token;

  const login = (userData: Doctor | Patient, type: 'doctor' | 'patient', newToken?: string) => {
    // Normalize id field
    const normalizedUser = {
      ...userData,
      id: userData.id || (userData as any)._id || '',
    };

    setUser(normalizedUser);
    setUserType(type);
    localStorage.setItem('ayurveda-user', JSON.stringify(normalizedUser));
    localStorage.setItem('ayurveda-userType', type);

    if (newToken) {
      setToken(newToken);
      localStorage.setItem('ayurveda-token', newToken);
    }
  };

  const logout = () => {
    setUser(null);
    setUserType(null);
    setToken(null);
    localStorage.removeItem('ayurveda-user');
    localStorage.removeItem('ayurveda-userType');
    localStorage.removeItem('ayurveda-token');
  };

  const updateUserData = (userData: Doctor | Patient) => {
    const normalizedUser = {
      ...userData,
      id: userData.id || (userData as any)._id || '',
    };
    setUser(normalizedUser);
    localStorage.setItem('ayurveda-user', JSON.stringify(normalizedUser));
  };

  // --- API Methods ---

  const loginDoctor = async (email: string, password: string) => {
    try {
      const response = await authAPI.loginDoctor({ email, password });
      const { token: newToken, doctor } = response.data;
      login(doctor, 'doctor', newToken);
      return { success: true, data: response.data };
    } catch (error: any) {
      return { success: false, message: error.response?.data?.message || 'Login failed' };
    }
  };

  const registerDoctor = async (data: any) => {
    try {
      const response = await authAPI.registerDoctor(data);
      const { token: newToken, doctor } = response.data;
      login(doctor, 'doctor', newToken);
      return { success: true, data: response.data };
    } catch (error: any) {
      return { success: false, message: error.response?.data?.message || 'Registration failed' };
    }
  };

  const loginPatient = async (email: string, password: string) => {
    try {
      const response = await authAPI.loginPatient({ email, password });
      const { token: newToken } = response.data;

      // Set token first, then fetch profile
      setToken(newToken);
      localStorage.setItem('ayurveda-token', newToken);

      const profileRes = await authAPI.getPatientProfile();
      const patient = profileRes.data;
      login(patient, 'patient', newToken);

      return { success: true, data: response.data };
    } catch (error: any) {
      return { success: false, message: error.response?.data?.message || 'Login failed' };
    }
  };

  const registerPatient = async (data: any) => {
    try {
      const response = await authAPI.registerPatient(data);
      const { token: newToken } = response.data;

      // Set token first, then fetch profile
      setToken(newToken);
      localStorage.setItem('ayurveda-token', newToken);

      const profileRes = await authAPI.getPatientProfile();
      const patient = profileRes.data;
      login(patient, 'patient', newToken);

      return { success: true, data: response.data };
    } catch (error: any) {
      return { success: false, message: error.response?.data?.message || 'Registration failed' };
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      userType,
      token,
      login,
      logout,
      isAuthenticated,
      loginDoctor,
      registerDoctor,
      loginPatient,
      registerPatient,
      updateUserData,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
