import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useAuth } from './AuthContext';
import { dietPlanAPI, appointmentAPI, reportAPI, notificationAPI } from '@/services/api';

export interface DietPlan {
  id: string;
  _id?: string;
  patientId: string;
  doctorId: string;
  disease: string;
  recommendedFoods: string;
  preparation: string;
  ayurvedicHerbs: string;
  formulation: string;
  doshas: string;
  lifestyle: string;
  yoga: string;
  createdAt: string;
  updatedAt: string;
}

export interface Appointment {
  id: string;
  _id?: string;
  patientId: string;
  doctorId: string;
  patientName: string;
  doctorName: string;
  date: string;
  time: string;
  notes: string;
  status: 'scheduled' | 'completed' | 'cancelled';
  createdAt: string;
}

export interface Report {
  id: string;
  _id?: string;
  patientId: string;
  doctorId: string;
  title: string;
  description: string;
  fileUrl: string;
  fileName: string;
  fileData?: string;
  fileType: string;
  filePath?: string;
  status: 'pending' | 'uploaded' | 'reviewed';
  createdAt: string;
}

export interface Notification {
  id: string;
  _id?: string;
  userId: string;
  userType: 'doctor' | 'patient';
  message: string;
  type: string;
  read: boolean;
  createdAt: string;
}

export interface PatientData {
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
  registeredAt?: string;
}

interface DataContextType {
  patients: PatientData[];
  dietPlans: DietPlan[];
  appointments: Appointment[];
  reports: Report[];
  notifications: Notification[];

  // Patient operations
  addPatient: (patient: PatientData) => void;
  updatePatient: (patient: PatientData) => void;
  deletePatient: (id: string) => void;
  getPatientsByDoctor: (doctorId: string) => PatientData[];

