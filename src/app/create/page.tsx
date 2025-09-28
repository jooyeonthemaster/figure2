"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MobileLayout } from "@/components/layout";
import { Button, FullScreenLoading, ToastContainer, Modal } from "@/components/ui";
import { ImageUpload, LoginForm } from "@/components/forms";
import { StyleSelector } from "@/components/sections";
import { FileUpload, FigureStyle, Toast, GenerateResponse } from "@/types";
import { ANIMATION_CONFIG, LOADING_MESSAGES, SUCCESS_MESSAGES, API_ENDPOINTS } from "@/lib/constants";
import { generateId, downloadImage } from "@/lib/utils";
import { useAuth } from "@/providers";
import { saveGenerationHistory } from "@/lib/firestore";
import Image from "next/image";

type Step = 'upload' | 'prompt' | 'generate' | 'result';

export default function HomePage() {
  // 인증 상태
  const { user, loading: authLoading } = useAuth();
  
  // 상태 관리
  const [currentStep, setCurrentStep] = useState<Step>('upload');
  const [uploadedImage, setUploadedImage] = useState<FileUpload | null>(null);
  const [customPrompt, setCustomPrompt] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationProgress, setGenerationProgress] = useState(0);
  const [currentLoadingMessage, setCurrentLoadingMessage] = useState('');
  const [generatedResult, setGeneratedResult] = useState<GenerateResponse | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [currentTab, setCurrentTab] = useState('create');
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [savedToGallery, setSavedToGallery] = useState(false);
  const [showOriginal, setShowOriginal] = useState(false);

  // 토스트 알림 함수
  const showToast = (type: Toast['type'], title: string, message?: string) => {
    const toast: Toast = {
      id: generateId(),
      type,
      title,
      message,
      duration: type === 'error' ? 6000 : 4000
    };
    setToasts(prev => [...prev, toast]);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  };

  // 이미지 업로드 핸들러
  const handleImageUpload = (file: FileUpload) => {
    setUploadedImage(file);
    showToast('success', '이미지 업로드 완료!', '이미지를 확인한 뒤 다음을 눌러 진행하세요.');
  };

  const handleImageRemove = () => {
    setUploadedImage(null);
    setCurrentStep('upload');
  };

  // 피규어 생성 핸들러
  const handleGenerate = async () => {
    if (!uploadedImage) return;

    setIsGenerating(true);
    setGenerationProgress(0);
    setCurrentStep('generate');

    // 인터벌 변수를 try 블록 밖에서 선언
    let messageInterval: NodeJS.Timeout | null = null;
    let progressInterval: NodeJS.Timeout | null = null;

    try {
      // 로딩 메시지 시퀀스
      let messageIndex = 0;
      messageInterval = setInterval(() => {
        if (messageIndex < LOADING_MESSAGES.length) {
          setCurrentLoadingMessage(LOADING_MESSAGES[messageIndex]);
          messageIndex++;
        }
      }, 1000);

      // 진행률 시뮬레이션
      progressInterval = setInterval(() => {
        setGenerationProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval!);
            return 90;
          }
          return prev + Math.random() * 10;
        });
      }, 300);

      // API 호출
      const response = await fetch(API_ENDPOINTS.generate, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          imageBase64: uploadedImage.preview,
          customPrompt: customPrompt || 'Create a high-quality Nendoroid collectible figure'
        }),
      });

      const result: GenerateResponse = await response.json();

      if (messageInterval) clearInterval(messageInterval);
      if (progressInterval) clearInterval(progressInterval);
      setGenerationProgress(100);

      if (result.success && result.data) {
        // 자동 저장 제거 - 사용자가 수동으로 저장하도록 변경
        setTimeout(() => {
          setGeneratedResult(result);
          setCurrentStep('result');
          setIsGenerating(false);
          showToast('success', SUCCESS_MESSAGES.imageGenerated);
        }, 1000);
      } else {
        throw new Error(result.error || '생성 중 오류가 발생했습니다.');
      }

    } catch (error) {
      console.error('Generation error:', error);
      if (messageInterval) clearInterval(messageInterval);
      if (progressInterval) clearInterval(progressInterval);
      setIsGenerating(false);
      setCurrentStep('prompt');
      showToast('error', '생성 실패', error instanceof Error ? error.message : '알 수 없는 오류가 발생했습니다.');
    }
  };

  // 이미지 다운로드 핸들러
  const handleDownload = (imageUrl: string, filename: string) => {
    try {
      // 실제 구현에서는 서버에서 받은 base64나 URL을 사용
      downloadImage(imageUrl, filename);
      showToast('success', SUCCESS_MESSAGES.imageDownloaded);
    } catch (error) {
      showToast('error', '다운로드 실패', '이미지 다운로드 중 오류가 발생했습니다.');
    }
  };

  // 새로 시작하기
  const handleStartOver = () => {
    setUploadedImage(null);
    setCustomPrompt('');
    setGeneratedResult(null);
    setSavedToGallery(false);
    setCurrentStep('upload');
    showToast('info', '새로 시작합니다!');
  };

  // 갤러리에 저장하기
  const handleSaveToGallery = async () => {
    if (!user) {
      showToast('error', '로그인이 필요합니다', '갤러리에 저장하려면 로그인해주세요.');
      setShowLoginModal(true);
      return;
    }

    if (!generatedResult?.data) {
      showToast('error', '저장할 이미지가 없습니다');
      return;
    }

    try {
      setLoading(true);
      console.log('💾 Saving to gallery...');
      
      await saveGenerationHistory(
        user.uid,
        uploadedImage?.preview || '',
        generatedResult.data.images,
        { name: 'Custom', description: customPrompt || 'Auto-generated', category: 'custom' },
        generatedResult.data.metadata
      );

      setSavedToGallery(true);
      showToast('success', '갤러리에 저장되었습니다!', '갤러리에서 확인해보세요.');
    } catch (error) {
      console.error('Error saving to gallery:', error);
      showToast('error', '저장 실패', '다시 시도해주세요.');
    } finally {
      setLoading(false);
    }
  };

  // 탭 변경 핸들러
  const handleTabChange = (tabId: string) => {
    if (tabId === 'home') {
      window.location.href = '/'; // 새 홈페이지로 이동
    } else if (tabId === 'create') {
      setCurrentTab('create');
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

  // 로딩 중일 때
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-4">
            <div className="w-full h-full bg-gradient-to-br from-primary to-secondary rounded-2xl flex items-center justify-center animate-pulse">
              <span className="text-2xl text-white">F</span>
            </div>
          </div>
          <p className="text-muted-foreground">로딩 중...</p>
        </div>
      </div>
    );
  }

  return (
    <MobileLayout 
      currentTab="create" 
      onTabChange={handleTabChange}
      onLoginClick={() => setShowLoginModal(true)}
      showBottomNav={true}
    >
      <div className="min-h-screen p-4">
        {/* 헤더 섹션 */}
        <motion.div
          className="text-center mb-8"
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={ANIMATION_CONFIG.spring.smooth}
        >
          <h1 className="text-3xl font-bold gradient-text">
            AI 피규어 생성기
          </h1>
        </motion.div>

        {/* 개선된 진행 단계 표시 */}
        <motion.div
          className="flex justify-center mb-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <div className="flex items-center bg-muted/30 rounded-full p-2">
            {(['upload', 'prompt', 'generate', 'result'] as Step[]).map((step, index) => {
              const isActive = currentStep === step;
              const isCompleted = ['upload', 'prompt', 'generate', 'result'].indexOf(currentStep) > index;
              
              const stepIcons = {
                upload: '📸',
                prompt: '✏️',
                generate: '⚡',
                result: '🎉'
              };
              
              return (
                <div key={step} className="flex items-center">
                  <motion.div 
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold transition-all duration-300 ${
                      isActive ? 'bg-primary text-white shadow-lg scale-110' :
                      isCompleted ? 'bg-success text-white' :
                      'bg-transparent text-muted-foreground'
                    }`}
                    whileHover={{ scale: isActive ? 1.1 : 1.05 }}
                    animate={{
                      scale: isActive ? 1.1 : 1,
                      boxShadow: isActive ? '0 0 20px rgba(255, 45, 149, 0.3)' : 'none'
                    }}
                  >
                    {isCompleted ? '✓' : stepIcons[step]}
                  </motion.div>
                  
                  {index < 3 && (
                    <motion.div 
                      className={`w-4 h-0.5 mx-1 rounded-full transition-all duration-500 ${
                        isCompleted ? 'bg-success' : 'bg-muted/50'
                      }`}
                      animate={{
                        scaleX: isCompleted ? 1 : 0.5,
                        opacity: isCompleted ? 1 : 0.5
                      }}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* 메인 콘텐츠 */}
        <AnimatePresence mode="wait">
          {currentStep === 'upload' && (
            <motion.div
              key="upload"
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 50 }}
              transition={ANIMATION_CONFIG.spring.smooth}
            >
              <ImageUpload
                onImageUpload={handleImageUpload}
                onImageRemove={handleImageRemove}
                currentImage={uploadedImage}
              />

              {/* 업로드 후 진행 버튼 */}
              {uploadedImage && (
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <Button
                    onClick={() => setCurrentStep('prompt')}
                    variant="primary"
                    size="md"
                  >
                    다음
                  </Button>
                  <Button
                    onClick={handleImageRemove}
                    variant="outline"
                    size="md"
                  >
                    다시 선택
                  </Button>
                </div>
              )}
            </motion.div>
          )}

          {currentStep === 'prompt' && (
            <motion.div
              key="prompt"
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 50 }}
              transition={ANIMATION_CONFIG.spring.smooth}
            >
              <div className="space-y-6">
                {/* 프롬프트 입력 */}
                <div>
                  <h2 className="text-xl font-bold text-foreground mb-3">
                    ✏️ 피규어 스타일 설명 (선택사항)
                  </h2>
                  <p className="text-sm text-muted-foreground mb-4">
                    원하는 피규어 스타일을 설명해주세요. 입력하지 않으면 AI가 자동으로 최적의 네도로이드 스타일로 생성합니다.
                  </p>
                  
                  <textarea
                    value={customPrompt}
                    onChange={(e) => setCustomPrompt(e.target.value)}
                    placeholder="예: 귀여운 치비 스타일로, 큰 눈과 파스텔 색상으로 만들어주세요"
                    className="w-full p-4 border border-border rounded-xl bg-background text-foreground placeholder:text-muted-foreground resize-none focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary"
                    rows={4}
                    maxLength={200}
                  />
                  
                  <div className="flex justify-between items-center mt-2">
                    <span className="text-xs text-muted-foreground">
                      {customPrompt.length}/200자
                    </span>
                    {customPrompt && (
                      <button
                        onClick={() => setCustomPrompt('')}
                        className="text-xs text-primary hover:underline"
                      >
                        초기화
                      </button>
                    )}
                  </div>
                </div>

                {/* 생성 버튼들 */}
                <motion.div
                  className="space-y-3"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  <Button
                    onClick={handleGenerate}
                    variant="gradient"
                    size="lg"
                    fullWidth
                    glowing
                    className="font-bold"
                  >
                    🎨 피규어 생성하기
                  </Button>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <Button
                      onClick={() => setCurrentStep('upload')}
                      variant="ghost"
                      size="md"
                    >
                      이미지 변경
                    </Button>
                    
                    <Button
                      onClick={() => {
                        setCustomPrompt('귀여운 치비 스타일, 큰 눈, 파스텔 색상');
                      }}
                      variant="outline"
                      size="md"
                    >
                      예시 적용
                    </Button>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          )}

          {currentStep === 'result' && generatedResult && (
            <motion.div
              key="result"
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -50 }}
              transition={ANIMATION_CONFIG.spring.smooth}
            >
              <div className="text-center mb-6">
                <h2 className="text-2xl font-bold text-foreground mb-2">
                  🎉 피규어 생성 완료!
                </h2>
                <p className="text-muted-foreground">
                  {generatedResult.data?.metadata.realImageGeneration 
                    ? '실제 Gemini AI로 생성된 네도로이드 피규어입니다!' 
                    : '멋진 네도로이드 피규어가 완성되었어요'}
                </p>
        </div>

              {/* 결과 이미지 (탭하여 원본/결과 전환) */}
              <div className="space-y-4 mb-8">
                {generatedResult.data?.frontView && (
                  <motion.div
                    className="relative aspect-square rounded-2xl overflow-hidden border-2 border-primary/20 select-none cursor-pointer"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.2, ...ANIMATION_CONFIG.spring.smooth }}
                    onClick={() => setShowOriginal(v => !v)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setShowOriginal(v => !v);
                      }
                    }}
                  >
                    <AnimatePresence mode="wait" initial={false}>
                      {showOriginal && uploadedImage?.preview ? (
                        <motion.div
                          key="original"
                          className="absolute inset-0"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                        >
                          <Image
                            src={uploadedImage.preview}
                            alt="업로드한 원본 이미지"
                            fill
                            className="object-contain"
                            sizes="(max-width: 380px) 100vw, 380px"
                          />
                        </motion.div>
                      ) : (
                        <motion.div
                          key="result"
                          className="absolute inset-0"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                        >
                          <Image
                            src={generatedResult.data.frontView}
                            alt="생성된 피규어"
                            fill
                            className="object-contain"
                            sizes="(max-width: 380px) 100vw, 380px"
                          />
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* 우상단 토글 배지 */}
                    <div className="absolute top-3 right-3 px-3 py-1 rounded-full text-xs bg-black/50 text-white backdrop-blur-sm">
                      {showOriginal ? '결과 보기' : '원본 보기'}
                    </div>
                    {/* 하단 힌트 */}
                    <div className="absolute bottom-3 left-1/2 -translate-x-1/2 text-[11px] text-white/90 bg-black/40 px-2 py-0.5 rounded-full">
                      탭하여 전환
                    </div>
                  </motion.div>
                )}
              </div>

              {/* 액션 버튼들 */}
              <motion.div
                className="space-y-3"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                <Button
                  onClick={() => generatedResult.data?.frontView && handleDownload(generatedResult.data.frontView, 'nendoroid-figure.png')}
                  variant="primary"
                  size="lg"
                  fullWidth
                  icon={
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  }
                >
                  이미지 다운로드
                </Button>
                
                {!savedToGallery ? (
                  <div className="grid grid-cols-2 gap-3">
                    <Button
                      onClick={handleStartOver}
                      variant="outline"
                      size="md"
                    >
                      새로 만들기
                    </Button>
                    
                    <Button
                      onClick={handleSaveToGallery}
                      variant="secondary"
                      size="md"
                      loading={loading}
                      icon={
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3-3m0 0l-3 3m3-3v12" />
                        </svg>
                      }
                    >
                      갤러리에 저장
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="p-3 bg-success/10 border border-success/20 rounded-xl text-center">
                      <div className="text-success text-sm font-medium">
                        ✅ 갤러리에 저장되었습니다!
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-3">
                      <Button
                        onClick={handleStartOver}
                        variant="outline"
                        size="md"
                      >
                        새로 만들기
                      </Button>
                      
                      <Button
                        onClick={() => window.location.href = '/gallery'}
                        variant="primary"
                        size="md"
                        icon={
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                        }
                      >
                        갤러리 보기
                      </Button>
                    </div>
                  </div>
                )}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 로딩 오버레이 */}
      <AnimatePresence>
        {isGenerating && (
          <FullScreenLoading
            message={currentLoadingMessage}
            progress={generationProgress}
            variant="neon"
          />
        )}
      </AnimatePresence>

      {/* 컴팩트 로그인 모달 */}
      <Modal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        size="sm"
        showCloseButton={true}
      >
        <LoginForm onSuccess={() => setShowLoginModal(false)} />
      </Modal>

      {/* 토스트 알림 */}
      <ToastContainer
        toasts={toasts}
        onClose={removeToast}
        position="top"
      />
    </MobileLayout>
  );
}