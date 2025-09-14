"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { MobileLayout } from "@/components/layout";
import { Button, Modal, LoadingSpinner } from "@/components/ui";
import { LoginForm, ImageUpload } from "@/components/forms";
import { useAuth } from "@/providers";
import { FileUpload } from "@/types";

export default function ScentAnalysisImageUploadPage() {
  const { user } = useAuth();
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [uploadedImage, setUploadedImage] = useState<FileUpload | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState(0);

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
    }
  };

  const handleBack = () => {
    window.location.href = '/scent-analysis';
  };

  const handleImageUpload = (file: FileUpload) => {
    setUploadedImage(file);
  };

  const handleImageRemove = () => {
    setUploadedImage(null);
  };

  const startAnalysis = async () => {
    if (!uploadedImage) return;

    setIsAnalyzing(true);
    setAnalysisProgress(0);

    // 진행률 시뮬레이션
    const progressInterval = setInterval(() => {
      setAnalysisProgress(prev => {
        if (prev >= 95) {
          clearInterval(progressInterval);
          return 95;
        }
        return prev + Math.random() * 10;
      });
    }, 200);

    try {
      // 설문 답변 가져오기: 설문 페이지에서 저장된 실제 데이터 사용
      const surveyAnswers = (() => {
        try {
          const raw = localStorage.getItem('surveyAnswers');
          if (raw) return JSON.parse(raw);
        } catch (_e) {}
        return null;
      })();

      if (!surveyAnswers) {
        throw new Error('설문 데이터가 없습니다. 설문을 먼저 완료해주세요.');
      }

      // API 호출 (실제 구현) - 디버그 로그 추가
      console.log('🚀 향기 분석 시작:', {
        imageSize: uploadedImage.file?.size,
        imageType: uploadedImage.file?.type,
        surveyData: surveyAnswers
      });

      const formData = new FormData();
      formData.append('image', uploadedImage.file);
      formData.append('surveyData', JSON.stringify(surveyAnswers));

      // 업로드한 이미지 프리뷰를 결과 페이지에서 표시할 수 있도록 저장
      try { localStorage.setItem('scentAnalysisImage', uploadedImage.preview); } catch (_e) {}

      console.log('📡 API 호출 시작...');
      const startTime = Date.now();
      
      const response = await fetch('/api/scent-analysis', {
        method: 'POST',
        body: formData,
      });

      const elapsed = Date.now() - startTime;
      console.log(`📊 API 응답 수신: ${elapsed}ms, 상태: ${response.status}`);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ API 오류:', { status: response.status, error: errorText });
        throw new Error(`분석 중 오류가 발생했습니다. (${response.status})`);
      }

      console.log('🔄 JSON 파싱 중...');
      const result = await response.json();
      console.log('✅ 분석 결과 수신:', result);
      
      clearInterval(progressInterval);
      setAnalysisProgress(100);

      // 결과를 localStorage에 저장하고 결과 페이지로 이동
      localStorage.setItem('scentAnalysisResult', JSON.stringify(result));
      
      setTimeout(() => {
        window.location.href = '/scent-analysis/result';
      }, 1000);

    } catch (error) {
      clearInterval(progressInterval);
      setIsAnalyzing(false);
      setAnalysisProgress(0);
      console.error('Analysis error:', error);
      // 에러 처리 (실제로는 toast나 에러 모달)
      alert('분석 중 오류가 발생했습니다. 다시 시도해주세요.');
    }
  };

  return (
    <MobileLayout 
      currentTab="" 
      onTabChange={handleTabChange}
      onLoginClick={() => setShowLoginModal(true)}
      showBottomNav={false}
    >
      {/* 상단 헤더 */}
      <div className="sticky top-0 bg-background/80 backdrop-blur-sm z-10 px-4 py-4 border-b border-border/50">
        <div className="flex items-center gap-3">
          <button
            onClick={handleBack}
            className="p-2 rounded-full hover:bg-white/10 transition-colors"
            disabled={isAnalyzing}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div>
            <h1 className="text-lg font-bold">이미지 분석</h1>
            <p className="text-xs text-muted-foreground">마지막 단계입니다</p>
          </div>
        </div>
      </div>

      {!isAnalyzing ? (
        // 이미지 업로드 단계
        <div className="flex-1 p-4 space-y-6">
          {/* 설명 */}
          <motion.div
            className="text-center space-y-3"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-2xl font-bold gradient-text">
              당신의 사진을 업로드해주세요
            </h2>
            <p className="text-muted-foreground">
              AI가 당신의 이미지를 분석하여<br />
              설문 답변과 함께 완벽한 향기를 추천해드립니다
            </p>
          </motion.div>

          {/* 이미지 업로드 */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
          >
            <ImageUpload
              onImageUpload={handleImageUpload}
              onImageRemove={handleImageRemove}
              currentImage={uploadedImage}
              disabled={isAnalyzing}
            />
          </motion.div>

          {/* 개인정보 안내 */}
          <motion.div
            className="p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-xl"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.6 }}
          >
            <div className="flex items-start gap-3">
              <svg className="w-5 h-5 text-yellow-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 15.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
              <div>
                <h3 className="font-semibold text-yellow-700 dark:text-yellow-300 mb-1">
                  개인정보 보호
                </h3>
                <p className="text-sm text-yellow-600 dark:text-yellow-400">
                  업로드된 이미지는 분석 목적으로만 사용되며, 분석 완료 후 즉시 삭제됩니다.
                </p>
              </div>
            </div>
          </motion.div>

          {/* 분석 시작 버튼 */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.6 }}
          >
            <Button
              onClick={startAnalysis}
              variant="gradient"
              size="lg"
              fullWidth
              disabled={!uploadedImage}
              className="font-bold"
              glowing
            >
              🔍 AI 향기 분석 시작하기
            </Button>
          </motion.div>
        </div>
      ) : (
        // 분석 중 상태
        <div className="flex-1 flex flex-col items-center justify-center p-4 space-y-6">
          <motion.div
            className="text-center space-y-6"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
          >
            {/* AI 분석 애니메이션 */}
            <div className="relative">
              <div className="w-32 h-32 mx-auto rounded-full bg-gradient-to-br from-purple-500/20 to-pink-500/20 border border-purple-500/30 flex items-center justify-center">
                <motion.div
                  className="w-20 h-20 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center"
                  animate={{ 
                    scale: [1, 1.1, 1],
                    rotate: [0, 180, 360]
                  }}
                  transition={{ 
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                >
                  <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                </motion.div>
              </div>
              
              {/* 파티클 효과 */}
              {[...Array(6)].map((_, i) => (
                <motion.div
                  key={i}
                  className="absolute w-2 h-2 bg-purple-400 rounded-full"
                  style={{
                    top: '50%',
                    left: '50%',
                  }}
                  animate={{
                    x: [0, Math.cos(i * 60 * Math.PI / 180) * 60],
                    y: [0, Math.sin(i * 60 * Math.PI / 180) * 60],
                    opacity: [0, 1, 0],
                    scale: [0, 1, 0]
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    delay: i * 0.2,
                    ease: "easeInOut"
                  }}
                />
              ))}
            </div>

            <div>
              <h2 className="text-2xl font-bold mb-2">AI가 분석 중입니다</h2>
              <p className="text-muted-foreground">
                이미지와 설문 답변을 종합하여<br />
                당신만의 완벽한 향기를 찾고 있습니다
              </p>
            </div>

            {/* 진행률 */}
            <div className="w-full max-w-sm">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm text-muted-foreground">분석 진행률</span>
                <span className="text-sm font-bold text-primary">{Math.round(analysisProgress)}%</span>
              </div>
              <div className="w-full bg-white/10 rounded-full h-2">
                <motion.div
                  className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${analysisProgress}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
            </div>

            {/* 분석 단계 표시 */}
            <div className="space-y-2">
              {[
                { step: '이미지 처리', progress: 25 },
                { step: '특징 추출', progress: 50 },
                { step: '성향 분석', progress: 75 },
                { step: '향기 매칭', progress: 100 }
              ].map((item) => (
                <div
                  key={item.step}
                  className={`flex items-center gap-3 text-sm ${
                    analysisProgress >= item.progress 
                      ? 'text-primary' 
                      : 'text-muted-foreground'
                  }`}
                >
                  {analysisProgress >= item.progress ? (
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  ) : (
                    <div className="w-4 h-4 rounded-full border-2 border-current" />
                  )}
                  {item.step}
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      )}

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