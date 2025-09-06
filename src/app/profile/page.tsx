"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { MobileLayout } from "@/components/layout";
import { Button, Modal, LoadingSpinner, ToastContainer, Input } from "@/components/ui";
import { AddressSearch } from "@/components/forms/AddressSearch";
import { useAuth } from "@/providers";
import { getUserGenerations } from "@/lib/firestore";
import { createOrder, getUserOrders, updateShippingInfo, getOrderStats } from "@/lib/orderService";
import { GenerationHistory, Toast } from "@/types";
import { ANIMATION_CONFIG } from "@/lib/constants";
import { generateId, formatDate } from "@/lib/utils";

export default function ProfilePage() {
  const { user, userProfile, logout } = useAuth();
  
  // 탭 변경 핸들러
  const handleTabChange = (tabId: string) => {
    if (tabId === 'home') {
      window.location.href = '/';
    } else if (tabId === 'create') {
      window.location.href = '/create';
    } else if (tabId === 'gallery') {
      window.location.href = '/gallery';
    } else if (tabId === 'profile') {
      // 현재 페이지
    }
  };

  const [activeTab, setActiveTab] = useState<'shipping' | 'orders' | 'history'>('shipping');
  const [loading, setLoading] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [shippingInfo, setShippingInfo] = useState({
    name: userProfile?.displayName || '',
    phone: '',
    zipCode: '',
    address: '',
    detailAddress: '',
    visitDate: '',
    specialRequests: ''
  });
  const [generations, setGenerations] = useState<GenerationHistory[]>([]);
  const [orderHistory, setOrderHistory] = useState<any[]>([]);
  const [selectedGeneration, setSelectedGeneration] = useState<GenerationHistory | null>(null);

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
    if (user) {
      loadUserData();
    }
  }, [user]);

  const loadUserData = async () => {
    if (!user) return;

    try {
      setLoading(true);
      const [userGenerations, userOrders] = await Promise.all([
        getUserGenerations(user.uid),
        getUserOrders(user.uid)
      ]);

      setGenerations(userGenerations);
      setOrderHistory(userOrders);
    } catch (error) {
      console.error('Error loading user data:', error);
      showToast('error', '데이터 로드 실패', '다시 시도해주세요.');
    } finally {
      setLoading(false);
    }
  };

  // 배송 정보 저장
  const handleSaveShipping = async () => {
    if (!user) return;

    // 필수 필드 검증
    if (!shippingInfo.name || !shippingInfo.phone || !shippingInfo.address || !shippingInfo.visitDate) {
      showToast('error', '필수 정보를 입력해주세요', '이름, 전화번호, 주소, 매장 방문일은 필수입니다.');
      return;
    }

    try {
      setLoading(true);
      await updateShippingInfo(user.uid, {
        zipCode: shippingInfo.zipCode,
        address: shippingInfo.address,
        detailAddress: shippingInfo.detailAddress,
        visitDate: shippingInfo.visitDate,
        specialRequests: shippingInfo.specialRequests
      });

      showToast('success', '배송 정보가 저장되었습니다!');
    } catch (error) {
      showToast('error', '저장 실패', '다시 시도해주세요.');
    } finally {
      setLoading(false);
    }
  };

  // 피규어 주문하기
  const handleOrderFigure = async (generationId: string, figureImage: string) => {
    if (!user || !shippingInfo.name || !shippingInfo.address) {
      showToast('error', '배송 정보를 먼저 입력해주세요');
      setActiveTab('shipping');
      return;
    }

    try {
      setLoading(true);
      
      const orderId = await createOrder({
        userId: user.uid,
        customerInfo: {
          name: shippingInfo.name,
          phone: shippingInfo.phone,
          email: user.email || ''
        },
        shippingInfo: {
          zipCode: shippingInfo.zipCode,
          address: shippingInfo.address,
          detailAddress: shippingInfo.detailAddress,
          visitDate: shippingInfo.visitDate,
          specialRequests: shippingInfo.specialRequests
        },
        figureInfo: {
          generationId,
          figureImage,
          customPrompt: generations.find(g => g.id === generationId)?.metadata?.customPrompt
        },
        orderStatus: 'pending',
        totalAmount: 89000 // 기본 가격 (89,000원)
      });

      showToast('success', '주문이 완료되었습니다!', `주문번호: ${orderId.slice(0, 8)}`);
      setActiveTab('orders');
      await loadUserData(); // 주문 내역 새로고침
    } catch (error) {
      showToast('error', '주문 실패', '다시 시도해주세요.');
    } finally {
      setLoading(false);
    }
  };

  // 로그아웃
  const handleLogout = async () => {
    try {
      await logout();
      showToast('success', '로그아웃되었습니다.');
    } catch (error) {
      showToast('error', '로그아웃 실패');
    }
  };

  if (!user) {
    return (
      <MobileLayout currentTab="profile" onTabChange={handleTabChange}>
        <div className="flex items-center justify-center min-h-screen p-4">
          <div className="text-center">
            <h2 className="text-xl font-bold text-foreground mb-4">
              로그인이 필요합니다
            </h2>
            <Button onClick={() => window.location.href = '/'} variant="primary">
              홈으로 돌아가기
            </Button>
          </div>
        </div>
      </MobileLayout>
    );
  }

  return (
    <MobileLayout currentTab="profile" onTabChange={handleTabChange}>
      <div className="p-4 pb-20">
        {/* 간소화된 프로필 헤더 */}
        <motion.div
          className="mb-6"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={ANIMATION_CONFIG.spring.smooth}
        >
          <div className="flex items-center gap-3 p-4 bg-background/50 border border-border rounded-xl">
            <div className="w-12 h-12 bg-gradient-to-br from-primary to-secondary rounded-xl flex items-center justify-center">
              {userProfile?.photoURL ? (
                <Image
                  src={userProfile.photoURL}
                  alt="프로필"
                  width={48}
                  height={48}
                  className="rounded-xl"
                />
              ) : (
                <span className="text-lg text-white">👤</span>
              )}
            </div>
            
            <div className="flex-1">
              <h1 className="font-bold text-foreground">
                {userProfile?.displayName || '익명 사용자'}
              </h1>
              <p className="text-xs text-muted-foreground">
                피규어 커스텀 주문 시스템
              </p>
            </div>
          </div>
        </motion.div>

        {/* 탭 메뉴 */}
        <motion.div
          className="flex bg-muted/30 rounded-lg p-1 mb-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <button
            onClick={() => setActiveTab('shipping')}
            className={`flex-1 py-2 px-4 text-sm font-medium rounded-md transition-all duration-200 ${
              activeTab === 'shipping' 
                ? 'bg-primary text-white shadow-md' 
                : 'text-foreground hover:bg-background/50'
            }`}
          >
            📦 배송 접수
          </button>
          <button
            onClick={() => setActiveTab('orders')}
            className={`flex-1 py-2 px-4 text-sm font-medium rounded-md transition-all duration-200 ${
              activeTab === 'orders' 
                ? 'bg-primary text-white shadow-md' 
                : 'text-foreground hover:bg-background/50'
            }`}
          >
            🛒 주문 내역
          </button>
        </motion.div>

        {/* 탭 콘텐츠 */}
        <AnimatePresence mode="wait">
          {activeTab === 'orders' && (
            <motion.div
              key="orders"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={ANIMATION_CONFIG.spring.smooth}
            >
              <div className="space-y-4">
                <h2 className="text-lg font-bold text-foreground mb-4">주문 내역</h2>
                
                {orderHistory.length === 0 ? (
                  <div className="text-center py-8">
                    <div className="text-4xl mb-4">📦</div>
                    <h3 className="font-semibold text-foreground mb-2">주문 내역이 없습니다</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      마음에 드는 피규어를 주문해보세요!
                    </p>
                    <Button onClick={() => setActiveTab('history')} variant="primary" size="sm">
                      내 피규어 보기
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {orderHistory.map((order, index) => (
                      <div key={order.id} className="p-4 bg-background/50 border border-border rounded-xl">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 relative rounded-lg overflow-hidden border border-border">
                            <Image
                              src={order.figureInfo?.figureImage || '/demo/placeholder.svg'}
                              alt="주문 피규어"
                              fill
                              className="object-cover"
                              sizes="48px"
                            />
                          </div>
                          
                          <div className="flex-1">
                            <div className="flex items-center justify-between mb-1">
                              <h3 className="font-semibold text-foreground text-sm">
                                네도로이드 피규어
                              </h3>
                              <span className={`text-xs px-2 py-1 rounded-md ${
                                order.orderStatus === 'pending' ? 'bg-warning/20 text-warning' :
                                order.orderStatus === 'confirmed' ? 'bg-info/20 text-info' :
                                order.orderStatus === 'manufacturing' ? 'bg-primary/20 text-primary' :
                                order.orderStatus === 'shipping' ? 'bg-secondary/20 text-secondary' :
                                'bg-success/20 text-success'
                              }`}>
                                {order.orderStatus === 'pending' && '주문접수'}
                                {order.orderStatus === 'confirmed' && '주문확인'}
                                {order.orderStatus === 'manufacturing' && '제작중'}
                                {order.orderStatus === 'shipping' && '배송중'}
                                {order.orderStatus === 'delivered' && '배송완료'}
                              </span>
                            </div>
                            
                            <p className="text-xs text-muted-foreground mb-1">
                              주문일: {formatDate(order.orderDate, 'short')}
                            </p>
                            
                            <p className="text-sm font-medium text-foreground">
                              {order.totalAmount.toLocaleString()}원
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {activeTab === 'shipping' && (
            <motion.div
              key="shipping"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={ANIMATION_CONFIG.spring.smooth}
            >
              <div className="space-y-6">
                <h2 className="text-lg font-bold text-foreground">배송 정보</h2>

                {/* 고객 정보 */}
                <div className="space-y-4">
                  <h3 className="font-semibold text-foreground">고객 정보</h3>
                  
                  <Input
                    label="이름 *"
                    value={shippingInfo.name}
                    onChange={(e) => setShippingInfo(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="받는 분 성함"
                    required
                  />

                  <Input
                    label="연락처 *"
                    value={shippingInfo.phone}
                    onChange={(e) => setShippingInfo(prev => ({ ...prev, phone: e.target.value }))}
                    placeholder="010-1234-5678"
                    type="tel"
                    required
                  />
                </div>

                {/* 주소 정보 */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-foreground">배송 주소</h3>
                    <AddressSearch
                      onAddressSelect={(addr) => {
                        setShippingInfo(prev => ({
                          ...prev,
                          zipCode: addr.zipCode,
                          address: addr.address
                        }));
                        showToast('success', '주소가 선택되었습니다');
                      }}
                    />
                  </div>

                  {shippingInfo.address && (
                    <div className="p-3 bg-success/10 border border-success/20 rounded-xl">
                      <div className="text-sm text-success">
                        <p className="font-medium">[{shippingInfo.zipCode}]</p>
                        <p>{shippingInfo.address}</p>
                      </div>
                    </div>
                  )}

                  <Input
                    label="상세 주소"
                    value={shippingInfo.detailAddress}
                    onChange={(e) => setShippingInfo(prev => ({ ...prev, detailAddress: e.target.value }))}
                    placeholder="상세 주소 (동/호수 등)"
                  />
                </div>

                {/* 매장 방문 정보 */}
                <div className="space-y-4">
                  <h3 className="font-semibold text-foreground">매장 방문 정보</h3>
                  
                  <Input
                    label="매장 방문일 *"
                    value={shippingInfo.visitDate}
                    onChange={(e) => setShippingInfo(prev => ({ ...prev, visitDate: e.target.value }))}
                    type="date"
                    helperText="매장에서 모델링을 진행한 날짜를 선택해주세요"
                    required
                  />

                  <div className="p-4 bg-primary/10 border border-primary/20 rounded-xl">
                    <div className="flex items-start gap-3">
                      <span className="text-primary text-2xl">🏪</span>
                      <div className="text-sm text-primary">
                        <p className="font-bold mb-2">FiguresAI 오프라인 매장</p>
                        <div className="space-y-1 text-xs">
                          <p>📍 서울특별시 강남구 테헤란로 427, 3층</p>
                          <p>🕐 평일 10:00-19:00, 주말 11:00-18:00</p>
                          <p>📞 02-1234-5678</p>
                          <p className="mt-2 font-medium">💡 현장 모델링 → 맞춤 제작 → 배송</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 특별 요청사항 */}
                <div>
                  <label className="block font-semibold text-foreground mb-2">
                    특별 요청사항
                  </label>
                  <textarea
                    value={shippingInfo.specialRequests}
                    onChange={(e) => setShippingInfo(prev => ({ ...prev, specialRequests: e.target.value }))}
                    placeholder="배송 시 주의사항이나 요청사항을 입력해주세요"
                    className="w-full p-3 border border-border rounded-xl bg-background text-foreground placeholder:text-muted-foreground resize-none focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary"
                    rows={3}
                    maxLength={200}
                  />
                  <div className="text-xs text-muted-foreground mt-1">
                    {shippingInfo.specialRequests.length}/200자
                  </div>
                </div>

                {/* 저장 버튼 */}
                <Button
                  onClick={handleSaveShipping}
                  variant="primary"
                  size="lg"
                  fullWidth
                  loading={loading}
                  className="font-semibold"
                >
                  💾 배송 정보 저장
                </Button>
              </div>
            </motion.div>
          )}

        </AnimatePresence>

        {/* 피규어 상세 모달 */}
        <Modal
          isOpen={!!selectedGeneration}
          onClose={() => setSelectedGeneration(null)}
          title="피규어 주문"
          size="lg"
        >
          {selectedGeneration && (
            <div className="space-y-4">
              {/* 이미지 */}
              <div className="aspect-square relative rounded-xl overflow-hidden border border-border">
                <Image
                  src={selectedGeneration.generatedImages[0] || '/demo/placeholder.svg'}
                  alt="주문할 피규어"
                  fill
                  className="object-cover"
                  sizes="(max-width: 380px) 100vw, 380px"
                />
              </div>

              {/* 주문 정보 */}
              <div className="space-y-3">
                <div className="p-4 bg-primary/10 border border-primary/20 rounded-xl">
                  <h3 className="font-semibold text-primary mb-2">💰 주문 정보</h3>
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span>네도로이드 피규어 (맞춤 제작)</span>
                      <span className="font-semibold">89,000원</span>
                    </div>
                    <div className="flex justify-between">
                      <span>배송비</span>
                      <span>무료</span>
                    </div>
                    <div className="border-t border-primary/20 pt-2 mt-2">
                      <div className="flex justify-between font-bold">
                        <span>총 결제금액</span>
                        <span className="text-primary">89,000원</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="text-xs text-muted-foreground space-y-1">
                  <p>• 제작 기간: 7-14일 소요</p>
                  <p>• 고품질 PVC/ABS 소재 사용</p>
                  <p>• 1.5헤드 비율의 정교한 네도로이드</p>
                  <p>• 생성일: {formatDate(selectedGeneration.createdAt)}</p>
                </div>
              </div>

              {/* 주문 버튼 */}
              <div className="flex gap-2 pt-4">
                <Button
                  onClick={() => {
                    setSelectedGeneration(null);
                    handleOrderFigure(selectedGeneration.id, selectedGeneration.generatedImages[0]);
                  }}
                  variant="primary"
                  size="lg"
                  fullWidth
                  loading={loading}
                  className="font-bold"
                >
                  🛒 89,000원 주문하기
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