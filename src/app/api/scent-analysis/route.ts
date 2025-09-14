import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';
import { fragranceProfilesRedesigned, recommendFragrancesAdvanced } from '@/data/fragranceProfilesRedesigned';
import type { EnhancedAnalysisResult } from '@/types';

// Gemini AI 클라이언트 초기화
const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY || process.env.GEMINI_API_KEY || '';
const genAI = new GoogleGenAI({ apiKey });
// Gemini 타임아웃 (ms) 환경변수로 제어. 기본 7000ms
const GEMINI_TIMEOUT_MS = Number(process.env.NEXT_PUBLIC_GEMINI_TIMEOUT_MS || process.env.GEMINI_TIMEOUT_MS || '7000');

export async function POST(request: NextRequest) {
  const startTime = Date.now();
  console.log('🎯 향기 분석 API 시작:', new Date().toISOString());
  
  try {
    console.log('📋 FormData 파싱 중...');
    const formData = await request.formData();
    const image = formData.get('image') as File;
    const surveyDataString = formData.get('surveyData') as string;

    console.log('📊 입력 데이터 검증:', {
      hasImage: !!image,
      imageSize: image?.size,
      imageType: image?.type,
      hasSurveyData: !!surveyDataString
    });

    if (!image || !surveyDataString) {
      console.error('❌ 필수 데이터 누락');
      return NextResponse.json(
        { error: '이미지와 설문 데이터가 필요합니다.' },
        { status: 400 }
      );
    }

    const surveyData = JSON.parse(surveyDataString);
    console.log('✅ 설문 데이터 파싱 완료:', surveyData);

    // 이미지를 base64로 변환
    console.log('🖼️ 이미지 base64 변환 중...');
    const buffer = await image.arrayBuffer();
    const base64Image = Buffer.from(buffer).toString('base64');
    console.log(`✅ 이미지 변환 완료: ${base64Image.length} bytes`);

    // Gemini 2.5 Flash 멀티모달 모델 사용 (이미지 입력 + 텍스트 출력)
    console.log('📝 프롬프트 생성 중...');
    const prompt = createEnhancedAnalysisPrompt(surveyData);
    console.log(`✅ 프롬프트 생성 완료: ${prompt.length} characters`);

    // 타임아웃과 경합하여 지연 시 즉시 폴백 반환
    const timeoutMs = Number.isFinite(GEMINI_TIMEOUT_MS) && GEMINI_TIMEOUT_MS > 0 ? GEMINI_TIMEOUT_MS : 7000;
    console.log(`⏰ Gemini 타임아웃 설정: ${timeoutMs}ms`);

    let result: any;
    try {
      console.log('🤖 Gemini API 호출 시작...');
      const geminiStartTime = Date.now();
      
      result = await Promise.race([
        genAI.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: [
            { text: prompt },
            {
              inlineData: {
                data: base64Image,
                mimeType: image.type,
              },
            },
          ],
        }),
        new Promise((_, reject) => setTimeout(() => reject(new Error('GEMINI_TIMEOUT')), timeoutMs))
      ]);
      
      const geminiElapsed = Date.now() - geminiStartTime;
      console.log(`✅ Gemini API 응답 성공: ${geminiElapsed}ms`);
      
    } catch (e) {
      const geminiElapsed = Date.now() - startTime;
      console.error(`❌ Gemini API 실패 (${geminiElapsed}ms):`, e);
      console.log('🔄 폴백 모드로 전환...');
      
      // 타임아웃 또는 Gemini 오류 시 즉시 폴백 응답
      const fallback = createFallbackAnalysis(surveyData);
      const normalizedFallback = normalizeAnalysis(fallback);
      console.log('✅ 폴백 분석 완료');
      
      return NextResponse.json({
        success: true,
        analysis: normalizedFallback,
        mode: 'fallback',
        timestamp: new Date().toISOString(),
      });
    }

    // 텍스트 응답 안전 추출
    console.log('📄 Gemini 응답 파싱 중...');
    const analysisText = Array.isArray(result?.candidates)
      ? (result.candidates[0]?.content?.parts || [])
          .map((p: any) => (p && typeof p === 'object' && 'text' in p ? (p as any).text as string : ''))
          .filter(Boolean)
          .join('\n')
      : '';
      
    console.log(`✅ 텍스트 추출 완료: ${analysisText.length} characters`);
    console.log('📊 응답 샘플:', analysisText.substring(0, 200) + '...');

    // AI 응답을 구조화된 데이터로 파싱
    console.log('🔧 JSON 파싱 시도...');
    const analysisResult = parseEnhancedAnalysisResult(analysisText, surveyData);

    // 파싱 실패 시에도 즉시 폴백
    if (!analysisResult) {
      console.warn('⚠️ JSON 파싱 실패, 폴백 모드로 전환');
      const fallback = createFallbackAnalysis(surveyData);
      const normalizedFallback = normalizeAnalysis(fallback);
      
      return NextResponse.json({
        success: true,
        analysis: normalizedFallback,
        mode: 'fallback',
        timestamp: new Date().toISOString(),
      });
    }

    // 확장된 분석 결과로 정규화
    console.log('🎨 분석 결과 정규화 중...');
    const normalized = normalizeEnhancedAnalysis(analysisResult);
    
    const totalElapsed = Date.now() - startTime;
    console.log(`🎉 향기 분석 완료! 총 소요시간: ${totalElapsed}ms`);

    return NextResponse.json({
      success: true,
      analysis: normalized,
      mode: 'ai',
      timestamp: new Date().toISOString(),
    });

  } catch (error) {
    console.error('Scent analysis error:', error);
    return NextResponse.json(
      { 
        error: '향기 분석 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.',
        details: error instanceof Error ? error.message : '알 수 없는 오류'
      },
      { status: 500 }
    );
  }
}