  // Diet Plan operations
  addDietPlan: (plan: Omit<DietPlan, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateDietPlan: (plan: DietPlan) => Promise<void>;
  getDietPlansByPatient: (patientId: string) => DietPlan[];
  getDietPlansByDoctor: (doctorId: string) => DietPlan[];

  // Appointment operations
  addAppointment: (appointment: Omit<Appointment, 'id' | 'createdAt'>) => Promise<void>;
  updateAppointment: (appointment: Appointment) => void;
  getAppointmentsByDoctor: (doctorId: string) => Appointment[];
  getAppointmentsByPatient: (patientId: string) => Appointment[];

  // Report operations
  addReport: (report: Report) => void;
  updateReportStatus: (id: string, status: string) => Promise<void>;
  getReportsByPatient: (patientId: string) => Report[];
  getReportsByDoctor: (doctorId: string) => Report[];

  // Notification operations
  addNotification: (notification: Notification) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: (userId: string) => void;

  // Data refresh
  refreshData: () => Promise<void>;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

// Helper to normalize _id to id
const normalizeId = (item: any) => ({
  ...item,
  id: item.id || item._id || '',
});

export const DataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { user, userType, token } = useAuth();

  const [patients, setPatients] = useState<PatientData[]>(() => {
    const saved = localStorage.getItem('ayurveda-patients');
    return saved ? JSON.parse(saved) : [];
  });

  const [dietPlans, setDietPlans] = useState<DietPlan[]>(() => {
    const saved = localStorage.getItem('ayurveda-dietPlans');
    return saved ? JSON.parse(saved) : [];
  });

  const [appointments, setAppointments] = useState<Appointment[]>(() => {
    const saved = localStorage.getItem('ayurveda-appointments');
    return saved ? JSON.parse(saved) : [];
  });

  const [reports, setReports] = useState<Report[]>(() => {
    const saved = localStorage.getItem('ayurveda-reports');
    return saved ? JSON.parse(saved) : [];
  });

  const [notifications, setNotifications] = useState<Notification[]>(() => {
    const saved = localStorage.getItem('ayurveda-notifications');
    return saved ? JSON.parse(saved) : [];
  });

  // Persist to localStorage as backup
  useEffect(() => {
    localStorage.setItem('ayurveda-patients', JSON.stringify(patients));
  }, [patients]);

  useEffect(() => {
    localStorage.setItem('ayurveda-dietPlans', JSON.stringify(dietPlans));
  }, [dietPlans]);

  useEffect(() => {
    localStorage.setItem('ayurveda-appointments', JSON.stringify(appointments));
  }, [appointments]);

  useEffect(() => {
    localStorage.setItem('ayurveda-reports', JSON.stringify(reports));
  }, [reports]);

  useEffect(() => {
    localStorage.setItem('ayurveda-notifications', JSON.stringify(notifications));
  }, [notifications]);

  // Fetch data from API when user is authenticated
  const refreshData = async () => {
    if (!token || !user) return;

    try {
      // Fetch notifications
      try {
        const notifRes = await notificationAPI.getAll();
        setNotifications(notifRes.data.map(normalizeId));
      } catch (e) {
        console.log('Could not fetch notifications from API');
      }

      if (userType === 'doctor') {
        // Fetch doctor's diet plans
        try {
          const dpRes = await dietPlanAPI.getByDoctor();
          setDietPlans(dpRes.data.map(normalizeId));
        } catch (e) {
          console.log('Could not fetch diet plans from API');
        }

        // Fetch doctor's reports
        try {
          const repRes = await reportAPI.getByDoctor();
          setReports(repRes.data.map(normalizeId));
        } catch (e) {
          console.log('Could not fetch reports from API');
        }

        // Fetch doctor's appointments
        try {
          const apptRes = await appointmentAPI.getMy();
          setAppointments(apptRes.data.map(normalizeId));
        } catch (e) {
          console.log('Could not fetch appointments from API');
        }
      } else if (userType === 'patient') {
        const patientId = (user as any).id || (user as any)._id;

        // Fetch patient's diet plans
        try {
          const dpRes = await dietPlanAPI.getByPatient(patientId);
          setDietPlans(dpRes.data.map(normalizeId));
        } catch (e) {
          console.log('Could not fetch diet plans from API');
        }

        // Fetch patient's reports
        try {
          const repRes = await reportAPI.getByPatient(patientId);
          setReports(repRes.data.map(normalizeId));
        } catch (e) {
          console.log('Could not fetch reports from API');
        }

        // Fetch patient's appointments
        try {
          const apptRes = await appointmentAPI.getMy();
          setAppointments(apptRes.data.map(normalizeId));
        } catch (e) {
          console.log('Could not fetch appointments from API');
        }
      }
    } catch (error) {
      console.log('Error refreshing data from API, using localStorage fallback');
    }
  };

  // Load data on login
  useEffect(() => {
    if (token && user) {
      // Small delay to ensure token is fully stored in localStorage
      // before axios interceptor reads it
      const timer = setTimeout(() => {
        refreshData();
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [token, user?.id || (user as any)?._id]);

  // ─── Patient Operations ─────────────────────────────────

  const addPatient = (patient: PatientData) => {
    setPatients(prev => [...prev, normalizeId(patient)]);
  };

  const updatePatient = (updatedPatient: PatientData) => {
    setPatients(prev =>
      prev.map(p => (p.id === updatedPatient.id || p.id === (updatedPatient as any)._id) ? normalizeId(updatedPatient) : p)
    );
  };

  const deletePatient = (id: string) => {
    setPatients(prev => prev.filter(p => p.id !== id));
  };

  const getPatientsByDoctor = (doctorId: string) => {
    return patients.filter(p => p.doctorId === doctorId);
  };

  // ─── Diet Plan Operations ───────────────────────────────

  const addDietPlan = async (planData: Omit<DietPlan, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      const response = await dietPlanAPI.create(planData);
      const newPlan = normalizeId(response.data.dietPlan);
      setDietPlans(prev => [...prev, newPlan]);
    } catch (error) {
      // Fallback: add locally
      const newPlan: DietPlan = {
        ...planData as any,
        id: `dp_${Date.now()}`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setDietPlans(prev => [...prev, newPlan]);
      console.log('Diet plan saved locally (API unavailable)');
    }
  };

  const updateDietPlan = async (plan: DietPlan) => {
    const planId = plan.id || (plan as any)._id;
    try {
      const response = await dietPlanAPI.update(planId, plan);
      const updated = normalizeId(response.data.dietPlan);
      setDietPlans(prev =>
        prev.map(p => (p.id === planId) ? updated : p)
      );
    } catch (error) {
      // Fallback: update locally
      setDietPlans(prev =>
        prev.map(p => (p.id === planId) ? { ...plan, updatedAt: new Date().toISOString() } : p)
      );
      console.log('Diet plan updated locally (API unavailable)');
    }
  };

  const getDietPlansByPatient = (patientId: string) => {
    return dietPlans.filter(dp => dp.patientId === patientId);
  };

  const getDietPlansByDoctor = (doctorId: string) => {
    return dietPlans.filter(dp => dp.doctorId === doctorId);
  };

  // ─── Appointment Operations ─────────────────────────────

  const addAppointment = async (apptData: Omit<Appointment, 'id' | 'createdAt'>) => {
    try {
      const response = await appointmentAPI.book(apptData);
      const newAppt = normalizeId(response.data.appointment || response.data);
      setAppointments(prev => [...prev, newAppt]);
    } catch (error) {
      // Fallback: add locally
      const newAppt: Appointment = {
        ...apptData as any,
        id: `appt_${Date.now()}`,
        createdAt: new Date().toISOString(),
      };
      setAppointments(prev => [...prev, newAppt]);
      console.log('Appointment saved locally (API unavailable)');
    }
  };

  const updateAppointment = (updatedAppt: Appointment) => {
    setAppointments(prev =>
      prev.map(a => (a.id === updatedAppt.id) ? updatedAppt : a)
    );
  };

  const getAppointmentsByDoctor = (doctorId: string) => {
    return appointments.filter(a => a.doctorId === doctorId);
  };

  const getAppointmentsByPatient = (patientId: string) => {
    return appointments.filter(a => a.patientId === patientId);
  };

  // ─── Report Operations ──────────────────────────────────

  const addReport = (report: Report) => {
    setReports(prev => [...prev, normalizeId(report)]);
  };

  const updateReportStatus = async (id: string, status: string) => {
    try {
      await reportAPI.updateStatus(id, status);
      setReports(prev =>
        prev.map(r => (r.id === id) ? { ...r, status: status as any } : r)
      );
    } catch (error) {
      // Fallback: update locally
      setReports(prev =>
        prev.map(r => (r.id === id) ? { ...r, status: status as any } : r)
      );
      console.log('Report status updated locally (API unavailable)');
    }
  };

  const getReportsByPatient = (patientId: string) => {
    return reports.filter(r => r.patientId === patientId);
  };

  const getReportsByDoctor = (doctorId: string) => {
    return reports.filter(r => r.doctorId === doctorId);
  };

  // ─── Notification Operations ────────────────────────────

  const addNotification = (notification: Notification) => {
    setNotifications(prev => [...prev, normalizeId(notification)]);

    // Also push to API
    try {
      notificationAPI.create({
        userId: notification.userId,
        userType: notification.userType,
        message: notification.message,
        type: notification.type,
      });
    } catch (e) {
      console.log('Notification saved locally only');
    }
  };

  const markNotificationRead = (id: string) => {
    setNotifications(prev =>
      prev.map(n => (n.id === id) ? { ...n, read: true } : n)
    );

    try {
      notificationAPI.markRead(id);
    } catch (e) {
      console.log('Notification marked locally only');
    }
  };

  const markAllNotificationsRead = (userId: string) => {
    setNotifications(prev =>
      prev.map(n => (n.userId === userId) ? { ...n, read: true } : n)
    );

    try {
      notificationAPI.markAllRead();
    } catch (e) {
      console.log('Notifications marked locally only');
    }
  };

  return (
    <DataContext.Provider value={{
      patients,
      dietPlans,
      appointments,
      reports,
      notifications,

      addPatient,
      updatePatient,
      deletePatient,
      getPatientsByDoctor,

      addDietPlan,
      updateDietPlan,
      getDietPlansByPatient,
      getDietPlansByDoctor,

      addAppointment,
      updateAppointment,
      getAppointmentsByDoctor,
      getAppointmentsByPatient,

      addReport,
      updateReportStatus,
      getReportsByPatient,
      getReportsByDoctor,

      addNotification,
      markNotificationRead,
      markAllNotificationsRead,

      refreshData,
    }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within DataProvider');
  }
  return context;
};
