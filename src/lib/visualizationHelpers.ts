// 시각화 관련 헬퍼 함수들

import type { KeywordCloudData } from '@/types';

// 키워드 클라우드 데이터 준비 (react-wordcloud 대안으로 커스텀 구현)
export function prepareKeywordCloudData(keywords: string[], values?: number[]): KeywordCloudData[] {
  const colors = [
    '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', 
    '#FFEAA7', '#DDA0DD', '#98FB98', '#F39C12',
    '#E74C3C', '#9B59B6', '#3498DB', '#2ECC71'
  ];
  
  return keywords.map((keyword, index) => ({
    text: keyword,
    value: values?.[index] || Math.random() * 30 + 70, // 70-100 범위
    color: colors[index % colors.length]
  }));
}

// 게이지 값 계산
export function calculateGaugeValue(score: number, maxScore: number = 100): {
  percentage: number;
  color: string;
  strokeColor: string;
  textColor: string;
  level: 'low' | 'medium' | 'high' | 'excellent';
  description: string;
} {
  const percentage = Math.max(0, Math.min(100, (score / maxScore) * 100));
  
  let color: string;
  let strokeColor: string;
  let textColor: string;
  let level: 'low' | 'medium' | 'high' | 'excellent';
  let description: string;
  
  if (percentage >= 90) {
    color = '#4CAF50';
    strokeColor = '#2E7D32';
    textColor = '#1B5E20';
    level = 'excellent';
    description = '완벽한 매칭';
  } else if (percentage >= 75) {
    color = '#8BC34A';
    strokeColor = '#558B2F';
    textColor = '#33691E';
    level = 'high';
    description = '매우 좋은 매칭';
  } else if (percentage >= 50) {
    color = '#FFA726';
    strokeColor = '#F57C00';
    textColor = '#E65100';
    level = 'medium';
    description = '좋은 매칭';
  } else {
    color = '#FF5722';
    strokeColor = '#D84315';
    textColor = '#BF360C';
    level = 'low';
    description = '개선 가능';
  }
  
  return {
    percentage: Math.round(percentage),
    color,
    strokeColor,
    textColor,
    level,
    description
  };
}

// 색상 팔레트 생성
export function generateColorPalette(baseColor: string, count: number = 5): string[] {
  const colors: string[] = [baseColor];
  
  // 기본 색상에서 다양한 변형 생성
  const variations = [
    { h: 30, s: 0, l: 0 },    // 약간 다른 색조
    { h: -30, s: 0, l: 0 },   // 반대 방향 색조
    { h: 0, s: -20, l: 10 },  // 채도 낮추고 밝기 증가
    { h: 0, s: 0, l: -20 },   // 어둡게
    { h: 60, s: -10, l: 5 },  // 보색 계열
  ];
  
  try {
    // chroma.js 없이 간단한 HSL 변환
    const hexToHsl = (hex: string) => {
      const r = parseInt(hex.slice(1, 3), 16) / 255;
      const g = parseInt(hex.slice(3, 5), 16) / 255;
      const b = parseInt(hex.slice(5, 7), 16) / 255;
      
      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      let h = 0, s = 0, l = (max + min) / 2;
      
      if (max !== min) {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        
        switch (max) {
          case r: h = (g - b) / d + (g < b ? 6 : 0); break;
          case g: h = (b - r) / d + 2; break;
          case b: h = (r - g) / d + 4; break;
        }
        h /= 6;
      }
      
      return [h * 360, s * 100, l * 100];
    };
    
    const hslToHex = (h: number, s: number, l: number) => {
      h = ((h % 360) + 360) % 360;
      s = Math.max(0, Math.min(100, s)) / 100;
      l = Math.max(0, Math.min(100, l)) / 100;
      
      const c = (1 - Math.abs(2 * l - 1)) * s;
      const x = c * (1 - Math.abs((h / 60) % 2 - 1));
      const m = l - c / 2;
      let r = 0, g = 0, b = 0;
      
      if (0 <= h && h < 60) { r = c; g = x; b = 0; }
      else if (60 <= h && h < 120) { r = x; g = c; b = 0; }
      else if (120 <= h && h < 180) { r = 0; g = c; b = x; }
      else if (180 <= h && h < 240) { r = 0; g = x; b = c; }
      else if (240 <= h && h < 300) { r = x; g = 0; b = c; }
      else if (300 <= h && h < 360) { r = c; g = 0; b = x; }
      
      const toHex = (c: number) => {
        const hex = Math.round((c + m) * 255).toString(16);
        return hex.length === 1 ? '0' + hex : hex;
      };
      
      return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
    };
    
    const [h, s, l] = hexToHsl(baseColor);
    
    for (let i = 0; i < Math.min(count - 1, variations.length); i++) {
      const variation = variations[i];
      const newColor = hslToHex(
        h + variation.h,
        s + variation.s,
        l + variation.l
      );
      colors.push(newColor);
    }
    
  } catch (error) {
    // 오류 시 기본 색상 팔레트 반환
    const defaultColors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7'];
    return defaultColors.slice(0, count);
  }
  
  return colors.slice(0, count);
}

