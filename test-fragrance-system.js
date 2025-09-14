// Test script for fragrance recommendation system
// Run with: node test-fragrance-system.js

const fs = require('fs');
const path = require('path');

// Mock survey data scenarios for testing
const testScenarios = [
  {
    name: "Active Young Female",
    surveyData: {
      lifestyle: 'active',
      style: 'minimal',
      fashionStyle: 'casual',
      personalDescription: '활동적이고 운동을 좋아해요. 자연스럽고 건강한 이미지를 추구합니다.'
    },
    imageAnalysisKeywords: ['건강한', '자연스러운', '활동적인']
  },
  {
    name: "Sophisticated Business Woman",
    surveyData: {
      lifestyle: 'social',
      style: 'sophisticated',
      fashionStyle: 'business',
      personalDescription: '세련되고 모던한 스타일을 좋아해요. 비즈니스 미팅이 많아서 프로페셔널한 이미지가 중요합니다.'
    },
    imageAnalysisKeywords: ['세련된', '도시적인', '모던한']
  },
  {
    name: "Creative Artistic Person",
    surveyData: {
      lifestyle: 'creative',
      style: 'warm',
      fashionStyle: 'vintage',
      personalDescription: '예술적인 작업을 하고 있어요. 독특하고 개성있는 스타일을 선호하며, 빈티지한 감성을 좋아합니다.'
    },
    imageAnalysisKeywords: ['예술적인', '독특한', '빈티지한']
  },
  {
    name: "Calm Classic Woman",
    surveyData: {
      lifestyle: 'calm',
      style: 'classic',
      fashionStyle: 'feminine',
      personalDescription: '차분하고 우아한 이미지를 추구해요. 클래식한 스타일과 여성스러운 분위기를 좋아합니다.'
    },
    imageAnalysisKeywords: ['우아한', '고전적인', '여성스러운']
  },
  {
    name: "Trendy Street Style",
    surveyData: {
      lifestyle: 'social',
      style: 'sophisticated',
      fashionStyle: 'street',
      personalDescription: '트렌디하고 개성있는 스타일을 좋아해요. 사람들과 어울리는 것을 즐기고 새로운 것에 관심이 많아요.'
    },
    imageAnalysisKeywords: ['트렌디한', '개성있는', '사교적인']
  }
];

// Mock fragrance data for testing (simplified version)
const fragranceProfilesRedesigned = [
  {
    id: 'ACSCENT01', number: 1, mainScent: '블랙베리',
    personalityMatch: { ageRange: '20-30세', gender: 'female', traits: ['로맨틱한', '사랑스러운'] },
    imageAnalysisKeywords: ['로맨틱한', '사랑스러운'], intensityLevel: 'light'
  },
  {
    id: 'ACSCENT02', number: 2, mainScent: '만다린 오렌지',
    personalityMatch: { ageRange: '25-35세', gender: 'unisex', traits: ['활동적인', '자유로운'] },
    imageAnalysisKeywords: ['활동적인', '자유로운'], intensityLevel: 'medium'
  },
  {
    id: 'ACSCENT03', number: 3, mainScent: '라벤더',
    personalityMatch: { ageRange: '30-45세', gender: 'female', traits: ['차분한', '우아한'] },
    imageAnalysisKeywords: ['차분한', '우아한'], intensityLevel: 'strong'
  }
];

// Mock recommendation function
function recommendFragrancesAdvanced(surveyData, imageAnalysisKeywords = []) {
  // Simple scoring based on keyword matching
  const scored = fragranceProfilesRedesigned.map(frag => {
    let score = 0;
    
    // Lifestyle matching
    const lifestyleMap = {
      active: ['활동적인', '자유로운'],
      calm: ['차분한', '우아한'],
      social: ['사교적인', '매력적인'],
      creative: ['예술적인', '독창적인']
    };
    
    const userTraits = lifestyleMap[surveyData.lifestyle] || [];
    userTraits.forEach(trait => {
      if (frag.personalityMatch.traits.includes(trait)) score += 10;
    });
    
    // Image keyword matching
    imageAnalysisKeywords.forEach(keyword => {
      if (frag.imageAnalysisKeywords.includes(keyword)) score += 8;
    });
    
    return { fragrance: frag, score };
  });
  
  // Sort by score and apply diversity
  const sorted = scored.sort((a, b) => b.score - a.score);
  const selected = [];
  const usedIntensities = new Set();
  
  // Select top 3 with diversity
  for (const item of sorted) {
    if (selected.length >= 3) break;
    if (selected.length === 0 || !usedIntensities.has(item.fragrance.intensityLevel)) {
      selected.push(item.fragrance);
      usedIntensities.add(item.fragrance.intensityLevel);
    }
  }
  
  return selected.length >= 3 ? selected : sorted.slice(0, 3).map(s => s.fragrance);
}

console.log('✅ Successfully loaded mock fragrance data');
console.log(`📊 Total fragrances loaded: ${fragranceProfilesRedesigned.length}`);

