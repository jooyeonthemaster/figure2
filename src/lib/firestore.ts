import { 
  collection, 
  doc, 
  addDoc, 
  getDocs, 
  getDoc,
  query, 
  where, 
  orderBy, 
  limit,
  deleteDoc,
  updateDoc,
  serverTimestamp,
  Timestamp
} from "firebase/firestore";
import { db } from "./firebase";
import { GenerationHistory, UserProfile, Order, OrderStatus, ShippingInfo } from "@/types";
import { compressBase64Image } from "./utils";
import { fitToSquareBase64 } from "./storage";
// import { uploadImageToStorage } from "./storage"; // Firebase Storage 비활성화

// 생성 히스토리 저장 (이미지는 Storage에 저장)
export async function saveGenerationHistory(
  userId: string,
  originalImage: string,
  generatedImages: string[],
  style: any,
  metadata: any
): Promise<string> {
  try {
    console.log('💾 Saving generation history to Firestore...');
    
    // 1. 원본 이미지 처리 (메타데이터만 저장)
    const originalImageMeta = {
      hasImage: !!originalImage,
      size: originalImage.length,
      type: originalImage.includes('data:image/') ? 'base64' : 'url',
      timestamp: Date.now()
    };
    
    // 2. 생성된 이미지들 처리 (정사각형 패딩 + 압축 후 Firestore 저장)
    let generatedImageUrls: string[] = [];
    
    console.log(`💾 Processing ${generatedImages.length} images for Firestore storage...`);
    
    for (let i = 0; i < generatedImages.length; i++) {
      const image = generatedImages[i];
      const imageSize = image.length;
      
      console.log(`📊 Generated image ${i + 1} size: ${(imageSize / 1024).toFixed(2)}KB`);
      
      try {
        // 1) 정사각형 패딩해 우리 비율(size=1024)로 통일
        const squared = await fitToSquareBase64(image, 1024, '#ffffff', 0.92);
        // 2) 추가 압축 (목표: 950KB 이하)
        const compressedImage = await compressBase64Image(squared, 950, 0.82);
        const compressedSize = compressedImage.length;
        
        console.log(`🗜️ Image ${i + 1} compressed: ${(imageSize / 1024).toFixed(2)}KB → ${(compressedSize / 1024).toFixed(2)}KB`);
        
        // Firestore 필드 제한(~1MB) 안전권 950KB 수준으로 컷오프
        if (compressedSize <= 950000) {
          generatedImageUrls.push(compressedImage);
          console.log(`✅ Image ${i + 1} saved to Firestore after compression`);
        } else {
          console.log(`⚠️ Image ${i + 1} still too large after compression (${(compressedSize / 1024).toFixed(2)}KB > 950KB), skipping`);
        }
        
      } catch (error) {
        console.error(`❌ Failed to compress image ${i + 1}:`, error);
        
        // 실패 시 저장 스킵 (필드 한도 보호)
        console.log(`⚠️ Image ${i + 1} skipped due to compression failure`);
      }
    }

    // 다중 생성된 경우도 1장만 저장해 필드 한도 보호
    if (generatedImageUrls.length > 1) {
      generatedImageUrls = generatedImageUrls.slice(0, 1);
    }

    // 저장할 이미지가 없으면 에러
    if (generatedImageUrls.length === 0) {
      throw new Error('이미지가 너무 커서 저장할 수 없습니다. (1.5MB 초과)');
    }

    // 3. Firestore에 최적화된 데이터 저장
    const historyData = {
      userId,
      originalImageMeta, // 원본 이미지 메타데이터만
      generatedImages: generatedImageUrls, // Base64 데이터
      style,
      metadata,
      createdAt: serverTimestamp(),
      isPublic: false,
      isFavorite: false,
      tags: [style.category, style.name],
      downloadCount: 0,
      storageType: 'firestore_direct' // 저장 방식 구분
    };

    const docRef = await addDoc(collection(db, 'generations'), historyData);
    
    // 4. 사용자의 생성 카운트 업데이트
    const userRef = doc(db, 'users', userId);
    const userDoc = await getDoc(userRef);
    const currentCount = userDoc.data()?.generationCount || 0;
    
    await updateDoc(userRef, {
      generationCount: currentCount + 1,
      lastGenerationAt: serverTimestamp()
    });

    console.log('✅ Generation history saved successfully:', docRef.id);
    return docRef.id;
    
  } catch (error) {
    console.error('❌ Error saving generation history:', error);
    throw error;
  }
}

