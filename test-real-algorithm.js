// Test the actual fragrance recommendation algorithm
const fs = require('fs');
const path = require('path');

// Test scenarios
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
  }
];

// Test via API call simulation
async function testScenario(scenario) {
  console.log(`\n--- Testing: ${scenario.name} ---`);
  console.log('Survey Data:', JSON.stringify(scenario.surveyData, null, 2));
  console.log('Image Keywords:', scenario.imageAnalysisKeywords);
  
  try {
    // Create a FormData-like object
    const mockFormData = new FormData();
    
    // Create a mock image blob
    const mockImageBlob = new Blob(['mock image data'], { type: 'image/png' });
    mockFormData.append('image', mockImageBlob);
    mockFormData.append('surveyData', JSON.stringify(scenario.surveyData));
    
    // Mock the actual API request (we'll just use the fallback function)
    const { recommendFragrancesAdvanced } = require('./src/data/fragranceProfilesRedesigned.ts');
    
    const recommendations = recommendFragrancesAdvanced(scenario.surveyData, scenario.imageAnalysisKeywords);
    
    console.log(`\\n✅ Recommended ${recommendations.length} fragrances:`);
    recommendations.forEach((frag, idx) => {
      console.log(`  ${idx + 1}. #${frag.number} ${frag.mainScent}`);
      console.log(`     강도: ${frag.intensityLevel}, 성별: ${frag.personalityMatch.gender}`);
      console.log(`     연령: ${frag.personalityMatch.ageRange}`);
      console.log(`     특성: ${frag.personalityMatch.traits.slice(0, 3).join(', ')}`);
      console.log(`     설명: ${frag.uniqueCharacter}`);
    });
    
    return {
      scenario: scenario.name,
      success: true,
      recommendations: recommendations.map((frag, idx) => ({
        rank: idx + 1,
        number: frag.number,
        name: frag.mainScent,
        intensity: frag.intensityLevel,
        gender: frag.personalityMatch.gender,
        ageRange: frag.personalityMatch.ageRange,
        traits: frag.personalityMatch.traits,
        uniqueCharacter: frag.uniqueCharacter
      }))
    };
    
  } catch (error) {
    console.error(`❌ Test failed for ${scenario.name}:`, error.message);
    return {
      scenario: scenario.name,
      success: false,
      error: error.message
    };
  }
}

// Main test function
async function runTests() {
  console.log('🧪 Testing Real Fragrance Recommendation Algorithm\\n');
  
  const results = [];
  
  for (const scenario of testScenarios) {
    const result = await testScenario(scenario);
    results.push(result);
  }
  
  // Analysis
  console.log('\\n📋 ANALYSIS SUMMARY\\n');
  
  const successful = results.filter(r => r.success);
  const failed = results.filter(r => !r.success);
  
  console.log(`✅ Successful tests: ${successful.length}/${results.length}`);
  console.log(`❌ Failed tests: ${failed.length}/${results.length}`);
  
  if (failed.length > 0) {
    console.log('\\nFailed tests:');
    failed.forEach(f => console.log(`  - ${f.scenario}: ${f.error}`));
  }
  
  // Diversity analysis
  if (successful.length > 0) {
    console.log('\\n🔍 DIVERSITY ANALYSIS');
    
    const allRecs = successful.flatMap(s => s.recommendations);
    const uniqueNumbers = [...new Set(allRecs.map(r => r.number))];
    const overlapRate = (allRecs.length - uniqueNumbers.length) / allRecs.length;
    
    console.log(`Total recommendations: ${allRecs.length}`);
    console.log(`Unique fragrances: ${uniqueNumbers.length}`);
    console.log(`Overlap rate: ${(overlapRate * 100).toFixed(1)}%`);
    
    // Distribution analysis
    const intensityDist = { light: 0, medium: 0, strong: 0 };
    const genderDist = { female: 0, male: 0, unisex: 0 };
    
    allRecs.forEach(rec => {
      intensityDist[rec.intensity]++;
      genderDist[rec.gender]++;
    });
    
    console.log('\\nIntensity distribution:', intensityDist);
    console.log('Gender distribution:', genderDist);
    
    if (overlapRate < 0.5) {
      console.log('\\n✅ Good diversity - recommendations vary well across scenarios');
    } else {
      console.log('\\n⚠️ High overlap - diversity algorithm needs improvement');
    }
  }
  
  // Save results
  const outputPath = path.join(__dirname, 'real-algorithm-test-results.json');
  fs.writeFileSync(outputPath, JSON.stringify(results, null, 2));
  console.log(`\\n💾 Results saved to: ${outputPath}`);
  
  return results;
}

// Run tests
runTests().catch(console.error);