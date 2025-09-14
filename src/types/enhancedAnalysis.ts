// 확장된 향수 분석 시스템을 위한 타입 정의

export interface PersonalColorAnalysis {
  seasonalType: 'spring_warm' | 'summer_cool' | 'autumn_warm' | 'winter_cool';
  seasonalTypeKor: '봄웜톤' | '여름쿨톤' | '가을웜톤' | '겨울쿨톤';
  subtype: string; // '라이트 스프링', '트루 윈터' 등
  dominantColors: Array<{
    name: string;
    hex: string;
    confidence: number;
  }>;
  colorTemperature: 'warm' | 'cool' | 'neutral';
  saturationLevel: number; // 1-10
  brightnessLevel: number; // 1-10
  bestColors: Array<{
    name: string;
    hex: string;
    category: string;
  }>;
  avoidColors: Array<{
    name: string;
    hex: string;
    reason: string;
  }>;
  confidenceScore: number; // 1-100
  colorAnalysisDetails: {
    skinUndertone: 'warm' | 'cool' | 'neutral';
    eyeColor: string;
    hairColor: string;
    lipColor: string;
  };
}

export interface FaceAnalysis {
  faceShape: '타원형' | '원형' | '사각형' | '하트형' | '다이아몬드형' | '직사각형' | '역삼각형' | '삼각형';
  goldenRatioScore: number; // 1-100
  features: {
    eyes: {
      shape: '아몬드형' | '원형' | '사각형' | '처진형' | '올라간형';
      size: '작음' | '보통' | '큼';
      dominantColor: string;
      distance: '좁음' | '보통' | '넓음';
    };
    eyebrows: {
      arch: '직선형' | '자연스러운' | '높은 아치' | '각진';
      thickness: '얇음' | '중간' | '두꺼움';
      shape: '일직선' | '아치형' | '각진형';
    };
    nose: {
      shape: '직선형' | '로마형' | '뉘엡코' | '들창코';
      proportion: '작음' | '균형잡힌' | '큼';
      bridge: '높음' | '보통' | '낮음';
    };
    lips: {
      shape: '하트형' | '직선형' | '활형' | '타원형';
      fullness: '얇은' | '보통' | '도톰한' | '매우 도톰한';
      proportion: '작음' | '균형잡힌' | '큼';
    };
    jawline: '각진' | '부드러운' | '뾰족한' | '둥근';
    skinTone: {
      undertone: 'warm' | 'cool' | 'neutral';
      clarity: '맑은' | '보통' | '다소 흐린';
      texture: '매끄러운' | '보통' | '거칠음';
    };
  };
  facialHarmony: {
    upperFaceRatio: number;
    middleFaceRatio: number;
    lowerFaceRatio: number;
    overallBalance: number; // 1-100
  };
}

export interface StylePersonality {
  currentStyleKeywords: string[];
  surveyStyleAlignment: number; // 0-100
  personalityTraits: string[];
  styleEvolution: string;
  uniqueCharacteristics: string[];
  confidenceLevel: '낮음' | '보통' | '높음' | '매우 높음';
  expressiveElements: string[];
  fashionPersonality: {
    dominantStyle: string;
    secondaryStyle: string;
    styleConsistency: number; // 1-100
    personalityMatch: number; // 1-100
  };
  visualImpression: {
    firstImpression: string;
    overallAura: string;
    memorableFeatures: string[];
    approachability: number; // 1-100
  };
}

export interface FragrancePersonality {
  scentPersona: string;
  preferredNoteMapping: {
    citrus: number;
    floral: number;
    woody: number;
    musk: number;
    fruity: number;
    spicy: number;
    oriental: number;
    aquatic: number;
    gourmand: number;
  };
  intensityPreference: number; // 1-10
  moodAlignment: string[];
  seasonalPreference: string[];
  timeOfDayPreference: string[];
  lifestyleAlignment: {
    workStyle: string;
    socialStyle: string;
    personalTime: string;
    activityLevel: string;
  };
  psycologicalProfile: {
    emotionalTendency: string;
    selfExpression: string;
    socialPresence: string;
    comfortZone: string;
  };
}

export interface EnhancedFragranceRecommendation {
  number: number;
  name: string;
  mainScent: string;
  category: string;
  description: string;
  intensityLevel: 'light' | 'medium' | 'strong' | 'very_strong';
  