// 사용자별 생성 히스토리 조회
export async function getUserGenerations(
  userId: string, 
  limitCount: number = 20
): Promise<GenerationHistory[]> {
  try {
    // 인덱스 없이 작동하도록 간단한 쿼리 사용
    const q = query(
      collection(db, 'generations'),
      where('userId', '==', userId),
      limit(limitCount)
    );

    const querySnapshot = await getDocs(q);
    const generations: GenerationHistory[] = [];

    querySnapshot.forEach((doc) => {
      const data = doc.data();
      
      // 새로운 데이터 구조에서 이미지 추출 (Firebase Storage 우선)
      let generatedImages: string[] = [];
      
      if (data.generatedImages && Array.isArray(data.generatedImages)) {
        // 새로운 구조: Firebase Storage URLs 또는 Base64
        generatedImages = data.generatedImages.map((img: string) => {
          if (img.startsWith('https://')) {
            return img; // Firebase Storage URL
          } else if (img.startsWith('data:image/')) {
            return img; // Base64 with prefix
          } else if (img.length > 100) {
            return `data:image/png;base64,${img}`; // Base64 without prefix
          }
          return '/demo/placeholder.svg';
        }).filter(img => img !== '/demo/placeholder.svg');
      } else if (data.generatedImageData && Array.isArray(data.generatedImageData)) {
        // 기존 구조 호환성
        generatedImages = data.generatedImageData.map((item: any) => {
          if (item.type === 'image_data' && item.data) {
            const imageData = item.data;
            if (imageData.startsWith('data:image/')) {
              return imageData;
            } else {
              return `data:image/png;base64,${imageData}`;
            }
          }
          return '/demo/placeholder.svg';
        }).filter(img => img !== '/demo/placeholder.svg');
      } else {
        // 레거시 구조
        generatedImages = data.generatedImageUrls || [];
      }
      
      console.log(`📊 User generation loaded: ${generatedImages.length} images, first image type:`, 
        generatedImages[0]?.startsWith('data:image/') ? 'Base64' : 
        generatedImages[0]?.startsWith('/demo/') ? 'Placeholder' : 'URL');
      
      // 유효한 이미지가 없으면 이 생성 기록을 제외
      if (generatedImages.length === 0) {
        console.log(`⚠️ No valid images found for generation ${doc.id}, skipping`);
        return;
      }
      
      generations.push({
        id: doc.id,
        userId: data.userId,
        originalImage: '/demo/placeholder.svg', // 원본은 표시하지 않음
        generatedImages: generatedImages,
        style: data.style,
        createdAt: data.createdAt.toDate(),
        metadata: data.metadata
      });
    });

    // 클라이언트 사이드에서 정렬 (createdAt 기준 내림차순)
    generations.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

    return generations;
  } catch (error) {
    console.error('❌ Error fetching user generations:', error);
    return [];
  }
}

