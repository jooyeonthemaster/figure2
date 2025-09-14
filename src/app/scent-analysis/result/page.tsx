"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MobileLayout } from "@/components/layout";
import { Button, Modal } from "@/components/ui";
import { LoginForm } from "@/components/forms";
import { useAuth } from "@/providers";
import {
  PersonalColorPalette,
  StyleMatchingRadar,
  KeywordCloud,
  FragranceHarmonyChart,
  FaceAnalysisDisplay,
  AnalysisDashboard
} from "@/components/analysis";
import type { EnhancedAnalysisResult } from "@/types";

// 기존 타입과의 호환성을 위한 인터페이스
interface LegacyAnalysisResult {
  personalityAnalysis: {
    mainTraits: string[];
    impression: string;
    style: string;
  };
  recommendedScents: Array<{
    name: string;
    category: string;
    description: string;
    notes: {
      top: string[];
      middle: string[];
      base: string[];
    };
    matchReason: string;
    mood: string;
    score: number;
  }>;
  scentProfile: {
    preferredCategories: string[];
    intensityLevel: string;
    bestTimeToWear: string;
    seasonality: string;
  };
  tips: string[];
  surveyData: any;
  analysisDate: string;
  // 확장된 분석 결과 (새로운 API에서 받아올 데이터)
  enhanced?: EnhancedAnalysisResult;
}

