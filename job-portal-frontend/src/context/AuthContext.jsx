import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for existing session in localStorage
    const storedToken = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');
    if (storedUser && storedToken) {
      setUser(JSON.parse(storedUser));
      setToken(storedToken);
    }
    setLoading(false);
  }, []);

  const login = (userData,jwtToken) => {
    // TODO: Replace with actual API call
    // const response = await fetch('/api/auth/login', { method: 'POST', body: JSON.stringify(credentials) });
    setUser(userData);
     setToken(jwtToken);
    localStorage.setItem('user', JSON.stringify(userData));
    localStorage.setItem('token', jwtToken);
  };

  const register = (userData,jwtToken) => {
    // TODO: Replace with actual API call
    // const response = await fetch('/api/auth/register', { method: 'POST', body: JSON.stringify(data) });
   // setUser(userData);
   // localStorage.setItem('user', JSON.stringify(userData));
   login(userData, jwtToken);

  };

  const logout = () => {
    // TODO: Replace with actual API call
    // await fetch('/api/auth/logout', { method: 'POST' });
    // setUser(null);
    // localStorage.removeItem('user');
    setUser(null);
  setToken(null);
  localStorage.removeItem('user');
  localStorage.removeItem('token');
  };

  return (
    <AuthContext.Provider value={{ user, token,login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};
