import type { 
  RadarChartData, 
  HarmonyChartData, 
  KeywordCloudData,
  StylePersonality,
  EnhancedFragranceRecommendation,
  FragrancePersonality
} from '@/types';

// 차트 데이터 변환 로직

// 레이더 차트 데이터 준비 (스타일 매칭용)
export function prepareRadarChartData(styleData: StylePersonality): RadarChartData[] {
  const categories = [
    { key: 'modern', label: '모던', current: 70, potential: 85 },
    { key: 'feminine', label: '페미닌', current: 80, potential: 90 },
    { key: 'casual', label: '캐주얼', current: 85, potential: 80 },
    { key: 'elegant', label: '엘레강스', current: 65, potential: 85 },
    { key: 'natural', label: '내추럴', current: 90, potential: 95 },
    { key: 'unique', label: '유니크', current: 75, potential: 85 }
  ];

  // 스타일 키워드를 기반으로 점수 조정
  const keywordBonus: Record<string, string[]> = {
    'modern': ['모던', '세련된', '도시적'],
    'feminine': ['페미닌', '우아한', '여성스러운'],
    'casual': ['캐주얼', '편안한', '자연스러운'],
    'elegant': ['엘레강스', '우아한', '클래식'],
    'natural': ['자연스러운', '내추럴', '편안한'],
    'unique': ['개성적', '유니크', '독특한']
  };

  return categories.map(category => {
    let currentScore = category.current;
    let potentialScore = category.potential;

    // 스타일 키워드 매칭으로 점수 조정
    const matchingKeywords = styleData.currentStyleKeywords.filter(keyword => 
      keywordBonus[category.key]?.some(bonus => keyword.includes(bonus))
    );

    if (matchingKeywords.length > 0) {
      currentScore = Math.min(100, currentScore + (matchingKeywords.length * 10));
      potentialScore = Math.min(100, potentialScore + (matchingKeywords.length * 5));
    }

    return {
      category: category.label,
      current: currentScore,
      potential: potentialScore,
      fullMark: 100
    };
  });
}

// 향수 노트 분포 도넛 차트 데이터
export function prepareNoteDistributionData(fragranceData: FragrancePersonality) {
  const noteColors: Record<string, string> = {
    citrus: '#FFD700',    // 골드
    floral: '#FF69B4',    // 핫핑크
    woody: '#8B4513',     // 브라운
    musk: '#D3D3D3',      // 라이트그레이
    fruity: '#FF6347',    // 토마토
    spicy: '#DC143C',     // 크림슨
    oriental: '#800080',  // 퍼플
    aquatic: '#00CED1',   // 다크터쿼이즈
    gourmand: '#CD853F'   // 페루
  };

  const noteLabels: Record<string, string> = {
    citrus: '시트러스',
    floral: '플로럴',
    woody: '우디',
    musk: '머스크',
    fruity: '프루티',
    spicy: '스파이시',
    oriental: '오리엔탈',
    aquatic: '아쿠아틱',
    gourmand: '구르망'
  };

  return Object.entries(fragranceData.preferredNoteMapping)
    .filter(([_, value]) => value > 0)
    .sort(([_, a], [__, b]) => b - a)
    .map(([key, value]) => ({
      name: noteLabels[key] || key,
      value: value,
      color: noteColors[key] || '#999999'
    }));
}

// 향수별 조화도 바 차트 데이터
export function prepareHarmonyScoreData(recommendations: EnhancedFragranceRecommendation[]): HarmonyChartData[] {
  return recommendations.slice(0, 3).map((rec, index) => ({
    name: rec.name.split(' - ')[1] || rec.name, // "1번 - 블랙베리" -> "블랙베리"
    score: rec.overallHarmonyScore,
    color: index === 0 ? '#FF6B6B' : index === 1 ? '#4ECDC4' : '#45B7D1'
  }));
}

// 키워드 클라우드 데이터 준비
export function prepareKeywordCloudData(keywords: string[], scores?: number[]): KeywordCloudData[] {
  const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD', '#98FB98'];
  
  return keywords.map((keyword, index) => ({
    text: keyword,
    value: scores?.[index] || Math.random() * 50 + 50, // 기본값: 50-100
    color: colors[index % colors.length]
  }));
}

// 매칭 점수 게이지 데이터
export function prepareGaugeData(score: number, maxScore: number = 100) {
  const percentage = Math.round((score / maxScore) * 100);
  
  let color = '#FF6B6B'; // 빨간색 (낮음)
  if (percentage >= 80) color = '#4CAF50'; // 초록색 (높음)
  else if (percentage >= 60) color = '#FFA726'; // 오렌지색 (중간)
  
  return {
    percentage,
    color,
    label: `${score}/${maxScore}`,
    description: percentage >= 80 ? '매우 좋음' : 
                percentage >= 60 ? '좋음' : 
                percentage >= 40 ? '보통' : '개선 필요'
  };
}

