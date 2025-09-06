"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import { Button, Modal, Input } from "@/components/ui";
import { useAuth } from "@/providers";
import { 
  updateOrderStatus,
  getOrderStatusText,
  getOrderStatusColor
} from "@/lib/firestore";
import { OrderStatus, Toast } from "@/types";
import { AdminOrder, OrderStats } from "@/types/admin";
import { formatDate } from "@/lib/utils";

interface OrderManagementProps {
  orders: AdminOrder[];
  orderStats: OrderStats;
  onOrderUpdate: (orderId: string, newStatus: OrderStatus, note?: string) => void;
  onShowToast: (type: Toast['type'], title: string, message?: string) => void;
}

export function OrderManagement({ 
  orders, 
  orderStats, 
  onOrderUpdate, 
  onShowToast 
}: OrderManagementProps) {
  const { user } = useAuth();
  
  // 상태 관리
  const [filteredOrders, setFilteredOrders] = useState<AdminOrder[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<AdminOrder | null>(null);
  const [showStatusModal, setShowStatusModal] = useState<string | null>(null);
  const [newStatus, setNewStatus] = useState<OrderStatus>('payment_pending');
  const [statusNote, setStatusNote] = useState('');

  // 주문 필터링
  useEffect(() => {
    let filtered = [...orders];

    if (searchTerm) {
      filtered = filtered.filter(order => 
        order.userEmail?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.userName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.orderNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.shippingInfo?.recipientName?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredOrders(filtered);
  }, [orders, searchTerm]);

  // 주문 상태 업데이트
  const handleStatusUpdate = async () => {
    if (!showStatusModal) return;
    
    try {
      await updateOrderStatus(showStatusModal, newStatus, statusNote, user?.uid);
      onOrderUpdate(showStatusModal, newStatus, statusNote);
      
      setShowStatusModal(null);
      setStatusNote('');
      onShowToast('success', '주문 상태가 업데이트되었습니다.');
    } catch {
      onShowToast('error', '상태 업데이트 실패', '다시 시도해주세요.');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
    >
      {/* 주문 통계 카드 */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-blue-100 rounded-md flex items-center justify-center">
                <span className="text-blue-600 text-sm">📦</span>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">총 주문</p>
              <p className="text-2xl font-semibold text-gray-900">{orderStats.totalOrders}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-yellow-100 rounded-md flex items-center justify-center">
                <span className="text-yellow-600 text-sm">⏳</span>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">처리 중</p>
              <p className="text-2xl font-semibold text-gray-900">{orderStats.pendingOrders}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-green-100 rounded-md flex items-center justify-center">
                <span className="text-green-600 text-sm">✅</span>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">완료</p>
              <p className="text-2xl font-semibold text-gray-900">{orderStats.completedOrders}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-purple-100 rounded-md flex items-center justify-center">
                <span className="text-purple-600 text-sm">📅</span>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">오늘 주문</p>
              <p className="text-2xl font-semibold text-gray-900">{orderStats.todayOrders}</p>
            </div>
          </div>
        </div>
      </div>

      {/* 검색 */}
      <div className="mb-6">
        <Input
          placeholder="주문번호, 사용자 이름, 이메일, 수령자명으로 검색..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          }
          className="max-w-md"
        />
      </div>

      {/* 주문 목록 */}
      <div className="bg-white shadow-sm rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">
            주문 목록 ({filteredOrders.length})
          </h3>
        </div>
        
        {filteredOrders.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-4xl mb-4">📭</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">주문이 없습니다</h3>
            <p className="text-gray-500">아직 주문된 피규어가 없습니다.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {filteredOrders.map((order) => (
              <div key={order.id} className="p-6 hover:bg-gray-50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    {/* 피규어 이미지 */}
                    <div className="w-16 h-16 bg-gray-100 rounded-lg overflow-hidden">
                      {order.generationData?.generatedImages?.[0] ? (
                        <Image
                          src={order.generationData.generatedImages[0]}
                          alt="피규어"
                          width={64}
                          height={64}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400">
                          <span className="text-2xl">🎭</span>
                        </div>
                      )}
                    </div>
                    
                    <div>
                      <div className="flex items-center space-x-2">
                        <h4 className="text-sm font-medium text-gray-900">
                          {order.orderNumber}
                        </h4>
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getOrderStatusColor(order.status)}`}>
                          {getOrderStatusText(order.status)}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600">
                        {order.userName} ({order.userEmail})
                      </p>
                      <p className="text-sm text-gray-500">
                        수령자: {order.shippingInfo?.recipientName} | 
                        {order.shippingInfo?.address?.city} {order.shippingInfo?.address?.district}
                      </p>
                      <p className="text-xs text-gray-400">
                        주문일: {formatDate(order.orderDate)}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Button
                      onClick={() => setSelectedOrder(order)}
                      variant="outline"
                      size="sm"
                    >
                      상세보기
                    </Button>
                    <Button
                      onClick={() => {
                        setShowStatusModal(order.id);
                        setNewStatus(order.status);
                      }}
                      variant="primary"
                      size="sm"
                    >
                      상태변경
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 주문 상세 모달 */}
      <Modal
        isOpen={!!selectedOrder}
        onClose={() => setSelectedOrder(null)}
        title="주문 상세 정보"
        size="lg"
      >
        {selectedOrder && (
          <div className="space-y-6">
            {/* 주문 기본 정보 */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <h4 className="font-medium text-gray-900">주문 번호</h4>
                <p className="text-gray-600">{selectedOrder.orderNumber}</p>
              </div>
              <div>
                <h4 className="font-medium text-gray-900">상태</h4>
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getOrderStatusColor(selectedOrder.status)}`}>
                  {getOrderStatusText(selectedOrder.status)}
                </span>
              </div>
              <div>
                <h4 className="font-medium text-gray-900">주문자</h4>
                <p className="text-gray-600">{selectedOrder.userName}</p>
                <p className="text-sm text-gray-500">{selectedOrder.userEmail}</p>
              </div>
              <div>
                <h4 className="font-medium text-gray-900">주문일</h4>
                <p className="text-gray-600">{formatDate(selectedOrder.orderDate)}</p>
              </div>
            </div>

            {/* 배송 정보 */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-medium text-gray-900">배송 정보</h4>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium text-gray-700">수령자</p>
                    <p className="text-gray-900">{selectedOrder.shippingInfo?.recipientName}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-700">연락처</p>
                    <p className="text-gray-900">{selectedOrder.shippingInfo?.phoneNumber}</p>
                  </div>
                </div>
                <div className="mt-3">
                  <p className="text-sm font-medium text-gray-700">주소</p>
                  <p className="text-gray-900">
                    ({selectedOrder.shippingInfo?.address?.zipCode}) {' '}
                    {selectedOrder.shippingInfo?.address?.address1} {' '}
                    {selectedOrder.shippingInfo?.address?.address2}
                  </p>
                </div>
                {selectedOrder.shippingInfo?.deliveryDate && (
                  <div className="mt-3">
                    <p className="text-sm font-medium text-gray-700">희망 배송일</p>
                    <p className="text-gray-900">{formatDate(selectedOrder.shippingInfo.deliveryDate)}</p>
                  </div>
                )}
                {selectedOrder.shippingInfo?.visitTime && (
                  <div className="mt-3">
                    <p className="text-sm font-medium text-gray-700">방문 시간</p>
                    <p className="text-gray-900">{selectedOrder.shippingInfo.visitTime}</p>
                  </div>
                )}
              </div>
            </div>

            {/* 피규어 이미지 */}
            {selectedOrder.generationData?.generatedImages?.[0] && (
              <div>
                <h4 className="font-medium text-gray-900 mb-3">피규어 이미지</h4>
                <div className="w-32 h-32 bg-gray-100 rounded-lg overflow-hidden">
                  <Image
                    src={selectedOrder.generationData.generatedImages[0]}
                    alt="피규어"
                    width={128}
                    height={128}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* 주문 상태 변경 모달 */}
      <Modal
        isOpen={!!showStatusModal}
        onClose={() => setShowStatusModal(null)}
        title="주문 상태 변경"
        size="sm"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              새로운 상태
            </label>
            <select
              value={newStatus}
              onChange={(e) => setNewStatus(e.target.value as OrderStatus)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="payment_pending">결제 대기</option>
              <option value="payment_completed">결제 완료</option>
              <option value="production_ready">제작 준비</option>
              <option value="production_started">제작 시작</option>
              <option value="production_completed">제작 완료</option>
              <option value="shipping_ready">배송 접수</option>
              <option value="shipping_in_progress">배송 중</option>
              <option value="shipping_completed">배송 완료</option>
              <option value="delivered">전달 완료</option>
              <option value="cancelled">주문 취소</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              메모 (선택사항)
            </label>
            <textarea
              value={statusNote}
              onChange={(e) => setStatusNote(e.target.value)}
              placeholder="상태 변경 사유나 메모를 입력하세요..."
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows={3}
            />
          </div>
          
          <div className="flex space-x-3">
            <Button
              onClick={() => setShowStatusModal(null)}
              variant="outline"
              fullWidth
            >
              취소
            </Button>
            <Button
              onClick={handleStatusUpdate}
              variant="primary"
              fullWidth
            >
              상태 변경
            </Button>
          </div>
        </div>
      </Modal>
    </motion.div>
  );
}