  // 새로운 매칭 분석
  personalColorMatch: number; // 1-100
  stylePersonalityMatch: number; // 1-100
  faceAnalysisMatch: number; // 1-100
  overallHarmonyScore: number; // 1-100
  
  uniqueMatchingPoints: string[];
  detailedAnalysis: {
    colorHarmony: string;
    personalitySync: string;
    styleAlignment: string;
    lifestyleMatch: string;
  };
  
  // 향수 노트 상세 정보
  notes: {
    top: string[];
    middle: string[];
    base: string[];
  };
  
  // 사용 상황별 추천
  occasions: {
    work: number; // 1-100
    casual: number;
    romantic: number;
    formal: number;
    social: number;
  };
  
  // 계절별 적합도
  seasonal: {
    spring: number; // 1-100
    summer: number;
    autumn: number;
    winter: number;
  };
  
  matchReason: string;
  usage: string;
  mood: string;
  score: number;
}

export interface EnhancedAnalysisResult {
  // 전문가별 분석 결과
  personalColorAnalysis: PersonalColorAnalysis;
  faceAnalysis: FaceAnalysis;
  stylePersonality: StylePersonality;
  fragrancePersonality: FragrancePersonality;
  
  // 향수 추천 (기존 + 강화)
  enhancedRecommendations: EnhancedFragranceRecommendation[];
  
  // 종합 분석
  overallAnalysis: {
    dominantPersonalityType: string;
    styleEvolutionSuggestion: string;
    colorStyleHarmony: number; // 1-100
    confidenceBoostingTips: string[];
    personalBrandSuggestion: string;
  };
  
  // 시각화를 위한 데이터
  visualizationData: {
    colorPalette: {
      primary: string[];
      secondary: string[];
      accent: string[];
    };
    styleRadar: Array<{
      category: string;
      current: number;
      potential: number;
    }>;
    harmonyScores: Array<{
      aspect: string;
      score: number;
      maxScore: number;
    }>;
    keywordCloud: Array<{
      text: string;
      value: number;
      color?: string;
    }>;
  };
  
  // 기존 데이터 호환성
  surveyData: any;
  analysisDate: string;
  
  // 전문가 팁 및 조언
  expertAdvice: {
    personalColorTips: string[];
    styleTips: string[];
    fragranceTips: string[];
    lifestyleTips: string[];
  };
}

// 차트 데이터 타입들
export interface RadarChartData {
  category: string;
  current: number;
  potential: number;
  fullMark: number;
}

export interface HarmonyChartData {
  name: string;
  score: number;
  color: string;
}

export interface ColorPaletteData {
  id: string;
  name: string;
  hex: string;
  category: 'best' | 'good' | 'avoid';
  confidence: number;
}

export interface KeywordCloudData {
  text: string;
  value: number;
  color?: string;
}

// 구성 요소별 props 타입들
export interface PersonalColorPaletteProps {
  colorAnalysis: PersonalColorAnalysis;
  className?: string;
}

export interface StyleMatchingRadarProps {
  styleData: StylePersonality;
  className?: string;
}

export interface FragranceHarmonyChartProps {
  recommendations: EnhancedFragranceRecommendation[];
  className?: string;
}

export interface FaceAnalysisDisplayProps {
  faceAnalysis: FaceAnalysis;
  className?: string;
}

export interface AnalysisDashboardProps {
  fullResult: EnhancedAnalysisResult;
  className?: string;
}

// 유틸리티 타입들
export type SeasonalType = PersonalColorAnalysis['seasonalType'];
export type FaceShape = FaceAnalysis['faceShape'];
export type IntensityLevel = EnhancedFragranceRecommendation['intensityLevel'];

// 기존 타입과의 호환성을 위한 어댑터 타입
export interface AnalysisResultAdapter {
  personalityAnalysis: {
    mainTraits: string[];
    impression: string;
    style: string;
  };
  recommendedScents: Array<{
    name: string;
    category: string;
    description: string;
    notes: {
      top: string[];
      middle: string[];
      base: string[];
    };
    matchReason: string;
    mood: string;
    score: number;
  }>;
  scentProfile: {
    preferredCategories: string[];
    intensityLevel: string;
    bestTimeToWear: string;
    seasonality: string;
  };
  tips: string[];
  surveyData: any;
  analysisDate: string;
}