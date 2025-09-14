"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { MobileLayout } from "@/components/layout";
import { Button, Modal } from "@/components/ui";
import { LoginForm } from "@/components/forms";
import ThreeHomePage from "@/components/sections/ThreeHomePage";
import { useAuth } from "@/providers";

export default function HomePage() {
  const { user } = useAuth();
  const [currentTab, setCurrentTab] = useState('home');
  const [showLoginModal, setShowLoginModal] = useState(false);

  // 탭 변경 핸들러
  const handleTabChange = (tabId: string) => {
    if (tabId === 'home') {
      window.location.href = '/';
    } else if (tabId === 'create') {
      window.location.href = '/create';
    } else if (tabId === 'gallery') {
      window.location.href = '/gallery';
    } else if (tabId === 'profile') {
      if (user) {
        window.location.href = '/profile';
      } else {
        setShowLoginModal(true);
      }
    } else {
      setCurrentTab(tabId);
    }
  };

  // 피규어 만들기 버튼 클릭
  const handleCreateClick = () => {
    window.location.href = '/create';
  };

  // 갤러리 버튼 클릭
  const handleGalleryClick = () => {
    window.location.href = '/gallery';
  };

  return (
    <MobileLayout 
      currentTab={currentTab} 
      onTabChange={handleTabChange}
      onLoginClick={() => setShowLoginModal(true)}
      showBottomNav={true}
    >
      {/* 메인 타이틀 */}
      <motion.div
        className="text-center mb-8 pt-8"
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <h1 className="text-4xl font-bold gradient-text leading-tight mb-4">
          당신의 공간을 위한<br />
          단 하나의 피규어 디퓨저
        </h1>
        <p className="text-lg text-muted-foreground">
          공간에서의 향기를 간직할, AI가 만드는 특별한 피규어
        </p>
      </motion.div>

      {/* 3D 피규어 디스플레이 영역 */}
      <motion.div
        className="relative h-80 mb-8 mx-4 rounded-2xl overflow-hidden border border-border bg-gradient-to-br from-primary/5 to-secondary/5"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.3, duration: 0.8 }}
      >
        <ThreeHomePage 
          onCreateClick={handleCreateClick}
          onGalleryClick={handleGalleryClick}
        />
      </motion.div>

      {/* 메인 액션 버튼 */}
      <motion.div
        className="px-4 space-y-4"
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6, duration: 0.8 }}
      >
        <Button
          onClick={handleCreateClick}
          variant="gradient"
          size="lg"
          fullWidth
          glowing
          className="font-bold text-lg"
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          }
        >
          🎨 피규어 만들기
        </Button>
        
        <Button
          onClick={handleGalleryClick}
          variant="outline"
          size="md"
          fullWidth
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          }
        >
          갤러리 구경하기
        </Button>
      </motion.div>

      {/* 로그인 모달 */}
      <Modal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        size="sm"
        showCloseButton={true}
      >
        <LoginForm onSuccess={() => setShowLoginModal(false)} />
      </Modal>
    </MobileLayout>
  );
}