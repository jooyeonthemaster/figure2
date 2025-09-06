"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { MOBILE_CONFIG } from "@/lib/constants";
import { Header } from "./Header";
import { BottomNavigation } from "./BottomNavigation";

interface MobileLayoutProps {
  children: React.ReactNode;
  className?: string;
  showHeader?: boolean;
  showBottomNav?: boolean;
  currentTab?: string;
  onTabChange?: (tabId: string) => void;
  onLoginClick?: () => void;
}

const MobileLayout: React.FC<MobileLayoutProps> = ({
  children,
  className,
  showHeader = true,
  showBottomNav = true,
  currentTab = 'home',
  onTabChange = () => {},
  onLoginClick
}) => {
  const [isScrolled, setIsScrolled] = useState(false);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const scrollTop = e.currentTarget.scrollTop;
    setIsScrolled(scrollTop > 20);
  };

  return (
    <div className={cn(
      "min-h-screen bg-background text-foreground",
      "max-w-sm mx-auto relative overflow-hidden",
      className
    )}>
      {/* 헤더 */}
      {showHeader && <Header onLoginClick={onLoginClick} />}

      {/* 메인 콘텐츠 */}
      <motion.main
        className={cn(
          "relative z-10 min-h-screen",
          showHeader && `pt-[${MOBILE_CONFIG.headerHeight}px]`,
          showBottomNav && `pb-[${MOBILE_CONFIG.bottomNavHeight + 20}px]`
        )}
        style={{
          paddingTop: showHeader ? MOBILE_CONFIG.headerHeight : 0,
          paddingBottom: showBottomNav ? MOBILE_CONFIG.bottomNavHeight + 20 : 0
        }}
        onScroll={handleScroll}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={currentTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ 
              type: "spring", 
              stiffness: 300, 
              damping: 30,
              duration: 0.3 
            }}
            className="relative z-10"
          >
            {children}
          </motion.div>
        </AnimatePresence>

        {/* 스크롤 그라디언트 오버레이 */}
        <AnimatePresence>
          {isScrolled && showHeader && (
            <motion.div
              className="fixed top-0 left-1/2 transform -translate-x-1/2 w-full max-w-sm h-20 bg-gradient-to-b from-background/80 to-transparent pointer-events-none z-30"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            />
          )}
        </AnimatePresence>
      </motion.main>

      {/* 하단 네비게이션 */}
      {showBottomNav && (
        <BottomNavigation
          activeTab={currentTab}
          onTabChange={onTabChange}
        />
      )}

      {/* 배경 그라디언트 */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-secondary/5" />
        <div className="absolute top-0 left-0 w-full h-1/3 bg-gradient-to-b from-primary/10 to-transparent opacity-50" />
        <div className="absolute bottom-0 right-0 w-2/3 h-2/3 bg-gradient-to-tl from-accent/10 to-transparent opacity-30" />
      </div>

      {/* 데코레이션 요소들 */}
      <div className="fixed inset-0 -z-5 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute top-20 -right-10 w-40 h-40 bg-primary/5 rounded-full blur-3xl"
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.5, 0.3]
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
        <motion.div
          className="absolute bottom-40 -left-10 w-32 h-32 bg-secondary/5 rounded-full blur-3xl"
          animate={{
            scale: [1.2, 1, 1.2],
            opacity: [0.2, 0.4, 0.2]
          }}
          transition={{
            duration: 6,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 2
          }}
        />
      </div>
    </div>
  );
};

export { MobileLayout };
