"use client";

import { motion } from "framer-motion";
import type { KeywordCloudData } from "@/types";
import { prepareKeywordCloudData } from "@/lib/visualizationHelpers";

interface KeywordCloudProps {
  keywords: string[];
  values?: number[];
  className?: string;
}

export default function KeywordCloud({ keywords, values, className = "" }: KeywordCloudProps) {
  const cloudData = prepareKeywordCloudData(keywords, values);

  // 키워드 크기 계산 (값에 따라 폰트 크기 조정) - SVG용 더 큰 크기
  const calculateSize = (value: number) => {
    const min = Math.min(...cloudData.map(d => d.value));
    const max = Math.max(...cloudData.map(d => d.value));
    const normalized = (value - min) / (max - min);
    return (20 + normalized * 40); // 20px ~ 60px (SVG용 더 큰 크기)
  };

  // 키워드 위치 계산 (원형 배치)
  const calculatePosition = (index: number, total: number) => {
    const centerX = 50;
    const centerY = 50;
    
    if (index === 0) {
      // 첫 번째는 중앙에
      return { x: centerX, y: centerY };
    }
    
    // 나머지는 원형으로 배치
    const layer = Math.floor((index - 1) / 6) + 1;
    const positionInLayer = (index - 1) % 6;
    const radius = layer * 25; // 레이어마다 25px씩 간격
    const angle = (positionInLayer / 6) * 2 * Math.PI;
    
    const x = centerX + Math.cos(angle) * radius;
    const y = centerY + Math.sin(angle) * radius;
    
    return { x, y };
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* 키워드 클라우드 */}
      <motion.div
        className="bg-gradient-to-br from-indigo-500/10 to-purple-500/10 border border-indigo-200/20 rounded-2xl p-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <h4 className="text-lg font-bold mb-6 flex items-center gap-2">
          <span>☁️</span> 키워드 클라우드
        </h4>
        
        {/* 커스텀 키워드 클라우드 */}
        <div className="relative h-80 bg-white/5 rounded-xl overflow-hidden">
          <svg
            width="100%"
            height="100%"
            viewBox="0 0 100 100"
            className="absolute inset-0"
          >
            {cloudData.map((item, index) => {
              const position = calculatePosition(index, cloudData.length);
              const fontSize = calculateSize(item.value);
              
              return (
                <motion.text
                  key={index}
                  x={position.x}
                  y={position.y}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fill={item.color}
                  fontSize={`${fontSize / 6}px`} // SVG 좌표계에 맞춰 조정 (더 큰 크기)
                  fontWeight="600"
                  className="cursor-pointer select-none"
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ 
                    duration: 0.6, 
                    delay: index * 0.1,
                    type: "spring",
                    stiffness: 100
                  }}
                  whileHover={{ scale: 1.1 }}
                >
                  {item.text}
                </motion.text>
              );
            })}
          </svg>
        </div>
        
        {/* 키워드 범례 */}
        <div className="mt-6">
          <h5 className="text-sm font-bold text-muted-foreground mb-3">키워드 중요도</h5>
          <div className="flex flex-wrap gap-2">
            {cloudData
              .sort((a, b) => b.value - a.value)
              .slice(0, 6)
              .map((item, index) => (
                <motion.div
                  key={index}
                  className="flex items-center gap-2 bg-white/5 rounded-lg px-3 py-2"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.8 + index * 0.1 }}
                >
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-sm font-medium">{item.text}</span>
                  <span className="text-xs text-muted-foreground">
                    ({Math.round(item.value)}%)
                  </span>
                </motion.div>
              ))}
          </div>
        </div>
      </motion.div>

      {/* 대체 버전: 태그 스타일 키워드 클라우드 */}
      <motion.div
        className="bg-gradient-to-br from-teal-500/10 to-green-500/10 border border-teal-200/20 rounded-2xl p-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.3 }}
      >
        <h4 className="text-lg font-bold mb-4 flex items-center gap-2">
          <span>🏷️</span> 키워드 태그
        </h4>
        
        <div className="flex flex-wrap gap-3 justify-center">
          {cloudData
            .sort((a, b) => b.value - a.value)
            .map((item, index) => {
              const size = calculateSize(item.value);
              const intensity = (item.value - Math.min(...cloudData.map(d => d.value))) / 
                              (Math.max(...cloudData.map(d => d.value)) - Math.min(...cloudData.map(d => d.value)));
              
              return (
                <motion.div
                  key={index}
                  className="relative group cursor-pointer"
                  initial={{ opacity: 0, scale: 0.5, rotate: Math.random() * 20 - 10 }}
                  animate={{ opacity: 1, scale: 1, rotate: 0 }}
                  transition={{ 
                    duration: 0.5, 
                    delay: index * 0.1,
                    type: "spring",
                    stiffness: 120
                  }}
                  whileHover={{ 
                    scale: 1.1, 
                    rotate: Math.random() * 6 - 3,
                    transition: { duration: 0.2 }
                  }}
                  whileTap={{ scale: 0.95 }}
                >
                  <div
                    className={`px-4 py-2 rounded-full border-2 transition-all duration-300 ${
                      intensity > 0.7 
                        ? 'bg-gradient-to-r from-purple-500/30 to-pink-500/30 border-purple-400/50 shadow-lg' 
                        : intensity > 0.4
                        ? 'bg-gradient-to-r from-blue-500/20 to-cyan-500/20 border-blue-400/40'
                        : 'bg-gradient-to-r from-gray-500/15 to-slate-500/15 border-gray-400/30'
                    }`}
                    style={{
                      borderColor: item.color + '80', // 투명도 추가
                      boxShadow: `0 0 20px ${item.color}40`
                    }}
                  >
                    <span
                      className="font-bold"
                      style={{ 
                        fontSize: `${Math.max(8, size * 0.3)}px`, // 절반으로 축소 (최소 8px)
                        color: item.color
                      }}
                    >
                      {item.text}
                    </span>
                  </div>
                  
                  {/* 호버 툴팁 */}
                  <div className="absolute -top-12 left-1/2 transform -translate-x-1/2 bg-black/80 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-10">
                    중요도: {Math.round(item.value)}%
                  </div>
                </motion.div>
              );
            })}
        </div>
      </motion.div>

      {/* 키워드 분석 */}
      <motion.div
        className="bg-white/5 rounded-2xl p-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.6 }}
      >
        <h4 className="text-lg font-bold mb-4 flex items-center gap-2">
          <span>📈</span> 키워드 분석
        </h4>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-gradient-to-r from-green-500/10 to-emerald-500/10 rounded-lg p-4">
            <h5 className="font-bold text-green-400 mb-2">가장 강한 특성</h5>
            <p className="text-lg font-bold">{cloudData[0]?.text}</p>
            <p className="text-sm text-muted-foreground">
              {Math.round(cloudData[0]?.value || 0)}% 매칭
            </p>
          </div>
          
          <div className="bg-gradient-to-r from-blue-500/10 to-cyan-500/10 rounded-lg p-4">
            <h5 className="font-bold text-blue-400 mb-2">총 키워드 수</h5>
            <p className="text-lg font-bold">{cloudData.length}개</p>
            <p className="text-sm text-muted-foreground">
              분석된 특성들
            </p>
          </div>
          
          <div className="bg-gradient-to-r from-purple-500/10 to-pink-500/10 rounded-lg p-4">
            <h5 className="font-bold text-purple-400 mb-2">평균 매칭도</h5>
            <p className="text-lg font-bold">
              {Math.round(cloudData.reduce((sum, item) => sum + item.value, 0) / cloudData.length)}%
            </p>
            <p className="text-sm text-muted-foreground">
              전체 평균
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}