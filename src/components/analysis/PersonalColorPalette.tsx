"use client";

import { motion } from "framer-motion";
import { CircularProgressbar, buildStyles } from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css";
import type { PersonalColorPaletteProps } from "@/types";
import { getSeasonalColorPalette, generateColorRecommendations } from "@/lib/colorAnalysis";
import { calculateGaugeValue } from "@/lib/visualizationHelpers";

export default function PersonalColorPalette({ colorAnalysis, className = "" }: PersonalColorPaletteProps) {
  const recommendations = generateColorRecommendations(colorAnalysis);
  const gaugeData = calculateGaugeValue(colorAnalysis.confidenceScore);

  return (
    <div className={`space-y-6 ${className}`}>
      {/* 퍼스널 컬러 타입 & 신뢰도 */}
      <motion.div
        className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 border border-purple-200/20 rounded-2xl p-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-xl font-bold flex items-center gap-2">
              <span>🎨</span> {colorAnalysis.seasonalTypeKor}
            </h3>
            <p className="text-sm text-muted-foreground mt-1">{colorAnalysis.subtype}</p>
          </div>
          
          {/* 신뢰도 게이지 */}
          <div className="w-20 h-20">
            <CircularProgressbar
              value={gaugeData.percentage}
              text={`${gaugeData.percentage}%`}
              styles={buildStyles({
                textColor: gaugeData.textColor,
                pathColor: gaugeData.color,
                trailColor: '#f3f4f6',
                textSize: '24px',
                pathTransitionDuration: 1.5,
              })}
            />
          </div>
        </div>
        
        <div className="grid grid-cols-3 gap-4 text-sm">
          <div>
            <p className="text-muted-foreground mb-1">색온도</p>
            <p className="font-medium capitalize">
              {colorAnalysis.colorTemperature === 'warm' ? '웜톤' : 
               colorAnalysis.colorTemperature === 'cool' ? '쿨톤' : '중성톤'}
            </p>
          </div>
          <div>
            <p className="text-muted-foreground mb-1">채도</p>
            <div className="flex items-center gap-2">
              <div className="w-12 h-2 bg-gray-200 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-gray-300 to-pink-500"
                  initial={{ width: 0 }}
                  animate={{ width: `${colorAnalysis.saturationLevel * 10}%` }}
                  transition={{ duration: 1, delay: 0.5 }}
                />
              </div>
              <span className="text-xs font-medium">{colorAnalysis.saturationLevel}/10</span>
            </div>
          </div>
          <div>
            <p className="text-muted-foreground mb-1">명도</p>
            <div className="flex items-center gap-2">
              <div className="w-12 h-2 bg-gray-200 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-gray-800 to-yellow-200"
                  initial={{ width: 0 }}
                  animate={{ width: `${colorAnalysis.brightnessLevel * 10}%` }}
                  transition={{ duration: 1, delay: 0.7 }}
                />
              </div>
              <span className="text-xs font-medium">{colorAnalysis.brightnessLevel}/10</span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* 추천 색상 팔레트 */}
      <motion.div
        className="bg-white/5 rounded-2xl p-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
      >
        <h4 className="text-lg font-bold mb-4 flex items-center gap-2">
          <span>✨</span> 추천 색상
        </h4>
        
        <div className="grid grid-cols-5 gap-3 mb-6">
          {recommendations.recommended.map((color, index) => (
            <motion.div
              key={color.id}
              className="group cursor-pointer"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
            >
              <div
                className="w-full aspect-square rounded-xl shadow-lg border-2 border-white/20 group-hover:border-white/40 transition-all duration-300"
                style={{ backgroundColor: color.hex }}
              />
              <p className="text-xs text-center mt-2 font-medium">{color.name}</p>
              <p className="text-xs text-center text-muted-foreground">{color.hex}</p>
            </motion.div>
          ))}
        </div>
        
        {/* 색상 상세 정보 */}
        <div className="space-y-4">
          <div className="bg-gradient-to-r from-green-500/10 to-emerald-500/10 rounded-xl p-4">
            <h5 className="font-bold text-green-400 mb-3">✅ 잘 어울리는 색상</h5>
            <div className="space-y-2">
              {colorAnalysis.bestColors.slice(0, 3).map((color, index) => (
                <div key={index} className="flex items-center gap-3">
                  <div
                    className="w-5 h-5 rounded-full border border-white/20"
                    style={{ backgroundColor: color.hex }}
                  />
                  <span className="text-sm font-medium">{color.name}</span>
                </div>
              ))}
            </div>
          </div>
          
          <div className="bg-gradient-to-r from-red-500/10 to-pink-500/10 rounded-xl p-4">
            <h5 className="font-bold text-red-400 mb-3">❌ 피해야 할 색상</h5>
            <div className="space-y-2">
              {colorAnalysis.avoidColors.slice(0, 3).map((color, index) => (
                <div key={index} className="flex items-center gap-3">
                  <div
                    className="w-5 h-5 rounded-full border border-white/20"
                    style={{ backgroundColor: color.hex }}
                  />
                  <span className="text-sm font-medium">{color.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>

      {/* 색상 분석 상세 */}
      <motion.div
        className="bg-gradient-to-br from-blue-500/10 to-cyan-500/10 border border-blue-200/20 rounded-2xl p-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.4 }}
      >
        <h4 className="text-lg font-bold mb-4 flex items-center gap-2">
          <span>🔍</span> 상세 분석
        </h4>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-muted-foreground mb-1">피부 언더톤</p>
            <p className="font-medium capitalize">
              {colorAnalysis.colorAnalysisDetails.skinUndertone === 'warm' ? '웜톤' : 
               colorAnalysis.colorAnalysisDetails.skinUndertone === 'cool' ? '쿨톤' : '중성톤'}
            </p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground mb-1">눈동자 색상</p>
            <p className="font-medium">{colorAnalysis.colorAnalysisDetails.eyeColor}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground mb-1">머리카락 색상</p>
            <p className="font-medium">{colorAnalysis.colorAnalysisDetails.hairColor}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground mb-1">입술 색상</p>
            <p className="font-medium">{colorAnalysis.colorAnalysisDetails.lipColor}</p>
          </div>
        </div>
      </motion.div>

      {/* 색상 활용 팁 */}
      <motion.div
        className="bg-gradient-to-br from-amber-500/10 to-orange-500/10 border border-amber-200/20 rounded-2xl p-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.6 }}
      >
        <h4 className="text-lg font-bold mb-4 flex items-center gap-2">
          <span>💡</span> 색상 활용 팁
        </h4>
        
        <div className="space-y-3">
          <div className="bg-white/5 rounded-lg p-3">
            <p className="text-sm font-medium mb-1">메인 컬러</p>
            <p className="text-sm text-muted-foreground">
              상의나 드레스 같은 주요 아이템에 추천 색상을 활용하세요.
            </p>
          </div>
          <div className="bg-white/5 rounded-lg p-3">
            <p className="text-sm font-medium mb-1">포인트 컬러</p>
            <p className="text-sm text-muted-foreground">
              액세서리나 립스틱으로 포인트를 줄 때 활용하면 좋습니다.
            </p>
          </div>
          <div className="bg-white/5 rounded-lg p-3">
            <p className="text-sm font-medium mb-1">조합 활용</p>
            <p className="text-sm text-muted-foreground">
              2-3가지 추천 색상을 조합하여 더욱 세련된 스타일을 연출하세요.
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}