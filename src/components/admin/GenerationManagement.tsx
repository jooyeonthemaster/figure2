"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import { Button, Modal, Input } from "@/components/ui";
import { deleteGeneration } from "@/lib/firestore";
import { Toast } from "@/types";
import { AdminGeneration, GenerationStats, AdminFilterType, AdminSortType } from "@/types/admin";
import { formatDate, downloadImage } from "@/lib/utils";

interface GenerationManagementProps {
  generations: AdminGeneration[];
  stats: GenerationStats;
  onGenerationDelete: (generationId: string) => void;
  onShowToast: (type: Toast['type'], title: string, message?: string) => void;
}

export function GenerationManagement({ 
  generations, 
  stats, 
  onGenerationDelete, 
  onShowToast 
}: GenerationManagementProps) {
  // 상태 관리
  const [filteredGenerations, setFilteredGenerations] = useState<AdminGeneration[]>([]);
  const [selectedImage, setSelectedImage] = useState<AdminGeneration | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);
  const [filter, setFilter] = useState<AdminFilterType>('all');
  const [sortBy, setSortBy] = useState<AdminSortType>('newest');
  const [searchTerm, setSearchTerm] = useState('');

  // 필터링 및 정렬
  useEffect(() => {
    let filtered = [...generations];

    // 날짜 필터
    if (filter !== 'all') {
      const now = new Date();
      const filterDate = new Date();
      
      switch (filter) {
        case 'today':
          filterDate.setHours(0, 0, 0, 0);
          break;
        case 'week':
          filterDate.setDate(now.getDate() - 7);
          break;
        case 'month':
          filterDate.setMonth(now.getMonth() - 1);
          break;
      }
      
      filtered = filtered.filter(gen => gen.createdAt >= filterDate);
    }

    // 검색 필터
    if (searchTerm) {
      filtered = filtered.filter(gen => 
        gen.userEmail?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        gen.userName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        gen.style?.name?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // 정렬
    switch (sortBy) {
      case 'newest':
        filtered.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
        break;
      case 'oldest':
        filtered.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
        break;
      case 'downloads':
        filtered.sort((a, b) => (b.downloadCount || 0) - (a.downloadCount || 0));
        break;
      case 'user':
        filtered.sort((a, b) => (a.userEmail || '').localeCompare(b.userEmail || ''));
        break;
    }

    setFilteredGenerations(filtered);
  }, [generations, filter, sortBy, searchTerm]);

  // 생성 기록 삭제
  const handleAdminDelete = async (generationId: string) => {
    try {
      await deleteGeneration(generationId);
      onGenerationDelete(generationId);
      setShowDeleteConfirm(null);
      onShowToast('success', '이미지가 삭제되었습니다.');
    } catch {
      onShowToast('error', '삭제 실패', '다시 시도해주세요.');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
    >
      {/* 생성 통계 카드 */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-blue-100 rounded-md flex items-center justify-center">
                <span className="text-blue-600 text-sm">🎨</span>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">총 생성</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.totalGenerations}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-green-100 rounded-md flex items-center justify-center">
                <span className="text-green-600 text-sm">📅</span>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">오늘 생성</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.todayGenerations}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-purple-100 rounded-md flex items-center justify-center">
                <span className="text-purple-600 text-sm">👥</span>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">총 사용자</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.totalUsers}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-orange-100 rounded-md flex items-center justify-center">
                <span className="text-orange-600 text-sm">⭐</span>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">인기 스타일</p>
              <p className="text-sm font-semibold text-gray-900">{stats.popularStyle}</p>
            </div>
          </div>
        </div>
      </div>

      {/* 검색 및 필터 */}
      <div className="mb-6 flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <Input
            placeholder="사용자 이메일, 이름, 스타일로 검색..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            }
          />
        </div>
        
        <div className="flex gap-2">
          {(['all', 'today', 'week', 'month'] as AdminFilterType[]).map((filterType) => (
            <Button
              key={filterType}
              onClick={() => setFilter(filterType)}
              variant={filter === filterType ? 'primary' : 'outline'}
              size="sm"
              className="whitespace-nowrap"
            >
              {filterType === 'all' && '전체'}
              {filterType === 'today' && '오늘'}
              {filterType === 'week' && '이번 주'}
              {filterType === 'month' && '이번 달'}
            </Button>
          ))}
        </div>
        
        <div className="flex gap-2">
          {(['newest', 'oldest', 'downloads', 'user'] as AdminSortType[]).map((sortType) => (
            <Button
              key={sortType}
              onClick={() => setSortBy(sortType)}
              variant={sortBy === sortType ? 'secondary' : 'outline'}
              size="sm"
              className="whitespace-nowrap"
            >
              {sortType === 'newest' && '최신순'}
              {sortType === 'oldest' && '오래된순'}
              {sortType === 'downloads' && '다운로드순'}
              {sortType === 'user' && '사용자순'}
            </Button>
          ))}
        </div>
      </div>

      {/* 생성 이미지 목록 */}
      <div className="bg-white shadow-sm rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">
            생성 이미지 ({filteredGenerations.length})
          </h3>
        </div>
        
        {filteredGenerations.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-4xl mb-4">🎭</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              검색 결과가 없습니다
            </h3>
            <p className="text-gray-500">
              다른 검색어나 필터를 시도해보세요.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {filteredGenerations.map((generation) => (
              <div key={generation.id} className="p-6 hover:bg-gray-50">
                <div className="flex items-center space-x-4">
                  {/* 이미지 썸네일 */}
                  <div 
                    className="w-20 h-20 bg-gray-100 rounded-lg overflow-hidden cursor-pointer hover:ring-2 hover:ring-blue-500 transition-all duration-200"
                    onClick={() => setSelectedImage(generation)}
                  >
                    <Image
                      src={generation.generatedImages[0] || '/demo/placeholder.svg'}
                      alt="생성된 피규어"
                      width={80}
                      height={80}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                    />
                  </div>

                  {/* 정보 */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h4 className="text-sm font-medium text-gray-900 truncate">
                          {generation.userName}
                        </h4>
                        <p className="text-sm text-gray-600 truncate">
                          {generation.userEmail}
                        </p>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <Button
                          onClick={() => downloadImage(generation.generatedImages[0], `admin-${generation.id}.png`)}
                          variant="outline"
                          size="sm"
                          icon={
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                          }
                        >
                          다운로드
                        </Button>
                        
                        <Button
                          onClick={() => setShowDeleteConfirm(generation.id)}
                          variant="outline"
                          size="sm"
                          className="text-red-600 border-red-300 hover:bg-red-50 hover:border-red-400"
                          icon={
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          }
                        >
                          삭제
                        </Button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          {generation.style?.name || 'Unknown'}
                        </span>
                        {generation.isFavorite && (
                          <span className="text-sm">❤️</span>
                        )}
                        <span className="text-xs text-gray-500">
                          다운로드: {generation.downloadCount || 0}회
                        </span>
                      </div>
                      
                      <div className="text-right">
                        <p className="text-sm text-gray-600">
                          {formatDate(generation.createdAt)}
                        </p>
                        <p className="text-xs text-gray-400">
                          ID: {generation.metadata?.requestId?.slice(0, 8)}...
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 이미지 상세 모달 */}
      <Modal
        isOpen={!!selectedImage}
        onClose={() => setSelectedImage(null)}
        title="생성 이미지 상세 정보"
        size="lg"
      >
        {selectedImage && (
          <div className="space-y-6">
            {/* 이미지 */}
            <div className="aspect-square relative rounded-xl overflow-hidden border border-gray-200 bg-gray-50">
              <Image
                src={selectedImage.generatedImages[0] || '/demo/placeholder.svg'}
                alt="생성된 피규어"
                fill
                className="object-cover"
                sizes="(max-width: 600px) 100vw, 600px"
              />
            </div>

            {/* 사용자 및 생성 정보 */}
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <h4 className="font-medium text-gray-900 mb-1">사용자 정보</h4>
                  <p className="text-gray-700">{selectedImage.userName}</p>
                  <p className="text-sm text-gray-500">{selectedImage.userEmail}</p>
                </div>
                
                <div>
                  <h4 className="font-medium text-gray-900 mb-1">스타일</h4>
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                    {selectedImage.style?.name || 'Unknown'}
                  </span>
                </div>
                
                <div>
                  <h4 className="font-medium text-gray-900 mb-1">생성일시</h4>
                  <p className="text-gray-700">{formatDate(selectedImage.createdAt)}</p>
                </div>
              </div>
              
              <div className="space-y-4">
                <div>
                  <h4 className="font-medium text-gray-900 mb-1">다운로드 수</h4>
                  <p className="text-gray-700">{selectedImage.downloadCount || 0}회</p>
                </div>
                
                <div>
                  <h4 className="font-medium text-gray-900 mb-1">요청 ID</h4>
                  <p className="text-sm text-gray-500 font-mono">
                    {selectedImage.metadata?.requestId}
                  </p>
                </div>
                
                <div>
                  <h4 className="font-medium text-gray-900 mb-1">AI 모델</h4>
                  <p className="text-sm text-gray-700">
                    {selectedImage.metadata?.model} 
                    <span className="text-gray-500">({selectedImage.metadata?.provider})</span>
                  </p>
                </div>
              </div>
            </div>

            {/* 관리자 액션 */}
            <div className="flex gap-3 pt-4 border-t border-gray-200">
              <Button
                onClick={() => downloadImage(selectedImage.generatedImages[0], `admin-${selectedImage.id}.png`)}
                variant="primary"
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
                    onShowToast('success', '링크가 클립보드에 복사되었습니다');
                  });
                }}
                variant="outline"
                icon={
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z" />
                  </svg>
                }
              >
                공유
              </Button>
              
              <Button
                onClick={() => {
                  setSelectedImage(null);
                  setShowDeleteConfirm(selectedImage.id);
                }}
                variant="outline"
                className="text-red-600 border-red-300 hover:bg-red-50 hover:border-red-400"
                icon={
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                }
              >
                삭제
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* 삭제 확인 모달 */}
      <Modal
        isOpen={!!showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(null)}
        title="이미지 삭제 확인"
        size="sm"
      >
        <div className="text-center space-y-6">
          <div className="w-16 h-16 mx-auto bg-red-100 rounded-full flex items-center justify-center">
            <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              이미지를 삭제하시겠습니까?
            </h3>
            <p className="text-sm text-gray-600">
              이 작업은 되돌릴 수 없습니다.<br />
              <span className="font-medium text-red-600">삭제된 데이터는 복구할 수 없습니다.</span>
            </p>
          </div>
          
          <div className="flex gap-3">
            <Button
              onClick={() => setShowDeleteConfirm(null)}
              variant="outline"
              fullWidth
            >
              취소
            </Button>
            
            <Button
              onClick={() => showDeleteConfirm && handleAdminDelete(showDeleteConfirm)}
              variant="outline"
              fullWidth
              className="text-red-600 border-red-300 hover:bg-red-50 hover:border-red-400"
            >
              삭제
            </Button>
          </div>
        </div>
      </Modal>
    </motion.div>
  );
}
