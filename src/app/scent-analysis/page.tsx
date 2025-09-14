"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { MobileLayout } from "@/components/layout";
import { Button, Modal } from "@/components/ui";
import { LoginForm } from "@/components/forms";
import { useAuth } from "@/providers";

interface SurveyAnswers {
  lifestyle: string;
  style: string;
  fashionStyle: string;
  personalDescription: string;
}

export default function ScentAnalysisPage() {
  const { user } = useAuth();
  const [currentStep, setCurrentStep] = useState(0);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [answers, setAnswers] = useState<SurveyAnswers>({
    lifestyle: '',
    style: '',
    fashionStyle: '',
    personalDescription: ''
  });
  

  const totalSteps = 4;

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

  const handleNext = () => {
    if (currentStep < totalSteps - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      // 마지막 단계: 설문 답변을 저장한 뒤 이미지 업로드로 이동
      try {
        localStorage.setItem('surveyAnswers', JSON.stringify(answers));
      } catch (_e) {}
      window.location.href = '/scent-analysis/image-upload';
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    } else {
      window.location.href = '/';
    }
  };

  const updateAnswer = (key: keyof SurveyAnswers, value: any) => {
    setAnswers(prev => ({ ...prev, [key]: value }));
  };
  

  const isStepComplete = () => {
    switch (currentStep) {
      case 0: return answers.lifestyle !== '';
      case 1: return answers.style !== '';
      case 2: return answers.fashionStyle !== '';
      case 3: return answers.personalDescription.trim() !== '';
      default: return false;
    }
  };

  // 질문 1: 라이프스타일 (2x2 카드 그리드)
  const LifestyleStep = () => {
    const options = [
      { id: 'active', title: '활동적인', desc: '운동, 여행을 즐기는' },
      { id: 'calm', title: '차분한', desc: '독서, 명상을 좋아하는' },
      { id: 'social', title: '사교적인', desc: '사람들과 어울리는' },
      { id: 'creative', title: '창의적인', desc: '예술, 창작을 즐기는' }
    ];

    return (
      <div className="space-y-6">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-2">당신의 라이프스타일은?</h2>
          <p className="text-muted-foreground">평소 선호하는 활동을 선택해주세요</p>
        </div>
        <div className="grid grid-cols-2 gap-4 px-4">
          {options.map((option) => (
            <motion.div
              key={option.id}
              className={`relative p-4 rounded-2xl cursor-pointer glass-card focus-glow ${
                answers.lifestyle === option.id 
                  ? 'glass-selected scale-[1.03]' 
                  : 'glass-hover'
              }`}
              whileTap={{ scale: 0.98 }}
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  updateAnswer('lifestyle', option.id);
                }
              }}
              onClick={() => updateAnswer('lifestyle', option.id)}
            >
              {/* 라이프스타일 이미지 */}
              <div className="w-full h-24 rounded-xl mb-3 border border-white/10 overflow-hidden relative">
                <Image
                  src={`/images/lifestyle/${option.id}.png`}
                  alt={option.title}
                  fill
                  className="object-cover"
                />
              </div>
              <div className="text-center">
                <h3 className="font-bold text-sm mb-1 gradient-text">
                  {option.title}
                </h3>
                <p className="text-xs text-muted-foreground">{option.desc}</p>
              </div>

              {answers.lifestyle === option.id && (
                <div className="absolute -top-2 -right-2">
                  <span className="chip-glass text-[10px] px-2 py-1 rounded-md">선택됨</span>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    );
  };

  // 질문 2: 선호하는 이미지/스타일 (갤러리 그리드)
  const StyleStep = () => {
    const options = [
      { id: 'sophisticated', title: '세련된', desc: '도시적이고 모던한', image: '1.png' },
      { id: 'classic', title: '클래식', desc: '우아하고 전통적인', image: '2.png' },
      { id: 'minimal', title: '미니멀', desc: '심플하고 깔끔한', image: '3.png' },
      { id: 'warm', title: '따뜻한', desc: '친근하고 포근한', image: '4.png' }
    ];

    return (
      <div className="space-y-6">
        <div className="text-center px-4">
          <h2 className="text-2xl font-bold mb-2">추구하는 이미지는?</h2>
          <p className="text-muted-foreground">평소 연출하고 싶은 나만의 스타일</p>
        </div>
        <div className="px-4">
          <div className="grid grid-cols-2 gap-4 mb-4">
            {options.map((option) => (
              <motion.div
                key={option.id}
                className={`relative p-3 rounded-2xl cursor-pointer glass-card focus-glow ${
                  answers.style === option.id 
                    ? 'glass-selected scale-[1.02]' 
                    : 'glass-hover'
                }`}
                whileTap={{ scale: 0.98 }}
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    updateAnswer('style', option.id);
                  }
                }}
                onClick={() => updateAnswer('style', option.id)}
              >
                {/* 실제 이미지 */}
                <div className="w-full h-36 rounded-xl mb-3 border border-white/10 overflow-hidden relative">
                  <Image
                    src={`/images/wantingimage/${option.image}`}
                    alt={option.title}
                    fill
                    className="object-cover"
                  />
                </div>
                <div className="text-center">
                  <h3 className="font-bold text-sm mb-1 gradient-text">{option.title}</h3>
                  <p className="text-xs text-muted-foreground">{option.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  // 질문 3: 패션 스타일 (2x3 그리드)
  const FashionStyleStep = () => {
    const options = [
      { id: 'casual', title: '캐주얼', desc: '편안하고 자연스러운 일상복', image: '1.png' },
      { id: 'business', title: '비즈니스', desc: '단정하고 세련된 정장 스타일', image: '2.png' },
      { id: 'street', title: '스트릿', desc: '개성 있고 트렌디한 스타일', image: '3.png' },
      { id: 'feminine', title: '페미닌', desc: '우아하고 여성스러운 스타일', image: '4.png' },
      { id: 'vintage', title: '빈티지', desc: '클래식하고 레트로한 감성', image: '5.png' },
      { id: 'minimal', title: '미니멀', desc: '심플하고 깔끔한 스타일', image: '6.png' }
    ];

    return (
      <div className="space-y-6">
        <div className="text-center px-4">
          <h2 className="text-2xl font-bold mb-2">평소 패션 스타일은?</h2>
          <p className="text-muted-foreground">카드를 눌러 스타일을 선택하세요</p>
        </div>
        <div className="grid grid-cols-2 gap-4 px-4">
          {options.map((option) => {
            const isSelected = answers.fashionStyle === option.id;

            return (
              <motion.div
                key={option.id}
                className={`relative h-40 cursor-pointer rounded-2xl glass-card focus-glow ${
                  isSelected ? 'glass-selected scale-[1.02]' : 'glass-hover'
                }`}
                whileTap={{ scale: 0.98 }}
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    updateAnswer('fashionStyle', option.id);
                  }
                }}
                onClick={() => updateAnswer('fashionStyle', option.id)}
              >
                <div className="absolute inset-0 w-full h-full rounded-2xl p-3">
                  <div className="w-full h-full rounded-xl border border-white/10 overflow-hidden relative">
                    <Image
                      src={`/images/style/${option.image}`}
                      alt={option.title}
                      fill
                      className="object-cover"
                    />
                  </div>
                </div>
                <div className="absolute inset-0 w-full h-full rounded-2xl">
                  <div className="absolute top-2 left-2">
                    <span className="inline-block px-2.5 py-1 rounded-md chip-glass text-white text-xs font-medium shadow-sm">
                      {option.title}
                    </span>
                  </div>
                  {isSelected && (
                    <div className="absolute -top-2 -right-2">
                      <span className="chip-glass text-[10px] px-2 py-1 rounded-md">선택됨</span>
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    );
  };

  // 질문 4: 개인 설명 (주관식 텍스트)
  const PersonalDescriptionStep = () => {
    const [localText, setLocalText] = useState(answers.personalDescription);
    
    const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      setLocalText(e.target.value); // 즉시 로컬 상태 업데이트 (화면에 바로 반영)
    };
    
    const handleBlur = () => {
      // 포커스 아웃시에만 실제 상태 업데이트
      updateAnswer('personalDescription', localText);
    };
    
    return (
      <div className="space-y-6">
        <div className="text-center px-4">
          <h2 className="text-2xl font-bold mb-2">지금의 나를 설명해주세요</h2>
          <p className="text-muted-foreground">성격, 취향, 추구하는 이미지 등을 자유롭게</p>
        </div>
        
        {/* 텍스트 영역 */}
        <div className="px-4">
          <motion.div
            className="relative glass-card p-3 rounded-2xl"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <textarea
              value={localText}
              onChange={handleTextChange}
              onBlur={handleBlur}
              placeholder="예: 평소에는 차분하고 내향적이지만, 일할 때는 적극적이고 열정적인 편입니다. 깔끔하고 모던한 스타일을 좋아하고, 새로운 도전을 즐깁니다..."
              className="w-full h-40 p-4 rounded-xl border bg-transparent border-white/10 focus:border-primary transition-all resize-none text-sm placeholder:text-muted-foreground/70 focus-glow"
              maxLength={300}
            />
            
            {/* 글자 수 카운터 */}
            <div className="flex justify-between items-center mt-3">
              <div className="text-xs text-muted-foreground">
                💡 향기 추천에 도움이 되는 정보를 자유롭게 작성해주세요
              </div>
              <div className={`text-xs ${
                localText.length > 250 
                  ? 'text-orange-400' 
                  : 'text-muted-foreground'
              }`}>
                {localText.length}/300
              </div>
            </div>
          </motion.div>
        </div>

        {/* 작성 가이드 */}
        <div className="px-4">
          <motion.div
            className="p-4 rounded-xl bg-gradient-to-br from-blue-500/10 to-cyan-500/10 border border-blue-200/20"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
          >
            <h3 className="text-sm font-bold mb-2 text-blue-300">✏️ 작성 가이드</h3>
            <ul className="text-xs text-muted-foreground space-y-1">
              <li>• 평소 성격이나 기질</li>
              <li>• 좋아하는 분위기나 스타일</li>
              <li>• 특별한 취미나 관심사</li>
              <li>• 연출하고 싶은 이미지</li>
            </ul>
          </motion.div>
        </div>
      </div>
    );
  };


  const steps = [LifestyleStep, StyleStep, FashionStyleStep, PersonalDescriptionStep];
  const CurrentStepComponent = steps[currentStep];

  return (
    <MobileLayout 
      currentTab="" 
      onTabChange={handleTabChange}
      onLoginClick={() => setShowLoginModal(true)}
      showBottomNav={false}
    >
      {/* 오로라 배경 컨테이너 */}
      <div className="aurora-bg absolute inset-0 -z-10" />

      {/* 상단 프로그레스 바 */}
      <div className="sticky top-0 glass-bar z-10 px-4 py-4 border-b">
        <div className="flex items-center justify-between mb-3">
          <button
            onClick={handleBack}
            className="p-2 rounded-full hover:bg-white/10 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <span className="text-sm text-muted-foreground">
            {currentStep + 1} / {totalSteps}
          </span>
        </div>
        <div className="w-full bg-white/10 rounded-full h-2">
          <motion.div
            className="bg-gradient-to-r from-primary to-secondary h-2 rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${((currentStep + 1) / totalSteps) * 100}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>
      </div>

      {/* 질문 내용 */}
      <div className="flex-1 py-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            transition={{ duration: 0.3 }}
          >
            <CurrentStepComponent />
          </motion.div>
        </AnimatePresence>
      </div>

      {/* 하단 버튼 */}
      <div className="sticky bottom-0 glass-bar p-4 border-t">
        <Button
          onClick={handleNext}
          variant="gradient"
          size="lg"
          fullWidth
          disabled={!isStepComplete()}
          className="font-bold"
        >
          {currentStep === totalSteps - 1 ? '이미지 업로드하기' : '다음'}
        </Button>
      </div>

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