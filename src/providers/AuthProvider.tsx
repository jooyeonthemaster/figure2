"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { 
  User, 
  signInWithPopup, 
  signOut, 
  onAuthStateChanged,
  GoogleAuthProvider,
  signInAnonymously,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  updateProfile
} from "firebase/auth";
import { doc, setDoc, getDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { UserProfile } from "@/types";

interface AuthContextType {
  user: User | null;
  userProfile: UserProfile | null;
  loading: boolean;
  signInWithGoogle: () => Promise<void>;
  signInAsGuest: () => Promise<void>;
  signUpWithEmail: (email: string, password: string, displayName: string) => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  logout: () => Promise<void>;
  isAdmin: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

interface AuthProviderProps {
  children: React.ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  // 관리자 이메일 목록 (실제 환경에서는 환경 변수나 Firestore에서 관리)
  const adminEmails = [
    'jooyeon74397430@gmail.com',
    // 추가 관리자 이메일들
  ];

  const isAdmin = user?.email ? adminEmails.includes(user.email) : false;

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setUser(user);
      
      if (user) {
        // 사용자 프로필 가져오기 또는 생성
        await createOrUpdateUserProfile(user);
      } else {
        setUserProfile(null);
      }
      
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  // 사용자 프로필 생성 또는 업데이트
  const createOrUpdateUserProfile = async (user: User) => {
    try {
      const userDocRef = doc(db, 'users', user.uid);
      const userDoc = await getDoc(userDocRef);

      const profileData: UserProfile = {
        uid: user.uid,
        email: user.email || '',
        displayName: user.displayName || '익명 사용자',
        photoURL: user.photoURL || '',
        createdAt: userDoc.exists() ? userDoc.data().createdAt.toDate() : new Date(),
        updatedAt: new Date()
      };

      if (!userDoc.exists()) {
        // 새 사용자 생성
        await setDoc(userDocRef, {
          ...profileData,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
          generationCount: 0,
          lastLoginAt: serverTimestamp()
        });
      } else {
        // 기존 사용자 업데이트
        await setDoc(userDocRef, {
          displayName: profileData.displayName,
          photoURL: profileData.photoURL,
          updatedAt: serverTimestamp(),
          lastLoginAt: serverTimestamp()
        }, { merge: true });
      }

      setUserProfile(profileData);
    } catch (error) {
      console.error('Error creating/updating user profile:', error);
    }
  };

  // Google 로그인
  const signInWithGoogle = async () => {
    try {
      setLoading(true);
      const provider = new GoogleAuthProvider();
      provider.addScope('email');
      provider.addScope('profile');
      
      // 팝업 대신 리다이렉트 방식 사용하여 iframe 방지
      provider.setCustomParameters({
        prompt: 'select_account'
      });
      
      const result = await signInWithPopup(auth, provider);
      console.log('✅ Google sign-in successful:', result.user.email);
    } catch (error) {
      console.error('❌ Google sign-in error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // 게스트 로그인
  const signInAsGuest = async () => {
    try {
      setLoading(true);
      const result = await signInAnonymously(auth);
      console.log('✅ Anonymous sign-in successful:', result.user.uid);
    } catch (error) {
      console.error('❌ Anonymous sign-in error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // 이메일 회원가입
  const signUpWithEmail = async (email: string, password: string, displayName: string) => {
    try {
      setLoading(true);
      const result = await createUserWithEmailAndPassword(auth, email, password);
      
      // 사용자 프로필 업데이트
      await updateProfile(result.user, { displayName });
      
      console.log('✅ Email sign-up successful:', email);
    } catch (error) {
      console.error('❌ Email sign-up error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // 이메일 로그인
  const signInWithEmail = async (email: string, password: string) => {
    try {
      setLoading(true);
      const result = await signInWithEmailAndPassword(auth, email, password);
      console.log('✅ Email sign-in successful:', email);
    } catch (error) {
      console.error('❌ Email sign-in error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // 비밀번호 재설정
  const resetPassword = async (email: string) => {
    try {
      await sendPasswordResetEmail(auth, email);
      console.log('✅ Password reset email sent:', email);
    } catch (error) {
      console.error('❌ Password reset error:', error);
      throw error;
    }
  };

  // 로그아웃
  const logout = async () => {
    try {
      setLoading(true);
      await signOut(auth);
      setUser(null);
      setUserProfile(null);
      console.log('✅ Sign-out successful');
    } catch (error) {
      console.error('❌ Sign-out error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const value = {
    user,
    userProfile,
    loading,
    signInWithGoogle,
    signInAsGuest,
    signUpWithEmail,
    signInWithEmail,
    resetPassword,
    logout,
    isAdmin
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
