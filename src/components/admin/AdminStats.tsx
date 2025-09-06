"use client";

import { motion } from "framer-motion";
import { GenerationStats } from "@/types/admin";

interface AdminStatsProps {
  stats: GenerationStats;
}

export function AdminStats({ stats }: AdminStatsProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <span className="text-blue-600 text-2xl">👥</span>
              </div>
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-medium text-gray-900 mb-1">총 사용자</h3>
              <p className="text-3xl font-bold text-blue-600">{stats.totalUsers}</p>
              <p className="text-sm text-gray-500">등록된 사용자 수</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <span className="text-green-600 text-2xl">🎨</span>
              </div>
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-medium text-gray-900 mb-1">총 생성</h3>
              <p className="text-3xl font-bold text-green-600">{stats.totalGenerations}</p>
              <p className="text-sm text-gray-500">누적 피규어 생성 수</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <span className="text-purple-600 text-2xl">📅</span>
              </div>
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-medium text-gray-900 mb-1">오늘 생성</h3>
              <p className="text-3xl font-bold text-purple-600">{stats.todayGenerations}</p>
              <p className="text-sm text-gray-500">오늘 생성된 피규어</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                <span className="text-orange-600 text-2xl">⭐</span>
              </div>
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-medium text-gray-900 mb-1">인기 스타일</h3>
              <p className="text-xl font-semibold text-orange-600">{stats.popularStyle}</p>
              <p className="text-sm text-gray-500">가장 많이 선택된 스타일</p>
            </div>
          </div>
        </div>
      </div>

      {/* 추가 통계 섹션 */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <h3 className="text-lg font-medium text-gray-900 mb-4">일일 활동</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">오늘 새 사용자</span>
              <span className="text-sm font-medium text-gray-900">-</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">오늘 생성</span>
              <span className="text-sm font-medium text-gray-900">{stats.todayGenerations}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">평균 생성 시간</span>
              <span className="text-sm font-medium text-gray-900">~30초</span>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <h3 className="text-lg font-medium text-gray-900 mb-4">시스템 상태</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">AI 서비스</span>
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                정상
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">데이터베이스</span>
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                정상
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">스토리지</span>
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                정상
              </span>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
