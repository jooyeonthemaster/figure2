// Manual test of fragrance recommendation logic
// This simulates the algorithm without TypeScript compilation

console.log('🧪 Manual Fragrance Algorithm Test');

// Simulate test data based on actual fragrances
const testFragrances = [
  {
    number: 1, mainScent: '블랙베리', intensityLevel: 'light',
    personalityMatch: {
      ageRange: '20-30세', gender: 'female', 
      traits: ['로맨틱한', '사랑스러운', '상큼한'],
      occasions: ['데이트', '브런치']
    },
    imageAnalysisKeywords: ['로맨틱한', '사랑스러운', '상큼한'],
    notes: { citrus: 4, floral: 7, woody: 2, musk: 3, fruity: 8, spicy: 1 }
  },
  {
    number: 7, mainScent: '자몽', intensityLevel: 'medium',
    personalityMatch: {
      ageRange: '25-40세', gender: 'unisex',
      traits: ['활동적인', '자유로운', '건강한'], 
      occasions: ['운동', '야외활동']
    },
    imageAnalysisKeywords: ['건강한', '활동적인', '자연스러운'],
    notes: { citrus: 8, floral: 2, woody: 3, musk: 2, fruity: 6, spicy: 3 }
  },
  {
    number: 12, mainScent: '은방울꽃', intensityLevel: 'strong',
    personalityMatch: {
      ageRange: '30-45세', gender: 'female',
      traits: ['우아한', '차분한', '세련된'],
      occasions: ['오피스', '이브닝']
    },
    imageAnalysisKeywords: ['우아한', '고전적인', '세련된'],
    notes: { citrus: 2, floral: 8, woody: 4, musk: 6, fruity: 2, spicy: 1 }
  },
  {
    number: 15, mainScent: '장미', intensityLevel: 'medium', 
    personalityMatch: {
      ageRange: '25-35세', gender: 'female',
      traits: ['여성스러운', '로맨틱한', '클래식한'],
      occasions: ['파티', '데이트']
    },
    imageAnalysisKeywords: ['여성스러운', '고전적인', '로맨틱한'],
    notes: { citrus: 1, floral: 9, woody: 2, musk: 4, fruity: 2, spicy: 1 }
  },
  {
    number: 22, mainScent: '바닐라', intensityLevel: 'strong',
    personalityMatch: {
      ageRange: '20-35세', gender: 'female', 
      traits: ['포근한', '따뜻한', '달콤한'],
      occasions: ['휴식', '집']
    },
    imageAnalysisKeywords: ['따뜻한', '포근한', '달콤한'],
    notes: { citrus: 1, floral: 3, woody: 5, musk: 7, fruity: 4, spicy: 6 }
  }
];

// Test scenarios
const scenarios = [
  {
    name: "Active Lifestyle Test",
    surveyData: { lifestyle: 'active', style: 'minimal', fashionStyle: 'casual', personalDescription: '활동적이고 건강한 이미지' },
    imageAnalysisKeywords: ['건강한', '활동적인', '자연스러운'],
    expectedMatch: ['자몽'] // Should prefer citrus/fresh scents
  },
  {
    name: "Calm & Classic Test", 
    surveyData: { lifestyle: 'calm', style: 'classic', fashionStyle: 'feminine', personalDescription: '차분하고 우아한 스타일' },
    imageAnalysisKeywords: ['우아한', '고전적인', '세련된'],
    expectedMatch: ['은방울꽃', '장미'] // Should prefer floral/elegant scents
  },
  {
    name: "Warm & Cozy Test",
    surveyData: { lifestyle: 'calm', style: 'warm', fashionStyle: 'casual', personalDescription: '따뜻하고 포근한 분위기' },
    imageAnalysisKeywords: ['따뜻한', '포근한'],
    expectedMatch: ['바닐라'] // Should prefer warm/cozy scents
  }
];

// Scoring algorithm (simplified version of the real one)
function scoreFragrance(fragrance, surveyData, imageKeywords = []) {
  let score = 0;
  
  // 1. Lifestyle matching
  const lifestyleMap = {
    active: ['활동적인', '자유로운', '건강한', '생동감있는'],
    calm: ['차분한', '평화로운', '고요한', '우아한'],
    social: ['사교적인', '매력적인', '화려한'],
    creative: ['예술적인', '독창적인', '독특한']
  };
  
  const userLifestyleTraits = lifestyleMap[surveyData.lifestyle] || [];
  userLifestyleTraits.forEach(trait => {
    if (fragrance.personalityMatch.traits.includes(trait)) {
      score += 12;
    }
  });
  
  // 2. Style matching
  if (surveyData.style === 'sophisticated') {
    if (fragrance.notes.woody > 6 || fragrance.notes.musk > 6) score += 15;
    if (fragrance.intensityLevel === 'medium' || fragrance.intensityLevel === 'strong') score += 10;
  }
  if (surveyData.style === 'classic') {
    if (fragrance.notes.floral > 7 || fragrance.personalityMatch.traits.includes('클래식한')) score += 15;
  }
  if (surveyData.style === 'minimal') {
    if (fragrance.intensityLevel === 'light') score += 15;
    if (fragrance.notes.citrus > 6) score += 10;
  }
  if (surveyData.style === 'warm') {
    if (fragrance.notes.fruity > 6 || fragrance.notes.musk > 5) score += 15;
    if (fragrance.personalityMatch.traits.includes('따뜻한') || fragrance.personalityMatch.traits.includes('포근한')) score += 10;
  }
  
  // 3. Fashion style matching
  const fashionCompatibility = {
    casual: fragrance.personalityMatch.occasions.some(o => o.includes('브런치') || o.includes('야외')),
    business: fragrance.personalityMatch.occasions.some(o => o.includes('오피스') || o.includes('미팅')),
    feminine: fragrance.personalityMatch.traits.includes('여성스러운') || fragrance.personalityMatch.traits.includes('로맨틱한')
  };
  
  if (fashionCompatibility[surveyData.fashionStyle]) {
    score += 20;
  }
  
  // 4. Image keyword matching  
  imageKeywords.forEach(keyword => {
    if (fragrance.imageAnalysisKeywords.some(fkw => 
      fkw.includes(keyword) || keyword.includes(fkw)
    )) {
      score += 10;
    }
  });
  
  // 5. Personal description keywords
  const description = surveyData.personalDescription.toLowerCase();
  const keywordMap = {
    '활동': ['활동적인', '자유로운', '건강한'],
    '차분': ['차분한', '고요한', '우아한'],
    '따뜻': ['따뜻한', '포근한'],
    '건강': ['건강한', '자연스러운']
  };
  
  Object.entries(keywordMap).forEach(([keyword, related]) => {
    if (description.includes(keyword)) {
      related.forEach(rel => {
        if (fragrance.personalityMatch.traits.includes(rel)) {
          score += 8;
        }
      });
    }
  });
  
  return score;
}

