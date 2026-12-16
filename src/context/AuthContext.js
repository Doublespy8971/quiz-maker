import React, { createContext, useContext, useEffect, useState } from 'react';
import {
    createUserWithEmailAndPassword,
    onAuthStateChanged,
    sendEmailVerification,
    sendPasswordResetEmail,
    signInWithEmailAndPassword,
    signOut,
    updateProfile,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from '../config/firebase';

const FIREBASE_NOT_CONFIGURED_MESSAGE =
    'Firebase is not configured yet. Add your EXPO_PUBLIC_FIREBASE_* environment variables in Vercel Project Settings and redeploy.';

function assertFirebaseConfigured() {
    if (!isFirebaseConfigured || !auth || !db) {
        throw new Error(FIREBASE_NOT_CONFIGURED_MESSAGE);
    }
}

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [userProfile, setUserProfile] = useState(null);
    const [isVerified, setIsVerified] = useState(false);
    const [initializing, setInitializing] = useState(true);

    async function fetchUserProfile(uid) {
        try {
            const snap = await getDoc(doc(db, 'users', uid));
            if (snap.exists()) {
                setUserProfile(snap.data());
                return snap.data();
            }
            setUserProfile(null);
            return null;
        } catch (error) {
            console.warn('[AuthContext] Failed to load user profile:', error);
            return null;
        }
    }

    useEffect(() => {
        if (!isFirebaseConfigured || !auth) {
            setInitializing(false);
            return undefined;
        }

        const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
            if (firebaseUser) {
                setUser(firebaseUser);
                setIsVerified(Boolean(firebaseUser.emailVerified));
                await fetchUserProfile(firebaseUser.uid);
            } else {
                setUser(null);
                setUserProfile(null);
                setIsVerified(false);
            }
            setInitializing(false);
        });

        return unsubscribe;
    }, []);

    async function signUp(displayName, email, password) {
        assertFirebaseConfigured();
        const cleanName = displayName.trim();
        const cleanEmail = email.trim().toLowerCase();

        const credential = await createUserWithEmailAndPassword(
            auth,
            cleanEmail,
            password
        );
        const createdUser = credential.user;

        await updateProfile(createdUser, { displayName: cleanName });

        const profileData = {
            uid: createdUser.uid,
            displayName: cleanName,
            email: cleanEmail,
            createdAt: serverTimestamp(),
            quizzesCreatedCount: 0,
        };

        await setDoc(doc(db, 'users', createdUser.uid), profileData);
        await sendEmailVerification(createdUser);

        setUserProfile({ ...profileData, createdAt: new Date() });
        setIsVerified(false);
        return createdUser;
    }

    async function signIn(email, password) {
        assertFirebaseConfigured();
        const cleanEmail = email.trim().toLowerCase();
        const credential = await signInWithEmailAndPassword(
            auth,
            cleanEmail,
            password
        );
        setIsVerified(Boolean(credential.user.emailVerified));
        await fetchUserProfile(credential.user.uid);
        return credential.user;
    }

    async function resendVerificationEmail() {
        assertFirebaseConfigured();
        if (!auth.currentUser) {
            throw new Error('No signed-in user found.');
        }
        await sendEmailVerification(auth.currentUser);
    }

    async function refreshVerificationStatus() {
        if (!isFirebaseConfigured || !auth || !auth.currentUser) return false;

        await auth.currentUser.reload();
        const verifiedNow = Boolean(auth.currentUser.emailVerified);

        if (verifiedNow) {
            await auth.currentUser.getIdToken(true);
            await fetchUserProfile(auth.currentUser.uid);
        }

        setUser(auth.currentUser);
        setIsVerified(verifiedNow);
        return verifiedNow;
    }

    async function sendPasswordReset(email) {
        assertFirebaseConfigured();
        await sendPasswordResetEmail(auth, email.trim().toLowerCase());
    }

    async function logout() {
        if (auth) {
            await signOut(auth);
        }
        setUser(null);
        setUserProfile(null);
        setIsVerified(false);
    }

    async function refreshUserProfile() {
        if (!isFirebaseConfigured || !auth || !auth.currentUser) return null;
        return fetchUserProfile(auth.currentUser.uid);
    }

    const value = {
        user,
        userProfile,
        isVerified,
        initializing,
        isFirebaseConfigured,
        signUp,
        signIn,
        resendVerificationEmail,
        refreshVerificationStatus,
        sendPasswordReset,
        logout,
        refreshUserProfile,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used inside an AuthProvider');
    }
    return context;
}