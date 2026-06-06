import { createContext, useContext, useState } from 'react';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [clinicId, setClinicId] = useState(localStorage.getItem('clinicId'));
  const [clinicName, setClinicName] = useState(localStorage.getItem('clinicName'));

  const login = (data) => {
    localStorage.setItem('token', data.token);
    localStorage.setItem('clinicId', data.clinicId);
    localStorage.setItem('clinicName', data.clinicName);
    setToken(data.token);
    setClinicId(data.clinicId);
    setClinicName(data.clinicName);
  };

  const logout = () => {
    localStorage.clear();
    setToken(null);
    setClinicId(null);
    setClinicName(null);
  };

  return (
    <AuthContext.Provider value={{ token, clinicId, clinicName, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}