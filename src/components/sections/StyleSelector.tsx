"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { FIGURE_STYLES, ANIMATION_CONFIG } from "@/lib/constants";
import { FigureStyle } from "@/types";

interface StyleSelectorProps {
  selectedStyle: FigureStyle | null;
  onStyleSelect: (style: FigureStyle) => void;
  className?: string;
  disabled?: boolean;
}

const StyleSelector: React.FC<StyleSelectorProps> = ({
  selectedStyle,
  onStyleSelect,
  className,
  disabled = false
}) => {
  const [hoveredStyle, setHoveredStyle] = useState<string | null>(null);

  return (
    <div className={cn("w-full", className)}>
      {/* 제목 */}
      <motion.div
        className="mb-6"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <h2 className="text-xl font-bold text-foreground mb-2">
          피규어 스타일 선택
        </h2>
        <p className="text-sm text-muted-foreground">
          원하는 네도로이드 스타일을 선택해주세요
        </p>
      </motion.div>

      {/* 스타일 그리드 */}
      <div className="grid grid-cols-2 gap-3">
        {FIGURE_STYLES.map((style, index) => {
          const isSelected = selectedStyle?.name === style.name;
          const isHovered = hoveredStyle === style.name;
          
          return (
            <motion.button
              key={style.name}
              className={cn(
                "relative p-4 rounded-2xl border-2 transition-all duration-300 text-left overflow-hidden",
                isSelected 
                  ? "border-primary bg-primary/10 shadow-lg" 
                  : "border-border hover:border-primary/50 hover:bg-muted/30",
                disabled && "opacity-50 cursor-not-allowed"
              )}
              onClick={() => !disabled && onStyleSelect(style)}
              onHoverStart={() => setHoveredStyle(style.name)}
              onHoverEnd={() => setHoveredStyle(null)}
              whileHover={!disabled ? { scale: 1.02, y: -2 } : {}}
              whileTap={!disabled ? { scale: 0.98 } : {}}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1, ...ANIMATION_CONFIG.spring.smooth }}
              disabled={disabled}
            >
              {/* 배경 그라디언트 */}
              <div 
                className="absolute inset-0 opacity-10 rounded-2xl"
                style={{ 
                  background: `linear-gradient(135deg, ${style.color}20, ${style.color}05)` 
                }}
              />

              {/* 선택 표시 */}
              <AnimatePresence>
                {isSelected && (
                  <motion.div
                    className="absolute top-3 right-3 w-6 h-6 bg-primary rounded-full flex items-center justify-center"
                    initial={{ scale: 0, rotate: -180 }}
                    animate={{ scale: 1, rotate: 0 }}
                    exit={{ scale: 0, rotate: 180 }}
                    transition={ANIMATION_CONFIG.spring.bouncy}
                  >
                    <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* 호버 효과 */}
              <AnimatePresence>
                {isHovered && !isSelected && (
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent rounded-2xl"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  />
                )}
              </AnimatePresence>

              {/* 아이콘 */}
              <div className="relative z-10 mb-3">
                <div 
                  className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
                  style={{ backgroundColor: `${style.color}20` }}
                >
                  {style.category === 'chibi' && '🎀'}
                  {style.category === 'cute' && '💕'}
                  {style.category === 'cartoon' && '🌟'}
                  {style.category === 'realistic' && '✨'}
                </div>
              </div>

              {/* 텍스트 정보 */}
              <div className="relative z-10">
                <h3 className="font-semibold text-foreground mb-1">
                  {style.name}
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {style.description}
                </p>
              </div>

              {/* 특징 태그들 */}
              <div className="relative z-10 mt-3 flex flex-wrap gap-1">
                {style.features.slice(0, 2).map((feature, idx) => (
                  <span
                    key={idx}
                    className="px-2 py-1 text-xs bg-background/50 text-muted-foreground rounded-md border border-border/50"
                  >
                    {feature}
                  </span>
                ))}
                {style.features.length > 2 && (
                  <span className="px-2 py-1 text-xs text-muted-foreground">
                    +{style.features.length - 2}
                  </span>
                )}
              </div>

              {/* 애니메이션 효과 */}
              <motion.div
                className="absolute inset-0 rounded-2xl border-2 border-primary pointer-events-none"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={isSelected ? { opacity: 0.3, scale: 1 } : { opacity: 0, scale: 0.8 }}
                transition={ANIMATION_CONFIG.spring.smooth}
              />
            </motion.button>
          );
        })}
      </div>

      {/* 선택된 스타일 세부 정보 */}
      <AnimatePresence mode="wait">
        {selectedStyle && (
          <motion.div
            key={selectedStyle.name}
            className="mt-6 p-4 bg-primary/5 border border-primary/20 rounded-2xl"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={ANIMATION_CONFIG.spring.smooth}
          >
            <div className="flex items-start gap-3">
              <div 
                className="w-10 h-10 rounded-lg flex items-center justify-center text-lg flex-shrink-0"
                style={{ backgroundColor: `${selectedStyle.color}20` }}
              >
                {selectedStyle.category === 'chibi' && '🎀'}
                {selectedStyle.category === 'cute' && '💕'}
                {selectedStyle.category === 'cartoon' && '🌟'}
                {selectedStyle.category === 'realistic' && '✨'}
              </div>
              
              <div className="flex-1">
                <h4 className="font-semibold text-foreground mb-1">
                  {selectedStyle.name}
                </h4>
                <p className="text-sm text-muted-foreground mb-2">
                  {selectedStyle.description}
                </p>
                
                <div className="flex flex-wrap gap-1">
                  {selectedStyle.features?.map((feature, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-1 text-xs bg-primary/10 text-primary rounded-md"
                    >
                      {feature}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 도움말 */}
      <motion.div
        className="mt-4 p-3 bg-info/10 border border-info/20 rounded-xl"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
      >
        <div className="flex items-start gap-2">
          <svg className="w-4 h-4 text-info flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <div className="text-xs text-info">
            <p className="font-medium mb-1">💡 스타일 선택 팁</p>
            <p>각 스타일은 고유한 특징을 가지고 있어요. 캐릭터의 분위기에 맞는 스타일을 선택해보세요!</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export { StyleSelector };


