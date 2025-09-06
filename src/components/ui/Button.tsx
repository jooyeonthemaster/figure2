"use client";

import { forwardRef } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { ANIMATION_CONFIG } from "@/lib/constants";

interface ButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 
  'onDrag' | 'onDragStart' | 'onDragEnd' | 'onAnimationStart' | 'onAnimationEnd' | 'onAnimationIteration'> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'gradient';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  loading?: boolean;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  fullWidth?: boolean;
  glowing?: boolean;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(({
  className,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled,
  children,
  icon,
  iconPosition = 'left',
  fullWidth = false,
  glowing = false,
  ...props
}, ref) => {
  const baseClasses = "relative inline-flex items-center justify-center font-semibold transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary/50 disabled:opacity-50 disabled:cursor-not-allowed";
  
  const variants = {
    primary: "bg-gradient-to-r from-primary to-secondary text-white hover:from-primary/90 hover:to-secondary/90 shadow-lg hover:shadow-xl",
    secondary: "bg-muted text-foreground hover:bg-muted/80 border border-border",
    outline: "border-2 border-primary text-primary hover:bg-primary hover:text-white",
    ghost: "text-foreground hover:bg-muted/50",
    gradient: "bg-gradient-to-r from-primary via-purple to-accent text-white hover:scale-105 shadow-lg hover:shadow-2xl"
  };

  const sizes = {
    sm: "px-3 py-2 text-sm rounded-lg min-h-[36px]",
    md: "px-4 py-3 text-base rounded-xl min-h-[44px]",
    lg: "px-6 py-4 text-lg rounded-xl min-h-[52px]",
    xl: "px-8 py-5 text-xl rounded-2xl min-h-[60px]"
  };

  const glowEffect = glowing ? "shadow-[0_0_20px_rgba(255,45,149,0.5)] hover:shadow-[0_0_30px_rgba(255,45,149,0.7)]" : "";

  return (
    <motion.button
      ref={ref}
      className={cn(
        baseClasses,
        variants[variant],
        sizes[size],
        glowEffect,
        fullWidth && "w-full",
        className
      )}
      disabled={disabled || loading}
      whileHover={{ scale: disabled || loading ? 1 : 1.02 }}
      whileTap={{ scale: disabled || loading ? 1 : 0.98 }}
      transition={ANIMATION_CONFIG.spring.smooth}
      {...props}
    >
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center">
          <motion.div
            className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          />
        </div>
      )}
      
      <div className={cn(
        "flex items-center gap-2",
        loading && "opacity-0"
      )}>
        {icon && iconPosition === 'left' && (
          <span className="text-current">{icon}</span>
        )}
        {children}
        {icon && iconPosition === 'right' && (
          <span className="text-current">{icon}</span>
        )}
      </div>

      {/* 그라디언트 오버레이 효과 */}
      {variant === 'gradient' && (
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-0 hover:opacity-100 transition-opacity duration-300 rounded-inherit" />
      )}
    </motion.button>
  );
});

Button.displayName = "Button";

export { Button };


