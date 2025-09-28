"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  color?: string;
  variant?: 'default' | 'dots' | 'pulse' | 'neon';
  className?: string;
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = 'md',
  color = 'border-primary',
  variant = 'default',
  className
}) => {
  const sizes = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
    xl: 'w-16 h-16'
  };

  const borderSizes = {
    sm: 'border-2',
    md: 'border-2',
    lg: 'border-4',
    xl: 'border-4'
  };

  if (variant === 'dots') {
    return (
      <div className={cn("flex items-center gap-1", className)}>
        {[0, 1, 2].map((index) => (
          <motion.div
            key={index}
            className={cn(
              "rounded-full bg-primary",
              {
                'w-2 h-2': size === 'sm',
                'w-3 h-3': size === 'md',
                'w-4 h-4': size === 'lg',
                'w-5 h-5': size === 'xl'
              }
            )}
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.7, 1, 0.7]
            }}
            transition={{
              duration: 1.4,
              repeat: Infinity,
              delay: index * 0.2
            }}
          />
        ))}
      </div>
    );
  }

  if (variant === 'pulse') {
    return (
      <motion.div
        className={cn(
          "rounded-full bg-primary",
          sizes[size],
          className
        )}
        animate={{
          scale: [1, 1.1, 1],
          opacity: [0.7, 1, 0.7]
        }}
        transition={{
          duration: 1.5,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      />
    );
  }

  if (variant === 'neon') {
    return (
      <motion.div
        className={cn(
          "relative rounded-full",
          sizes[size],
          className
        )}
      >
        <motion.div
          className={cn(
            "absolute inset-0 rounded-full border-2 border-primary border-t-transparent",
            borderSizes[size]
          )}
          animate={{ rotate: 360 }}
          transition={{
            duration: 1,
            repeat: Infinity,
            ease: "linear"
          }}
          style={{
            filter: "drop-shadow(0 0 10px rgba(255, 45, 149, 0.5))"
          }}
        />
        <motion.div
          className={cn(
            "absolute inset-2 rounded-full border-2 border-secondary border-b-transparent",
            {
              'border-[1px] inset-1': size === 'sm',
              'inset-2': size === 'md',
              'inset-3': size === 'lg',
              'inset-4': size === 'xl'
            }
          )}
          animate={{ rotate: -360 }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            ease: "linear"
          }}
        />
      </motion.div>
    );
  }

  // Default spinner
  return (
    <motion.div
      className={cn(
        "rounded-full border-t-transparent",
        sizes[size],
        borderSizes[size],
        color,
        className
      )}
      animate={{ rotate: 360 }}
      transition={{
        duration: 1,
        repeat: Infinity,
        ease: "linear"
      }}
    />
  );
};

// 전체 화면 로딩 컴포넌트
interface FullScreenLoadingProps {
  message?: string;
  progress?: number;
  variant?: 'default' | 'neon';
}

const FullScreenLoading: React.FC<FullScreenLoadingProps> = ({
  message = "로딩 중...",
  progress,
  variant = 'neon'
}) => {
  return (
    <motion.div
      className="fixed inset-0 bg-background/95 backdrop-blur-sm z-50 flex flex-col items-center justify-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <LoadingSpinner size="xl" variant={variant} />
      
      <motion.p
        className="mt-6 text-lg font-medium text-foreground"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        {message}
      </motion.p>

      {typeof progress === 'number' && (
        <motion.div
          className="mt-4 w-64 h-2 bg-muted rounded-full overflow-hidden"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <motion.div
            className="h-full bg-gradient-to-r from-primary to-secondary"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.3 }}
          />
        </motion.div>
      )}

      {typeof progress === 'number' && (
        <motion.span
          className="mt-2 text-sm text-muted-foreground"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
        >
          {Math.round(progress)}%
        </motion.span>
      )}
    </motion.div>
  );
};

export { LoadingSpinner, FullScreenLoading };