function createEnhancedAnalysisPrompt(surveyData: any): string {
  return `
이미지를 분석하여 향수를 추천해주는 전문가입니다.

사용자 정보:
- 라이프스타일: ${surveyData.lifestyle}
- 스타일: ${surveyData.style}
- 패션 스타일: ${surveyData.fashionStyle}
- 개인 설명: ${surveyData.personalDescription}

이미지를 보고 다음 정보를 JSON으로 반환해주세요:

{
  "personalColorAnalysis": {
    "seasonalType": "spring_warm",
    "seasonalTypeKor": "봄웜톤",
    "subtype": "라이트 스프링",
    "colorTemperature": "warm",
    "saturationLevel": 8,
    "brightnessLevel": 7,
    "confidenceScore": 85,
    "bestColors": [
      { "name": "코랄", "hex": "#FF7F7F", "category": "메인컬러" },
      { "name": "피치", "hex": "#FFCBA4", "category": "메인컬러" }
    ],
    "avoidColors": [
      { "name": "네이비", "hex": "#000080", "reason": "너무 차가운 톤" }
    ],
    "colorAnalysisDetails": {
      "skinUndertone": "warm",
      "eyeColor": "다크 브라운",
      "hairColor": "다크 브라운",
      "lipColor": "로즈 핑크"
    }
  },
  "faceAnalysis": {
    "faceShape": "타원형",
    "goldenRatioScore": 85,
    "features": {
      "eyes": { "shape": "아몬드형", "size": "보통", "dominantColor": "#8B4513", "distance": "보통" },
      "eyebrows": { "arch": "자연스러운", "thickness": "중간", "shape": "아치형" },
      "nose": { "shape": "직선형", "proportion": "균형잡힌", "bridge": "보통" },
      "lips": { "shape": "타원형", "fullness": "보통", "proportion": "균형잡힌" },
      "jawline": "부드러운",
      "skinTone": { "undertone": "warm", "clarity": "맑은", "texture": "매끄러운" }
    },
    "facialHarmony": { "upperFaceRatio": 0.33, "middleFaceRatio": 0.34, "lowerFaceRatio": 0.33, "overallBalance": 85 }
  },
  "stylePersonality": {
    "currentStyleKeywords": ["자연스러운", "모던", "친근한"],
    "surveyStyleAlignment": 80,
    "personalityTraits": ["따뜻함", "자신감", "친근함"],
    "styleEvolution": "자연스러운 매력을 더욱 세련되게 발전",
    "uniqueCharacteristics": ["자연스러운 매력", "친근한 인상"],
    "confidenceLevel": "보통",
    "expressiveElements": ["자연스러운 표정", "편안한 자세"],
    "fashionPersonality": {
      "dominantStyle": "자연스러운 캐주얼",
      "secondaryStyle": "모던 베이직",
      "styleConsistency": 78,
      "personalityMatch": 82
    },
    "visualImpression": {
      "firstImpression": "친근하고 자연스러운",
      "overallAura": "편안한 매력",
      "memorableFeatures": ["자연스러운 매력"],
      "approachability": 85
    }
  },
  "fragrancePersonality": {
    "scentPersona": "내추럴 엘레강스",
    "preferredNoteMapping": {
      "citrus": 7,
      "floral": 8,
      "woody": 5,
      "musk": 6,
      "fruity": 7,
      "spicy": 4,
      "oriental": 3,
      "aquatic": 6,
      "gourmand": 5
    },
    "intensityPreference": 6,
    "moodAlignment": ["자연스러운", "친근한", "편안한"],
    "seasonalPreference": ["봄", "여름"],
    "timeOfDayPreference": ["낮", "오후"],
    "lifestyleAlignment": {
      "workStyle": "편안한 전문성",
      "socialStyle": "친근한 매력",
      "personalTime": "자연스러운",
      "activityLevel": "균형지향"
    },
    "psycologicalProfile": {
      "emotionalTendency": "안정적",
      "selfExpression": "자연스러운",
      "socialPresence": "친근한",
      "comfortZone": "편안함 중심"
    }
  },
  "enhancedRecommendations": [
    {
      "number": 24,
      "name": "24번 - 이탈리안만다린",
      "mainScent": "이탈리안만다린",
      "category": "시트러스",
      "description": "상큼하고 활기찬 시트러스 향",
      "intensityLevel": "medium",
      "personalColorMatch": 92,
      "stylePersonalityMatch": 88,
      "faceAnalysisMatch": 85,
      "overallHarmonyScore": 90,
      "uniqueMatchingPoints": [
        "따뜻한 피부톤과 시트러스 향의 조화",
        "자연스러운 매력과 상큼한 향의 매칭",
        "편안한 라이프스타일과 어울리는 향"
      ],
      "detailedAnalysis": {
        "colorHarmony": "웜톤과 시트러스의 완벽한 조화",
        "personalitySync": "친근한 성격과 상큼한 향의 매칭",
        "styleAlignment": "자연스러운 스타일과 향의 조화",
        "lifestyleMatch": "편안한 라이프스타일과 어울림"
      },
      "notes": {
        "top": ["이탈리안만다린", "레몬"],
        "middle": ["네롤리", "라벤더"],
        "base": ["머스크", "세더우드"]
      },
      "occasions": { "work": 85, "casual": 92, "romantic": 80, "formal": 70, "social": 88 },
      "seasonal": { "spring": 95, "summer": 88, "autumn": 70, "winter": 60 },
      "matchReason": "당신의 따뜻한 매력을 극대화하는 향수",
      "usage": "일상적으로 사용하기 좋은 향수",
      "mood": "상큼하고 활기찬",
      "score": 90
    },
    {
      "number": 9,
      "name": "9번 - 오렌지 블라썸",
      "mainScent": "오렌지 블라썸",
      "category": "화이트 플로럴-시트러스",
      "description": "우아하고 세련된 플로럴 시트러스 향",
      "intensityLevel": "medium",
      "personalColorMatch": 88,
      "stylePersonalityMatch": 85,
      "faceAnalysisMatch": 82,
      "overallHarmonyScore": 87,
      "uniqueMatchingPoints": [
        "세련된 매력과 플로럴 향의 조화",
        "균형잡힌 성격과 향의 매칭",
        "모던한 스타일과 어울리는 향"
      ],
      "detailedAnalysis": {
        "colorHarmony": "피부톤과 플로럴의 조화",
        "personalitySync": "세련된 성격과 향의 매칭",
        "styleAlignment": "모던 스타일과 향의 조화",
        "lifestyleMatch": "다양한 상황에 어울림"
      },
      "notes": {
        "top": ["네롤리", "베르가못"],
        "middle": ["오렌지 블라썸", "자스민"],
        "base": ["머스크", "앰버"]
      },
      "occasions": { "work": 88, "casual": 85, "romantic": 90, "formal": 85, "social": 87 },
      "seasonal": { "spring": 90, "summer": 85, "autumn": 75, "winter": 65 },
      "matchReason": "우아한 매력을 강조하는 향수",
      "usage": "특별한 날에 어울리는 향수",
      "mood": "우아하고 세련된",
      "score": 87
    },
    {
      "number": 15,
      "name": "15번 - 화이트머스크",
      "mainScent": "화이트머스크",
      "category": "머스크",
      "description": "깔끔하고 순수한 머스크 향",
      "intensityLevel": "light",
      "personalColorMatch": 85,
      "stylePersonalityMatch": 88,
      "faceAnalysisMatch": 85,
      "overallHarmonyScore": 86,
      "uniqueMatchingPoints": [
        "자연스러운 매력과 깔끔한 향의 조화",
        "편안한 성격과 부드러운 향의 매칭",
        "미니멀한 스타일과 어울리는 향"
      ],
      "detailedAnalysis": {
        "colorHarmony": "자연스러운 톤과 머스크의 조화",
        "personalitySync": "편안한 성격과 향의 매칭",
        "styleAlignment": "자연스러운 스타일과 향의 조화",
        "lifestyleMatch": "일상생활에 적합한 향"
      },
      "notes": {
        "top": ["베르가못", "프리지아"],
        "middle": ["화이트머스크", "릴리"],
        "base": ["센달우드", "앰버"]
      },
      "occasions": { "work": 90, "casual": 88, "romantic": 75, "formal": 80, "social": 82 },
      "seasonal": { "spring": 85, "summer": 80, "autumn": 85, "winter": 80 },
      "matchReason": "깔끔하고 자연스러운 매력을 강조",
      "usage": "일상적으로 사용하기 좋은 향수",
      "mood": "깔끔하고 순수한",
      "score": 86
    }
  ],
  "overallAnalysis": {
    "dominantPersonalityType": "내추럴 친근형",
    "styleEvolutionSuggestion": "자연스러운 베이스에 세련미 추가",
    "colorStyleHarmony": 85,
    "confidenceBoostingTips": [
      "자신의 자연스러운 매력을 더욱 강화하세요"
    ],
    "personalBrandSuggestion": "친근하고 자연스러운 모던 이미지"
  },
  "visualizationData": {
    "colorPalette": {
      "primary": ["#FF6B6B", "#FFB6C1", "#F0E68C"],
      "secondary": ["#DDA0DD", "#98FB98"],
      "accent": ["#FF69B4"]
    },
    "styleRadar": [
      { "category": "자연스러움", "current": 85, "potential": 90 },
      { "category": "모던", "current": 70, "potential": 80 },
      { "category": "친근함", "current": 90, "potential": 95 }
    ],
    "harmonyScores": [
      { "aspect": "컬러매칭", "score": 85, "maxScore": 100 },
      { "aspect": "스타일일치", "score": 80, "maxScore": 100 }
    ],
    "keywordCloud": [
      { "text": "따뜻함", "value": 94 },
      { "text": "은은한 매력", "value": 90 },
      { "text": "긍정적", "value": 89 },
      { "text": "자신감", "value": 89 },
      { "text": "세련된 캐주얼", "value": 88 },
      { "text": "친근함", "value": 80 }
    ]
  },
  "expertAdvice": {
    "personalColorTips": [
      "따뜻한 톤의 색상을 활용하세요"
    ],
    "styleTips": [
      "자연스러운 매력을 살리는 스타일링"
    ],
    "fragranceTips": [
      "플로럴-프루티 계열이 잘 어울립니다"
    ],
    "lifestyleTips": [
      "자연스러움을 유지하면서 세련미 추가"
    ]
  }
}

위 JSON 형식으로만 응답해주세요. 다른 텍스트는 포함하지 마세요.
`;
}

