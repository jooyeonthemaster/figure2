"use client";

import { useState, useEffect, useCallback } from "react";
import { AnimatePresence } from "framer-motion";
import { LoadingSpinner, ToastContainer, Button } from "@/components/ui";
import { AdminLayout, OrderManagement, GenerationManagement, AdminStats } from "@/components/admin";
import { useAuth } from "@/providers";
import { 
  getAllGenerations, 
  getAllOrders, 
  getAdminStats, 
  getOrderStats
} from "@/lib/firestore";
import { Toast, OrderStatus } from "@/types";
import { AdminTabType, AdminOrder, AdminGeneration, OrderStats, GenerationStats } from "@/types/admin";
import { generateId } from "@/lib/utils";

export default function AdminPage() {
  const { user, isAdmin } = useAuth();
  
  // 탭 상태
  const [activeTab, setActiveTab] = useState<AdminTabType>('orders');
  
  // 데이터 상태
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [generations, setGenerations] = useState<AdminGeneration[]>([]);
  const [orderStats, setOrderStats] = useState<OrderStats>({
    totalOrders: 0,
    statusCounts: {} as Record<OrderStatus, number>,
    todayOrders: 0,
    pendingOrders: 0,
    completedOrders: 0
  });
  const [stats, setStats] = useState<GenerationStats>({
    totalUsers: 0,
    totalGenerations: 0,
    todayGenerations: 0,
    popularStyle: 'None'
  });
  
  // UI 상태
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState<Toast[]>([]);

  // 토스트 알림
  const showToast = useCallback((type: Toast['type'], title: string, message?: string) => {
    const toast: Toast = {
      id: generateId(),
      type,
      title,
      message,
      duration: type === 'error' ? 6000 : 4000
    };
    setToasts(prev => [...prev, toast]);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  }, []);

  // 데이터 로드
  const loadAdminData = useCallback(async () => {
    try {
      setLoading(true);
      const [allGenerations, adminStats, allOrders, adminOrderStats] = await Promise.all([
        getAllGenerations(100),
        getAdminStats(),
        getAllOrders(100),
        getOrderStats()
      ]);

      setGenerations(allGenerations as AdminGeneration[]);
      setStats(adminStats);
      setOrders(allOrders as AdminOrder[]);
      setOrderStats(adminOrderStats);
    } catch (error) {
      console.error('Error loading admin data:', error);
      showToast('error', '데이터 로드 실패', '다시 시도해주세요.');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  // 데이터 로드 - 관리자일 때만 실행
  useEffect(() => {
    if (user && isAdmin) {
      loadAdminData();
    }
  }, [user, isAdmin, loadAdminData]);

  // 주문 업데이트 핸들러
  const handleOrderUpdate = useCallback((orderId: string, newStatus: OrderStatus, note?: string) => {
    setOrders(prev => prev.map(order => 
      order.id === orderId 
        ? { 
            ...order, 
            status: newStatus,
            statusHistory: [...(order.statusHistory || []), {
              status: newStatus,
              timestamp: new Date(),
              note: note || `상태가 변경되었습니다.`,
              updatedBy: user?.uid || 'admin'
            }]
          }
        : order
    ));
  }, [user?.uid]);

  // 생성 이미지 삭제 핸들러
  const handleGenerationDelete = useCallback((generationId: string) => {
    setGenerations(prev => prev.filter(gen => gen.id !== generationId));
  }, []);

  // 관리자 권한이 없는 경우
  if (!user || !isAdmin) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8 text-center">
          <div className="text-6xl mb-4">🚫</div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">
            접근 권한이 없습니다
          </h2>
          <p className="text-gray-600 mb-4">
            관리자만 접근할 수 있는 페이지입니다.
          </p>
          <Button onClick={() => window.location.href = '/'} variant="primary">
            홈으로 돌아가기
          </Button>
        </div>
      </div>
    );
  }

  return (
    <AdminLayout
      user={user}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      ordersCount={orders.length}
      generationsCount={generations.length}
    >
      {loading ? (
        <div className="flex justify-center py-12">
          <LoadingSpinner size="lg" variant="neon" />
        </div>
      ) : (
        <AnimatePresence mode="wait">
          {/* 주문 관리 탭 */}
          {activeTab === 'orders' && (
            <OrderManagement
              key="orders"
              orders={orders}
              orderStats={orderStats}
              onOrderUpdate={handleOrderUpdate}
              onShowToast={showToast}
            />
          )}

          {/* 생성 이미지 탭 */}
          {activeTab === 'generations' && (
            <GenerationManagement
              key="generations"
              generations={generations}
              stats={stats}
              onGenerationDelete={handleGenerationDelete}
              onShowToast={showToast}
            />
          )}

          {/* 통계 탭 */}
          {activeTab === 'stats' && (
            <AdminStats
              key="stats"
              stats={stats}
            />
          )}
        </AnimatePresence>
      )}

      {/* 토스트 알림 */}
      <ToastContainer
        toasts={toasts}
        onClose={removeToast}
        position="top"
      />
    </AdminLayout>
  );
}