// 전체 생성 히스토리 조회 (관리자용)
export async function getAllGenerations(limitCount: number = 50): Promise<(GenerationHistory & { 
  userEmail?: string;
  userName?: string;
  isPublic?: boolean;
  downloadCount?: number;
})[]> {
  try {
    // 간단한 쿼리로 변경 (인덱스 없이 작동)
    const q = query(
      collection(db, 'generations'),
      limit(limitCount)
    );

    const querySnapshot = await getDocs(q);
    const generations: any[] = [];

    for (const docSnap of querySnapshot.docs) {
      const data = docSnap.data();
      
      // 사용자 정보 가져오기
      const userDoc = await getDoc(doc(db, 'users', data.userId));
      const userData = userDoc.data();

      // 관리자용 이미지 데이터 추출 (Firebase Storage 우선)
      let adminGeneratedImages: string[] = [];
      
      if (data.generatedImages && Array.isArray(data.generatedImages)) {
        // 새로운 구조: Firebase Storage URLs 또는 Base64
        adminGeneratedImages = data.generatedImages.map((img: string) => {
          if (img.startsWith('https://')) {
            return img; // Firebase Storage URL
          } else if (img.startsWith('data:image/')) {
            return img; // Base64 with prefix
          } else if (img.length > 100) {
            return `data:image/png;base64,${img}`; // Base64 without prefix
          }
          return '/demo/placeholder.svg';
        }).filter(img => img !== '/demo/placeholder.svg');
      } else if (data.generatedImageData && Array.isArray(data.generatedImageData)) {
        // 기존 구조 호환성
        adminGeneratedImages = data.generatedImageData.map((item: any) => {
          if (item.type === 'image_data' && item.data) {
            const imageData = item.data;
            if (imageData.startsWith('data:image/')) {
              return imageData;
            } else {
              return `data:image/png;base64,${imageData}`;
            }
          }
          return '/demo/placeholder.svg';
        }).filter(img => img !== '/demo/placeholder.svg');
      } else {
        // 레거시 구조
        adminGeneratedImages = data.generatedImageUrls || [];
      }

      // 유효한 이미지가 있는 경우에만 추가
      if (adminGeneratedImages.length > 0) {
        console.log(`📊 Admin generation loaded: ${adminGeneratedImages.length} images for user ${userData?.displayName || '익명'}`);
        
        generations.push({
          id: docSnap.id,
          userId: data.userId,
          originalImage: '/demo/placeholder.svg', // 원본은 표시하지 않음
          generatedImages: adminGeneratedImages,
          style: data.style,
          createdAt: data.createdAt.toDate(),
          metadata: data.metadata,
          userEmail: userData?.email || '알 수 없음',
          userName: userData?.displayName || '익명 사용자',
          isPublic: data.isPublic || false,
          downloadCount: data.downloadCount || 0
        });
      } else {
        console.log(`⚠️ Skipping generation ${docSnap.id} - no valid images`);
      }
    }

    // 클라이언트 사이드에서 정렬 (createdAt 기준 내림차순)
    generations.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

    return generations;
  } catch (error) {
    console.error('❌ Error fetching all generations:', error);
    return [];
  }
}

// 즐겨찾기 토글
export async function toggleFavorite(generationId: string, isFavorite: boolean): Promise<void> {
  try {
    const docRef = doc(db, 'generations', generationId);
    await updateDoc(docRef, {
      isFavorite,
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    console.error('❌ Error toggling favorite:', error);
    throw error;
  }
}

// 생성 기록 삭제
export async function deleteGeneration(generationId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'generations', generationId));
    console.log('✅ Generation deleted:', generationId);
  } catch (error) {
    console.error('❌ Error deleting generation:', error);
    throw error;
  }
}

// 다운로드 카운트 증가
export async function incrementDownloadCount(generationId: string): Promise<void> {
  try {
    const docRef = doc(db, 'generations', generationId);
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      const currentCount = docSnap.data().downloadCount || 0;
      await updateDoc(docRef, {
        downloadCount: currentCount + 1,
        lastDownloadAt: serverTimestamp()
      });
    }
  } catch (error) {
    console.error('❌ Error incrementing download count:', error);
  }
}

