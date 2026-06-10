import { createContext, useState, useEffect } from 'react';
import api from '../services/api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {

  const [user, setUser] = useState(null);

  const [loading, setLoading] = useState(true);

  useEffect(() => {

    const checkLoggedIn = async () => {

      const token = localStorage.getItem('token');

      if (token) {

        try {

          const { data } = await api.get('/auth/me');

          setUser(data);

        } catch (error) {

          console.error(
            'Failed to authenticate token:',
            error
          );

          localStorage.removeItem('token');

          setUser(null);

        }

      }

      setLoading(false);

    };

    checkLoggedIn();

  }, []);

  // LOGIN
  const login = async (
    email,
    password
  ) => {

    const { data } =
      await api.post(
        '/auth/login',
        {
          email,
          password
        }
      );

    console.log('LOGIN RESPONSE:', data);

    localStorage.setItem(
      'token',
      data.token
    );

    setUser(data);

    return data;

  };

  // REGISTER
  const register = async (
    name,
    email,
    password
  ) => {

    const { data } =
      await api.post(
        '/auth/register',
        {
          name,
          email,
          password
        }
      );

    console.log('REGISTER RESPONSE:', data);

    localStorage.setItem(
      'token',
      data.token
    );

    setUser(data);

    return data;

  };

  // LOGOUT
  const logout = () => {

    localStorage.removeItem('token');

    setUser(null);

  };

  return (

    <AuthContext.Provider
      value={{
        user,
        login,
        register,
        logout,
        loading
      }}
    >

      {children}

    </AuthContext.Provider>

  );

};