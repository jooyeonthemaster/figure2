"use client";

import { motion } from "framer-motion";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell, PieChart, Pie, Tooltip } from "recharts";
import { CircularProgressbar, buildStyles } from "react-circular-progressbar";
import type { FragranceHarmonyChartProps } from "@/types";
import { prepareHarmonyScoreData, prepareNoteDistributionData } from "@/lib/chartHelpers";
import { calculateGaugeValue, CHART_COLOR_THEMES } from "@/lib/visualizationHelpers";

export default function FragranceHarmonyChart({ recommendations, className = "" }: FragranceHarmonyChartProps) {
  const harmonyData = prepareHarmonyScoreData(recommendations);
  const topRecommendation = recommendations[0];
  
  // 향수 노트 분포 데이터 (첫 번째 추천 향수 기준)
  const noteDistribution = topRecommendation?.notes ? [
    { name: '탑노트', value: 35, notes: topRecommendation.notes.top, color: '#FFD700' },
    { name: '미들노트', value: 45, notes: topRecommendation.notes.middle, color: '#FF69B4' },
    { name: '베이스노트', value: 20, notes: topRecommendation.notes.base, color: '#8B4513' }
  ] : [];

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-black/80 text-white p-3 rounded-lg border border-white/20">
          <p className="font-medium">{label}</p>
          <p className="text-sm">
            매칭도: <span className="font-bold">{payload[0].value}%</span>
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* 전체 조화도 게이지 */}
      <motion.div
        className="bg-gradient-to-br from-rose-500/10 to-pink-500/10 border border-rose-200/20 rounded-2xl p-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
          <span>🌸</span> 향수 조화도 분석
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {recommendations.slice(0, 3).map((rec, index) => {
            const gaugeData = calculateGaugeValue(rec.overallHarmonyScore);
            
            return (
              <motion.div
                key={index}
                className="text-center"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: index * 0.2 }}
              >
                <div className="w-24 h-24 mx-auto mb-4">
                  <CircularProgressbar
                    value={gaugeData.percentage}
                    text={`${gaugeData.percentage}%`}
                    styles={buildStyles({
                      textColor: gaugeData.textColor,
                      pathColor: gaugeData.color,
                      trailColor: '#374151',
                      textSize: '16px',
                      pathTransitionDuration: 1.5,
                    })}
                  />
                </div>
                <h4 className="font-bold text-sm mb-1">
                  {rec.name.split(' - ')[1] || rec.name}
                </h4>
                <p className="text-xs text-muted-foreground mb-2">{rec.category}</p>
                <p className="text-xs px-2 py-1 rounded-full bg-white/10">
                  {gaugeData.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </motion.div>

      {/* 향수별 매칭 요소 분석 */}
      <motion.div
        className="bg-white/5 rounded-2xl p-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
      >
        <h4 className="text-lg font-bold mb-6 flex items-center gap-2">
          <span>📊</span> 매칭 요소별 분석
        </h4>
        
        <div className="space-y-6">
          {recommendations.slice(0, 3).map((rec, index) => (
            <motion.div
              key={index}
              className="bg-gradient-to-r from-white/5 to-white/10 rounded-xl p-4"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.3 + index * 0.1 }}
            >
              <h5 className="font-bold mb-3 text-lg">
                {rec.name} 
                <span className="text-sm font-normal text-muted-foreground ml-2">
                  (전체 조화도: {rec.overallHarmonyScore}%)
                </span>
              </h5>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: '퍼스널 컬러', value: rec.personalColorMatch, color: '#FF6B6B' },
                  { label: '스타일 매칭', value: rec.stylePersonalityMatch, color: '#4ECDC4' },
                  { label: '얼굴 분석', value: rec.faceAnalysisMatch, color: '#45B7D1' },
                  { label: '전체 조화', value: rec.overallHarmonyScore, color: '#96CEB4' }
                ].map((item, idx) => (
                  <div key={idx} className="text-center">
                    <p className="text-xs text-muted-foreground mb-2">{item.label}</p>
                    <div className="h-2 bg-gray-600 rounded-full overflow-hidden mb-2">
                      <motion.div
                        className="h-full rounded-full"
                        style={{ backgroundColor: item.color }}
                        initial={{ width: 0 }}
                        animate={{ width: `${item.value}%` }}
                        transition={{ duration: 1, delay: 0.5 + index * 0.1 + idx * 0.1 }}
                      />
                    </div>
                    <p className="text-sm font-bold" style={{ color: item.color }}>
                      {item.value}%
                    </p>
                  </div>
                ))}
              </div>
              
              {/* 매칭 포인트 */}
              <div className="mt-4 bg-white/5 rounded-lg p-3">
                <p className="text-xs font-bold text-yellow-400 mb-2">✨ 매칭 포인트</p>
                <div className="space-y-1">
                  {rec.uniqueMatchingPoints.map((point, pointIndex) => (
                    <p key={pointIndex} className="text-xs text-muted-foreground flex items-start gap-2">
                      <span className="text-yellow-400 mt-0.5">•</span>
                      {point}
                    </p>
                  ))}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* 향 노트 분포 (첫 번째 추천 향수) */}
      {topRecommendation && (
        <motion.div
          className="bg-gradient-to-br from-amber-500/10 to-orange-500/10 border border-amber-200/20 rounded-2xl p-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          <h4 className="text-lg font-bold mb-6 flex items-center gap-2">
            <span>🎭</span> {topRecommendation.name} 향 노트 분석
          </h4>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* 파이 차트 */}
            <div className="flex justify-center">
              <div className="w-48 h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={noteDistribution}
                      cx="50%"
                      cy="50%"
                      innerRadius={40}
                      outerRadius={80}
                      dataKey="value"
                    >
                      {noteDistribution.map((entry, index) => (
                        <Cell key={index} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip content={CustomTooltip} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
            
            {/* 노트 상세 */}
            <div className="space-y-4">
              {noteDistribution.map((note, index) => (
                <motion.div
                  key={index}
                  className="bg-white/5 rounded-lg p-4"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5, delay: 0.6 + index * 0.1 }}
                >
                  <div className="flex items-center gap-3 mb-2">
                    <div
                      className="w-4 h-4 rounded-full"
                      style={{ backgroundColor: note.color }}
                    />
                    <h5 className="font-bold">{note.name}</h5>
                    <span className="text-sm text-muted-foreground">({note.value}%)</span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {note.notes.join(', ')}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {/* 상황별/계절별 적합도 */}
      {topRecommendation && (
        <motion.div
          className="bg-gradient-to-br from-green-500/10 to-emerald-500/10 border border-green-200/20 rounded-2xl p-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
        >
          <h4 className="text-lg font-bold mb-6 flex items-center gap-2">
            <span>📅</span> 상황별 추천도
          </h4>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* 상황별 */}
            <div>
              <h5 className="font-bold text-green-400 mb-4">🎯 상황별 적합도</h5>
              <div className="space-y-3">
                {topRecommendation.occasions && Object.entries(topRecommendation.occasions).map(([occasion, score], index) => {
                  const occasionLabels: Record<string, string> = {
                    work: '직장 👔',
                    casual: '일상 👕',
                    romantic: '데이트 💕',
                    formal: '정장 🎩',
                    social: '소셜 🎉'
                  };
                  
                  return (
                    <div key={occasion} className="flex items-center gap-3">
                      <div className="w-16 text-sm">{occasionLabels[occasion] || occasion}</div>
                      <div className="flex-1 h-2 bg-gray-600 rounded-full overflow-hidden">
                        <motion.div
                          className="h-full bg-gradient-to-r from-green-400 to-emerald-400"
                          initial={{ width: 0 }}
                          animate={{ width: `${score}%` }}
                          transition={{ duration: 1, delay: 0.8 + index * 0.1 }}
                        />
                      </div>
                      <span className="text-sm font-medium w-10">{score}%</span>
                    </div>
                  );
                })}
              </div>
            </div>
            
            {/* 계절별 */}
            <div>
              <h5 className="font-bold text-blue-400 mb-4">🌍 계절별 적합도</h5>
              <div className="space-y-3">
                {topRecommendation.seasonal && Object.entries(topRecommendation.seasonal).map(([season, score], index) => {
                  const seasonLabels: Record<string, string> = {
                    spring: '봄 🌸',
                    summer: '여름 ☀️',
                    autumn: '가을 🍂',
                    winter: '겨울 ❄️'
                  };
                  
                  return (
                    <div key={season} className="flex items-center gap-3">
                      <div className="w-16 text-sm">{seasonLabels[season] || season}</div>
                      <div className="flex-1 h-2 bg-gray-600 rounded-full overflow-hidden">
                        <motion.div
                          className="h-full bg-gradient-to-r from-blue-400 to-cyan-400"
                          initial={{ width: 0 }}
                          animate={{ width: `${score}%` }}
                          transition={{ duration: 1, delay: 1 + index * 0.1 }}
                        />
                      </div>
                      <span className="text-sm font-medium w-10">{score}%</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}