// 사용자 통계 조회
export async function getUserStats(userId: string): Promise<{
  totalGenerations: number;
  favoriteCount: number;
  totalDownloads: number;
  mostUsedStyle: string;
}> {
  try {
    const q = query(
      collection(db, 'generations'),
      where('userId', '==', userId)
    );

    const querySnapshot = await getDocs(q);
    let totalGenerations = 0;
    let favoriteCount = 0;
    let totalDownloads = 0;
    const styleCount: Record<string, number> = {};

    querySnapshot.forEach((doc) => {
      const data = doc.data();
      totalGenerations++;
      
      if (data.isFavorite) favoriteCount++;
      totalDownloads += data.downloadCount || 0;
      
      const styleName = data.style?.name || 'Unknown';
      styleCount[styleName] = (styleCount[styleName] || 0) + 1;
    });

    const mostUsedStyle = Object.keys(styleCount).reduce((a, b) => 
      styleCount[a] > styleCount[b] ? a : b, 'None'
    );

    return {
      totalGenerations,
      favoriteCount,
      totalDownloads,
      mostUsedStyle
    };
  } catch (error) {
    console.error('❌ Error fetching user stats:', error);
    return {
      totalGenerations: 0,
      favoriteCount: 0,
      totalDownloads: 0,
      mostUsedStyle: 'None'
    };
  }
}

// 관리자 통계 조회
export async function getAdminStats(): Promise<{
  totalUsers: number;
  totalGenerations: number;
  todayGenerations: number;
  popularStyle: string;
}> {
  try {
    // 전체 사용자 수
    const usersSnapshot = await getDocs(collection(db, 'users'));
    const totalUsers = usersSnapshot.size;

    // 전체 생성 수
    const generationsSnapshot = await getDocs(collection(db, 'generations'));
    const totalGenerations = generationsSnapshot.size;

    // 오늘 생성 수 (클라이언트 사이드에서 계산)
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    let todayGenerations = 0;
    
    generationsSnapshot.forEach((doc) => {
      const data = doc.data();
      if (data.createdAt && data.createdAt.toDate() >= today) {
        todayGenerations++;
      }
    });

    // 인기 스타일 계산
    const styleCount: Record<string, number> = {};
    generationsSnapshot.forEach((doc) => {
      const data = doc.data();
      const styleName = data.style?.name || 'Unknown';
      styleCount[styleName] = (styleCount[styleName] || 0) + 1;
    });

    const popularStyle = Object.keys(styleCount).reduce((a, b) => 
      styleCount[a] > styleCount[b] ? a : b, 'None'
    );

    return {
      totalUsers,
      totalGenerations,
      todayGenerations,
      popularStyle
    };
  } catch (error) {
    console.error('❌ Error fetching admin stats:', error);
    return {
      totalUsers: 0,
      totalGenerations: 0,
      todayGenerations: 0,
      popularStyle: 'None'
    };
  }
}

// ============ 주문 관리 함수들 ============

