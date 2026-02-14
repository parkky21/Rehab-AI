import React, { createContext, useContext, useEffect, useState } from 'react';
import { User } from '../data/mockData';
import {
    getCurrentUser,
    initializeStorage,
    loginUser,
    logoutUser,
    signupUser,
} from '../data/storage';

interface AuthContextType {
    user: User | null;
    isLoading: boolean;
    login: (email: string, password: string) => Promise<User | null>;
    signup: (userData: Omit<User, 'id' | 'joinedDate'>) => Promise<User>;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
    user: null,
    isLoading: true,
    login: async () => null,
    signup: async () => ({} as User),
    logout: async () => { },
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        async function init() {
            await initializeStorage();
            const currentUser = await getCurrentUser();
            setUser(currentUser);
            setIsLoading(false);
        }
        init();
    }, []);

    const login = async (email: string, password: string): Promise<User | null> => {
        const u = await loginUser(email, password);
        if (u) setUser(u);
        return u;
    };

    const signup = async (userData: Omit<User, 'id' | 'joinedDate'>): Promise<User> => {
        const u = await signupUser(userData);
        setUser(u);
        return u;
    };

    const logout = async () => {
        await logoutUser();
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, isLoading, login, signup, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth(): AuthContextType {
    return useContext(AuthContext);
}
