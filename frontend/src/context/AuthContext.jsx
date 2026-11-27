
import { createContext, useContext, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(() => {
        const savedUser = localStorage.getItem('user');
        return savedUser ? JSON.parse(savedUser) : null;
    });

    const [token, setToken] = useState(() => {
        return localStorage.getItem('token');
    });

    // Save authentication information
    const saveAuth = (data) => {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));

        setToken(data.token);
        setUser(data.user);
    };

    // Login
    const login = async (credentials) => {
        const response = await api.post('/login', credentials);

        saveAuth(response.data);

        return response.data;
    };

    // Register
    const register = async (userData) => {
        const response = await api.post('/register', userData);

        saveAuth(response.data);

        return response.data;
    };

    // Logout
    const logout = async () => {
        try {
            if (token) {
                await api.post('/logout');
            }
        } finally {
            localStorage.removeItem('token');
            localStorage.removeItem('user');

            setToken(null);
            setUser(null);
        }
    };

    const value = {
        user,
        token,
        isAuthenticated: !!token,
        login,
        register,
        logout,
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}

// Custom hook
export function useAuth() {
    return useContext(AuthContext);
}
