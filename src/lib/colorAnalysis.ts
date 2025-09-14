import chroma from 'chroma-js';
import type { PersonalColorAnalysis, ColorPaletteData } from '@/types';

// 퍼스널 컬러 관련 모든 로직

// 계절별 색상 팔레트 매핑
export const SEASONAL_COLOR_PALETTES = {
  spring_warm: {
    name: '봄웜톤',
    colors: [
      { name: '코랄', hex: '#FF6B6B', category: 'primary' },
      { name: '피치', hex: '#FFB07A', category: 'primary' },
      { name: '라벤더', hex: '#DDA0DD', category: 'secondary' },
      { name: '민트', hex: '#98FB98', category: 'accent' },
      { name: '크림', hex: '#FFFACD', category: 'neutral' }
    ],
    avoidColors: [
      { name: '네이비', hex: '#000080', reason: '너무 차가운 톤' },
      { name: '블랙', hex: '#000000', reason: '너무 강한 대비' },
      { name: '아이시 블루', hex: '#B0E0E6', reason: '냉정한 느낌' }
    ]
  },
  summer_cool: {
    name: '여름쿨톤',
    colors: [
      { name: '로즈', hex: '#FFB6C1', category: 'primary' },
      { name: '라벤더 그레이', hex: '#C4A0C7', category: 'primary' },
      { name: '소프트 블루', hex: '#87CEEB', category: 'secondary' },
      { name: '더스티 핑크', hex: '#D8BFD8', category: 'accent' },
      { name: '펄 화이트', hex: '#F8F8FF', category: 'neutral' }
    ],
    avoidColors: [
      { name: '오렌지', hex: '#FFA500', reason: '너무 따뜻한 톤' },
      { name: '옐로우', hex: '#FFFF00', reason: '강한 웜톤' },
      { name: '브라운', hex: '#8B4513', reason: '탁한 웜톤' }
    ]
  },
  autumn_warm: {
    name: '가을웜톤',
    colors: [
      { name: '번트 오렌지', hex: '#CC5500', category: 'primary' },
      { name: '골든 옐로우', hex: '#DAA520', category: 'primary' },
      { name: '올리브', hex: '#808000', category: 'secondary' },
      { name: '테라코타', hex: '#E2725B', category: 'accent' },
      { name: '크림 베ージ', hex: '#F5F5DC', category: 'neutral' }
    ],
    avoidColors: [
      { name: '실버', hex: '#C0C0C0', reason: '차가운 메탈릭' },
      { name: '쿨 핑크', hex: '#FF1493', reason: '차가운 핑크' },
      { name: '블루', hex: '#0000FF', reason: '강한 쿨톤' }
    ]
  },
  winter_cool: {
    name: '겨울쿨톤',
    colors: [
      { name: '딥 레드', hex: '#DC143C', category: 'primary' },
      { name: '로얄 블루', hex: '#4169E1', category: 'primary' },
      { name: '에메랄드', hex: '#50C878', category: 'secondary' },
      { name: '퍼플', hex: '#8A2BE2', category: 'accent' },
      { name: '순백', hex: '#FFFFFF', category: 'neutral' }
    ],
    avoidColors: [
      { name: '베이지', hex: '#F5F5DC', reason: '탁한 웜톤' },
      { name: '오렌지', hex: '#FFA500', reason: '따뜻한 톤' },
      { name: '골드', hex: '#FFD700', reason: '웜한 메탈릭' }
    ]
  }
};

// 계절 타입에 따른 색상 팔레트 반환
export function getSeasonalColorPalette(seasonType: PersonalColorAnalysis['seasonalType']): ColorPaletteData[] {
  const palette = SEASONAL_COLOR_PALETTES[seasonType];
  return palette.colors.map(color => ({
    id: color.name.toLowerCase().replace(' ', '_'),
    name: color.name,
    hex: color.hex,
    category: 'best',
    confidence: 95
  }));
}

// 색상 조화도 계산
export function calculateColorHarmony(dominantColors: PersonalColorAnalysis['dominantColors']): number {
  if (!dominantColors || dominantColors.length === 0) return 0;
  
  const avgConfidence = dominantColors.reduce((sum, color) => sum + color.confidence, 0) / dominantColors.length;
  return Math.round(avgConfidence);
}