// Recommendation function with diversity
function getRecommendations(surveyData, imageKeywords = []) {
  const scored = testFragrances.map(frag => ({
    fragrance: frag,
    score: scoreFragrance(frag, surveyData, imageKeywords)
  }));
  
  // Sort by score
  const sorted = scored.sort((a, b) => b.score - a.score);
  
  // Apply diversity selection
  const selected = [];
  const usedIntensities = new Set();
  const usedGenders = new Set();
  
  // First pick - highest score
  if (sorted.length > 0) {
    selected.push(sorted[0]);
    usedIntensities.add(sorted[0].fragrance.intensityLevel);
    usedGenders.add(sorted[0].fragrance.personalityMatch.gender);
  }
  
  // Pick remaining with diversity
  for (let i = 1; i < sorted.length && selected.length < 3; i++) {
    const item = sorted[i];
    const frag = item.fragrance;
    
    const intensityDifferent = !usedIntensities.has(frag.intensityLevel);
    const genderDifferent = !usedGenders.has(frag.personalityMatch.gender) || frag.personalityMatch.gender === 'unisex';
    
    if (intensityDifferent || genderDifferent) {
      selected.push(item);
      usedIntensities.add(frag.intensityLevel);
      usedGenders.add(frag.personalityMatch.gender);
    }
  }
  
  // Fill remaining slots if needed
  while (selected.length < 3 && selected.length < sorted.length) {
    const remaining = sorted.find(item => !selected.includes(item));
    if (remaining) selected.push(remaining);
  }
  
  return selected.map(s => s.fragrance);
}

// Run tests
console.log('\\n--- Running Algorithm Tests ---\\n');

scenarios.forEach((scenario, idx) => {
  console.log(`Test ${idx + 1}: ${scenario.name}`);
  console.log('Survey:', JSON.stringify(scenario.surveyData, null, 2));
  console.log('Image Keywords:', scenario.imageAnalysisKeywords);
  
  const recommendations = getRecommendations(scenario.surveyData, scenario.imageAnalysisKeywords);
  
  console.log(`\\n📋 Recommendations:`);
  recommendations.forEach((frag, i) => {
    const score = scoreFragrance(frag, scenario.surveyData, scenario.imageAnalysisKeywords);
    console.log(`  ${i + 1}. #${frag.number} ${frag.mainScent} (Score: ${score})`);
    console.log(`     강도: ${frag.intensityLevel}, 성별: ${frag.personalityMatch.gender}, 연령: ${frag.personalityMatch.ageRange}`);
    console.log(`     특성: ${frag.personalityMatch.traits.join(', ')}`);
  });
  
  // Check if expected matches are included
  const recNames = recommendations.map(r => r.mainScent);
  const hasExpected = scenario.expectedMatch.some(expected => recNames.includes(expected));
  
  if (hasExpected) {
    console.log(`\\n✅ Algorithm correctly identified expected fragrances`);
  } else {
    console.log(`\\n⚠️ Expected fragrances (${scenario.expectedMatch.join(', ')}) not in top recommendations`);
  }
  
  console.log('\\n' + '='.repeat(60) + '\\n');
});

// Final diversity analysis
console.log('🔍 OVERALL DIVERSITY ANALYSIS\\n');

let allRecommendations = [];
scenarios.forEach(scenario => {
  const recs = getRecommendations(scenario.surveyData, scenario.imageAnalysisKeywords);
  allRecommendations = allRecommendations.concat(recs);
});

const uniqueFragrances = [...new Set(allRecommendations.map(f => f.number))];
const overlapRate = (allRecommendations.length - uniqueFragrances.length) / allRecommendations.length;

console.log(`Total recommendations made: ${allRecommendations.length}`);
console.log(`Unique fragrances recommended: ${uniqueFragrances.length}`);
console.log(`Overlap rate: ${(overlapRate * 100).toFixed(1)}%`);

const intensityDist = { light: 0, medium: 0, strong: 0 };
const genderDist = { female: 0, male: 0, unisex: 0 };

allRecommendations.forEach(frag => {
  intensityDist[frag.intensityLevel]++;
  genderDist[frag.personalityMatch.gender]++;
});

console.log('\\nIntensity distribution:', intensityDist);
console.log('Gender distribution:', genderDist);

if (overlapRate < 0.5) {
  console.log('\\n✅ Good diversity achieved across different scenarios');
} else {
  console.log('\\n⚠️ High overlap - algorithm may need diversity improvements');
}

console.log('\\n🏁 Manual test completed!');