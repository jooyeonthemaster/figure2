import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

// 클래스명 유틸리티 함수 (shadcn/ui 스타일)
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// 파일 크기를 읽기 쉬운 형태로 변환
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// 파일 타입 검증
export function isValidFileType(file: File, allowedTypes: string[]): boolean {
  return allowedTypes.includes(file.type);
}

// 파일 크기 검증
export function isValidFileSize(file: File, maxSize: number): boolean {
  return file.size <= maxSize;
}

// Base64 문자열에서 MIME 타입 추출
export function getMimeTypeFromBase64(base64: string): string | null {
  const match = base64.match(/^data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+);base64,/);
  return match ? match[1] : null;
}

// Base64 문자열에서 데이터 부분만 추출
export function getBase64Data(base64: string): string {
  const parts = base64.split(',');
  return parts.length > 1 ? parts[1] : base64;
}

// 파일을 Base64로 변환
export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
  });
}

// Base64를 Blob으로 변환
export function base64ToBlob(base64: string, mimeType?: string): Blob {
  const mime = mimeType || getMimeTypeFromBase64(base64) || 'application/octet-stream';
  const data = getBase64Data(base64);
  const byteCharacters = atob(data);
  const byteNumbers = new Array(byteCharacters.length);
  
  for (let i = 0; i < byteCharacters.length; i++) {
    byteNumbers[i] = byteCharacters.charCodeAt(i);
  }
  
  const byteArray = new Uint8Array(byteNumbers);
  return new Blob([byteArray], { type: mime });
}

// 이미지 다운로드
export function downloadImage(base64: string, filename: string): void {
  const blob = base64ToBlob(base64);
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// 이미지 압축 함수
export async function compressBase64Image(
  base64String: string, 
  maxSizeKB: number = 1000,
  quality: number = 0.8
): Promise<string> {
  try {
    console.log(`🔧 Starting image compression (target: ${maxSizeKB}KB, quality: ${quality})`);
    
    // 원본 크기 확인
    const originalSize = base64String.length * 0.75; // Base64는 실제 크기의 약 4/3
    console.log(`📊 Original image size: ${(originalSize / 1024).toFixed(2)}KB`);
    
    // 이미지가 이미 작으면 그대로 반환
    if (originalSize <= maxSizeKB * 1024) {
      console.log(`✅ Image already small enough, no compression needed`);
      return base64String;
    }
    
    // Canvas를 사용한 이미지 압축
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        if (!ctx) {
          reject(new Error('Canvas context not available'));
          return;
        }
        
        // 압축을 위한 크기 계산 (비율 유지)
        let { width, height } = img;
        const maxDimension = 1024;
        
        // 큰 쪽을 기준으로 리사이징
        if (width > maxDimension || height > maxDimension) {
          if (width > height) {
            height = (height * maxDimension) / width;
            width = maxDimension;
          } else {
            width = (width * maxDimension) / height;
            height = maxDimension;
          }
        }
        
        canvas.width = width;
        canvas.height = height;
        
        // 고품질 렌더링 설정
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        
        // 이미지를 캔버스에 그리기
        ctx.drawImage(img, 0, 0, width, height);
        
        // 압축된 Base64로 변환 (JPEG 형식으로 압축)
        const compressedBase64 = canvas.toDataURL('image/jpeg', quality);
        
        // 압축 결과 확인
        const compressedSize = compressedBase64.length * 0.75;
        console.log(`🎯 Compressed image size: ${(compressedSize / 1024).toFixed(2)}KB (quality: ${quality}, dimensions: ${width}x${height})`);
        
        // 여전히 크면 품질을 더 낮춰서 재시도
        if (compressedSize > maxSizeKB * 1024 && quality > 0.3) {
          console.log(`⚠️ Still too large, reducing quality to ${(quality - 0.1).toFixed(1)}`);
          // 재귀적으로 품질을 낮춰서 다시 압축
          compressBase64Image(base64String, maxSizeKB, quality - 0.1)
            .then(resolve)
            .catch(reject);
          return;
        }
        
        console.log(`✅ Image compression completed: ${((originalSize - compressedSize) / originalSize * 100).toFixed(1)}% reduction`);
        resolve(compressedBase64);
      };
      
      img.onerror = () => {
        reject(new Error('Failed to load image for compression'));
      };
      
      img.src = base64String;
    });
    
  } catch (error) {
    console.error('❌ Image compression failed:', error);
    // 압축 실패 시 원본 반환
    return base64String;
  }
}

// 색상 유틸리티
export function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  } : null;
}

export function rgbToHex(r: number, g: number, b: number): string {
  return "#" + [r, g, b].map(x => {
    const hex = x.toString(16);
    return hex.length === 1 ? "0" + hex : hex;
  }).join("");
}

// 날짜 포맷팅
export function formatDate(date: Date | string, format: 'short' | 'medium' | 'long' = 'medium'): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  
  const options: Record<string, Intl.DateTimeFormatOptions> = {
    short: { year: '2-digit', month: 'short', day: 'numeric' },
    medium: { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' },
    long: { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' }
  };
  
  return d.toLocaleDateString('ko-KR', options[format]);
}

// 상대 시간 표시
export function getRelativeTime(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - d.getTime()) / 1000);
  
  if (diffInSeconds < 60) return '방금 전';
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}분 전`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}시간 전`;
  if (diffInSeconds < 2592000) return `${Math.floor(diffInSeconds / 86400)}일 전`;
  if (diffInSeconds < 31536000) return `${Math.floor(diffInSeconds / 2592000)}개월 전`;
  return `${Math.floor(diffInSeconds / 31536000)}년 전`;
}

// 디바운스 함수
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func(...args), delay);
  };
}

// 스로틀 함수
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean;
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
}

// 랜덤 ID 생성
export function generateId(length: number = 8): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

// URL 파라미터 파싱
export function getUrlParams(url: string): Record<string, string> {
  const params: Record<string, string> = {};
  const urlObj = new URL(url);
  urlObj.searchParams.forEach((value, key) => {
    params[key] = value;
  });
  return params;
}

// 로컬 스토리지 유틸리티 (안전한 접근)
export const storage = {
  get: (key: string): string | null => {
    if (typeof window === 'undefined') return null;
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  
  set: (key: string, value: string): void => {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(key, value);
    } catch {
      // 무시
    }
  },
  
  remove: (key: string): void => {
    if (typeof window === 'undefined') return;
    try {
      localStorage.removeItem(key);
    } catch {
      // 무시
    }
  },
  
  getJSON: <T>(key: string): T | null => {
    const item = storage.get(key);
    if (!item) return null;
    try {
      return JSON.parse(item) as T;
    } catch {
      return null;
    }
  },
  
  setJSON: <T>(key: string, value: T): void => {
    try {
      storage.set(key, JSON.stringify(value));
    } catch {
      // 무시
    }
  }
};

// 환경 변수 검증
export function validateEnv(): boolean {
  const required = [
    'NEXT_PUBLIC_APP_NAME',
    'NEXT_PUBLIC_BASE_URL'
  ];
  
  return required.every(key => process.env[key]);
}

// API 에러 메시지 표준화
export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === 'string') return error;
  return '알 수 없는 오류가 발생했습니다.';
}
