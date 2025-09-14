// 피규어 스타일 타입
export interface FigureStyle {
  name: string;
  description: string;
  category: 'cute' | 'chibi' | 'realistic' | 'cartoon';
  preview?: string;
  color?: string;
  features?: readonly string[];
}

// API 응답 타입
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// 이미지 생성 요청 타입
export interface GenerateRequest {
  imageBase64: string;
  customPrompt?: string;
  style?: FigureStyle;
  colors?: string[];
}

// 이미지 생성 응답 타입
export interface GenerateResponse {
  success: boolean;
  data?: {
    images: string[];
    frontView: string;
    backView?: string;
    metadata: {
      successCount: number;
      failedCount: number;
      requestId: string;
      model: string;
      provider: string;
      hasFrontBack: boolean;
      frontOnly?: boolean;
      realImageGeneration?: boolean;
      imageCount?: number;
      customPrompt?: string;
    };
  };
  error?: string;
}

// 뒷면 생성 요청 타입
export interface GenerateBackRequest {
  frontImage: string;
  style: FigureStyle;
  customPrompt?: string;
}

// 화이트 변환 요청 타입
export interface ConvertToWhiteRequest {
  figureImage: string;
  viewType: 'front' | 'back';
}

// 컬러 팔레트 타입
export interface ColorPalette {
  name: string;
  colors: string[];
}

// 파일 업로드 타입
export interface FileUpload {
  file: File;
  preview: string;
  name: string;
  size: number;
  type: string;
}

// 애니메이션 상태 타입
export interface AnimationState {
  isPlaying: boolean;
  progress: number;
  duration: number;
}

// 모달 상태 타입
export interface ModalState {
  isOpen: boolean;
  title?: string;
  content?: React.ReactNode;
  onClose?: () => void;
}

// 토스트 알림 타입
export interface Toast {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message?: string;
  duration?: number;
}

// 로딩 상태 타입
export interface LoadingState {
  isLoading: boolean;
  message?: string;
  progress?: number;
}

// 사용자 프로필 타입 (Firebase용)
export interface UserProfile {
  uid: string;
  email: string;
  displayName?: string;
  photoURL?: string;
  createdAt: Date;
  updatedAt: Date;
}

// 생성 히스토리 타입
export interface GenerationHistory {
  id: string;
  userId: string;
  originalImage: string;
  generatedImages: string[];
  style: FigureStyle;
  createdAt: Date;
  metadata: {
    requestId: string;
    model: string;
    provider: string;
    customPrompt?: string;
    realImageGeneration?: boolean;
    imageCount?: number;
  };
}

// 주문 상태 타입
export type OrderStatus = 
  | 'payment_pending'    // 결제 대기
  | 'payment_completed'  // 결제 완료
  | 'production_ready'   // 제작 준비
  | 'production_started' // 제작 시작
  | 'production_completed' // 제작 완료
  | 'shipping_ready'     // 배송 접수
  | 'shipping_in_progress' // 배송 중
  | 'shipping_completed' // 배송 완료
  | 'delivered'          // 전달 완료
  | 'cancelled';         // 주문 취소

// 배송 정보 타입
export interface ShippingInfo {
  recipientName: string;      // 수령자 이름
  phoneNumber: string;        // 연락처
  address: {
    zipCode: string;          // 우편번호
    address1: string;         // 기본 주소
    address2: string;         // 상세 주소
    city: string;             // 시/도
    district: string;         // 구/군
  };
  deliveryDate?: Date;        // 희망 배송일
  visitTime?: string;         // 방문 시간대
  specialInstructions?: string; // 배송 요청사항
}

// 주문 타입
export interface Order {
  id: string;
  userId: string;
  generationId: string;       // 생성된 피규어 ID
  
  // 주문 정보
  orderNumber: string;        // 주문 번호
  status: OrderStatus;        // 주문 상태
  
  // 배송 정보
  shippingInfo: ShippingInfo;
  
  // 제작 정보
  figureType: 'standard' | 'premium' | 'custom'; // 피규어 타입
  figureSize: 'small' | 'medium' | 'large';      // 피규어 크기
  quantity: number;           // 수량
  
  // 결제 정보
  totalAmount: number;        // 총 금액
  paymentMethod?: string;     // 결제 방법
  paymentId?: string;         // 결제 ID
  
  // 일정 정보
  orderDate: Date;            // 주문 일시
  expectedDeliveryDate?: Date; // 예상 배송일
  actualDeliveryDate?: Date;   // 실제 배송일
  
  // 상태 이력
  statusHistory: {
    status: OrderStatus;
    timestamp: Date;
    note?: string;
    updatedBy?: string;       // 상태 변경자 (관리자 ID)
  }[];
  
  // 메모
  adminNotes?: string;        // 관리자 메모
  customerNotes?: string;     // 고객 메모
  
  createdAt: Date;
  updatedAt: Date;
}

// 컴포넌트 Props 기본 타입
export interface BaseComponentProps {
  className?: string;
  children?: React.ReactNode;
  id?: string;
}

// 버튼 Props 타입
export interface ButtonProps extends BaseComponentProps {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
}

// 입력 필드 Props 타입
export interface InputProps extends BaseComponentProps {
  type?: 'text' | 'email' | 'password' | 'number' | 'file';
  placeholder?: string;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  onBlur?: () => void;
  disabled?: boolean;
  required?: boolean;
  error?: string;
}

// 이미지 Props 타입
export interface ImageProps extends BaseComponentProps {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  priority?: boolean;
  fill?: boolean;
  objectFit?: 'contain' | 'cover' | 'fill' | 'none' | 'scale-down';
}

// 환경 변수 타입
export interface EnvironmentConfig {
  GEMINI_API_KEY: string;
  GEMINI_DEMO_MODE: boolean;
  NEXT_PUBLIC_APP_NAME: string;
  NEXT_PUBLIC_APP_VERSION: string;
  NEXT_PUBLIC_BASE_URL: string;
  NEXT_PUBLIC_MAX_FILE_SIZE: number;
  NEXT_PUBLIC_ALLOWED_FILE_TYPES: string;
}

// 유틸리티 타입들
export type Prettify<T> = {
  [K in keyof T]: T[K];
} & {};

export type Optional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;

export type RequiredKeys<T> = {
  [K in keyof T]-?: {} extends Pick<T, K> ? never : K;
}[keyof T];

export type OptionalKeys<T> = {
  [K in keyof T]-?: {} extends Pick<T, K> ? K : never;
}[keyof T];

// 확장된 향수 분석 시스템 타입들
export * from './enhancedAnalysis';
