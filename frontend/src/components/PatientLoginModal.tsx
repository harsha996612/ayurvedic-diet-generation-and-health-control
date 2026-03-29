import React, { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { X, Mail, Lock, User, Phone, Building } from 'lucide-react';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';

interface PatientLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const PatientLoginModal: React.FC<PatientLoginModalProps> = ({ isOpen, onClose }) => {
  const { t } = useLanguage();
  const { loginPatient, registerPatient } = useAuth();
  const navigate = useNavigate();

  const [isRegister, setIsRegister] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    age: '',
    gender: '',
    hospitalName: '',
  });

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      if (isRegister) {
        // Register
        if (!formData.name || !formData.email || !formData.password) {
          toast.error('Please fill all required fields');
          setIsLoading(false);
          return;
        }

        const result = await registerPatient({
          name: formData.name,
          email: formData.email,
          password: formData.password,
          phone: formData.phone,
          age: parseInt(formData.age) || 0,
          gender: formData.gender,
          hospitalName: formData.hospitalName,
        });

        if (result.success) {
          toast.success(t('registrationSuccess') || 'Registration successful!');
          onClose();
          navigate('/patient/dashboard');
        } else {
          toast.error(result.message || 'Registration failed');
        }
      } else {
        // Login
        if (!formData.email || !formData.password) {
          toast.error('Please enter email and password');
          setIsLoading(false);
          return;
        }

        const result = await loginPatient(formData.email, formData.password);
        if (result.success) {
          toast.success(t('loginSuccess'));
          onClose();
          navigate('/patient/dashboard');
        } else {
          toast.error(result.message || 'Login failed');
        }
      }
    } catch (error) {
      toast.error('An error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-foreground/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-card rounded-2xl shadow-2xl w-full max-w-md mx-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="p-6 border-b border-border flex justify-between items-center">
          <h2 className="font-display text-xl font-semibold">
            {isRegister ? t('patientRegister') || 'Patient Registration' : t('patientLogin')}
          </h2>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-secondary">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {isRegister && (
            <div>
              <label className="block text-sm font-medium mb-2 flex items-center gap-2">
                <User className="w-4 h-4" />
                {t('patientName')} *
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="ayur-input"
                placeholder="Your full name"
                required
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium mb-2 flex items-center gap-2">
              <Mail className="w-4 h-4" />
              {t('email')} *
            </label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="ayur-input"
              placeholder="patient@example.com"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2 flex items-center gap-2">
              <Lock className="w-4 h-4" />
              {t('password')} *
            </label>
            <input
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className="ayur-input"
              placeholder="••••••••"
              required
            />
          </div>

          {isRegister && (
            <>
              <div>
                <label className="block text-sm font-medium mb-2 flex items-center gap-2">
                  <Phone className="w-4 h-4" />
                  {t('phoneNumber')}
                </label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="ayur-input"
                  placeholder="+91 9876543210"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">
                    {t('age')}
                  </label>
                  <input
                    type="number"
                    value={formData.age}
                    onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                    className="ayur-input"
                    placeholder="25"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">
                    {t('gender')}
                  </label>
                  <select
                    value={formData.gender}
                    onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                    className="ayur-input"
                  >
                    <option value="">Select</option>
                    <option value="male">{t('male')}</option>
                    <option value="female">{t('female')}</option>
                    <option value="other">{t('other')}</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 flex items-center gap-2">
                  <Building className="w-4 h-4" />
                  {t('hospital')}
                </label>
                <input
                  type="text"
                  value={formData.hospitalName}
                  onChange={(e) => setFormData({ ...formData, hospitalName: e.target.value })}
                  className="ayur-input"
                  placeholder="Hospital name"
                />
              </div>
            </>
          )}

          <div className="flex gap-4 pt-4">
            <button type="button" onClick={onClose} className="flex-1 px-6 py-3 rounded-lg border border-border hover:bg-secondary transition-colors">
              {t('cancel')}
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="flex-1 ayur-btn-primary disabled:opacity-50"
            >
              {isLoading ? '...' : isRegister ? (t('register') || 'Register') : t('login')}
            </button>
          </div>

          <div className="text-center pt-2">
            <button
              type="button"
              onClick={() => setIsRegister(!isRegister)}
              className="text-sm text-primary hover:underline"
            >
              {isRegister
                ? (t('alreadyHaveAccount') || 'Already have an account? Login')
                : (t('noAccount') || "Don't have an account? Register")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PatientLoginModal;