// 주문 생성
export async function createOrder(
  userId: string,
  generationId: string,
  shippingInfo: ShippingInfo,
  figureType: 'standard' | 'premium' | 'custom' = 'standard',
  figureSize: 'small' | 'medium' | 'large' = 'medium',
  quantity: number = 1,
  totalAmount: number = 50000
): Promise<string> {
  try {
    const orderNumber = `FIG-${Date.now()}-${Math.random().toString(36).substr(2, 4).toUpperCase()}`;
    
    const orderData: Omit<Order, 'id'> = {
      userId,
      generationId,
      orderNumber,
      status: 'payment_pending',
      shippingInfo,
      figureType,
      figureSize,
      quantity,
      totalAmount,
      orderDate: new Date(),
      statusHistory: [{
        status: 'payment_pending',
        timestamp: new Date(),
        note: '주문이 생성되었습니다.',
        updatedBy: 'system'
      }],
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const docRef = await addDoc(collection(db, 'orders'), {
      ...orderData,
      orderDate: serverTimestamp(),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      statusHistory: [{
        status: 'payment_pending',
        timestamp: serverTimestamp(),
        note: '주문이 생성되었습니다.',
        updatedBy: 'system'
      }]
    });

    console.log('✅ Order created successfully:', docRef.id);
    return docRef.id;
  } catch (error) {
    console.error('❌ Error creating order:', error);
    throw error;
  }
}

// 모든 주문 조회 (관리자용)
export async function getAllOrders(limitCount: number = 100): Promise<(Order & {
  userEmail?: string;
  userName?: string;
  generationData?: any;
})[]> {
  try {
    const q = query(
      collection(db, 'orders'),
      orderBy('createdAt', 'desc'),
      limit(limitCount)
    );

    const querySnapshot = await getDocs(q);
    const orders: any[] = [];

    for (const docSnap of querySnapshot.docs) {
      const data = docSnap.data();
      
      // 사용자 정보 가져오기
      const userDoc = await getDoc(doc(db, 'users', data.userId));
      const userData = userDoc.data();

      // 생성 정보 가져오기
      let generationData = null;
      if (data.generationId) {
        try {
          const generationDoc = await getDoc(doc(db, 'generations', data.generationId));
          if (generationDoc.exists()) {
            generationData = generationDoc.data();
          }
        } catch (error) {
          console.warn('Generation data not found:', data.generationId);
        }
      }

      orders.push({
        id: docSnap.id,
        ...data,
        // Timestamp를 Date로 변환
        orderDate: data.orderDate?.toDate() || new Date(),
        expectedDeliveryDate: data.expectedDeliveryDate?.toDate() || null,
        actualDeliveryDate: data.actualDeliveryDate?.toDate() || null,
        shippingInfo: {
          ...data.shippingInfo,
          deliveryDate: data.shippingInfo?.deliveryDate?.toDate() || null
        },
        statusHistory: data.statusHistory?.map((h: any) => ({
          ...h,
          timestamp: h.timestamp?.toDate() || new Date()
        })) || [],
        createdAt: data.createdAt?.toDate() || new Date(),
        updatedAt: data.updatedAt?.toDate() || new Date(),
        // 추가 정보
        userEmail: userData?.email || '알 수 없음',
        userName: userData?.displayName || '익명 사용자',
        generationData
      });
    }

    return orders;
  } catch (error) {
    console.error('❌ Error fetching all orders:', error);
    return [];
  }
}

// 주문 상태 업데이트
export async function updateOrderStatus(
  orderId: string,
  newStatus: OrderStatus,
  note?: string,
  updatedBy?: string
): Promise<void> {
  try {
    const orderRef = doc(db, 'orders', orderId);
    const orderDoc = await getDoc(orderRef);
    
    if (!orderDoc.exists()) {
      throw new Error('주문을 찾을 수 없습니다.');
    }

    const currentData = orderDoc.data();
    const newStatusHistoryItem = {
      status: newStatus,
      timestamp: serverTimestamp(),
      note: note || `상태가 ${getOrderStatusText(newStatus)}로 변경되었습니다.`,
      updatedBy: updatedBy || 'admin'
    };

    await updateDoc(orderRef, {
      status: newStatus,
      statusHistory: [...(currentData.statusHistory || []), newStatusHistoryItem],
      updatedAt: serverTimestamp()
    });

    console.log('✅ Order status updated:', orderId, newStatus);
  } catch (error) {
    console.error('❌ Error updating order status:', error);
    throw error;
  }
}

// 배송 정보 업데이트
export async function updateShippingInfo(
  orderId: string,
  shippingInfo: Partial<ShippingInfo>
): Promise<void> {
  try {
    const orderRef = doc(db, 'orders', orderId);
    const orderDoc = await getDoc(orderRef);
    
    if (!orderDoc.exists()) {
      throw new Error('주문을 찾을 수 없습니다.');
    }

    const currentData = orderDoc.data();
    const updatedShippingInfo = {
      ...currentData.shippingInfo,
      ...shippingInfo,
      deliveryDate: shippingInfo.deliveryDate ? serverTimestamp() : currentData.shippingInfo?.deliveryDate
    };

    await updateDoc(orderRef, {
      shippingInfo: updatedShippingInfo,
      updatedAt: serverTimestamp()
    });

    console.log('✅ Shipping info updated:', orderId);
  } catch (error) {
    console.error('❌ Error updating shipping info:', error);
    throw error;
  }
}

// 관리자 메모 업데이트
export async function updateAdminNotes(
  orderId: string,
  adminNotes: string
): Promise<void> {
  try {
    const orderRef = doc(db, 'orders', orderId);
    
    await updateDoc(orderRef, {
      adminNotes,
      updatedAt: serverTimestamp()
    });

    console.log('✅ Admin notes updated:', orderId);
  } catch (error) {
    console.error('❌ Error updating admin notes:', error);
    throw error;
  }
}

// 주문 삭제 (관리자)
export async function deleteOrder(orderId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'orders', orderId));
    console.log('✅ Order deleted:', orderId);
  } catch (error) {
    console.error('❌ Error deleting order:', error);
    throw error;
  }
}