function parseEnhancedAnalysisResult(analysisText: string, surveyData: any): EnhancedAnalysisResult | null {
  try {
    // JSON 부분만 추출 (더 정교한 파싱)
    const jsonMatch = analysisText.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const jsonStr = jsonMatch[0];
      const parsed = JSON.parse(jsonStr);
      
      // 확장된 분석 결과 검증 및 보완
      const enhancedResult: EnhancedAnalysisResult = {
        personalColorAnalysis: parsed.personalColorAnalysis || createDefaultColorAnalysis(),
        faceAnalysis: parsed.faceAnalysis || createDefaultFaceAnalysis(),
        stylePersonality: parsed.stylePersonality || createDefaultStylePersonality(),
        fragrancePersonality: parsed.fragrancePersonality || createDefaultFragrancePersonality(),
        enhancedRecommendations: parsed.enhancedRecommendations || [],
        overallAnalysis: parsed.overallAnalysis || createDefaultOverallAnalysis(),
        visualizationData: parsed.visualizationData || createDefaultVisualizationData(),
        surveyData,
        analysisDate: new Date().toISOString(),
        expertAdvice: parsed.expertAdvice || createDefaultExpertAdvice()
      };
      
      return enhancedResult;
    }
  } catch (error) {
    console.error('Enhanced JSON parsing error:', error);
  }

  return null;
}

