"use client";

import { useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { FILE_CONFIG, ERROR_MESSAGES, ANIMATION_CONFIG } from "@/lib/constants";
import { fileToBase64, formatFileSize, isValidFileType, isValidFileSize } from "@/lib/utils";
import { FileUpload } from "@/types";

interface ImageUploadProps {
  onImageUpload: (file: FileUpload) => void;
  onImageRemove: () => void;
  currentImage?: FileUpload | null;
  className?: string;
  disabled?: boolean;
  maxSize?: number;
  allowedTypes?: string[];
}

const ImageUpload: React.FC<ImageUploadProps> = ({
  onImageUpload,
  onImageRemove,
  currentImage,
  className,
  disabled = false,
  maxSize = FILE_CONFIG.maxSize,
  allowedTypes = FILE_CONFIG.allowedTypes
}) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 파일 검증
  const validateFile = useCallback((file: File): string | null => {
    if (!isValidFileType(file, [...allowedTypes])) {
      return ERROR_MESSAGES.fileType;
    }

    if (!isValidFileSize(file, maxSize)) {
      return ERROR_MESSAGES.fileSize;
    }

    // 이미지 차원 검증 (비동기로 처리하지만 여기서는 간단히)
    return null;
  }, [allowedTypes, maxSize]);

  // 파일 처리
  const processFile = useCallback(async (file: File) => {
    const validationError = validateFile(file);
    if (validationError) {
      setError(validationError);
      return;
    }

    setError(null);
    setIsUploading(true);
    setUploadProgress(0);

    try {
      // 진행률 시뮬레이션
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + Math.random() * 20;
        });
      }, 100);

      // Base64 변환
      const base64 = await fileToBase64(file);
      
      // 이미지 차원 검증
      const dimensions = await getImageDimensions(base64);
      if (dimensions.width < FILE_CONFIG.minDimensions.width || 
          dimensions.height < FILE_CONFIG.minDimensions.height) {
        throw new Error(ERROR_MESSAGES.fileDimensions);
      }

      clearInterval(progressInterval);
      setUploadProgress(100);

      const fileUpload: FileUpload = {
        file,
        preview: base64,
        name: file.name,
        size: file.size,
        type: file.type
      };

      setTimeout(() => {
        onImageUpload(fileUpload);
        setIsUploading(false);
        setUploadProgress(0);
      }, 500);

    } catch (err) {
      setError(err instanceof Error ? err.message : ERROR_MESSAGES.unknownError);
      setIsUploading(false);
      setUploadProgress(0);
    }
  }, [validateFile, onImageUpload]);

  // 이미지 차원 확인
  const getImageDimensions = (src: string): Promise<{width: number, height: number}> => {
    return new Promise((resolve, reject) => {
      const img = new window.Image();
      img.onload = () => resolve({ width: img.width, height: img.height });
      img.onerror = reject;
      img.src = src;
    });
  };

  // 드래그 이벤트 핸들러
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    if (!disabled) {
      setIsDragOver(true);
    }
  }, [disabled]);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);

    if (disabled) return;

    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      processFile(files[0]);
    }
  }, [disabled, processFile]);

  // 파일 선택 핸들러
  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      processFile(files[0]);
    }
  }, [processFile]);

  // 파일 선택 트리거
  const triggerFileSelect = useCallback(() => {
    if (!disabled && fileInputRef.current) {
      fileInputRef.current.click();
    }
  }, [disabled]);

  // 이미지 제거
  const handleRemoveImage = useCallback(() => {
    onImageRemove();
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, [onImageRemove]);

  return (
    <div className={cn("w-full", className)}>
      {/* 메인 업로드 영역 */}
      <motion.div
        className={cn(
          "relative w-full border-2 border-dashed rounded-2xl transition-all duration-300 overflow-hidden",
          currentImage 
            ? "border-primary/30 bg-primary/5" 
            : isDragOver 
              ? "border-primary bg-primary/10" 
              : "border-border hover:border-primary/50",
          disabled && "opacity-50 cursor-not-allowed",
          !disabled && !currentImage && "cursor-pointer hover:bg-muted/30"
        )}
        style={{ aspectRatio: "1", minHeight: "200px" }}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={!currentImage && !disabled ? triggerFileSelect : undefined}
        whileHover={!disabled && !currentImage ? { scale: 1.02 } : {}}
        whileTap={!disabled && !currentImage ? { scale: 0.98 } : {}}
      >
        <AnimatePresence mode="wait">
          {isUploading ? (
            // 업로드 중 상태
            <motion.div
              key="uploading"
              className="absolute inset-0 flex flex-col items-center justify-center p-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className="w-16 h-16 mb-4">
                <svg className="w-full h-full animate-spin text-primary" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
              </div>
              
              <p className="text-sm font-medium text-foreground mb-2">이미지 업로드 중...</p>
              
              {/* 진행률 바 */}
              <div className="w-full max-w-xs h-2 bg-muted rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-primary to-secondary"
                  initial={{ width: 0 }}
                  animate={{ width: `${uploadProgress}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
              
              <span className="text-xs text-muted-foreground mt-1">
                {Math.round(uploadProgress)}%
              </span>
            </motion.div>
          ) : currentImage ? (
            // 이미지 미리보기
            <motion.div
              key="preview"
              className="absolute inset-0"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={ANIMATION_CONFIG.spring.smooth}
            >
              <div className="relative w-full h-full">
                <Image
                  src={currentImage.preview}
                  alt="업로드된 이미지"
                  fill
                  className="object-cover rounded-2xl"
                  sizes="(max-width: 380px) 100vw, 380px"
                />
                
                {/* 오버레이 */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent rounded-2xl" />
                
                {/* 이미지 정보 */}
                <div className="absolute bottom-3 left-3 right-3">
                  <p className="text-white text-sm font-medium truncate">
                    {currentImage.name}
                  </p>
                  <p className="text-white/80 text-xs">
                    {formatFileSize(currentImage.size)}
                  </p>
                </div>

                {/* 제거 버튼 */}
                <motion.button
                  className="absolute top-3 right-3 w-8 h-8 bg-error/80 hover:bg-error text-white rounded-full flex items-center justify-center backdrop-blur-sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRemoveImage();
                  }}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </motion.button>

                {/* 교체 버튼 */}
                <motion.button
                  className="absolute top-3 left-3 px-3 py-1 bg-primary/80 hover:bg-primary text-white text-xs rounded-full backdrop-blur-sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    triggerFileSelect();
                  }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  교체
                </motion.button>
              </div>
            </motion.div>
          ) : (
            // 초기 업로드 상태
            <motion.div
              key="empty"
              className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <motion.div
                className="w-16 h-16 mb-4 text-muted-foreground"
                animate={isDragOver ? { scale: 1.1, rotate: 5 } : { scale: 1, rotate: 0 }}
                transition={ANIMATION_CONFIG.spring.smooth}
              >
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" className="w-full h-full">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
              </motion.div>
              
              <h3 className="text-lg font-semibold text-foreground mb-2">
                {isDragOver ? "이미지를 여기에 놓으세요" : "이미지 업로드"}
              </h3>
              
              <p className="text-sm text-muted-foreground mb-3">
                드래그하여 업로드하거나 클릭해서 선택
              </p>
              
              <div className="text-xs text-muted-foreground space-y-1">
                <p>지원 형식: JPG, PNG, WebP</p>
                <p>최대 크기: {formatFileSize(maxSize)}</p>
                <p>권장 크기: 256×256 이상</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 드래그 오버 효과 */}
        <AnimatePresence>
          {isDragOver && !currentImage && (
            <motion.div
              className="absolute inset-0 bg-primary/20 border-2 border-primary rounded-2xl flex items-center justify-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className="text-primary text-center">
                <div className="w-12 h-12 mx-auto mb-2">
                  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" className="w-full h-full">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 12l2 2 4-4" />
                  </svg>
                </div>
                <p className="font-semibold">놓으면 업로드됩니다</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* 숨겨진 파일 입력 */}
      <input
        ref={fileInputRef}
        type="file"
        accept={allowedTypes.join(',')}
        onChange={handleFileSelect}
        className="hidden"
        disabled={disabled}
      />

      {/* 에러 메시지 */}
      <AnimatePresence>
        {error && (
          <motion.div
            className="mt-3 p-3 bg-error/10 border border-error/20 rounded-xl"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <div className="flex items-center gap-2 text-error">
              <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-sm font-medium">{error}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export { ImageUpload };