// 주문 상태별 통계
export async function getOrderStats(): Promise<{
  totalOrders: number;
  statusCounts: Record<OrderStatus, number>;
  todayOrders: number;
  pendingOrders: number;
  completedOrders: number;
}> {
  try {
    const ordersSnapshot = await getDocs(collection(db, 'orders'));
    
    const stats = {
      totalOrders: ordersSnapshot.size,
      statusCounts: {} as Record<OrderStatus, number>,
      todayOrders: 0,
      pendingOrders: 0,
      completedOrders: 0
    };

    // 모든 상태 초기화
    const allStatuses: OrderStatus[] = [
      'payment_pending', 'payment_completed', 'production_ready', 
      'production_started', 'production_completed', 'shipping_ready',
      'shipping_in_progress', 'shipping_completed', 'delivered', 'cancelled'
    ];
    
    allStatuses.forEach(status => {
      stats.statusCounts[status] = 0;
    });

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    ordersSnapshot.forEach((doc) => {
      const data = doc.data();
      const status = data.status as OrderStatus;
      
      // 상태별 카운트
      if (stats.statusCounts[status] !== undefined) {
        stats.statusCounts[status]++;
      }

      // 오늘 주문
      if (data.createdAt && data.createdAt.toDate() >= today) {
        stats.todayOrders++;
      }

      // 대기중인 주문 (결제 완료 ~ 배송 시작 전)
      if (['payment_completed', 'production_ready', 'production_started', 'production_completed', 'shipping_ready'].includes(status)) {
        stats.pendingOrders++;
      }

      // 완료된 주문
      if (['delivered'].includes(status)) {
        stats.completedOrders++;
      }
    });

    return stats;
  } catch (error) {
    console.error('❌ Error fetching order stats:', error);
    return {
      totalOrders: 0,
      statusCounts: {} as Record<OrderStatus, number>,
      todayOrders: 0,
      pendingOrders: 0,
      completedOrders: 0
    };
  }
}

// 주문 상태 텍스트 변환 헬퍼 함수
export function getOrderStatusText(status: OrderStatus): string {
  const statusMap: Record<OrderStatus, string> = {
    'payment_pending': '결제 대기',
    'payment_completed': '결제 완료',
    'production_ready': '제작 준비',
    'production_started': '제작 시작',
    'production_completed': '제작 완료',
    'shipping_ready': '배송 접수',
    'shipping_in_progress': '배송 중',
    'shipping_completed': '배송 완료',
    'delivered': '전달 완료',
    'cancelled': '주문 취소'
  };
  
  return statusMap[status] || status;
}

// 주문 상태 색상 헬퍼 함수
export function getOrderStatusColor(status: OrderStatus): string {
  const colorMap: Record<OrderStatus, string> = {
    'payment_pending': 'text-yellow-600 bg-yellow-50 border-yellow-200',
    'payment_completed': 'text-blue-600 bg-blue-50 border-blue-200',
    'production_ready': 'text-purple-600 bg-purple-50 border-purple-200',
    'production_started': 'text-indigo-600 bg-indigo-50 border-indigo-200',
    'production_completed': 'text-green-600 bg-green-50 border-green-200',
    'shipping_ready': 'text-orange-600 bg-orange-50 border-orange-200',
    'shipping_in_progress': 'text-blue-600 bg-blue-50 border-blue-200',
    'shipping_completed': 'text-teal-600 bg-teal-50 border-teal-200',
    'delivered': 'text-green-600 bg-green-50 border-green-200',
    'cancelled': 'text-red-600 bg-red-50 border-red-200'
  };
  
  return colorMap[status] || 'text-gray-600 bg-gray-50 border-gray-200';
}