// 기존 파싱 함수도 유지 (호환성)
function parseAnalysisResult(analysisText: string, surveyData: any) {
  try {
    // JSON 부분만 추출
    const jsonMatch = analysisText.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const jsonStr = jsonMatch[0];
      const parsed = JSON.parse(jsonStr);
      
      // 설문 데이터도 함께 포함
      return {
        ...parsed,
        surveyData,
        analysisDate: new Date().toISOString()
      };
    }
  } catch (error) {
    console.error('JSON parsing error:', error);
  }

  // JSON 파싱이 실패하면 기본 응답 생성
  return createFallbackAnalysis(surveyData);
}

// 확장된 분석 결과를 정규화
function normalizeEnhancedAnalysis(input: EnhancedAnalysisResult | null): any {
  if (!input) {
    // 분석 실패 시 기존 fallback 시스템 사용
    return normalizeAnalysis(createFallbackAnalysis({}));
  }
  
  // 향수 추천을 기존 형식과 호환되도록 변환
  const recommendedScents = input.enhancedRecommendations.slice(0, 3).map((r) => ({
    name: r.name,
    category: r.category,
    description: r.description,
    notes: r.notes,
    matchReason: r.detailedAnalysis.colorHarmony + " " + r.detailedAnalysis.personalitySync,
    mood: r.mood,
    score: r.overallHarmonyScore
  }));
  
  // 기존 인터페이스와 호환되도록 변환
  const personalityAnalysis = {
    mainTraits: input.stylePersonality.personalityTraits,
    impression: input.stylePersonality.visualImpression.firstImpression,
    style: input.stylePersonality.fashionPersonality.dominantStyle
  };
  
  const scentProfile = {
    preferredCategories: Object.entries(input.fragrancePersonality.preferredNoteMapping)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 2)
      .map(([key]) => {
        const mapping: Record<string, string> = {
          citrus: "시트러스",
          floral: "플로럴", 
          woody: "우디",
          musk: "머스크",
          fruity: "프루티",
          spicy: "스파이시"
        };
        return mapping[key] || key;
      }),
    intensityLevel: input.fragrancePersonality.intensityPreference > 7 ? "strong" : 
                   input.fragrancePersonality.intensityPreference > 4 ? "medium" : "light",
    bestTimeToWear: input.fragrancePersonality.timeOfDayPreference.join(", "),
    seasonality: input.fragrancePersonality.seasonalPreference.join(", ")
  };
  
  // 확장된 데이터도 포함
  return {
    personalityAnalysis,
    recommendedScents,
    scentProfile,
    tips: input.expertAdvice.fragranceTips,
    surveyData: input.surveyData,
    analysisDate: input.analysisDate,
    
    // 확장된 분석 결과 (새 UI에서 사용)
    enhanced: input
  };
}

