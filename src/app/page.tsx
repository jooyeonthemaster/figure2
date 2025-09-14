"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { MobileLayout } from "@/components/layout";
import { Button, Modal } from "@/components/ui";
import { LoginForm } from "@/components/forms";
import { useAuth } from "@/providers";

export default function HomePage() {
  const { user } = useAuth();
  const [showLoginModal, setShowLoginModal] = useState(false);

  // 탭 변경 핸들러 (홈은 현재 페이지니까 그냥 상태만 유지)
  const handleTabChange = (tabId: string) => {
    if (tabId === 'create') {
      window.location.href = '/create';
    } else if (tabId === 'gallery') {
      window.location.href = '/gallery';
    } else if (tabId === 'profile') {
      if (user) {
        window.location.href = '/profile';
      } else {
        setShowLoginModal(true);
      }
    }
  };

  // 퍼스널 센트 분석 버튼 클릭
  const handleScentAnalysisClick = () => {
    window.location.href = '/scent-analysis';
  };

  // 피규어 디퓨저 생성 버튼 클릭
  const handleFigureCreationClick = () => {
    window.location.href = '/figures';
  };

  return (
    <MobileLayout 
      currentTab="home" 
      onTabChange={handleTabChange}
      onLoginClick={() => setShowLoginModal(true)}
      showBottomNav={true}
    >
      {/* 메인 타이틀 */}
      <motion.div
        className="text-center mb-12 pt-8"
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <h1 className="text-3xl font-bold gradient-text leading-tight mb-4">
          나만의 특별한<br />
          향기 경험을 찾아보세요
        </h1>
        <p className="text-base text-muted-foreground">
          AI가 분석하고 제안하는 맞춤형 서비스
        </p>
      </motion.div>

      {/* 서비스 선택 카드들 */}
      <motion.div
        className="px-4 space-y-6"
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.8 }}
      >
        {/* 퍼스널 센트 분석 카드 */}
        <motion.div
          className="group relative overflow-hidden rounded-2xl backdrop-blur-md bg-white/5 border border-white/10 p-6 shadow-lg cursor-pointer transition-all duration-300 hover:bg-white/10 hover:border-white/20"
          whileHover={{ scale: 1.02, y: -2 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleScentAnalysisClick}
        >
          {/* 글래스 효과를 위한 그라데이션 오버레이 */}
          <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 via-transparent to-pink-500/10 opacity-60" />
          
          {/* 상단 하이라이트 */}
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
          
          {/* 좌측 하이라이트 */}
          <div className="absolute inset-y-0 left-0 w-px bg-gradient-to-b from-transparent via-white/20 to-transparent" />
          
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-4">
              <div className="relative p-3 rounded-xl backdrop-blur-sm bg-white/10 border border-white/20 shadow-lg group-hover:bg-white/15 transition-all duration-300">
                <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-purple-400/20 to-pink-400/20" />
                <svg className="relative w-6 h-6 text-purple-300 group-hover:text-purple-200 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
              </div>
              <div className="relative text-xs backdrop-blur-sm bg-white/10 border border-white/20 text-purple-300 px-3 py-1.5 rounded-full shadow-sm group-hover:bg-white/15 transition-all duration-300">
                <div className="absolute inset-0 rounded-full bg-gradient-to-r from-purple-400/20 to-pink-400/20" />
                <span className="relative font-medium">NEW ✨</span>
              </div>
            </div>
            <h2 className="text-xl font-bold text-foreground mb-2">
              퍼스널 센트 분석
            </h2>
            <p className="text-sm text-muted-foreground mb-4">
              5가지 질문을 통해 당신의 스타일과 취향을 분석하고,<br />
              완벽한 향기를 추천해드립니다
            </p>
            <div className="flex items-center text-purple-200 text-sm font-medium group-hover:text-purple-100 transition-colors">
              분석 시작하기
              <svg className="w-4 h-4 ml-1 transform group-hover:translate-x-0.5 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </div>
          </div>
        </motion.div>

        {/* 피규어 디퓨저 생성 카드 */}
        <motion.div
          className="group relative overflow-hidden rounded-2xl backdrop-blur-md bg-white/5 border border-white/10 p-6 shadow-lg cursor-pointer transition-all duration-300 hover:bg-white/10 hover:border-white/20"
          whileHover={{ scale: 1.02, y: -2 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleFigureCreationClick}
        >
          {/* 글래스 효과를 위한 그라데이션 오버레이 */}
          <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 via-transparent to-blue-500/10 opacity-60" />
          
          {/* 상단 하이라이트 */}
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
          
          {/* 좌측 하이라이트 */}
          <div className="absolute inset-y-0 left-0 w-px bg-gradient-to-b from-transparent via-white/20 to-transparent" />
          
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-4">
              <div className="relative p-3 rounded-xl backdrop-blur-sm bg-white/10 border border-white/20 shadow-lg group-hover:bg-white/15 transition-all duration-300">
                <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-cyan-400/20 to-blue-400/20" />
                <svg className="relative w-6 h-6 text-cyan-300 group-hover:text-cyan-200 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                </svg>
              </div>
              <div className="relative text-xs backdrop-blur-sm bg-white/10 border border-white/20 text-cyan-300 px-3 py-1.5 rounded-full shadow-sm group-hover:bg-white/15 transition-all duration-300">
                <div className="absolute inset-0 rounded-full bg-gradient-to-r from-cyan-400/20 to-blue-400/20" />
                <span className="relative font-medium">인기 🔥</span>
              </div>
            </div>
            <h2 className="text-xl font-bold text-foreground mb-2">
              관광지 피규어 디퓨저
            </h2>
            <p className="text-sm text-muted-foreground mb-4">
              당신의 공간을 위한 단 하나의 피규어 디퓨저.<br />
              AI가 만드는 특별한 네도로이드 스타일 피규어
            </p>
            <div className="flex items-center text-cyan-200 text-sm font-medium group-hover:text-cyan-100 transition-colors">
              피규어 만들기
              <svg className="w-4 h-4 ml-1 transform group-hover:translate-x-0.5 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </div>
          </div>
        </motion.div>
      </motion.div>

      {/* 하단 설명 */}
      <motion.div
        className="px-4 mt-8 text-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6, duration: 0.8 }}
      >
        <p className="text-xs text-muted-foreground">
          두 가지 서비스 모두 AI 기술을 활용하여<br />
          당신만의 특별한 경험을 제공합니다
        </p>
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