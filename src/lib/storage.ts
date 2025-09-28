import { ref, uploadBytes, getDownloadURL, deleteObject, getMetadata } from "firebase/storage";
import { storage } from "./firebase";
import { base64ToBlob, generateId } from "./utils";

// 이미지를 Firebase Storage에 업로드
export async function uploadImageToStorage(
  base64Image: string,
  userId: string,
  folder: 'originals' | 'generated' = 'generated',
  filename?: string
): Promise<string> {
  try {
    // Base64를 Blob으로 변환
    const blob = base64ToBlob(base64Image);
    
    // 파일명 생성
    const timestamp = Date.now();
    const randomId = generateId(8);
    const extension = getImageExtension(base64Image);
    const finalFilename = filename || `${timestamp}_${randomId}.${extension}`;
    
    // Storage 참조 생성
    const storageRef = ref(storage, `${folder}/${userId}/${finalFilename}`);
    
    // 메타데이터 설정
    const metadata = {
      contentType: blob.type,
      customMetadata: {
        uploadedAt: new Date().toISOString(),
        userId: userId,
        folder: folder
      }
    };
    
    // 업로드 실행
    console.log(`📤 Uploading to Storage: ${folder}/${userId}/${finalFilename}`);
    const snapshot = await uploadBytes(storageRef, blob, metadata);
    
    // 다운로드 URL 가져오기
    const downloadURL = await getDownloadURL(snapshot.ref);
    
    console.log(`✅ Upload successful: ${downloadURL}`);
    return downloadURL;
    
  } catch (error) {
    console.error('❌ Storage upload error:', error);
    throw new Error(`이미지 업로드 실패: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

// 여러 이미지를 동시에 업로드
export async function uploadMultipleImages(
  base64Images: string[],
  userId: string,
  folder: 'originals' | 'generated' = 'generated'
): Promise<string[]> {
  try {
    const uploadPromises = base64Images.map((base64, index) => 
      uploadImageToStorage(base64, userId, folder, `image_${index + 1}`)
    );
    
    const urls = await Promise.all(uploadPromises);
    console.log(`✅ Multiple upload successful: ${urls.length} images`);
    return urls;
    
  } catch (error) {
    console.error('❌ Multiple upload error:', error);
    throw error;
  }
}

// Storage에서 이미지 삭제
export async function deleteImageFromStorage(imageUrl: string): Promise<void> {
  try {
    // URL에서 Storage 참조 생성
    const imageRef = ref(storage, imageUrl);
    await deleteObject(imageRef);
    
    console.log(`🗑️ Image deleted from Storage: ${imageUrl}`);
  } catch (error) {
    console.error('❌ Storage delete error:', error);
    throw new Error(`이미지 삭제 실패: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

// 이미지 압축 (Base64 크기 줄이기)
export function compressBase64Image(
  base64: string, 
  maxWidth: number = 1024, 
  maxHeight: number = 1024, 
  quality: number = 0.8
): Promise<string> {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();
    
    img.onload = () => {
      // 원본 크기
      const { width, height } = img;
      
      // 비율 계산
      let { width: newWidth, height: newHeight } = calculateDimensions(
        width, height, maxWidth, maxHeight
      );
      
      // 캔버스 크기 설정
      canvas.width = newWidth;
      canvas.height = newHeight;
      
      // 이미지 그리기
      ctx?.drawImage(img, 0, 0, newWidth, newHeight);
      
      // 압축된 Base64 반환
      const compressedBase64 = canvas.toDataURL('image/jpeg', quality);
      resolve(compressedBase64);
    };
    
    img.onerror = () => {
      reject(new Error('이미지 압축 실패'));
    };
    
    img.src = base64;
  });
}

// 정사각형 캔버스에 맞춰 패딩 후 압축 (비율 유지, 여백 채우기)
export function fitToSquareBase64(
  base64: string,
  size: number = 1024,
  background: string = '#ffffff',
  quality: number = 0.9
): Promise<string> {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();

    img.onload = () => {
      const { width, height } = img;
      // 정사각형 캔버스 설정
      canvas.width = size;
      canvas.height = size;

      // 배경 채우기
      if (ctx) {
        ctx.fillStyle = background;
        ctx.fillRect(0, 0, size, size);
      }

      // 이미지가 정사각형 안에 최대한 크게 들어가도록 비율 유지 스케일 계산
      const scale = Math.min(size / width, size / height);
      const drawWidth = Math.round(width * scale);
      const drawHeight = Math.round(height * scale);
      const dx = Math.round((size - drawWidth) / 2);
      const dy = Math.round((size - drawHeight) / 2);

      ctx?.drawImage(img, dx, dy, drawWidth, drawHeight);

      const squared = canvas.toDataURL('image/jpeg', quality);
      resolve(squared);
    };

    img.onerror = () => reject(new Error('정사각형 변환 실패'));
    img.src = base64;
  });
}

// 이미지 크기 계산
function calculateDimensions(
  originalWidth: number,
  originalHeight: number,
  maxWidth: number,
  maxHeight: number
): { width: number; height: number } {
  let { width, height } = { width: originalWidth, height: originalHeight };
  
  // 최대 크기 초과 시 비율 유지하며 축소
  if (width > maxWidth) {
    height = (height * maxWidth) / width;
    width = maxWidth;
  }
  
  if (height > maxHeight) {
    width = (width * maxHeight) / height;
    height = maxHeight;
  }
  
  return { width: Math.round(width), height: Math.round(height) };
}

// Base64에서 이미지 확장자 추출
function getImageExtension(base64: string): string {
  const mimeType = base64.match(/data:image\/([a-zA-Z0-9]+);base64/)?.[1];
  
  switch (mimeType) {
    case 'jpeg':
    case 'jpg':
      return 'jpg';
    case 'png':
      return 'png';
    case 'webp':
      return 'webp';
    default:
      return 'jpg';
  }
}

// Storage URL에서 파일 경로 추출
export function getStoragePathFromURL(url: string): string | null {
  try {
    const urlObj = new URL(url);
    const pathMatch = urlObj.pathname.match(/\/v0\/b\/[^\/]+\/o\/(.+)$/);
    return pathMatch ? decodeURIComponent(pathMatch[1]) : null;
  } catch {
    return null;
  }
}

// 이미지 메타데이터 가져오기
export async function getImageMetadata(imageUrl: string): Promise<any> {
  try {
    const imageRef = ref(storage, imageUrl);
    const metadata = await getMetadata(imageRef);
    return metadata;
  } catch (error) {
    console.error('❌ Error getting metadata:', error);
    return null;
  }
}