// 결과를 결과 페이지 인터페이스로 정규화 (기존 호환성)
function normalizeAnalysis(input: any): any {
  const recommended = Array.isArray(input?.recommendedFragrances)
    ? input.recommendedFragrances
    : Array.isArray(input?.recommendedScents)
      ? input.recommendedScents
      : [];

  const personalityAnalysis = input?.personalityAnalysis || {
    mainTraits: ["세련됨", "부드러움", "자신감"],
    impression: input?.imageAnalysis?.impression || "이미지와 설문을 바탕으로 분석한 인상입니다.",
    style: input?.imageAnalysis?.style || "모던하고 깔끔한 스타일"
  };

  const scentProfile = input?.scentProfile || {
    preferredCategories: ["플로럴", "시트러스"],
    intensityLevel: input?.recommendedFragrances?.[0]?.intensityLevel || "medium",
    bestTimeToWear: "일상적으로",
    seasonality: "사계절"
  };

  // 추천 항목 표준화
  const mapped = recommended.slice(0, 3).map((r: any, idx: number) => ({
    name: r?.name || `${r?.number ?? idx + 1}번 - ${r?.mainScent ?? '추천 향'}`,
    category: r?.category || '플로럴',
    description: r?.description || '설문과 이미지 분석을 바탕으로 추천된 향입니다.',
    notes: r?.notes || { top: ["베르가못"], middle: ["로즈"], base: ["머스크"] },
    matchReason: r?.matchReason || input?.imageAnalysis?.impression || '분석 기반 추천',
    mood: r?.mood || '세련되고 산뜻한 분위기',
    score: r?.matchScore ?? r?.score ?? 92
  }));

  return {
    personalityAnalysis,
    recommendedScents: mapped,
    scentProfile,
    tips: input?.tips || [
      "맥박이 뛰는 부위에 가볍게 뿌려주세요.",
      "향수를 문지르지 말고 자연 건조하세요."
    ],
    surveyData: input?.surveyData,
    analysisDate: input?.analysisDate || new Date().toISOString()
  };
}

