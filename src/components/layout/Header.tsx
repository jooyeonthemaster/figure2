"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { MOBILE_CONFIG, APP_INFO } from "@/lib/constants";
import { useAuth } from "@/providers";

interface HeaderProps {
  className?: string;
  onLoginClick?: () => void;
}

const Header: React.FC<HeaderProps> = ({ className, onLoginClick }) => {
  const { user, userProfile, isAdmin, logout } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);
  const [showUserMenu, setShowUserMenu] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 10);
      
      // 스크롤 진행률 계산
      const doc = document.documentElement;
      const total = doc.scrollHeight - doc.clientHeight;
      setProgress(total > 0 ? (y / total) * 100 : 0);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <motion.header
      className={cn(
        "fixed top-0 inset-x-0 z-40 transition-all duration-300",
        scrolled 
          ? "backdrop-blur-md bg-background/80 shadow-lg border-b border-border/50" 
          : "bg-transparent",
        className
      )}
      style={{ height: MOBILE_CONFIG.headerHeight }}
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
    >
      <div className="max-w-sm mx-auto h-full px-4 flex items-center justify-between">
        {/* 로고 */}
        <motion.div
          className="flex items-center gap-2"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <div className="w-8 h-8 bg-gradient-to-br from-primary to-secondary rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-sm">F</span>
          </div>
          <h1 className="font-bold text-lg gradient-text">
            {APP_INFO.name}
          </h1>
        </motion.div>

        {/* 사용자 영역 */}
        <div className="flex items-center gap-3">
          {/* AI 상태 */}
          <motion.div
            className="flex items-center gap-1"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className="w-2 h-2 bg-success rounded-full animate-pulse" />
            <span className="text-xs text-muted-foreground hidden sm:inline">AI Ready</span>
          </motion.div>

          {/* 사용자 메뉴 */}
          {user ? (
            <div className="relative">
              <motion.button
                className="flex items-center gap-2 p-2 rounded-lg hover:bg-muted/50 transition-colors"
                onClick={() => setShowUserMenu(!showUserMenu)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                {userProfile?.photoURL ? (
                  <Image
                    src={userProfile.photoURL}
                    alt="프로필"
                    width={24}
                    height={24}
                    className="rounded-full"
                  />
                ) : (
                  <div className="w-6 h-6 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center">
                    <span className="text-white text-xs">👤</span>
                  </div>
                )}
                {isAdmin && (
                  <span className="text-xs">👑</span>
                )}
              </motion.button>

              {/* 드롭다운 메뉴 */}
              <AnimatePresence>
                {showUserMenu && (
                  <motion.div
                    className="absolute right-0 top-full mt-2 w-48 bg-background/95 backdrop-blur-md border border-border rounded-xl shadow-lg overflow-hidden z-50"
                    initial={{ opacity: 0, y: -10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -10, scale: 0.95 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="p-3 border-b border-border">
                      <p className="font-medium text-foreground text-sm">
                        {userProfile?.displayName || '익명 사용자'}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {userProfile?.email || user.email}
                      </p>
                    </div>
                    
                    <div className="p-1">
                      <button
                        onClick={() => {
                          window.location.href = '/profile';
                          setShowUserMenu(false);
                        }}
                        className="w-full text-left px-3 py-2 text-sm text-foreground hover:bg-muted rounded-lg transition-colors"
                      >
                        🏠 마이페이지
                      </button>
                      
                      {isAdmin && (
                        <button
                          onClick={() => {
                            window.location.href = '/admin';
                            setShowUserMenu(false);
                          }}
                          className="w-full text-left px-3 py-2 text-sm text-foreground hover:bg-muted rounded-lg transition-colors"
                        >
                          👑 관리자 페이지
                        </button>
                      )}
                      
                      <button
                        onClick={async () => {
                          try {
                            await logout();
                            setShowUserMenu(false);
                            window.location.href = '/';
                          } catch (error) {
                            console.error('Logout error:', error);
                          }
                        }}
                        className="w-full text-left px-3 py-2 text-sm text-error hover:bg-error/10 rounded-lg transition-colors"
                      >
                        🚪 로그아웃
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <motion.button
              className="px-3 py-1 bg-gradient-to-r from-primary to-secondary text-white text-sm rounded-lg font-medium"
              onClick={() => onLoginClick?.()}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              로그인
            </motion.button>
          )}
        </div>
      </div>
      
      {/* 스크롤 진행률 바 */}
      <AnimatePresence>
        {scrolled && (
          <motion.div
            className="absolute bottom-0 left-0 h-0.5 bg-gradient-to-r from-primary via-secondary to-accent"
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: `${progress}%`, opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          />
        )}
      </AnimatePresence>
    </motion.header>
  );
};

export { Header };