// 그라데이션 생성
export function createGradient(startColor: string, endColor: string, steps: number = 10): string[] {
  const colors: string[] = [];
  
  try {
    const start = {
      r: parseInt(startColor.slice(1, 3), 16),
      g: parseInt(startColor.slice(3, 5), 16),
      b: parseInt(startColor.slice(5, 7), 16)
    };
    
    const end = {
      r: parseInt(endColor.slice(1, 3), 16),
      g: parseInt(endColor.slice(3, 5), 16),
      b: parseInt(endColor.slice(5, 7), 16)
    };
    
    for (let i = 0; i < steps; i++) {
      const ratio = i / (steps - 1);
      const r = Math.round(start.r + (end.r - start.r) * ratio);
      const g = Math.round(start.g + (end.g - start.g) * ratio);
      const b = Math.round(start.b + (end.b - start.b) * ratio);
      
      const hex = `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
      colors.push(hex);
    }
  } catch (error) {
    // 기본 그라데이션
    for (let i = 0; i < steps; i++) {
      colors.push(i < steps / 2 ? startColor : endColor);
    }
  }
  
  return colors;
}

// 애니메이션 지연시간 계산
export function calculateStaggerDelay(index: number, baseDelay: number = 100): number {
  return index * baseDelay;
}

// 차트 색상 테마
export const CHART_COLOR_THEMES = {
  warm: ['#FF6B6B', '#FFA726', '#FF8A80', '#FFAB40', '#FFD54F'],
  cool: ['#4ECDC4', '#45B7D1', '#64B5F6', '#81C784', '#AED581'],
  pastel: ['#FFB6C1', '#DDA0DD', '#F0E68C', '#98FB98', '#87CEEB'],
  vibrant: ['#E74C3C', '#3498DB', '#2ECC71', '#F39C12', '#9B59B6'],
  autumn: ['#D2691E', '#CD853F', '#BC8F8F', '#F4A460', '#DDA0DD'],
  spring: ['#98FB98', '#FFB6C1', '#FFFACD', '#F0E68C', '#DDA0DD']
};

// 테마별 색상 가져오기
export function getThemeColors(theme: keyof typeof CHART_COLOR_THEMES): string[] {
  return CHART_COLOR_THEMES[theme] || CHART_COLOR_THEMES.vibrant;
}

// 진행바 애니메이션 설정
export function createProgressAnimation(duration: number = 1000) {
  return {
    duration,
    easing: 'easeOut',
    delay: 0
  };
}

// 차트 애니메이션 설정
export function createChartAnimation(type: 'fade' | 'scale' | 'slide' = 'fade') {
  const animations = {
    fade: {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      transition: { duration: 0.6 }
    },
    scale: {
      initial: { scale: 0.8, opacity: 0 },
      animate: { scale: 1, opacity: 1 },
      transition: { duration: 0.5 }
    },
    slide: {
      initial: { y: 20, opacity: 0 },
      animate: { y: 0, opacity: 1 },
      transition: { duration: 0.4 }
    }
  };
  
  return animations[type];
}

// 반응형 차트 크기 계산
export function calculateResponsiveSize(containerWidth: number, aspectRatio: number = 1) {
  const maxWidth = 400;
  const minWidth = 200;
  
  const width = Math.max(minWidth, Math.min(maxWidth, containerWidth * 0.9));
  const height = width / aspectRatio;
  
  return { width, height };
}

// 툴팁 포맷터
export function formatTooltip(value: number, name: string, unit: string = '%'): string {
  return `${name}: ${value}${unit}`;
}

// 범례 포맷터
export function formatLegend(value: string, maxLength: number = 15): string {
  return value.length > maxLength ? value.slice(0, maxLength) + '...' : value;
}

// 숫자 포맷터 (점수, 퍼센트 등)
export function formatNumber(value: number, type: 'percent' | 'score' | 'decimal' = 'score'): string {
  switch (type) {
    case 'percent':
      return `${Math.round(value)}%`;
    case 'score':
      return Math.round(value).toString();
    case 'decimal':
      return value.toFixed(1);
    default:
      return value.toString();
  }
}

// 접근성을 위한 ARIA 라벨 생성
export function createAriaLabel(chartType: string, data: any): string {
  switch (chartType) {
    case 'radar':
      return `레이더 차트: ${Object.keys(data).length}개 카테고리의 스타일 분석`;
    case 'pie':
      return `원형 차트: ${data.length}개 항목의 분포`;
    case 'bar':
      return `막대 차트: ${data.length}개 항목의 비교`;
    case 'gauge':
      return `게이지: ${data.percentage}% 매칭도`;
    default:
      return `차트: 데이터 시각화`;
  }
}