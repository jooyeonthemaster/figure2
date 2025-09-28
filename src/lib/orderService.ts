import { 
  collection, 
  doc, 
  addDoc, 
  getDocs, 
  updateDoc,
  query,
  where,
  orderBy,
  limit,
  serverTimestamp
} from "firebase/firestore";
import { db } from "./firebase";

// 주문 정보 타입
export interface OrderInfo {
  userId: string;
  customerInfo: {
    name: string;
    phone: string;
    email: string;
  };
  shippingInfo: {
    zipCode: string;
    address: string;
    detailAddress: string;
    visitDate?: string;
    specialRequests?: string;
  };
  figureInfo: {
    generationId: string;
    figureImage: string;
    customPrompt?: string;
  };
  orderStatus: 'pending' | 'confirmed' | 'manufacturing' | 'shipping' | 'delivered';
  orderDate: Date;
  estimatedDelivery?: Date;
  totalAmount: number;
}

// 주문 생성
export async function createOrder(orderData: Omit<OrderInfo, 'orderDate'>): Promise<string> {
  try {
    const order = {
      ...orderData,
      orderDate: serverTimestamp(),
      estimatedDelivery: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 2주 후
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    };

    const docRef = await addDoc(collection(db, 'orders'), order);
    console.log('✅ Order created successfully:', docRef.id);
    return docRef.id;
  } catch (error) {
    console.error('❌ Error creating order:', error);
    throw error;
  }
}

// 사용자 주문 내역 조회
export async function getUserOrders(userId: string): Promise<OrderInfo[]> {
  try {
    const q = query(
      collection(db, 'orders'),
      where('userId', '==', userId),
      limit(50)
    );

    const querySnapshot = await getDocs(q);
    const orders: OrderInfo[] = [];

    querySnapshot.forEach((doc) => {
      const data = doc.data();
      orders.push({
        ...data,
        orderDate: data.orderDate.toDate(),
        estimatedDelivery: data.estimatedDelivery?.toDate(),
      } as OrderInfo);
    });

    // 클라이언트 사이드 정렬
    orders.sort((a, b) => b.orderDate.getTime() - a.orderDate.getTime());

    return orders;
  } catch (error) {
    console.error('❌ Error fetching user orders:', error);
    return [];
  }
}

// 배송 정보 업데이트
export async function updateShippingInfo(
  userId: string, 
  shippingData: OrderInfo['shippingInfo']
): Promise<void> {
  try {
    const userShippingRef = doc(db, 'userShipping', userId);
    
    await updateDoc(userShippingRef, {
      ...shippingData,
      updatedAt: serverTimestamp()
    });

    console.log('✅ Shipping info updated');
  } catch (error) {
    // 문서가 없으면 새로 생성
    try {
      await addDoc(collection(db, 'userShipping'), {
        userId,
        ...shippingData,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      console.log('✅ Shipping info created');
    } catch (createError) {
      console.error('❌ Error saving shipping info:', createError);
      throw createError;
    }
  }
}

// 주문 상태 업데이트 (관리자용)
export async function updateOrderStatus(
  orderId: string, 
  status: OrderInfo['orderStatus']
): Promise<void> {
  try {
    const orderRef = doc(db, 'orders', orderId);
    await updateDoc(orderRef, {
      orderStatus: status,
      updatedAt: serverTimestamp()
    });
    
    console.log('✅ Order status updated:', status);
  } catch (error) {
    console.error('❌ Error updating order status:', error);
    throw error;
  }
}

// 주문 통계
export async function getOrderStats(userId: string): Promise<{
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  totalSpent: number;
}> {
  try {
    const orders = await getUserOrders(userId);
    
    const stats = {
      totalOrders: orders.length,
      pendingOrders: orders.filter(o => ['pending', 'confirmed', 'manufacturing'].includes(o.orderStatus)).length,
      completedOrders: orders.filter(o => o.orderStatus === 'delivered').length,
      totalSpent: orders.reduce((sum, order) => sum + order.totalAmount, 0)
    };

    return stats;
  } catch (error) {
    console.error('❌ Error fetching order stats:', error);
    return {
      totalOrders: 0,
      pendingOrders: 0,
      completedOrders: 0,
      totalSpent: 0
    };
  }
}


