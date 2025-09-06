"use client";

import { forwardRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 
  'onDrag' | 'onDragStart' | 'onDragEnd' | 'onAnimationStart' | 'onAnimationEnd' | 'onAnimationIteration'> {
  label?: string;
  error?: string;
  helperText?: string;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  variant?: 'default' | 'glass' | 'neon';
  fullWidth?: boolean;
}

const Input = forwardRef<HTMLInputElement, InputProps>(({
  className,
  type = 'text',
  label,
  error,
  helperText,
  icon,
  iconPosition = 'left',
  variant = 'default',
  fullWidth = false,
  disabled,
  ...props
}, ref) => {
  const [isFocused, setIsFocused] = useState(false);

  const baseClasses = "w-full px-4 py-3 text-base bg-background border rounded-xl transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-primary/50 disabled:opacity-50 disabled:cursor-not-allowed placeholder:text-muted-foreground/60";
  
  const variants = {
    default: "border-border focus:border-primary bg-background text-foreground",
    glass: "bg-background/80 border-border/50 backdrop-blur-sm text-foreground placeholder:text-muted-foreground",
    neon: "bg-background/50 border-primary/50 text-foreground placeholder:text-muted-foreground focus:border-primary focus:shadow-[0_0_10px_rgba(255,45,149,0.5)]"
  };

  return (
    <div className={cn("space-y-2", fullWidth && "w-full")}>
      {label && (
        <motion.label 
          className="block text-sm font-medium text-foreground"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
        >
          {label}
        </motion.label>
      )}
      
      <div className="relative">
        {icon && iconPosition === 'left' && (
          <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">
            {icon}
          </div>
        )}
        
        <motion.input
          ref={ref}
          type={type}
          className={cn(
            baseClasses,
            variants[variant],
            icon && iconPosition === 'left' && "pl-10",
            icon && iconPosition === 'right' && "pr-10",
            error && "border-error focus:border-error focus:ring-error/50",
            className
          )}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          disabled={disabled}
          whileFocus={{ scale: 1.01 }}
          transition={{ duration: 0.2 }}
          {...props}
        />
        
        {icon && iconPosition === 'right' && (
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">
            {icon}
          </div>
        )}

        {/* 포커스 효과 */}
        <AnimatePresence>
          {isFocused && variant === 'neon' && (
            <motion.div
              className="absolute inset-0 rounded-xl border-2 border-primary pointer-events-none"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              style={{
                boxShadow: '0 0 20px rgba(255, 45, 149, 0.3)'
              }}
            />
          )}
        </AnimatePresence>
      </div>
      
      <AnimatePresence mode="wait">
        {error ? (
          <motion.p
            className="text-sm text-error flex items-center gap-1"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            <span className="text-error">⚠️</span>
            {error}
          </motion.p>
        ) : helperText ? (
          <motion.p
            className="text-sm text-muted-foreground"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {helperText}
          </motion.p>
        ) : null}
      </AnimatePresence>
    </div>
  );
});

Input.displayName = "Input";

export { Input };


