import React, { createContext, useState, useContext, useEffect } from 'react';
import { useRouter } from 'expo-router';
import {
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
} from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../config/firebase';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
            if (firebaseUser) {
                // Fetch the Firestore user profile to get role + username
                const docSnap = await getDoc(doc(db, 'users', firebaseUser.uid));
                const profile = docSnap.exists() ? docSnap.data() : {};
                setUser({
                    uid: firebaseUser.uid,
                    email: firebaseUser.email,
                    username: profile.username || firebaseUser.email,
                    role: profile.role || 'citizen',
                });
            } else {
                setUser(null);
            }
            setLoading(false);
        });
        return unsubscribe;
    }, []);

    const login = async (email, password) => {
        const credential = await signInWithEmailAndPassword(auth, email, password);
        const firebaseUser = credential.user;

        const docSnap = await getDoc(doc(db, 'users', firebaseUser.uid));
        const profile = docSnap.exists() ? docSnap.data() : {};
        const role = profile.role || 'citizen';

        const userData = {
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            username: profile.username || firebaseUser.email,
            role,
        };
        setUser(userData);

        if (role === 'admin') {
            router.replace('/(admin)/dashboard');
        } else {
            router.replace('/(citizen)/home');
        }
    };

    const register = async (email, password, username, fullName = '', phone = '') => {
        // 1. Create Firebase Auth account
        const credential = await createUserWithEmailAndPassword(auth, email, password);
        const { uid } = credential.user;

        // 2. Create Firestore user profile doc
        await setDoc(doc(db, 'users', uid), {
            uid,
            username: username || email,
            fullName: fullName || '',
            email,
            phone: phone || '',
            role: 'citizen',
            isActive: true,
            createdAt: serverTimestamp(),
        });

        // 3. Sign in (onAuthStateChanged will pick up the new user)
        await login(email, password);
    };

    const logout = async () => {
        await signOut(auth);
        setUser(null);
        router.replace('/(auth)/login');
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, register, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
