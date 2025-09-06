"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { MobileLayout } from "@/components/layout";
import { Button, Modal, LoadingSpinner, ToastContainer } from "@/components/ui";
import { useAuth } from "@/providers";
import { getAllGenerations } from "@/lib/firestore";
import { Toast } from "@/types";
import { ANIMATION_CONFIG } from "@/lib/constants";
import { generateId, formatDate, downloadImage } from "@/lib/utils";

export default function GalleryPage() {
  const { user } = useAuth();
  
  // 탭 변경 핸들러
  const handleTabChange = (tabId: string) => {
    if (tabId === 'home') {
      window.location.href = '/';
    } else if (tabId === 'create') {
      window.location.href = '/create';
    } else if (tabId === 'profile') {
      if (user) {
        window.location.href = '/profile';
      } else {
        window.location.href = '/?login=true';
      }
    } else if (tabId === 'gallery') {
      // 현재 페이지
    }
  };
  const [generations, setGenerations] = useState<any[]>([]);
  const [filteredGenerations, setFilteredGenerations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState<any>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'popular'>('newest');

  // 토스트 알림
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

  // 데이터 로드
  useEffect(() => {
    loadGalleryData();
  }, []);

  const loadGalleryData = async () => {
    try {
      setLoading(true);
      console.log('🖼️ Loading gallery data...');
      
      const allGenerations = await getAllGenerations(100);
      console.log(`📊 Loaded ${allGenerations.length} total generations from Firestore`);
      
      // 실제 이미지 데이터가 있는 생성만 필터링
      const publicGenerations = allGenerations.filter(gen => {
        const hasValidImages = gen.generatedImages && 
                              gen.generatedImages.length > 0 && 
                              gen.generatedImages.some(img => 
                                img && 
                                img !== '/demo/placeholder.svg' && 
                                (img.startsWith('data:image/') || img.startsWith('http'))
                              );
        
        if (hasValidImages) {
          console.log(`✅ Valid generation found: ${gen.id}, images: ${gen.generatedImages.length}, first image preview: ${gen.generatedImages[0].substring(0, 50)}...`);
        } else {
          console.log(`❌ Invalid generation filtered out: ${gen.id}, images: ${gen.generatedImages?.length || 0}`);
        }
        
        return hasValidImages;
      });
      
      console.log(`🎯 Filtered to ${publicGenerations.length} generations with valid images`);
      setGenerations(publicGenerations);
      
      if (publicGenerations.length === 0 && allGenerations.length > 0) {
        showToast('warning', '생성된 이미지가 없습니다', '실제 AI 생성을 먼저 시도해보세요.');
      }
      
    } catch (error) {
      console.error('Error loading gallery:', error);
      showToast('error', '갤러리 로드 실패', '다시 시도해주세요.');
    } finally {
      setLoading(false);
    }
  };

  // 정렬
  useEffect(() => {
    let sorted = [...generations];
    
    switch (sortBy) {
      case 'newest':
        sorted.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        break;
      case 'oldest':
        sorted.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
        break;
      case 'popular':
        sorted.sort((a, b) => (b.downloadCount || 0) - (a.downloadCount || 0));
        break;
    }
    
    setFilteredGenerations(sorted);
  }, [generations, sortBy]);

  // 이미지 다운로드
  const handleDownload = (imageUrl: string, filename: string) => {
    try {
      downloadImage(imageUrl, filename);
      showToast('success', '다운로드 완료');
    } catch (error) {
      showToast('error', '다운로드 실패');
    }
  };

  return (
    <MobileLayout currentTab="gallery" onTabChange={handleTabChange}>
      <div className="p-4 pb-20">
        {/* 헤더 */}
        <motion.div
          className="mb-6"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={ANIMATION_CONFIG.spring.smooth}
        >
          <div className="text-center mb-4">
            <h1 className="text-2xl font-bold gradient-text mb-2">
              🎨 피규어 갤러리
            </h1>
            <p className="text-muted-foreground text-sm">
              다양한 스타일의 네도로이드 피규어들을 구경해보세요
            </p>
          </div>

          {/* 통계 */}
          <div className="grid grid-cols-2 gap-3 mb-4">
            <div className="p-3 bg-primary/10 border border-primary/20 rounded-xl text-center">
              <div className="text-lg font-bold text-primary">{generations.length}</div>
              <div className="text-xs text-muted-foreground">총 피규어</div>
            </div>
            
            <div className="p-3 bg-secondary/10 border border-secondary/20 rounded-xl text-center">
              <div className="text-lg font-bold text-secondary">
                {new Set(generations.map(g => g.userId)).size}
              </div>
              <div className="text-xs text-muted-foreground">참여 유저</div>
            </div>
          </div>
        </motion.div>

        {/* 정렬 옵션 */}
        <motion.div
          className="flex justify-center mb-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <div className="flex bg-muted/30 rounded-lg p-1">
            {(['newest', 'oldest', 'popular'] as const).map((sortType) => (
              <button
                key={sortType}
                onClick={() => setSortBy(sortType)}
                className={`px-4 py-2 text-sm font-medium rounded-md transition-all duration-200 whitespace-nowrap ${
                  sortBy === sortType 
                    ? 'bg-primary text-white shadow-md' 
                    : 'text-foreground hover:bg-background/50'
                }`}
              >
                {sortType === 'newest' && '최신순'}
                {sortType === 'oldest' && '오래된순'}
                {sortType === 'popular' && '인기순'}
              </button>
            ))}
          </div>
        </motion.div>

        {/* 갤러리 그리드 */}
        {loading ? (
          <div className="flex justify-center py-12">
            <LoadingSpinner size="lg" variant="neon" />
          </div>
        ) : filteredGenerations.length === 0 ? (
          <motion.div
            className="text-center py-12"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <div className="text-6xl mb-4">🎭</div>
            <h3 className="text-lg font-semibold text-foreground mb-2">
              갤러리가 비어있어요
            </h3>
            <p className="text-muted-foreground mb-4">
              첫 번째 피규어를 만들어서 갤러리를 채워보세요!
            </p>
            <Button onClick={() => window.location.href = '/'} variant="primary">
              피규어 만들러 가기
            </Button>
          </motion.div>
        ) : (
          <motion.div
            className="grid grid-cols-2 gap-3"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            {filteredGenerations.map((generation, index) => (
              <motion.div
                key={generation.id}
                className="relative group"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05, ...ANIMATION_CONFIG.spring.smooth }}
              >
                <div 
                  className="aspect-square relative rounded-xl overflow-hidden border border-border cursor-pointer hover:border-primary/50 transition-all duration-300"
                  onClick={() => setSelectedImage(generation)}
                >
                  <Image
                    src={generation.generatedImages[0] || '/demo/placeholder.svg'}
                    alt="갤러리 피규어"
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                    sizes="(max-width: 380px) 50vw, 190px"
                  />
                  
                  {/* 오버레이 */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  
                  {/* 스타일 태그 */}
                  <div className="absolute bottom-2 left-2">
                    <span className="px-2 py-1 bg-black/50 backdrop-blur-sm text-white text-xs rounded-md">
                      {generation.style?.name || 'Unknown'}
                    </span>
                  </div>

                  {/* 사용자 정보 */}
                  <div className="absolute top-2 left-2">
                    <span className="px-2 py-1 bg-black/50 backdrop-blur-sm text-white text-xs rounded-md">
                      {generation.userName || '익명'}
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}

        {/* 이미지 상세 모달 */}
        <Modal
          isOpen={!!selectedImage}
          onClose={() => setSelectedImage(null)}
          title="피규어"
          size="sm"
        >
          {selectedImage && (
            <div className="space-y-3">
              {/* 컴팩트한 이미지 */}
              <div className="aspect-square relative rounded-lg overflow-hidden border border-border">
                <Image
                  src={selectedImage.generatedImages[0] || '/demo/placeholder.svg'}
                  alt="갤러리 피규어"
                  fill
                  className="object-cover"
                  sizes="(max-width: 380px) 80vw, 300px"
                />
              </div>

              {/* 컴팩트한 액션 버튼들 */}
              <div className="space-y-2">
                <Button
                  onClick={() => handleDownload(selectedImage.generatedImages[0], `gallery-${selectedImage.id}.png`)}
                  variant="primary"
                  size="sm"
                  fullWidth
                  icon={
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  }
                >
                  다운로드
                </Button>
                
                <Button
                  onClick={() => {
                    navigator.share?.({
                      title: `${selectedImage.style?.name} 피규어`,
                      text: '멋진 네도로이드 피규어를 확인해보세요!',
                      url: window.location.href
                    }).catch(() => {
                      // 공유 실패 시 클립보드 복사
                      navigator.clipboard?.writeText(window.location.href);
                      showToast('success', '링크가 클립보드에 복사되었습니다');
                    });
                  }}
                  variant="outline"
                  size="sm"
                  fullWidth
                  icon={
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z" />
                    </svg>
                  }
                >
                  공유
                </Button>
              </div>
            </div>
          )}
        </Modal>
      </div>

      {/* 토스트 알림 */}
      <ToastContainer
        toasts={toasts}
        onClose={removeToast}
        position="top"
      />
    </MobileLayout>
  );
}
