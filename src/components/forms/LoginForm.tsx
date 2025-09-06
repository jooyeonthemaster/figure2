"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button, Input } from "@/components/ui";
import { useAuth } from "@/providers";
import { ANIMATION_CONFIG } from "@/lib/constants";
import { getErrorMessage } from "@/lib/utils";

interface LoginFormProps {
  onSuccess?: () => void;
  className?: string;
}

// 로그인 스키마
const loginSchema = z.object({
  email: z.string().email("올바른 이메일을 입력해주세요"),
  password: z.string().min(6, "비밀번호는 6자 이상이어야 합니다")
});

// 회원가입 스키마
const signUpSchema = z.object({
  displayName: z.string().min(2, "이름은 2자 이상이어야 합니다"),
  email: z.string().email("올바른 이메일을 입력해주세요"),
  password: z.string().min(6, "비밀번호는 6자 이상이어야 합니다"),
  confirmPassword: z.string()
}).refine((data) => data.password === data.confirmPassword, {
  message: "비밀번호가 일치하지 않습니다",
  path: ["confirmPassword"]
});

type LoginFormData = z.infer<typeof loginSchema>;
type SignUpFormData = z.infer<typeof signUpSchema>;
type FormMode = 'login' | 'signup' | 'reset';

const LoginForm: React.FC<LoginFormProps> = ({ onSuccess, className }) => {
  const { signInWithGoogle, signInAsGuest, signInWithEmail, signUpWithEmail, resetPassword, loading } = useAuth();
  const [mode, setMode] = useState<FormMode>('login');
  const [isLoading, setIsLoading] = useState(false);
  const [resetEmailSent, setResetEmailSent] = useState(false);

  // 로그인 폼
  const loginForm = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema)
  });

  // 회원가입 폼
  const signUpForm = useForm<SignUpFormData>({
    resolver: zodResolver(signUpSchema)
  });

  const handleGoogleSignIn = async () => {
    try {
      setIsLoading(true);
      await signInWithGoogle();
      onSuccess?.();
    } catch (error) {
      console.error('Google login error:', error);
      alert(getErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  };

  const handleGuestSignIn = async () => {
    try {
      setIsLoading(true);
      await signInAsGuest();
      onSuccess?.();
    } catch (error) {
      console.error('Guest login error:', error);
      alert(getErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  };

  // 이메일 로그인
  const handleEmailLogin = async (data: LoginFormData) => {
    try {
      setIsLoading(true);
      await signInWithEmail(data.email, data.password);
      onSuccess?.();
    } catch (error: any) {
      console.error('Email login error:', error);
      
      // Firebase 에러 메시지 한국어 변환
      let errorMessage = getErrorMessage(error);
      if (error.code === 'auth/user-not-found') {
        errorMessage = '등록되지 않은 이메일입니다.';
      } else if (error.code === 'auth/wrong-password') {
        errorMessage = '비밀번호가 올바르지 않습니다.';
      } else if (error.code === 'auth/invalid-email') {
        errorMessage = '유효하지 않은 이메일 형식입니다.';
      } else if (error.code === 'auth/too-many-requests') {
        errorMessage = '너무 많은 로그인 시도입니다. 잠시 후 다시 시도해주세요.';
      }
      
      alert(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  // 이메일 회원가입
  const handleEmailSignUp = async (data: SignUpFormData) => {
    try {
      setIsLoading(true);
      await signUpWithEmail(data.email, data.password, data.displayName);
      onSuccess?.();
    } catch (error: any) {
      console.error('Email signup error:', error);
      
      let errorMessage = getErrorMessage(error);
      if (error.code === 'auth/email-already-in-use') {
        errorMessage = '이미 사용 중인 이메일입니다.';
      } else if (error.code === 'auth/weak-password') {
        errorMessage = '비밀번호가 너무 약합니다. 더 강한 비밀번호를 사용해주세요.';
      } else if (error.code === 'auth/invalid-email') {
        errorMessage = '유효하지 않은 이메일 형식입니다.';
      }
      
      alert(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  // 비밀번호 재설정
  const handlePasswordReset = async (email: string) => {
    if (!email) {
      alert('이메일을 입력해주세요.');
      return;
    }

    try {
      setIsLoading(true);
      await resetPassword(email);
      setResetEmailSent(true);
      alert('비밀번호 재설정 이메일이 전송되었습니다.');
    } catch (error: any) {
      console.error('Password reset error:', error);
      
      let errorMessage = getErrorMessage(error);
      if (error.code === 'auth/user-not-found') {
        errorMessage = '등록되지 않은 이메일입니다.';
      } else if (error.code === 'auth/invalid-email') {
        errorMessage = '유효하지 않은 이메일 형식입니다.';
      }
      
      alert(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={ANIMATION_CONFIG.spring.smooth}
    >

      {/* 컴팩트 탭 메뉴 */}
      {mode !== 'reset' && (
        <motion.div
          className="flex bg-muted rounded-lg p-1 mb-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <button
            onClick={() => setMode('login')}
            className={`flex-1 py-2 px-3 text-sm font-medium rounded-md transition-all duration-200 ${
              mode === 'login' 
                ? 'bg-primary text-white shadow-md' 
                : 'text-foreground hover:bg-background/50'
            }`}
          >
            로그인
          </button>
          <button
            onClick={() => setMode('signup')}
            className={`flex-1 py-2 px-3 text-sm font-medium rounded-md transition-all duration-200 ${
              mode === 'signup' 
                ? 'bg-primary text-white shadow-md' 
                : 'text-foreground hover:bg-background/50'
            }`}
          >
            회원가입
          </button>
        </motion.div>
      )}

      <AnimatePresence mode="wait">
        {mode === 'login' && (
          <motion.div
            key="login"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={ANIMATION_CONFIG.spring.smooth}
          >
            {/* 컴팩트 Google 로그인 */}
            <Button
              onClick={handleGoogleSignIn}
              variant="gradient"
              size="md"
              fullWidth
              loading={isLoading || loading}
              className="mb-3"
              icon={
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
              }
            >
              Google 로그인
            </Button>

            {/* 컴팩트 구분선 */}
            <div className="relative my-3">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-border"></div>
              </div>
              <div className="relative flex justify-center text-xs">
                <span className="bg-background px-2 text-muted-foreground">또는</span>
              </div>
            </div>

            {/* 컴팩트 이메일 로그인 폼 */}
            <form onSubmit={loginForm.handleSubmit(handleEmailLogin)} className="space-y-3">
              <Input
                {...loginForm.register("email")}
                type="email"
                placeholder="이메일"
                error={loginForm.formState.errors.email?.message}
                variant="default"
                disabled={isLoading}
                className="text-sm py-2"
              />

              <Input
                {...loginForm.register("password")}
                type="password"
                placeholder="비밀번호"
                error={loginForm.formState.errors.password?.message}
                variant="default"
                disabled={isLoading}
                className="text-sm py-2"
              />

              <Button
                type="submit"
                variant="primary"
                size="md"
                fullWidth
                loading={isLoading || loading}
              >
                로그인
              </Button>
            </form>

            {/* 비밀번호 찾기만 */}
            <div className="text-center mt-3">
              <button
                onClick={() => setMode('reset')}
                className="text-xs text-primary hover:underline"
                disabled={isLoading}
              >
                비밀번호 찾기
              </button>
            </div>
          </motion.div>
        )}

        {mode === 'signup' && (
          <motion.div
            key="signup"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={ANIMATION_CONFIG.spring.smooth}
          >
            {/* 컴팩트 Google 회원가입 */}
            <Button
              onClick={handleGoogleSignIn}
              variant="gradient"
              size="md"
              fullWidth
              loading={isLoading || loading}
              className="mb-3"
              icon={<span className="text-lg">🌟</span>}
            >
              Google 회원가입
            </Button>

            {/* 컴팩트 구분선 */}
            <div className="relative my-3">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-border"></div>
              </div>
              <div className="relative flex justify-center text-xs">
                <span className="bg-background px-2 text-muted-foreground">또는</span>
              </div>
            </div>

            {/* 컴팩트 이메일 회원가입 폼 */}
            <form onSubmit={signUpForm.handleSubmit(handleEmailSignUp)} className="space-y-2">
              <Input
                {...signUpForm.register("displayName")}
                type="text"
                placeholder="이름"
                error={signUpForm.formState.errors.displayName?.message}
                variant="default"
                disabled={isLoading}
                className="text-sm py-2"
              />

              <Input
                {...signUpForm.register("email")}
                type="email"
                placeholder="이메일"
                error={signUpForm.formState.errors.email?.message}
                variant="default"
                disabled={isLoading}
                className="text-sm py-2"
              />

              <Input
                {...signUpForm.register("password")}
                type="password"
                placeholder="비밀번호 (6자 이상)"
                error={signUpForm.formState.errors.password?.message}
                variant="default"
                disabled={isLoading}
                className="text-sm py-2"
              />

              <Input
                {...signUpForm.register("confirmPassword")}
                type="password"
                placeholder="비밀번호 확인"
                error={signUpForm.formState.errors.confirmPassword?.message}
                variant="default"
                disabled={isLoading}
                className="text-sm py-2"
              />

              <Button
                type="submit"
                variant="primary"
                size="md"
                fullWidth
                loading={isLoading || loading}
                className="mt-3"
              >
                회원가입
              </Button>
            </form>
          </motion.div>
        )}

        {mode === 'reset' && (
          <motion.div
            key="reset"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={ANIMATION_CONFIG.spring.smooth}
          >
            {resetEmailSent ? (
              <div className="text-center py-8">
                <div className="text-4xl mb-4">📧</div>
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  이메일을 확인해주세요
                </h3>
                <p className="text-sm text-muted-foreground mb-6">
                  비밀번호 재설정 링크를 전송했습니다.<br />
                  이메일을 확인하고 링크를 클릭해주세요.
                </p>
                <Button
                  onClick={() => {
                    setMode('login');
                    setResetEmailSent(false);
                  }}
                  variant="primary"
                  size="md"
                >
                  로그인으로 돌아가기
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                <Input
                  type="email"
                  placeholder="등록된 이메일을 입력해주세요"
                  icon={
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" />
                    </svg>
                  }
                  variant="default"
                  disabled={isLoading}
                  id="resetEmail"
                />

                <Button
                  onClick={() => {
                    const emailInput = document.getElementById('resetEmail') as HTMLInputElement;
                    handlePasswordReset(emailInput?.value || '');
                  }}
                  variant="primary"
                  size="lg"
                  fullWidth
                  loading={isLoading}
                >
                  재설정 링크 보내기
                </Button>

                <Button
                  onClick={() => setMode('login')}
                  variant="ghost"
                  size="md"
                  fullWidth
                >
                  로그인으로 돌아가기
                </Button>
              </div>
            )}
          </motion.div>
        )}

      </AnimatePresence>

    </motion.div>
  );
};

export { LoginForm };