// 기본값 생성 함수들
function createDefaultColorAnalysis() {
  return {
    seasonalType: 'spring_warm' as const,
    seasonalTypeKor: '봄웜톤' as const,
    subtype: '라이트 스프링',
    dominantColors: [{ name: '코랄 핑크', hex: '#FF6B6B', confidence: 85 }],
    colorTemperature: 'warm' as const,
    saturationLevel: 7,
    brightnessLevel: 8,
    bestColors: [{ name: '코랄', hex: '#FF7F7F', category: '메인컬러' }],
    avoidColors: [{ name: '네이비', hex: '#000080', reason: '너무 차가운 톤' }],
    confidenceScore: 80,
    colorAnalysisDetails: {
      skinUndertone: 'warm' as const,
      eyeColor: '다크 브라운',
      hairColor: '다크 브라운',
      lipColor: '로즈 핑크'
    }
  };
}

function createDefaultFaceAnalysis() {
  return {
    faceShape: '타원형' as const,
    goldenRatioScore: 82,
    features: {
      eyes: { shape: '아몬드형' as const, size: '보통' as const, dominantColor: '#8B4513', distance: '보통' as const },
      eyebrows: { arch: '자연스러운' as const, thickness: '중간' as const, shape: '아치형' as const },
      nose: { shape: '직선형' as const, proportion: '균형잡힌' as const, bridge: '보통' as const },
      lips: { shape: '타원형' as const, fullness: '보통' as const, proportion: '균형잡힌' as const },
      jawline: '부드러운' as const,
      skinTone: { undertone: 'warm' as const, clarity: '맑은' as const, texture: '매끄러운' as const }
    },
    facialHarmony: { upperFaceRatio: 0.33, middleFaceRatio: 0.34, lowerFaceRatio: 0.33, overallBalance: 85 }
  };
}

function createDefaultStylePersonality() {
  return {
    currentStyleKeywords: ['자연스러운', '모던', '친근한'],
    surveyStyleAlignment: 80,
    personalityTraits: ['친근함', '자연스러움', '안정감'],
    styleEvolution: '현재의 자연스러운 매력을 더욱 세련되게 발전',
    uniqueCharacteristics: ['자연스러운 매력', '친근한 인상'],
    confidenceLevel: '보통' as const,
    expressiveElements: ['자연스러운 표정', '편안한 자세'],
    fashionPersonality: { dominantStyle: '자연스러운 캐주얼', secondaryStyle: '모던 베이직', styleConsistency: 78, personalityMatch: 82 },
    visualImpression: { firstImpression: '친근하고 자연스러운', overallAura: '편안한 매력', memorableFeatures: ['자연스러운 매력'], approachability: 85 }
  };
}

