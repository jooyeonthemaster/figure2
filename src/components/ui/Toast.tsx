"use client";

import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { Toast as ToastType } from "@/types";

interface ToastProps {
  toast: ToastType;
  onClose: (id: string) => void;
  position?: 'top' | 'bottom';
}

const Toast: React.FC<ToastProps> = ({ 
  toast, 
  onClose, 
  position = 'top' 
}) => {
  const { id, type, title, message, duration = 4000 } = toast;

  useEffect(() => {
    const timer = setTimeout(() => {
      onClose(id);
    }, duration);

    return () => clearTimeout(timer);
  }, [id, duration, onClose]);

  const typeStyles = {
    success: "bg-success/20 border-success/30 text-success",
    error: "bg-error/20 border-error/30 text-error",
    warning: "bg-warning/20 border-warning/30 text-warning",
    info: "bg-info/20 border-info/30 text-info"
  };

  const icons = {
    success: "🎉",
    error: "❌",
    warning: "⚠️",
    info: "ℹ️"
  };

  const slideDirection = position === 'top' ? -100 : 100;

  return (
    <motion.div
      className={cn(
        "relative w-full bg-background/95 backdrop-blur-md border rounded-xl shadow-lg overflow-hidden",
        "mx-auto", // 중앙 정렬
        typeStyles[type]
      )}
      initial={{ opacity: 0, y: slideDirection, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: slideDirection, scale: 0.9 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      layout
    >
      {/* 진행률 바 */}
      <motion.div
        className="absolute top-0 left-0 h-1 bg-current opacity-30"
        initial={{ width: "100%" }}
        animate={{ width: "0%" }}
        transition={{ duration: duration / 1000, ease: "linear" }}
      />

      <div className="p-3">
        <div className="flex items-center gap-2">
          <span className="text-lg flex-shrink-0">
            {icons[type]}
          </span>
          
          <div className="flex-1 min-w-0">
            <h4 className="font-medium text-foreground text-sm leading-tight">
              {title}
            </h4>
            {message && (
              <p className="text-xs text-muted-foreground mt-0.5 leading-tight">
                {message}
              </p>
            )}
          </div>
          
          <button
            onClick={() => onClose(id)}
            className="flex-shrink-0 p-1 rounded-md hover:bg-white/10 transition-colors"
          >
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>
    </motion.div>
  );
};

// Toast Container 컴포넌트
interface ToastContainerProps {
  toasts: ToastType[];
  onClose: (id: string) => void;
  position?: 'top' | 'bottom';
}

const ToastContainer: React.FC<ToastContainerProps> = ({ 
  toasts, 
  onClose, 
  position = 'top' 
}) => {
  const positionClasses = {
    top: "top-20", // 헤더(60px) + 여백 아래로
    bottom: "bottom-20" // 하단 네비게이션 위로
  };

  return (
    <div className={cn(
      "fixed left-1/2 transform -translate-x-1/2 z-30 flex flex-col gap-2", // z-index 낮춤 (헤더는 z-40)
      "w-[calc(100%-2rem)] max-w-[350px]", // 380px 기준 좌우 여백 고려
      positionClasses[position]
    )}>
      <AnimatePresence mode="popLayout">
        {toasts.map((toast) => (
          <Toast
            key={toast.id}
            toast={toast}
            onClose={onClose}
            position={position}
          />
        ))}
      </AnimatePresence>
    </div>
  );
};

export { Toast, ToastContainer };