export default function ScentAnalysisResultPage() {
  const { user } = useAuth();
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<LegacyAnalysisResult | null>(null);
  const [enhancedResult, setEnhancedResult] = useState<EnhancedAnalysisResult | null>(null);
  const [activeTab, setActiveTab] = useState<'color' | 'style' | 'fragrance' | 'dashboard'>('color');
  const [showFullDescription, setShowFullDescription] = useState(false);

  useEffect(() => {
    // localStorage에서 결과 가져오기
    const savedResult = localStorage.getItem('scentAnalysisResult');
    if (savedResult) {
      try {
        const parsed = JSON.parse(savedResult);
        const normalized = parsed?.analysis ?? parsed;
        setAnalysisResult(normalized as LegacyAnalysisResult);
        
        // 확장된 분석 결과가 있는지 확인
        if (normalized?.enhanced) {
          setEnhancedResult(normalized.enhanced);
        }
      } catch (_e) {
        // ignore parse errors
      }
    }
  }, []);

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
    window.location.href = '/';
  };

  const handleRetakeAnalysis = () => {
    localStorage.removeItem('scentAnalysisResult');
    window.location.href = '/scent-analysis';
  };

  const getCategoryColor = (category: string) => {
    const colors = {
      '플로럴': 'from-pink-500 to-rose-500',
      '시트러스': 'from-yellow-500 to-orange-500',
      '우디': 'from-amber-500 to-brown-500',
      '오리엔탈': 'from-purple-500 to-indigo-500',
      '프레시': 'from-green-500 to-teal-500',
      '머스크': 'from-gray-500 to-slate-500',
    };
    return colors[category as keyof typeof colors] || 'from-blue-500 to-cyan-500';
  };

  if (!analysisResult) {
    return (
      <MobileLayout 
        currentTab="" 
        onTabChange={handleTabChange}
        onLoginClick={() => setShowLoginModal(true)}
        showBottomNav={false}
      >
        <div className="flex-1 flex items-center justify-center p-4">
          <div className="text-center">
            <p className="text-muted-foreground mb-4">분석 결과를 불러올 수 없습니다.</p>
            <Button onClick={() => window.location.href = '/scent-analysis'} variant="outline">
              다시 분석하기
            </Button>
          </div>
        </div>
      </MobileLayout>
    );
  }

  const mainScent = analysisResult.recommendedScents?.[0];
  const uploadedPreview = (() => {
    try { return localStorage.getItem('scentAnalysisImage') || ''; } catch { return ''; }
  })();

  if (!mainScent) {
    return (
      <MobileLayout 
        currentTab="" 
        onTabChange={handleTabChange}
        onLoginClick={() => setShowLoginModal(true)}
        showBottomNav={false}
      >
        <div className="flex-1 flex items-center justify-center p-4">
          <div className="text-center">
            <p className="text-muted-foreground mb-4">추천 결과가 비어 있습니다.</p>
            <Button onClick={() => window.location.href = '/scent-analysis'} variant="outline">
              다시 분석하기
            </Button>
          </div>
        </div>
      </MobileLayout>
    );
  }

  return (
    <MobileLayout 
      currentTab="" 
      onTabChange={handleTabChange}
      onLoginClick={() => setShowLoginModal(true)}
      showBottomNav={false}
    >
      {/* 상단 헤더 */}
      <div className="sticky top-0 bg-background/80 backdrop-blur-sm z-10 px-4 py-4 border-b border-border/50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={handleBack}
              className="p-2 rounded-full hover:bg-white/10 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <div>
              <h1 className="text-lg font-bold">당신의 향기 분석</h1>
              <p className="text-xs text-muted-foreground">AI 맞춤 전문가 분석</p>
            </div>
          </div>
          <button
            onClick={handleRetakeAnalysis}
            className="text-xs text-primary hover:text-primary/80 transition-colors"
          >
            다시 분석
          </button>
        </div>
      </div>

      <div className="flex-1">
        {/* 히어로 섹션 - 탭별 표시 */}
        {activeTab === 'color' || activeTab === 'style' ? (
          // 퍼스널컬러/스타일 탭: 사용자 이미지로 꽉 채우기
          <motion.div
            className="relative h-56 sm:h-64 md:h-72"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            {uploadedPreview ? (
              <img src={uploadedPreview} alt="Uploaded" className="absolute inset-0 w-full h-full object-cover" />
            ) : (
              <div className={`absolute inset-0 bg-gradient-to-br ${getCategoryColor(mainScent.category)}`} />
            )}
            <div className="absolute inset-0 bg-black/20" />
          </motion.div>
        ) : (
          // 향수/대시보드 탭: 1순위 향수 정보로 꽉 채우기
          <motion.div
            className={`relative px-4 py-8 bg-gradient-to-br ${getCategoryColor(mainScent.category)}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="absolute inset-0 bg-black/20" />
            
            {/* 1순위 배지 */}
            <div className="absolute top-4 left-4">
              <div className="w-12 h-12 bg-yellow-400 text-black rounded-full flex items-center justify-center font-bold text-lg shadow-lg">
                1위
              </div>
            </div>

            <div className="relative z-10 text-center text-white pt-8">
              <div className="text-yellow-200 text-sm font-bold mb-2">당신을 위한 완벽한 향수</div>
              <h2 className="text-3xl font-bold mb-2">{mainScent.name}</h2>
              <p className="text-lg opacity-90 mb-6">{mainScent.category} 계열</p>
              
              {/* 향상된 매칭 정보 */}
              <div className="inline-flex items-center gap-3 bg-white/20 backdrop-blur-sm rounded-full px-6 py-3">
                <div className="text-center">
                  <div className="text-2xl font-bold">{mainScent.score}%</div>
                  <div className="text-xs opacity-80">완벽 매칭</div>
                </div>
                <div className="w-px h-8 bg-white/30"></div>
                <div className="flex">
                  {[...Array(5)].map((_, i) => (
                    <svg
                      key={i}
                      className={`w-5 h-5 ${i < Math.floor(mainScent.score / 20) ? 'text-yellow-300' : 'text-white/30'}`}
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* 새로운 4개 탭 네비게이션 */}
        <div className="sticky top-[72px] bg-background/80 backdrop-blur-sm z-10 px-4 py-3 border-b border-border/50">
          <div className="grid grid-cols-4 gap-1">
            {[ 
              { id: 'color', label: '퍼스널 컬러', icon: '🎨' },
              { id: 'style', label: '얼굴 & 스타일', icon: '👤' },
              { id: 'fragrance', label: '향수 추천', icon: '🌸' },
              { id: 'dashboard', label: '종합 분석', icon: '📊' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex flex-col items-center justify-center gap-1 py-2 px-2 rounded-lg text-xs font-medium transition-all ${
                  activeTab === tab.id
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                }`}
              >
                <span className="text-sm">{tab.icon}</span>
                <span className="text-[10px] leading-tight">{tab.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* 새로운 4개 탭 컨텐츠 */}
        <div className="p-4 pb-20">
          <AnimatePresence mode="wait">
            {/* 퍼스널 컬러 탭 */}
            {activeTab === 'color' && (
              <motion.div
                key="color"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                {enhancedResult ? (
                  <PersonalColorPalette colorAnalysis={enhancedResult.personalColorAnalysis} />
                ) : (
                  <div className="text-center py-20">
                    <div className="text-6xl mb-4">🎨</div>
                    <h3 className="text-lg font-bold mb-2">퍼스널 컬러 분석</h3>
                    <p className="text-muted-foreground mb-6">더 상세한 분석을 위해 새로운 분석을 진행해주세요.</p>
                    <Button onClick={handleRetakeAnalysis} variant="outline">
                      새로 분석하기
                    </Button>
                  </div>
                )}
              </motion.div>
            )}

            {/* 얼굴 & 스타일 탭 */}
            {activeTab === 'style' && (
              <motion.div
                key="style"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                {enhancedResult ? (
                  <>
                    <FaceAnalysisDisplay faceAnalysis={enhancedResult.faceAnalysis} />
                    <StyleMatchingRadar styleData={enhancedResult.stylePersonality} />
                    <KeywordCloud 
                      keywords={enhancedResult.stylePersonality.personalityTraits}
                      values={enhancedResult.stylePersonality.personalityTraits.map(() => Math.random() * 30 + 70)}
                    />
                  </>
                ) : (
                  /* 기존 스타일 분석 (호환성) */
                  <>
                    <div className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 border border-purple-200/20 rounded-2xl p-6">
                      <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                        <span>✨</span> 당신의 특징
                      </h3>
                      <div className="flex flex-wrap gap-2 mb-4">
                        {analysisResult.personalityAnalysis.mainTraits.map((trait, index) => (
                          <motion.span
                            key={index}
                            className="px-3 py-1 bg-purple-500/20 text-purple-400 rounded-full text-sm font-medium"
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: index * 0.1 }}
                          >
                            {trait}
                          </motion.span>
                        ))}
                      </div>
                      <p className="text-muted-foreground">
                        {analysisResult.personalityAnalysis.impression}
                      </p>
                    </div>

                    <div className="bg-gradient-to-br from-cyan-500/10 to-blue-500/10 border border-cyan-200/20 rounded-2xl p-6">
                      <h3 className="text-lg font-bold mb-3 flex items-center gap-2">
                        <span>🎨</span> 스타일 분석
                      </h3>
                      <p className="text-muted-foreground">
                        {analysisResult.personalityAnalysis.style}
                      </p>
                    </div>

                    <div className="bg-gradient-to-br from-green-500/10 to-emerald-500/10 border border-green-200/20 rounded-2xl p-6">
                      <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                        <span>🌿</span> 향기 프로필
                      </h3>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-xs text-muted-foreground mb-1">선호 계열</p>
                          <p className="font-medium">{analysisResult.scentProfile.preferredCategories.join(', ')}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground mb-1">강도</p>
                          <p className="font-medium">{analysisResult.scentProfile.intensityLevel}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground mb-1">착용 시기</p>
                          <p className="font-medium">{analysisResult.scentProfile.bestTimeToWear}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground mb-1">계절</p>
                          <p className="font-medium">{analysisResult.scentProfile.seasonality}</p>
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </motion.div>
            )}

            {/* 향수 추천 탭 */}
            {activeTab === 'fragrance' && (
              <motion.div
                key="fragrance"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                {enhancedResult ? (
                  <>
                    {/* 1순위 히어로 섹션 */}
                    <motion.div
                      className={`relative bg-gradient-to-br ${getCategoryColor(enhancedResult.enhancedRecommendations[0]?.category || 'floral')} rounded-2xl p-8 text-white overflow-hidden`}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.8 }}
                    >
                      <div className="absolute inset-0 bg-black/20" />
                      
                      {/* 1순위 배지 */}
                      <div className="absolute top-4 left-4 flex items-center gap-2">
                        <div className="w-12 h-12 bg-yellow-400 text-black rounded-full flex items-center justify-center font-bold text-lg">
                          1위
                        </div>
                        <div className="text-yellow-200 text-sm font-bold">당신을 위한 완벽한 향수</div>
                      </div>

                      {/* 매칭 점수 */}
                      <div className="absolute top-4 right-4 text-right">
                        <div className="text-3xl font-bold">{enhancedResult.enhancedRecommendations[0]?.overallHarmonyScore}%</div>
                        <div className="text-sm opacity-90">완벽 매칭</div>
                      </div>

                      <div className="relative z-10 mt-16">
                        <h2 className="text-2xl font-bold mb-3">{enhancedResult.enhancedRecommendations[0]?.name}</h2>
                        <p className="text-base opacity-90 mb-6">{enhancedResult.enhancedRecommendations[0]?.category} 계열</p>
                        
                        {/* 특별한 매칭 포인트 - 글래스모피즘 개선 */}
                        <div className="relative bg-gradient-to-br from-blue-500/10 to-cyan-500/5 backdrop-blur-md border border-blue-200/30 rounded-2xl p-6 mb-6 shadow-lg">
                          <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent rounded-2xl"></div>
                          
                          <h3 className="relative font-bold mb-4 flex items-center gap-2 text-blue-100">
                            <span>🎯</span> 당신만을 위한 특별한 이유
                          </h3>
                          
                          <div className="relative grid gap-4">
                            {enhancedResult.enhancedRecommendations[0]?.uniqueMatchingPoints?.slice(0, 3).map((point, i) => {
                              const icons = ['🎨', '✨', '💫'];
                              const colors = ['from-pink-400/20 to-rose-400/10', 'from-amber-400/20 to-yellow-400/10', 'from-purple-400/20 to-indigo-400/10'];
                              
                              return (
                                <div key={i} className={`bg-gradient-to-r ${colors[i]} border border-white/20 rounded-xl p-4 backdrop-blur-sm`}>
                                  <div className="flex items-start gap-3">
                                    <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center flex-shrink-0">
                                      <span className="text-lg">{icons[i]}</span>
                                    </div>
                                    <div>
                                      <h4 className="font-semibold text-white mb-2">
                                        {i === 0 && "퍼스널 컬러 시너지"}
                                        {i === 1 && "개성 & 매력 매칭"}
                                        {i === 2 && "라이프스타일 조화"}
                                      </h4>
                                      <p className="text-xs leading-relaxed text-blue-100/90 line-clamp-3">
                                        {point.length > 100 ? point.substring(0, 100) + '...' : point}
                                      </p>
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                      </div>
                    </motion.div>

                    {/* 2, 3순위 추천 */}
                    <div className="space-y-4">
                      <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                        <span>🥈🥉</span> 추가 추천 향수
                      </h3>
                      
                      {enhancedResult.enhancedRecommendations.slice(1, 3).map((scent, index) => (
                        <motion.div
                          key={index}
                          className="relative bg-gradient-to-br from-slate-800/40 to-slate-900/20 backdrop-blur-md border border-slate-600/30 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300"
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.3 + index * 0.2 }}
                        >
                          {/* 글래스모피즘 오버레이 */}
                          <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent rounded-2xl"></div>
                          
                          {/* 순위 배지 - 글래스모피즘 */}
                          <div className="absolute top-4 left-4 w-10 h-10 bg-gradient-to-br from-blue-500/30 to-purple-600/30 backdrop-blur-sm border border-blue-400/40 rounded-full flex items-center justify-center font-bold text-sm text-blue-100 shadow-lg">
                            {index + 2}
                          </div>

                          <div className="relative pl-16">
                            <div className="flex items-start justify-between mb-4">
                              <div>
                                <h4 className="text-lg font-bold text-white">{scent.name}</h4>
                                <p className="text-sm text-blue-200/70">{scent.category} 계열</p>
                              </div>
                              <div className="text-right bg-gradient-to-br from-blue-500/20 to-cyan-500/20 backdrop-blur-sm border border-blue-400/30 rounded-xl px-3 py-2">
                                <div className="text-lg font-bold text-blue-100">{scent.overallHarmonyScore}%</div>
                                <div className="text-xs text-blue-200/60">매칭도</div>
                              </div>
                            </div>

                            {/* 간단한 추천 이유 - 글래스모피즘 */}
                            <div className="bg-gradient-to-r from-indigo-500/10 to-purple-500/10 backdrop-blur-sm border border-indigo-400/20 rounded-xl p-4 mb-4">
                              <h5 className="text-sm font-semibold mb-2 text-indigo-200 flex items-center gap-2">
                                <span>🎯</span> 추천 포인트
                              </h5>
                              <p className="text-xs leading-relaxed text-slate-200/80 line-clamp-2">
                                {scent.detailedAnalysis?.colorHarmony?.substring(0, 80) + '...' || '당신의 스타일과 완벽하게 어울리는 향입니다.'}
                              </p>
                            </div>

                            {/* 향수 노트 미니 - 글래스모피즘 */}
                            <div className="flex flex-wrap gap-2">
                              {scent.notes?.top?.slice(0, 2).map((note, i) => (
                                <span key={i} className="px-3 py-1 bg-gradient-to-r from-yellow-400/20 to-amber-400/20 backdrop-blur-sm border border-yellow-400/30 text-yellow-200 rounded-full text-xs font-medium">
                                  {note}
                                </span>
                              ))}
                              {scent.notes?.middle?.slice(0, 2).map((note, i) => (
                                <span key={i} className="px-3 py-1 bg-gradient-to-r from-pink-400/20 to-rose-400/20 backdrop-blur-sm border border-pink-400/30 text-pink-200 rounded-full text-xs font-medium">
                                  {note}
                                </span>
                              ))}
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </>
                ) : (
                  /* 기존 향수 추천 (호환성) - 새로운 레이아웃 */
                  <div className="space-y-6">
                    {/* 1순위 히어로 */}
                    <motion.div
                      className={`relative bg-gradient-to-br ${getCategoryColor(analysisResult.recommendedScents[0]?.category || 'floral')} rounded-2xl p-8 text-white overflow-hidden`}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.8 }}
                    >
                      <div className="absolute inset-0 bg-black/20" />
                      
                      <div className="absolute top-4 left-4 flex items-center gap-2">
                        <div className="w-12 h-12 bg-yellow-400 text-black rounded-full flex items-center justify-center font-bold text-lg">
                          1위
                        </div>
                      </div>

                      <div className="absolute top-4 right-4 text-right">
                        <div className="text-3xl font-bold">{analysisResult.recommendedScents[0]?.score}%</div>
                        <div className="text-sm opacity-90">매칭도</div>
                      </div>

                      <div className="relative z-10 mt-16">
                        <h2 className="text-2xl font-bold mb-3">{analysisResult.recommendedScents[0]?.name}</h2>
                        <p className="text-base opacity-90 mb-4">{analysisResult.recommendedScents[0]?.category} 계열</p>
                        <p className="text-sm opacity-80">{analysisResult.recommendedScents[0]?.description}</p>
                      </div>
                    </motion.div>

                    {/* 2, 3순위 */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {analysisResult.recommendedScents.slice(1, 3).map((scent, index) => (
                        <motion.div
                          key={index}
                          className={`relative bg-gradient-to-br ${getCategoryColor(scent.category)}/10 border border-white/10 rounded-xl p-6`}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.3 + index * 0.2 }}
                        >
                          <div className="absolute top-4 left-4 w-8 h-8 bg-primary/20 text-primary rounded-full flex items-center justify-center font-bold text-sm">
                            {index + 2}위
                          </div>

                          <div className="pl-12">
                            <h4 className="text-lg font-bold mb-1">{scent.name}</h4>
                            <p className="text-sm text-muted-foreground mb-3">{scent.category} 계열</p>
                            <div className="text-right">
                              <span className="text-xl font-bold text-primary">{scent.score}%</span>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                    
                    {/* 사용 팁 */}
                    {Array.isArray(analysisResult.tips) && analysisResult.tips.length > 0 && (
                      <div className="space-y-4">
                        <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                          <span>💡</span> 향수 사용 팁
                        </h3>
                        {analysisResult.tips.map((tip, index) => (
                          <motion.div
                            key={index}
                            className="bg-gradient-to-br from-amber-500/10 to-orange-500/10 border border-amber-200/20 rounded-2xl p-6"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.05 }}
                          >
                            <div className="flex items-start gap-4">
                              <div className="w-8 h-8 rounded-full bg-amber-500/20 flex items-center justify-center flex-shrink-0 mt-1">
                                <span className="text-amber-400 font-bold">{index + 1}</span>
                              </div>
                              <p className="text-muted-foreground leading-relaxed">
                                {tip}
                              </p>
                            </div>
                          </motion.div>
                        ))}

                        {/* 보너스 팁 */}
                        <motion.div
                          className="bg-gradient-to-br from-blue-500/10 to-cyan-500/10 border border-blue-200/20 rounded-2xl p-6"
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.3 }}
                        >
                          <h3 className="font-bold mb-3 flex items-center gap-2">
                            <span>🌟</span> 보너스 팁
                          </h3>
                          <ul className="space-y-2 text-sm text-muted-foreground">
                            <li>• 향수는 체온이 높은 곳에 발라야 향이 오래 지속됩니다.</li>
                            <li>• 같은 향을 매일 사용하면 후각이 둔해질 수 있어 2-3개를 번갈아 사용해보세요.</li>
                            <li>• 직사광선과 고온을 피해 보관하세요.</li>
                          </ul>
                        </motion.div>
                      </div>
                    )}
                  </div>
                )}
              </motion.div>
            )}

            {/* 종합 분석 대시보드 탭 */}
            {activeTab === 'dashboard' && (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                {enhancedResult ? (
                  <AnalysisDashboard fullResult={enhancedResult} />
                ) : (
                  <div className="text-center py-20">
                    <div className="text-6xl mb-4">📊</div>
                    <h3 className="text-lg font-bold mb-2">종합 분석 대시보드</h3>
                    <p className="text-muted-foreground mb-6">더 상세한 분석을 위해 새로운 분석을 진행해주세요.</p>
                    <Button onClick={handleRetakeAnalysis} variant="outline">
                      새로 분석하기
                    </Button>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* 하단 액션 버튼 */}
        <div className="sticky bottom-0 bg-background/80 backdrop-blur-sm p-4 border-t border-border/50">
          <div className="flex gap-3">
            <Button
              onClick={handleRetakeAnalysis}
              variant="outline"
              className="flex-1"
            >
              다시 분석하기
            </Button>
            <Button
              onClick={() => window.location.href = '/'}
              variant="gradient"
              className="flex-1"
            >
              홈으로 돌아가기
            </Button>
          </div>
        </div>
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