function createDefaultFragrancePersonality() {
  return {
    scentPersona: '내추럴 엘레강스',
    preferredNoteMapping: { citrus: 7, floral: 8, woody: 5, musk: 6, fruity: 7, spicy: 4, oriental: 3, aquatic: 6, gourmand: 5 },
    intensityPreference: 6,
    moodAlignment: ['자연스러운', '친근한', '편안한'],
    seasonalPreference: ['봄', '여름'],
    timeOfDayPreference: ['낮른', '오후'],
    lifestyleAlignment: { workStyle: '편안한 전문성', socialStyle: '친근한 매력', personalTime: '자연스러운', activityLevel: '균형지향' },
    psycologicalProfile: { emotionalTendency: '안정적', selfExpression: '자연스러운', socialPresence: '친근한', comfortZone: '편안함 중심' }
  };
}

function createDefaultOverallAnalysis() {
  return {
    dominantPersonalityType: '내추럴 친근형',
    styleEvolutionSuggestion: '자연스러운 베이스에 세련미 추가',
    colorStyleHarmony: 85,
    confidenceBoostingTips: ['자신의 자연스러운 매력을 더욱 강화하세요'],
    personalBrandSuggestion: '친근하고 자연스러운 모던 이미지'
  };
}

function createDefaultVisualizationData() {
  return {
    colorPalette: {
      primary: ['#FF6B6B', '#FFB6C1', '#F0E68C'],
      secondary: ['#DDA0DD', '#98FB98'],
      accent: ['#FF69B4']
    },
    styleRadar: [
      { category: '자연스러움', current: 85, potential: 90 },
      { category: '모던', current: 70, potential: 80 },
      { category: '친근함', current: 90, potential: 95 }
    ],
    harmonyScores: [
      { aspect: '컬러매칭', score: 85, maxScore: 100 },
      { aspect: '스타일일치', score: 80, maxScore: 100 }
    ],
    keywordCloud: [
      { text: '자연스러움', value: 90 },
      { text: '친근함', value: 85 }
    ]
  };
}

function createDefaultExpertAdvice() {
  return {
    personalColorTips: ['따뜻한 톤의 색상을 활용하세요'],
    styleTips: ['자연스러운 매력을 살리는 스타일링'],
    fragranceTips: ['플로럴-프루티 계열이 잘 어울립니다'],
    lifestyleTips: ['자연스러움을 유지하면서 세련미 추가']
  };
}

function createFallbackAnalysis(surveyData: any) {
  // 설문 데이터를 기반으로 recommendFragrancesAdvanced 함수 사용
  const recommended = recommendFragrancesAdvanced(surveyData);
  
  // 추천된 향 중 상위 3개를 반환 형식에 맞게 변환
  const recommendedFragrances = recommended.map((fragrance, index) => ({
    number: fragrance.number,
    name: `${fragrance.number}번 - ${fragrance.mainScent}`,
    mainScent: fragrance.mainScent,
    category: `${fragrance.notes.floral > 6 ? '플로럴' : fragrance.notes.woody > 6 ? '우디' : fragrance.notes.citrus > 6 ? '시트러스' : '프루티'}`,
    description: fragrance.description,
    intensityLevel: fragrance.intensityLevel,
    matchScore: 95 - (index * 3),
    matchReason: fragrance.recommendationReason,
    usage: fragrance.personalityMatch.occasions.join(', ')
  }));

  return {
    imageAnalysis: {
      keywords: ["자연스러움", "부드러움", "세련됨", "개성적"],
      impression: "특별한 매력을 지닌 분으로 보입니다.",
      estimatedAge: "20-40대",
      style: "자신만의 개성이 있는 스타일"
    },
    recommendedFragrances,
    personalizedAdvice: {
      overallProfile: "당신은 자신만의 독특한 개성을 지닌 분으로, 선택하신 향수들이 당신의 매력을 더욱 돋보이게 해줄 것입니다.",
      layeringTips: "가벼운 시트러스 향을 먼저 바르고 플로럴 향을 겨드랄에 살짝 덜어 레이어링해보세요.",
      applicationTips: [
        "맥박이 뛰는 부위에 가볍게 발라주세요.",
        "향수를 뿌린 후 문지르지 마세요."
      ]
    },
    surveyData,
    analysisDate: new Date().toISOString()
  };
}