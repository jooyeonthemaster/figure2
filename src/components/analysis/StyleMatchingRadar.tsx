"use client";

import { motion } from "framer-motion";
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from "recharts";
import type { StyleMatchingRadarProps } from "@/types";
import { prepareRadarChartData } from "@/lib/chartHelpers";
import { createChartAnimation } from "@/lib/visualizationHelpers";

export default function StyleMatchingRadar({ styleData, className = "" }: StyleMatchingRadarProps) {
  const chartData = prepareRadarChartData(styleData);
  const animation = createChartAnimation('scale');

  return (
    <div className={`space-y-6 ${className}`}>
      {/* 스타일 매칭도 */}
      <motion.div
        className="bg-gradient-to-br from-cyan-500/10 to-blue-500/10 border border-cyan-200/20 rounded-2xl p-6"
        {...animation}
      >
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-xl font-bold flex items-center gap-2">
              <span>📊</span> 스타일 분석
            </h3>
            <p className="text-sm text-muted-foreground mt-1">
              설문 응답과 실제 스타일의 매칭도: {styleData.surveyStyleAlignment}%
            </p>
          </div>
          
          {/* 전체 매칭도 게이지 */}
          <div className="text-center">
            <div className="text-2xl font-bold text-primary">
              {styleData.surveyStyleAlignment}%
            </div>
            <div className="text-xs text-muted-foreground">전체 일치도</div>
          </div>
        </div>

        {/* 레이더 차트 */}
        <div className="h-80 mb-6">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={chartData}>
              <PolarGrid stroke="#374151" />
              <PolarAngleAxis 
                dataKey="category" 
                className="text-xs"
                tick={{ fill: '#9CA3AF', fontSize: 12 }}
              />
              <PolarRadiusAxis 
                angle={90} 
                domain={[0, 100]} 
                className="text-xs"
                tick={{ fill: '#9CA3AF', fontSize: 10 }}
              />
              <Radar
                name="현재"
                dataKey="current"
                stroke="#4ECDC4"
                fill="#4ECDC4"
                fillOpacity={0.1}
                strokeWidth={2}
                dot={{ fill: '#4ECDC4', strokeWidth: 2, r: 4 }}
              />
              <Radar
                name="잠재력"
                dataKey="potential"
                stroke="#FF6B6B"
                fill="#FF6B6B"
                fillOpacity={0.05}
                strokeWidth={2}
                strokeDasharray="5 5"
                dot={{ fill: '#FF6B6B', strokeWidth: 2, r: 3 }}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* 범례 */}
        <div className="flex justify-center gap-6 mb-4">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-[#4ECDC4] rounded-full opacity-80" />
            <span className="text-sm font-medium">현재 스타일</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 border-2 border-[#FF6B6B] border-dashed rounded-full" />
            <span className="text-sm font-medium">발전 가능성</span>
          </div>
        </div>
      </motion.div>

      {/* 스타일 키워드 */}
      <motion.div
        className="bg-white/5 rounded-2xl p-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
      >
        <h4 className="text-lg font-bold mb-4 flex items-center gap-2">
          <span>🏷️</span> 당신의 스타일 키워드
        </h4>
        
        <div className="flex flex-wrap gap-2 mb-6">
          {styleData.currentStyleKeywords.map((keyword, index) => (
            <motion.span
              key={index}
              className="px-3 py-1 bg-gradient-to-r from-cyan-500/20 to-blue-500/20 text-cyan-400 rounded-full text-sm font-medium border border-cyan-500/30"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ scale: 1.05 }}
            >
              {keyword}
            </motion.span>
          ))}
        </div>

        {/* 성격 특성 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <h5 className="font-bold text-purple-400 mb-3">✨ 성격 특성</h5>
            <div className="space-y-2">
              {styleData.personalityTraits.map((trait, index) => (
                <motion.div
                  key={index}
                  className="flex items-center gap-2 text-sm"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + index * 0.1 }}
                >
                  <div className="w-2 h-2 bg-purple-400 rounded-full" />
                  <span>{trait}</span>
                </motion.div>
              ))}
            </div>
          </div>
          
          <div>
            <h5 className="font-bold text-green-400 mb-3">🌟 독특한 매력</h5>
            <div className="space-y-2">
              {styleData.uniqueCharacteristics.map((characteristic, index) => (
                <motion.div
                  key={index}
                  className="flex items-center gap-2 text-sm"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + index * 0.1 }}
                >
                  <div className="w-2 h-2 bg-green-400 rounded-full" />
                  <span>{characteristic}</span>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>

      {/* 스타일 진화 제안 */}
      <motion.div
        className="bg-gradient-to-br from-yellow-500/10 to-orange-500/10 border border-yellow-200/20 rounded-2xl p-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.4 }}
      >
        <h4 className="text-lg font-bold mb-4 flex items-center gap-2">
          <span>🚀</span> 스타일 발전 방향
        </h4>
        
        <div className="bg-white/5 rounded-xl p-4 mb-4">
          <p className="text-muted-foreground leading-relaxed">
            {styleData.styleEvolution}
          </p>
        </div>
        
        {/* 패션 성격 분석 */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white/5 rounded-lg p-3">
            <p className="text-xs text-muted-foreground mb-1">주요 스타일</p>
            <p className="font-medium text-sm">{styleData.fashionPersonality.dominantStyle}</p>
          </div>
          <div className="bg-white/5 rounded-lg p-3">
            <p className="text-xs text-muted-foreground mb-1">보조 스타일</p>
            <p className="font-medium text-sm">{styleData.fashionPersonality.secondaryStyle}</p>
          </div>
          <div className="bg-white/5 rounded-lg p-3">
            <p className="text-xs text-muted-foreground mb-1">스타일 일관성</p>
            <div className="flex items-center gap-2">
              <div className="w-16 h-2 bg-gray-600 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-yellow-400 to-orange-400"
                  initial={{ width: 0 }}
                  animate={{ width: `${styleData.fashionPersonality.styleConsistency}%` }}
                  transition={{ duration: 1, delay: 0.6 }}
                />
              </div>
              <span className="text-xs font-medium">{styleData.fashionPersonality.styleConsistency}%</span>
            </div>
          </div>
          <div className="bg-white/5 rounded-lg p-3">
            <p className="text-xs text-muted-foreground mb-1">성격 매칭도</p>
            <div className="flex items-center gap-2">
              <div className="w-16 h-2 bg-gray-600 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-green-400 to-emerald-400"
                  initial={{ width: 0 }}
                  animate={{ width: `${styleData.fashionPersonality.personalityMatch}%` }}
                  transition={{ duration: 1, delay: 0.8 }}
                />
              </div>
              <span className="text-xs font-medium">{styleData.fashionPersonality.personalityMatch}%</span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* 시각적 인상 분석 */}
      <motion.div
        className="bg-gradient-to-br from-pink-500/10 to-rose-500/10 border border-pink-200/20 rounded-2xl p-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.6 }}
      >
        <h4 className="text-lg font-bold mb-4 flex items-center gap-2">
          <span>👁️</span> 시각적 인상
        </h4>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <p className="text-sm font-medium text-pink-400 mb-2">첫인상</p>
            <p className="text-sm text-muted-foreground mb-4">
              {styleData.visualImpression.firstImpression}
            </p>
            
            <p className="text-sm font-medium text-pink-400 mb-2">전체 분위기</p>
            <p className="text-sm text-muted-foreground">
              {styleData.visualImpression.overallAura}
            </p>
          </div>
          
          <div>
            <p className="text-sm font-medium text-pink-400 mb-2">기억에 남는 특징</p>
            <div className="space-y-1 mb-4">
              {styleData.visualImpression.memorableFeatures.map((feature, index) => (
                <div key={index} className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span className="text-pink-400">•</span>
                  {feature}
                </div>
              ))}
            </div>
            
            <p className="text-sm font-medium text-pink-400 mb-2">친근함 지수</p>
            <div className="flex items-center gap-2">
              <div className="flex-1 h-2 bg-gray-600 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-pink-400 to-rose-400"
                  initial={{ width: 0 }}
                  animate={{ width: `${styleData.visualImpression.approachability}%` }}
                  transition={{ duration: 1, delay: 1 }}
                />
              </div>
              <span className="text-xs font-medium">{styleData.visualImpression.approachability}%</span>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}