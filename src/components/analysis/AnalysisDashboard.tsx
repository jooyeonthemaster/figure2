"use client";

import { motion } from "framer-motion";
import { LineChart, Line, AreaChart, Area, ResponsiveContainer, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";
import { CircularProgressbar, buildStyles } from "react-circular-progressbar";
import type { AnalysisDashboardProps } from "@/types";
import { calculateGaugeValue, CHART_COLOR_THEMES } from "@/lib/visualizationHelpers";

export default function AnalysisDashboard({ fullResult, className = "" }: AnalysisDashboardProps) {
  const overallScores = [
    {
      label: '퍼스널 컬러',
      score: fullResult.personalColorAnalysis.confidenceScore,
      color: '#FF6B6B',
      icon: '🎨'
    },
    {
      label: '얼굴 분석',
      score: fullResult.faceAnalysis.goldenRatioScore,
      color: '#4ECDC4',
      icon: '👤'
    },
    {
      label: '스타일 매칭',
      score: fullResult.stylePersonality.surveyStyleAlignment,
      color: '#45B7D1',
      icon: '✨'
    },
    {
      label: '전체 조화',
      score: fullResult.overallAnalysis.colorStyleHarmony,
      color: '#96CEB4',
      icon: '🌟'
    }
  ];

  // 가상의 발전 추이 데이터
  const evolutionData = [
    { month: '현재', score: fullResult.overallAnalysis.colorStyleHarmony },
    { month: '1개월', score: fullResult.overallAnalysis.colorStyleHarmony + 3 },
    { month: '3개월', score: fullResult.overallAnalysis.colorStyleHarmony + 8 },
    { month: '6개월', score: fullResult.overallAnalysis.colorStyleHarmony + 12 },
    { month: '1년', score: Math.min(100, fullResult.overallAnalysis.colorStyleHarmony + 18) }
  ];

  // 향수 매칭 트렌드
  const fragranceMatchingData = fullResult.enhancedRecommendations.map((rec, index) => ({
    name: rec.name.split(' - ')[1] || `향수 ${index + 1}`,
    overall: rec.overallHarmonyScore,
    color: rec.personalColorMatch,
    style: rec.stylePersonalityMatch,
    face: rec.faceAnalysisMatch
  }));

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-black/90 text-white p-3 rounded-lg border border-white/20 shadow-xl">
          <p className="font-medium mb-1">{label}</p>
          {payload.map((item: any, index: number) => (
            <p key={index} className="text-sm" style={{ color: item.color }}>
              {item.name}: {item.value}%
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* 종합 대시보드 헤더 */}
      <motion.div
        className="bg-gradient-to-br from-gray-900/50 to-gray-800/50 border border-gray-700 rounded-2xl p-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <h3 className="text-2xl font-bold mb-2 flex items-center gap-2">
          <span>📊</span> 종합 분석 대시보드
        </h3>
        <p className="text-muted-foreground">
          AI 기반 전문가 분석으로 도출된 당신만의 맞춤 프로필
        </p>
      </motion.div>

      {/* 핵심 지표 카드들 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {overallScores.map((item, index) => {
          const gaugeData = calculateGaugeValue(item.score);
          
          return (
            <motion.div
              key={index}
              className="bg-white/5 rounded-xl p-4 text-center"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <div className="text-2xl mb-2">{item.icon}</div>
              <div className="w-16 h-16 mx-auto mb-3">
                <CircularProgressbar
                  value={gaugeData.percentage}
                  text={`${gaugeData.percentage}%`}
                  styles={buildStyles({
                    textColor: gaugeData.textColor,
                    pathColor: item.color,
                    trailColor: '#374151',
                    textSize: '18px',
                    pathTransitionDuration: 1.5,
                  })}
                />
              </div>
              <h4 className="text-sm font-bold mb-1">{item.label}</h4>
              <p className="text-xs text-muted-foreground">{gaugeData.description}</p>
            </motion.div>
          );
        })}
      </div>

      {/* 스타일 발전 추이 */}
      <motion.div
        className="bg-gradient-to-br from-blue-500/10 to-cyan-500/10 border border-blue-200/20 rounded-2xl p-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
      >
        <h4 className="text-lg font-bold mb-4 flex items-center gap-2">
          <span>📈</span> 스타일 발전 예상 추이
        </h4>
        
        <div className="h-64 mb-4">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={evolutionData}>
              <defs>
                <linearGradient id="evolutionGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4ECDC4" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#4ECDC4" stopOpacity={0.1}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis 
                dataKey="month" 
                axisLine={false}
                tick={{ fill: '#9CA3AF', fontSize: 12 }}
              />
              <YAxis 
                domain={[60, 100]} 
                axisLine={false}
                tick={{ fill: '#9CA3AF', fontSize: 12 }}
              />
              <Tooltip content={CustomTooltip} />
              <Area
                type="monotone"
                dataKey="score"
                stroke="#4ECDC4"
                fillOpacity={1}
                fill="url(#evolutionGradient)"
                strokeWidth={3}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        
        <div className="bg-white/5 rounded-lg p-4">
          <h5 className="font-bold text-cyan-400 mb-2">💡 발전 방향 제안</h5>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {fullResult.overallAnalysis.styleEvolutionSuggestion}
          </p>
        </div>
      </motion.div>

      {/* 향수 매칭 비교 */}
      <motion.div
        className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 border border-purple-200/20 rounded-2xl p-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.4 }}
      >
        <h4 className="text-lg font-bold mb-4 flex items-center gap-2">
          <span>🌸</span> 향수별 매칭 분석
        </h4>
        
        <div className="h-64 mb-4">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={fragranceMatchingData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis 
                dataKey="name" 
                axisLine={false}
                tick={{ fill: '#9CA3AF', fontSize: 10 }}
                angle={-45}
                textAnchor="end"
                height={60}
              />
              <YAxis 
                domain={[70, 100]} 
                axisLine={false}
                tick={{ fill: '#9CA3AF', fontSize: 12 }}
              />
              <Tooltip content={CustomTooltip} />
              <Line
                type="monotone"
                dataKey="overall"
                stroke="#FF6B6B"
                strokeWidth={3}
                dot={{ fill: '#FF6B6B', strokeWidth: 2, r: 6 }}
                name="전체 조화도"
              />
              <Line
                type="monotone"
                dataKey="color"
                stroke="#4ECDC4"
                strokeWidth={2}
                strokeDasharray="5 5"
                dot={{ fill: '#4ECDC4', strokeWidth: 2, r: 4 }}
                name="퍼스널 컬러"
              />
              <Line
                type="monotone"
                dataKey="style"
                stroke="#45B7D1"
                strokeWidth={2}
                strokeDasharray="5 5"
                dot={{ fill: '#45B7D1', strokeWidth: 2, r: 4 }}
                name="스타일 매칭"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* 범례 */}
        <div className="flex flex-wrap justify-center gap-6 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-4 h-1 bg-[#FF6B6B]" />
            <span>전체 조화도</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-1 bg-[#4ECDC4] opacity-70" style={{ borderTop: '1px dashed #4ECDC4' }} />
            <span>퍼스널 컬러</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-1 bg-[#45B7D1] opacity-70" style={{ borderTop: '1px dashed #45B7D1' }} />
            <span>스타일 매칭</span>
          </div>
        </div>
      </motion.div>

      {/* 개인화된 인사이트 */}
      <motion.div
        className="bg-gradient-to-br from-yellow-500/10 to-orange-500/10 border border-yellow-200/20 rounded-2xl p-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.6 }}
      >
        <h4 className="text-lg font-bold mb-4 flex items-center gap-2">
          <span>💎</span> 개인화된 인사이트
        </h4>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h5 className="font-bold text-yellow-400 mb-3">🎯 당신의 퍼스널리티 타입</h5>
            <div className="bg-white/5 rounded-lg p-4 mb-4">
              <p className="text-lg font-bold text-primary mb-2">
                {fullResult.overallAnalysis.dominantPersonalityType}
              </p>
              <p className="text-sm text-muted-foreground">
                당신만의 독특한 개성과 매력을 나타내는 대표 타입입니다.
              </p>
            </div>
            
            <h5 className="font-bold text-yellow-400 mb-3">💼 퍼스널 브랜드</h5>
            <div className="bg-white/5 rounded-lg p-4">
              <p className="text-sm text-muted-foreground leading-relaxed">
                {fullResult.overallAnalysis.personalBrandSuggestion}
              </p>
            </div>
          </div>
          
          <div>
            <h5 className="font-bold text-orange-400 mb-3">🚀 자신감 부스팅 팁</h5>
            <div className="space-y-3">
              {fullResult.overallAnalysis.confidenceBoostingTips.map((tip, index) => (
                <motion.div
                  key={index}
                  className="bg-white/5 rounded-lg p-3 flex items-start gap-3"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.8 + index * 0.1 }}
                >
                  <div className="w-6 h-6 rounded-full bg-orange-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-orange-400 text-xs font-bold">{index + 1}</span>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {tip}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>

      {/* 전문가 추천 요약 */}
      <motion.div
        className="bg-gradient-to-br from-green-500/10 to-emerald-500/10 border border-green-200/20 rounded-2xl p-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.8 }}
      >
        <h4 className="text-lg font-bold mb-4 flex items-center gap-2">
          <span>👨‍⚕️</span> 전문가 추천 요약
        </h4>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h5 className="font-bold text-green-400 mb-3">🎨 컬러 & 스타일</h5>
            <div className="space-y-2">
              {fullResult.expertAdvice.personalColorTips.concat(fullResult.expertAdvice.styleTips).slice(0, 3).map((tip, index) => (
                <div key={index} className="flex items-start gap-2 text-sm text-muted-foreground">
                  <span className="text-green-400 mt-1">•</span>
                  <span>{tip}</span>
                </div>
              ))}
            </div>
          </div>
          
          <div>
            <h5 className="font-bold text-green-400 mb-3">🌸 향수 & 라이프스타일</h5>
            <div className="space-y-2">
              {fullResult.expertAdvice.fragranceTips.concat(fullResult.expertAdvice.lifestyleTips).slice(0, 3).map((tip, index) => (
                <div key={index} className="flex items-start gap-2 text-sm text-muted-foreground">
                  <span className="text-green-400 mt-1">•</span>
                  <span>{tip}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>

      {/* 액션 아이템 */}
      <motion.div
        className="bg-gradient-to-br from-indigo-500/10 to-purple-500/10 border border-indigo-200/20 rounded-2xl p-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 1 }}
      >
        <h4 className="text-lg font-bold mb-4 flex items-center gap-2">
          <span>✅</span> 다음 스텝 액션 플랜
        </h4>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white/5 rounded-lg p-4 text-center">
            <div className="text-3xl mb-3">🛍️</div>
            <h5 className="font-bold mb-2">쇼핑 가이드</h5>
            <p className="text-xs text-muted-foreground">
              추천 색상과 스타일로 새로운 룩 시도
            </p>
          </div>
          
          <div className="bg-white/5 rounded-lg p-4 text-center">
            <div className="text-3xl mb-3">🌸</div>
            <h5 className="font-bold mb-2">향수 체험</h5>
            <p className="text-xs text-muted-foreground">
              추천 향수들을 직접 체험해보기
            </p>
          </div>
          
          <div className="bg-white/5 rounded-lg p-4 text-center">
            <div className="text-3xl mb-3">📸</div>
            <h5 className="font-bold mb-2">스타일 기록</h5>
            <p className="text-xs text-muted-foreground">
              새로운 스타일을 시도하고 기록하기
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}