// 계절별 적합도 차트 데이터
export function prepareSeasonalData(recommendations: EnhancedFragranceRecommendation[]) {
  const seasons = ['spring', 'summer', 'autumn', 'winter'];
  const seasonLabels = { spring: '봄', summer: '여름', autumn: '가을', winter: '겨울' };
  
  const topRecommendation = recommendations[0];
  if (!topRecommendation?.seasonal) {
    // 기본값 반환
    return seasons.map(season => ({
      season: seasonLabels[season as keyof typeof seasonLabels],
      score: Math.random() * 40 + 60 // 60-100 랜덤
    }));
  }
  
  return seasons.map(season => ({
    season: seasonLabels[season as keyof typeof seasonLabels],
    score: topRecommendation.seasonal[season as keyof typeof topRecommendation.seasonal]
  }));
}

// 상황별 적합도 차트 데이터
export function prepareOccasionData(recommendations: EnhancedFragranceRecommendation[]) {
  const occasions = ['work', 'casual', 'romantic', 'formal', 'social'];
  const occasionLabels = { 
    work: '직장', 
    casual: '일상', 
    romantic: '데이트', 
    formal: '정장', 
    social: '소셜'
  };
  
  const topRecommendation = recommendations[0];
  if (!topRecommendation?.occasions) {
    // 기본값 반환
    return occasions.map(occasion => ({
      occasion: occasionLabels[occasion as keyof typeof occasionLabels],
      score: Math.random() * 40 + 60
    }));
  }
  
  return occasions.map(occasion => ({
    occasion: occasionLabels[occasion as keyof typeof occasionLabels],
    score: topRecommendation.occasions[occasion as keyof typeof topRecommendation.occasions]
  }));
}

// 시간대별 추천 타임라인 데이터
export function prepareTimelineData(fragrancePersonality: FragrancePersonality) {
  const timeSlots = [
    { time: '06:00', label: '새벽', period: 'dawn' },
    { time: '09:00', label: '오전', period: 'morning' },
    { time: '12:00', label: '점심', period: 'noon' },
    { time: '15:00', label: '오후', period: 'afternoon' },
    { time: '18:00', label: '저녁', period: 'evening' },
    { time: '21:00', label: '밤', period: 'night' }
  ];
  
  const preferredTimes = fragrancePersonality.timeOfDayPreference;
  
  return timeSlots.map(slot => {
    const isPreferred = preferredTimes.some(pref => 
      slot.label.includes(pref) || slot.period === pref
    );
    
    return {
      time: slot.time,
      label: slot.label,
      intensity: isPreferred ? fragrancePersonality.intensityPreference : 
                 Math.max(1, fragrancePersonality.intensityPreference - 3),
      recommended: isPreferred
    };
  });
}

// 다중 향수 비교 차트 데이터
export function prepareComparisonData(recommendations: EnhancedFragranceRecommendation[]) {
  const aspects = [
    { key: 'personalColorMatch', label: '퍼스널 컬러 매칭' },
    { key: 'stylePersonalityMatch', label: '스타일 매칭' },
    { key: 'faceAnalysisMatch', label: '얼굴 분석 매칭' },
    { key: 'overallHarmonyScore', label: '전체 조화도' }
  ];
  
  return aspects.map(aspect => {
    const data: any = { aspect: aspect.label };
    
    recommendations.slice(0, 3).forEach((rec, index) => {
      const key = `향수${index + 1}`;
      data[key] = rec[aspect.key as keyof EnhancedFragranceRecommendation] || 0;
    });
    
    return data;
  });
}

// 트렌드 분석 차트 데이터 (선호도 변화)
export function prepareTrendData(currentPreferences: FragrancePersonality) {
  const months = ['1월', '2월', '3월', '4월', '5월', '6월'];
  const noteTypes = ['citrus', 'floral', 'woody'];
  const noteLabels = { citrus: '시트러스', floral: '플로럴', woody: '우디' };
  
  return months.map((month, index) => {
    const data: any = { month };
    
    noteTypes.forEach(note => {
      const baseValue = currentPreferences.preferredNoteMapping[note as keyof typeof currentPreferences.preferredNoteMapping] || 5;
      // 계절성을 반영한 가상 트렌드 데이터
      const seasonal = note === 'citrus' ? Math.sin(index * 0.5) * 10 :
                     note === 'floral' ? Math.cos(index * 0.4) * 8 :
                     Math.sin(index * 0.3) * 6;
      
      data[noteLabels[note as keyof typeof noteLabels]] = Math.max(0, Math.min(10, baseValue + seasonal));
    });
    
    return data;
  });
}