// 색상 온도 분석
export function analyzeColorTemperature(hexColor: string): 'warm' | 'cool' | 'neutral' {
  try {
    const color = chroma(hexColor);
    const [h, s, l] = color.hsl();
    
    if (isNaN(h)) return 'neutral';
    
    // 색상환에서 따뜻한 색상 범위 (30-150도)와 차가운 색상 범위 (150-270도)
    if (h >= 30 && h <= 150) {
      return 'warm';
    } else if (h >= 150 && h <= 270) {
      return 'cool';
    } else {
      return 'neutral';
    }
  } catch (error) {
    return 'neutral';
  }
}

// 색상 대비 분석
export function calculateColorContrast(color1: string, color2: string): number {
  try {
    const c1 = chroma(color1);
    const c2 = chroma(color2);
    return chroma.contrast(c1, c2);
  } catch (error) {
    return 1;
  }
}

// 색상 추천 생성 (퍼스널 컬러 기반)
export function generateColorRecommendations(analysis: PersonalColorAnalysis) {
  const seasonalPalette = getSeasonalColorPalette(analysis.seasonalType);
  const avoidColors = SEASONAL_COLOR_PALETTES[analysis.seasonalType].avoidColors;
  
  return {
    recommended: seasonalPalette,
    avoid: avoidColors.map(color => ({
      id: color.name.toLowerCase().replace(' ', '_'),
      name: color.name,
      hex: color.hex,
      category: 'avoid' as const,
      confidence: 90,
      reason: color.reason
    }))
  };
}

// 색상 밝기 분석
export function analyzeBrightness(hexColor: string): number {
  try {
    const color = chroma(hexColor);
    const luminance = color.luminance();
    return Math.round(luminance * 100);
  } catch (error) {
    return 50;
  }
}

// 색상 채도 분석
export function analyzeSaturation(hexColor: string): number {
  try {
    const color = chroma(hexColor);
    const [h, s, l] = color.hsl();
    return Math.round(s * 100);
  } catch (error) {
    return 50;
  }
}

// 색상 조합 제안
export function suggestColorCombinations(baseColor: string, seasonType: PersonalColorAnalysis['seasonalType']) {
  const palette = SEASONAL_COLOR_PALETTES[seasonType];
  const combinations = [];
  
  try {
    const base = chroma(baseColor);
    
    // 유사 색상 조합
    const analogous = base.set('hsl.h', `+30`);
    combinations.push({
      type: '유사색 조합',
      colors: [baseColor, analogous.hex()],
      description: '자연스럽고 편안한 느낌'
    });
    
    // 보색 조합
    const complement = base.set('hsl.h', `+180`);
    combinations.push({
      type: '보색 조합', 
      colors: [baseColor, complement.hex()],
      description: '강렬하고 역동적인 느낌'
    });
    
    // 삼색 조합
    const triadic1 = base.set('hsl.h', `+120`);
    const triadic2 = base.set('hsl.h', `+240`);
    combinations.push({
      type: '삼색 조합',
      colors: [baseColor, triadic1.hex(), triadic2.hex()],
      description: '활기차고 균형잡힌 느낌'
    });
    
  } catch (error) {
    // 기본 조합 반환
    combinations.push({
      type: '기본 추천',
      colors: palette.colors.slice(0, 3).map(c => c.hex),
      description: '당신의 퍼스널 컬러에 맞는 조합'
    });
  }
  
  return combinations;
}

// 색상 감정 분석
export function analyzeColorMood(hexColor: string): string[] {
  try {
    const color = chroma(hexColor);
    const [h, s, l] = color.hsl();
    const moods: string[] = [];
    
    // 색상(Hue)에 따른 감정
    if (h >= 0 && h < 30) moods.push('열정적', '활동적');
    else if (h >= 30 && h < 60) moods.push('따뜻한', '친근한');
    else if (h >= 60 && h < 120) moods.push('자연스러운', '편안한');
    else if (h >= 120 && h < 180) moods.push('차분한', '안정된');
    else if (h >= 180 && h < 240) moods.push('시원한', '깨끗한');
    else if (h >= 240 && h < 300) moods.push('신비로운', '우아한');
    else moods.push('로맨틱', '부드러운');
    
    // 채도(Saturation)에 따른 감정
    if (s > 0.7) moods.push('생동감 있는', '강렬한');
    else if (s > 0.3) moods.push('균형잡힌', '세련된');
    else moods.push('차분한', '점잖은');
    
    // 명도(Lightness)에 따른 감정
    if (l > 0.7) moods.push('밝은', '긍정적인');
    else if (l > 0.3) moods.push('안정된', '믿을만한');
    else moods.push('깊이있는', '신중한');
    
    return moods.slice(0, 4); // 최대 4개만 반환
    
  } catch (error) {
    return ['자연스러운', '균형잡힌'];
  }
}