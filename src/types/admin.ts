// 관리자 페이지 전용 타입 정의

import { Order, OrderStatus, GenerationHistory } from "./index";

// 관리자용 확장 주문 타입
export interface AdminOrder extends Order {
  userEmail: string;
  userName: string;
  generationData?: {
    generatedImages: string[];
    style?: {
      name: string;
      description: string;
      category: string;
    };
  };
}

// 관리자용 확장 생성 히스토리 타입
export interface AdminGeneration extends GenerationHistory {
  userEmail: string;
  userName: string;
  isPublic?: boolean;
  downloadCount?: number;
  isFavorite?: boolean;
}

// 주문 통계 타입
export interface OrderStats {
  totalOrders: number;
  statusCounts: Record<OrderStatus, number>;
  todayOrders: number;
  pendingOrders: number;
  completedOrders: number;
}

// 생성 통계 타입
export interface GenerationStats {
  totalUsers: number;
  totalGenerations: number;
  todayGenerations: number;
  popularStyle: string;
}

// 관리자 탭 타입
export type AdminTabType = 'orders' | 'generations' | 'stats';

// 필터 및 정렬 타입
export type AdminFilterType = 'all' | 'today' | 'week' | 'month';
export type AdminSortType = 'newest' | 'oldest' | 'downloads' | 'user';

// 모달 상태 타입들
export interface OrderDetailModalState {
  isOpen: boolean;
  order: AdminOrder | null;
}

export interface GenerationDetailModalState {
  isOpen: boolean;
  generation: AdminGeneration | null;
}

export interface StatusUpdateModalState {
  isOpen: boolean;
  orderId: string | null;
  currentStatus: OrderStatus;
}

export interface DeleteConfirmModalState {
  isOpen: boolean;
  itemId: string | null;
  itemType: 'order' | 'generation';
}
