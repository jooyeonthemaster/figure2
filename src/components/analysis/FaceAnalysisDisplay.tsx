"use client";

import { motion } from "framer-motion";
import { CircularProgressbar, buildStyles } from "react-circular-progressbar";
import type { FaceAnalysisDisplayProps } from "@/types";
import { calculateGaugeValue } from "@/lib/visualizationHelpers";

export default function FaceAnalysisDisplay({ faceAnalysis, className = "" }: FaceAnalysisDisplayProps) {
  const goldenRatioGauge = calculateGaugeValue(faceAnalysis.goldenRatioScore);
  const harmonyGauge = calculateGaugeValue(faceAnalysis.facialHarmony.overallBalance);

  // 얼굴형 아이콘 매핑
  const faceShapeIcons: Record<string, string> = {
    '타원형': '⭕',
    '원형': '🔵',
    '사각형': '⬜',
    '하트형': '💖',
    '다이아몬드형': '💎',
    '직사각형': '▬',
    '역삼각형': '🔺',
    '삼각형': '🔻'
  };

  // 특징별 점수 계산
  const calculateFeatureScore = (feature: any): number => {
    // 특징의 균형과 비율을 기반으로 점수 계산
    if (typeof feature === 'object' && feature !== null) {
      if ('proportion' in feature) {
        return feature.proportion === '균형잡힌' ? 90 : 
               feature.proportion === '작음' || feature.proportion === '큼' ? 75 : 80;
      }
      if ('size' in feature) {
        return feature.size === '보통' ? 90 : 
               feature.size === '큼' || feature.size === '작음' ? 80 : 75;
      }
    }
    return 80; // 기본 점수
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* 얼굴형 & 황금비율 */}
      <motion.div
        className="bg-gradient-to-br from-violet-500/10 to-purple-500/10 border border-violet-200/20 rounded-2xl p-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
          <span>👤</span> 얼굴 분석
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* 얼굴형 */}
          <div className="text-center">
            <div className="text-6xl mb-3">
              {faceShapeIcons[faceAnalysis.faceShape] || '👤'}
            </div>
            <h4 className="text-lg font-bold mb-2">{faceAnalysis.faceShape}</h4>
            <p className="text-sm text-muted-foreground">얼굴형</p>
          </div>
          
          {/* 황금비율 점수 */}
          <div className="text-center">
            <div className="w-20 h-20 mx-auto mb-3">
              <CircularProgressbar
                value={goldenRatioGauge.percentage}
                text={`${goldenRatioGauge.percentage}%`}
                styles={buildStyles({
                  textColor: goldenRatioGauge.textColor,
                  pathColor: goldenRatioGauge.color,
                  trailColor: '#374151',
                  textSize: '20px',
                  pathTransitionDuration: 1.5,
                })}
              />
            </div>
            <h4 className="text-lg font-bold mb-2">황금비율</h4>
            <p className="text-sm text-muted-foreground">{goldenRatioGauge.description}</p>
          </div>
          
          {/* 전체 조화도 */}
          <div className="text-center">
            <div className="w-20 h-20 mx-auto mb-3">
              <CircularProgressbar
                value={harmonyGauge.percentage}
                text={`${harmonyGauge.percentage}%`}
                styles={buildStyles({
                  textColor: harmonyGauge.textColor,
                  pathColor: harmonyGauge.color,
                  trailColor: '#374151',
                  textSize: '20px',
                  pathTransitionDuration: 1.8,
                })}
              />
            </div>
            <h4 className="text-lg font-bold mb-2">전체 조화</h4>
            <p className="text-sm text-muted-foreground">{harmonyGauge.description}</p>
          </div>
        </div>
      </motion.div>

      {/* 이목구비 상세 분석 */}
      <motion.div
        className="bg-white/5 rounded-2xl p-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
      >
        <h4 className="text-lg font-bold mb-6 flex items-center gap-2">
          <span>✨</span> 이목구비 분석
        </h4>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* 눈 */}
          <motion.div
            className="bg-gradient-to-r from-blue-500/10 to-cyan-500/10 rounded-xl p-4"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <h5 className="font-bold text-blue-400 mb-3 flex items-center gap-2">
              👀 눈
            </h5>
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">모양</span>
                <span className="text-sm font-medium">{faceAnalysis.features.eyes.shape}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">크기</span>
                <span className="text-sm font-medium">{faceAnalysis.features.eyes.size}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">간격</span>
                <span className="text-sm font-medium">{faceAnalysis.features.eyes.distance}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">색상</span>
                <div className="flex items-center gap-2">
                  <div
                    className="w-4 h-4 rounded-full border border-white/20"
                    style={{ backgroundColor: faceAnalysis.features.eyes.dominantColor }}
                  />
                  <span className="text-sm font-medium">어두운 갈색</span>
                </div>
              </div>
              
              {/* 점수 바 */}
              <div className="mt-3">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs text-muted-foreground">조화도</span>
                  <span className="text-xs font-medium">{calculateFeatureScore(faceAnalysis.features.eyes)}%</span>
                </div>
                <div className="h-2 bg-gray-600 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-gradient-to-r from-blue-400 to-cyan-400"
                    initial={{ width: 0 }}
                    animate={{ width: `${calculateFeatureScore(faceAnalysis.features.eyes)}%` }}
                    transition={{ duration: 1, delay: 0.5 }}
                  />
                </div>
              </div>
            </div>
          </motion.div>

          {/* 눈썹 */}
          <motion.div
            className="bg-gradient-to-r from-green-500/10 to-emerald-500/10 rounded-xl p-4"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            <h5 className="font-bold text-green-400 mb-3 flex items-center gap-2">
              〰️ 눈썹
            </h5>
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">아치</span>
                <span className="text-sm font-medium">{faceAnalysis.features.eyebrows.arch}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">두께</span>
                <span className="text-sm font-medium">{faceAnalysis.features.eyebrows.thickness}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">모양</span>
                <span className="text-sm font-medium">{faceAnalysis.features.eyebrows.shape}</span>
              </div>
              
              <div className="mt-3">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs text-muted-foreground">조화도</span>
                  <span className="text-xs font-medium">{calculateFeatureScore(faceAnalysis.features.eyebrows)}%</span>
                </div>
                <div className="h-2 bg-gray-600 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-gradient-to-r from-green-400 to-emerald-400"
                    initial={{ width: 0 }}
                    animate={{ width: `${calculateFeatureScore(faceAnalysis.features.eyebrows)}%` }}
                    transition={{ duration: 1, delay: 0.6 }}
                  />
                </div>
              </div>
            </div>
          </motion.div>

          {/* 코 */}
          <motion.div
            className="bg-gradient-to-r from-yellow-500/10 to-amber-500/10 rounded-xl p-4"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
          >
            <h5 className="font-bold text-yellow-400 mb-3 flex items-center gap-2">
              👃 코
            </h5>
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">모양</span>
                <span className="text-sm font-medium">{faceAnalysis.features.nose.shape}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">비율</span>
                <span className="text-sm font-medium">{faceAnalysis.features.nose.proportion}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">콧대</span>
                <span className="text-sm font-medium">{faceAnalysis.features.nose.bridge}</span>
              </div>
              
              <div className="mt-3">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs text-muted-foreground">조화도</span>
                  <span className="text-xs font-medium">{calculateFeatureScore(faceAnalysis.features.nose)}%</span>
                </div>
                <div className="h-2 bg-gray-600 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-gradient-to-r from-yellow-400 to-amber-400"
                    initial={{ width: 0 }}
                    animate={{ width: `${calculateFeatureScore(faceAnalysis.features.nose)}%` }}
                    transition={{ duration: 1, delay: 0.7 }}
                  />
                </div>
              </div>
            </div>
          </motion.div>

          {/* 입술 */}
          <motion.div
            className="bg-gradient-to-r from-pink-500/10 to-rose-500/10 rounded-xl p-4"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.6 }}
          >
            <h5 className="font-bold text-pink-400 mb-3 flex items-center gap-2">
              👄 입술
            </h5>
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">모양</span>
                <span className="text-sm font-medium">{faceAnalysis.features.lips.shape}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">도톰함</span>
                <span className="text-sm font-medium">{faceAnalysis.features.lips.fullness}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">비율</span>
                <span className="text-sm font-medium">{faceAnalysis.features.lips.proportion}</span>
              </div>
              
              <div className="mt-3">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs text-muted-foreground">조화도</span>
                  <span className="text-xs font-medium">{calculateFeatureScore(faceAnalysis.features.lips)}%</span>
                </div>
                <div className="h-2 bg-gray-600 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-gradient-to-r from-pink-400 to-rose-400"
                    initial={{ width: 0 }}
                    animate={{ width: `${calculateFeatureScore(faceAnalysis.features.lips)}%` }}
                    transition={{ duration: 1, delay: 0.8 }}
                  />
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.div>

      {/* 얼굴 비율 분석 */}
      <motion.div
        className="bg-gradient-to-br from-indigo-500/10 to-purple-500/10 border border-indigo-200/20 rounded-2xl p-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.4 }}
      >
        <h4 className="text-lg font-bold mb-6 flex items-center gap-2">
          <span>📏</span> 얼굴 비율 분석
        </h4>
        
        <div className="space-y-4">
          {/* 3등분 비율 */}
          <div>
            <h5 className="font-bold text-indigo-400 mb-3">삼등분 비율</h5>
            <div className="space-y-3">
              {[
                { label: '상단 (이마)', ratio: faceAnalysis.facialHarmony.upperFaceRatio, color: '#6366f1' },
                { label: '중간 (눈~코)', ratio: faceAnalysis.facialHarmony.middleFaceRatio, color: '#8b5cf6' },
                { label: '하단 (코~턱)', ratio: faceAnalysis.facialHarmony.lowerFaceRatio, color: '#a855f7' }
              ].map((item, index) => (
                <div key={index} className="flex items-center gap-4">
                  <div className="w-20 text-sm">{item.label}</div>
                  <div className="flex-1 h-3 bg-gray-600 rounded-full overflow-hidden">
                    <motion.div
                      className="h-full rounded-full"
                      style={{ backgroundColor: item.color }}
                      initial={{ width: 0 }}
                      animate={{ width: `${item.ratio * 100}%` }}
                      transition={{ duration: 1, delay: 0.6 + index * 0.2 }}
                    />
                  </div>
                  <span className="text-sm font-medium w-12">
                    {Math.round(item.ratio * 100)}%
                  </span>
                </div>
              ))}
            </div>
          </div>
          
          {/* 턱선과 피부 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white/5 rounded-lg p-4">
              <h5 className="font-bold text-purple-400 mb-3">턱선</h5>
              <p className="text-sm text-muted-foreground mb-2">
                {faceAnalysis.features.jawline} 턱선으로 
                {faceAnalysis.features.jawline === '부드러운' ? ' 온화하고 친근한 인상' : 
                 faceAnalysis.features.jawline === '각진' ? ' 강인하고 결단력 있는 인상' : 
                 ' 균형잡힌 인상'}을 연출합니다.
              </p>
            </div>
            
            <div className="bg-white/5 rounded-lg p-4">
              <h5 className="font-bold text-purple-400 mb-3">피부톤</h5>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">언더톤</span>
                  <span className="text-sm font-medium capitalize">
                    {faceAnalysis.features.skinTone.undertone === 'warm' ? '웜톤' : 
                     faceAnalysis.features.skinTone.undertone === 'cool' ? '쿨톤' : '중성톤'}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">투명도</span>
                  <span className="text-sm font-medium">{faceAnalysis.features.skinTone.clarity}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">질감</span>
                  <span className="text-sm font-medium">{faceAnalysis.features.skinTone.texture}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}