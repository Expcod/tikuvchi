'use client';
import { createContext, useContext, useState, useEffect } from 'react';
import api from '@/lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const stored = localStorage.getItem('user');
        if (stored) {
            setUser(JSON.parse(stored));
        }
        const token = localStorage.getItem('access_token');
        if (token) {
            api.getMe()
                .then(u => {
                    setUser(u);
                    localStorage.setItem('user', JSON.stringify(u));
                })
                .catch(() => {
                    api.clearTokens();
                    setUser(null);
                })
                .finally(() => setLoading(false));
        } else {
            setLoading(false);
        }
    }, []);

    const login = async (phone, password) => {
        const tokens = await api.login(phone, password);
        api.setTokens(tokens.access, tokens.refresh);
        const u = await api.getMe();
        setUser(u);
        localStorage.setItem('user', JSON.stringify(u));
        return u;
    };

    const register = async (data) => {
        await api.register(data);
        return login(data.phone, data.password);
    };

    const logout = () => {
        api.clearTokens();
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, register, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth must be used within AuthProvider');
    return ctx;
}