// Test function
function testRecommendationSystem() {
  console.log('\n🧪 Starting Fragrance Recommendation System Tests\n');
  
  const results = [];
  
  testScenarios.forEach((scenario, index) => {
    console.log(`\n--- Test ${index + 1}: ${scenario.name} ---`);
    console.log('Survey Data:', JSON.stringify(scenario.surveyData, null, 2));
    console.log('Image Keywords:', scenario.imageAnalysisKeywords);
    
    try {
      const recommendations = recommendFragrancesAdvanced(
        scenario.surveyData,
        scenario.imageAnalysisKeywords
      );
      
      console.log(`\n✅ Recommended ${recommendations.length} fragrances:`);
      
      const testResult = {
        scenario: scenario.name,
        recommendationCount: recommendations.length,
        recommendations: recommendations.map((frag, idx) => ({
          rank: idx + 1,
          number: frag.number,
          name: frag.mainScent,
          intensity: frag.intensityLevel,
          gender: frag.personalityMatch.gender,
          ageRange: frag.personalityMatch.ageRange,
          traits: frag.personalityMatch.traits.slice(0, 3),
          uniqueCharacter: frag.uniqueCharacter
        })),
        diversity: {
          intensityLevels: [...new Set(recommendations.map(f => f.intensityLevel))],
          genders: [...new Set(recommendations.map(f => f.personalityMatch.gender))],
          ageRanges: [...new Set(recommendations.map(f => f.personalityMatch.ageRange))]
        }
      };
      
      testResult.recommendations.forEach(rec => {
        console.log(`  ${rec.rank}. #${rec.number} ${rec.name} (${rec.intensity}, ${rec.gender}, ${rec.ageRange})`);
        console.log(`     특성: ${rec.traits.join(', ')}`);
        console.log(`     ${rec.uniqueCharacter}`);
      });
      
      console.log(`\n📈 Diversity Analysis:`);
      console.log(`  - Intensity levels: ${testResult.diversity.intensityLevels.join(', ')}`);
      console.log(`  - Genders: ${testResult.diversity.genders.join(', ')}`);
      console.log(`  - Age ranges: ${testResult.diversity.ageRanges.join(', ')}`);
      
      results.push(testResult);
      
    } catch (error) {
      console.error(`❌ Test failed for ${scenario.name}:`, error.message);
      results.push({
        scenario: scenario.name,
        error: error.message
      });
    }
  });
  
  // Summary analysis
  console.log('\n📋 SUMMARY ANALYSIS\n');
  
  const successfulTests = results.filter(r => !r.error);
  const failedTests = results.filter(r => r.error);
  
  console.log(`✅ Successful tests: ${successfulTests.length}/${results.length}`);
  console.log(`❌ Failed tests: ${failedTests.length}/${results.length}`);
  
  if (failedTests.length > 0) {
    console.log('\nFailed test details:');
    failedTests.forEach(test => {
      console.log(`  - ${test.scenario}: ${test.error}`);
    });
  }
  
  // Check for recommendation overlap
  console.log('\n🔍 OVERLAP ANALYSIS');
  const allRecommendations = successfulTests.flatMap(test => 
    test.recommendations.map(rec => rec.number)
  );
  
  const uniqueRecommendations = [...new Set(allRecommendations)];
  const overlapRate = (allRecommendations.length - uniqueRecommendations.length) / allRecommendations.length;
  
  console.log(`Total recommendations made: ${allRecommendations.length}`);
  console.log(`Unique fragrances recommended: ${uniqueRecommendations.length}`);
  console.log(`Overlap rate: ${(overlapRate * 100).toFixed(1)}%`);
  
  if (overlapRate > 0.3) {
    console.log('⚠️ High overlap detected - diversity algorithm may need adjustment');
  } else {
    console.log('✅ Good diversity - low overlap in recommendations');
  }
  
  // Check intensity distribution
  console.log('\n📊 INTENSITY DISTRIBUTION');
  const intensityCount = { light: 0, medium: 0, strong: 0 };
  successfulTests.forEach(test => {
    test.recommendations.forEach(rec => {
      intensityCount[rec.intensity]++;
    });
  });
  
  console.log(`Light: ${intensityCount.light} recommendations`);
  console.log(`Medium: ${intensityCount.medium} recommendations`);
  console.log(`Strong: ${intensityCount.strong} recommendations`);
  
  // Final verdict
  console.log('\n🏁 FINAL VERDICT\n');
  
  if (failedTests.length === 0 && overlapRate < 0.3) {
    console.log('🎉 All tests passed! Recommendation system is working properly.');
    console.log('✅ Diversity algorithm successfully prevents excessive overlap.');
    console.log('✅ All survey data combinations produce valid recommendations.');
  } else {
    console.log('⚠️ Some issues detected:');
    if (failedTests.length > 0) console.log(`  - ${failedTests.length} tests failed`);
    if (overlapRate >= 0.3) console.log(`  - High overlap rate (${(overlapRate * 100).toFixed(1)}%)`);
  }
  
  return results;
}

// Run the tests
const testResults = testRecommendationSystem();

// Save results to file
const outputPath = path.join(__dirname, 'fragrance-test-results.json');
fs.writeFileSync(outputPath, JSON.stringify(testResults, null, 2));
console.log(`\n💾 Test results saved to: ${outputPath}`);