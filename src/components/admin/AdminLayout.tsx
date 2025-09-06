"use client";

import { ReactNode } from "react";
import { Button } from "@/components/ui";
import { User } from "firebase/auth";
import { AdminTabType } from "@/types/admin";

interface AdminLayoutProps {
  children: ReactNode;
  user: User;
  activeTab: AdminTabType;
  onTabChange: (tab: AdminTabType) => void;
  ordersCount: number;
  generationsCount: number;
}

export function AdminLayout({ 
  children, 
  user, 
  activeTab, 
  onTabChange, 
  ordersCount, 
  generationsCount 
}: AdminLayoutProps) {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* 헤더 */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-gradient-to-br from-red-500 to-orange-500 rounded-lg flex items-center justify-center">
                <span className="text-white text-xl">👑</span>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">관리자 대시보드</h1>
                <p className="text-sm text-gray-600">피규어 주문 및 생성 관리</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-600">
                관리자: {user?.displayName || user?.email}
              </span>
              <Button
                onClick={() => window.location.href = '/'}
                variant="outline"
                size="sm"
              >
                홈으로
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 탭 네비게이션 */}
        <div className="flex space-x-8 border-b border-gray-200 mb-8">
          {[
            { id: 'orders' as AdminTabType, label: '주문 관리', count: ordersCount },
            { id: 'generations' as AdminTabType, label: '생성 이미지', count: generationsCount },
            { id: 'stats' as AdminTabType, label: '통계', count: null }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`py-2 px-1 border-b-2 font-medium text-sm whitespace-nowrap transition-colors duration-200 ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {tab.label}
              {tab.count !== null && (
                <span className={`ml-2 py-0.5 px-2 rounded-full text-xs ${
                  activeTab === tab.id 
                    ? 'bg-blue-100 text-blue-600' 
                    : 'bg-gray-100 text-gray-600'
                }`}>
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* 메인 콘텐츠 */}
        {children}
      </div>
    </div>
  );
}
