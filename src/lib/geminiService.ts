import { GoogleGenAI } from "@google/genai";
import { FigureStyle, GenerateRequest, GenerateResponse, GenerateBackRequest, ConvertToWhiteRequest } from "@/types";
import { LOADING_MESSAGES, ERROR_MESSAGES } from "@/lib/constants";
import { getErrorMessage, generateId } from "@/lib/utils";

class GeminiService {
  private genAI: GoogleGenAI | null = null;
  private model: any = null;
  private isDemoMode: boolean = false;

  constructor() {
    this.initialize();
  }

  private initialize() {
    const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
    const demoMode = process.env.NEXT_PUBLIC_GEMINI_DEMO_MODE === 'true';
    
    console.log('🔧 Gemini Service Initialization:', {
      hasApiKey: !!apiKey,
      apiKeyPreview: apiKey ? apiKey.slice(0, 10) + '...' : 'None',
      demoMode,
      demoModeEnv: process.env.NEXT_PUBLIC_GEMINI_DEMO_MODE,
      nodeEnv: process.env.NODE_ENV
    });
    
    // 실제 API 키가 있으면 실제 모드로 강제 전환
    if (apiKey && apiKey.startsWith('AIza') && apiKey.length > 30) {
      console.log('🚀 Force enabling real Gemini API mode with valid key');
      // 실제 API 모드로 진행
    } else {
      console.log('🎭 Gemini AI running in demo mode - Reason:', {
        demoMode,
        hasApiKey: !!apiKey,
        apiKeyValid: apiKey ? apiKey.startsWith('AIza') && apiKey.length > 30 : false,
        isPlaceholder: apiKey === 'your_gemini_api_key_here' || apiKey === 'your_actual_gemini_api_key_here'
      });
      this.isDemoMode = true;
      return;
    }

    try {
      this.genAI = new GoogleGenAI({ apiKey });
      
      // GoogleGenAI 클라이언트만 초기화 (모델은 호출 시점에 지정)
      
      console.log('✅ Gemini AI initialized successfully with real API');
      console.log('🔍 Available methods:', Object.getOwnPropertyNames(this.genAI));
      console.log('🔍 Models methods:', Object.getOwnPropertyNames(this.genAI.models));
    } catch (error) {
      console.error('❌ Failed to initialize Gemini AI:', error);
      this.isDemoMode = true;
    }
  }

  // 데모 모드 확인
  public isDemoModeActive(): boolean {
    return this.isDemoMode;
  }

  // 메인 피규어 생성 (가이드 기반 완전 재구현)
  public async generateFigureImage(request: GenerateRequest): Promise<GenerateResponse> {
    if (this.isDemoMode) {
      return this.generateDemoResponse(request);
    }

    try {
      console.log('🎨 Starting Nendoroid figure image generation...');
      
      const imageData = this.getBase64Data(request.imageBase64);
      const requestId = generateId(12);
      
      // 캐릭터 특징 보존 + 네도로이드 2등신 + 전신 + 흰색 프로토타입 생성 강제
      const baseDescription = request.customPrompt 
        ? `CRITICAL: Analyze this reference image thoroughly and recreate the character as a FULL-BODY SINGLE-COLOR WHITE prototype Nendoroid figure with 2-HEAD-TALL PROPORTIONS (2등신). You MUST use Nendoroid deformed style: large head, small body, big round eyes, cute proportions. You MUST show the COMPLETE figure from head to feet. You MUST preserve ALL distinctive features but adapt them to Nendoroid 2등신 style: eye shape and expression, exact hairstyle and hair details, clothing design and accessories, facial features, and personality traits. ${request.customPrompt}. ABSOLUTE REQUIREMENT: Generate EVERYTHING in IDENTICAL WHITE COLOR - skin = hair = clothes = accessories = EXACT SAME WHITE. NO color variations, NO tonal differences, NO material distinctions. Think of a figure carved from a single piece of white soap.`
        : `CRITICAL: Analyze this reference image thoroughly and recreate the character as a FULL-BODY SINGLE-COLOR WHITE prototype Nendoroid figure with 2-HEAD-TALL PROPORTIONS (2등신). You MUST use Nendoroid deformed style: large head, small body, big round eyes, cute proportions. You MUST show the COMPLETE figure from head to feet. You MUST preserve ALL distinctive features but adapt them to Nendoroid 2등신 style: eye shape and expression, exact hairstyle and hair details, clothing design and accessories, facial features, and personality traits. ABSOLUTE REQUIREMENT: Generate EVERYTHING in IDENTICAL WHITE COLOR - skin = hair = clothes = accessories = EXACT SAME WHITE. NO color variations, NO tonal differences, NO material distinctions. Think of a figure carved from a single piece of white soap.`;
        
      const figurePrompt = this.createDetailedPrompt(
        baseDescription,
        "SINGLE-COLOR WHITE 2등신 Nendoroid figure model",
        "identical white 3D deformed prototype model",
        "clean gradient background"
      );

      // 참조 이미지와 함께 이미지 생성
      const contents = [
        { text: figurePrompt },
        {
          inlineData: {
            mimeType: this.getMimeType(request.imageBase64) || "image/png",
            data: imageData
          }
        }
      ];

      const result = await this.retryApiCall(async () => {
        if (!this.genAI) throw new Error('Gemini AI not initialized');
        
        return await this.genAI.models.generateContent({
          model: "gemini-2.5-flash-image-preview",
          contents: contents,
        });
      });

      // 이미지 추출 (가이드의 정확한 방법)
      const images: string[] = [];
      if (result.candidates && result.candidates[0]?.content?.parts) {
        for (const part of result.candidates[0].content.parts) {
          if (part.inlineData && part.inlineData.data) {
            const imageData = part.inlineData.data;
            const dataUrl = `data:image/png;base64,${imageData}`;
            images.push(dataUrl);
            console.log('🎉 Real Nendoroid figure generated successfully!');
          } else if ('inline_data' in part && (part as any).inline_data?.data) {
            // Python 스타일 네이밍 대응
            const imageData = (part as any).inline_data.data;
            const dataUrl = `data:image/png;base64,${imageData}`;
            images.push(dataUrl);
            console.log('🎉 Real Nendoroid figure generated successfully!');
          }
        }
      }

      // 생성된 이미지가 없으면 에러
      if (images.length === 0) {
        throw new Error('No images generated from Gemini API');
      }

      return {
        success: true,
        data: {
          images: images,
          frontView: images[0],
          metadata: {
            successCount: images.length,
            failedCount: 0,
            requestId,
            model: 'gemini-2.5-flash-image-preview',
            provider: 'Google Gemini AI',
            hasFrontBack: false,
            imageCount: images.length,
            realImageGeneration: true
          }
        }
      };

    } catch (error) {
      console.error('❌ Gemini Image Generation Error:', error);
      return {
        success: false,
        error: getErrorMessage(error)
      };
    }
  }

  // 뒷면 생성 (데모 모드만 지원)
  public async generateBackView(request: GenerateBackRequest): Promise<GenerateResponse> {
    return this.generateDemoBackResponse(request);
  }

  // 화이트 변환 (데모 모드만 지원)
  public async convertToWhiteFigure(request: ConvertToWhiteRequest): Promise<GenerateResponse> {
    return this.generateDemoWhiteResponse(request);
  }

  // 가이드 기반 상세 프롬프트 생성 메서드
  private createDetailedPrompt(
    baseDescription: string,
    style: string,
    quality: string = "high-quality",
    background: string = "clean gradient background"
  ): string {
    return `🎯 MISSION: Create a ${quality} white prototype figure based on the following specifications.

**[CRITICAL REQUIREMENTS - MUST FOLLOW]**
1. **NENDOROID 2등신 PROPORTIONS**: MUST be exactly 2-head-tall (head:body = 1:1 ratio)
2. **CHARACTER ACCURACY**: PERFECTLY recreate the reference image's character features
3. **FULL BODY FIGURE**: MUST show complete full-body figure from head to feet
4. **NENDOROID DEFORMED STYLE**: Large head, small body, big round eyes, cute proportions
5. **STYLE**: ${style} - SINGLE-COLOR WHITE ONLY  
6. **COLORS**: ABSOLUTELY NO COLOR VARIATIONS - IDENTICAL WHITE FOR EVERYTHING
7. **MATERIAL**: Unpainted white plastic prototype appearance
8. **BACKGROUND**: ${background} - NO platforms, pedestals, or stands
9. **LIGHTING**: Flat even lighting with NO shadow variations

**DETAILED DESCRIPTION:**
${baseDescription}

**MANDATORY CHARACTER PRESERVATION (adapted to Nendoroid 2등신 style):**
- EXACT eye shape, size, and expression from reference image but make them BIG and ROUND
- PRECISE hairstyle, hair texture, and hair accessories adapted to cute deformed style
- ACCURATE clothing design, fabric details, and outfit accessories on small deformed body
- CORRECT facial features, expressions, and personality in Nendoroid cute style
- PROPER 2등신 body proportions: large head = small body size
- ALL distinctive elements that make this character unique but in Nendoroid deformed style
- DO NOT create realistic, tall, or normal human proportions
- FORCE 2-head-tall proportions regardless of original character design

**MANDATORY SINGLE-COLOR WHITE RESTRICTIONS:**
- SKIN = HAIR = CLOTHES = ACCESSORIES = EYES = EXACT SAME WHITE COLOR
- NO skin tones (no beige, cream, peach, tan) - IDENTICAL WHITE
- NO hair color variations (no light gray, dark gray) - IDENTICAL WHITE  
- NO clothing color differences (no fabric tones, material colors) - IDENTICAL WHITE
- NO shadow variations, NO depth tones, NO form lighting
- Eliminate ALL color distinctions between body parts and materials
- Think of a figure dipped in white paint - every surface identical
- UNIFORM COLOR AESTHETIC: Single flat white tone across entire figure

**TECHNICAL SPECIFICATIONS:**
- High resolution IDENTICAL WHITE prototype model in 2등신 Nendoroid style
- COMPLETE full-body figure showing entire character from head to feet in 2-head-tall proportions
- Large head (50% of total height) + small body (50% of total height)
- Big round eyes, cute deformed features - ALL IN IDENTICAL WHITE
- Clean, professional finish with Nendoroid aesthetic
- Define depth and dimension through SHAPE ONLY, not color variations
- Single white color material representation - NO tonal differences whatsoever
- NO base, platform, or pedestal
- DO NOT crop or cut off any body parts
- Show the character's complete outfit and accessories adapted to small deformed body - ALL IN IDENTICAL WHITE
- NEVER create realistic or normal human proportions
- Use ONLY shape, form, and outline to define all features - ZERO color distinctions

**FINAL OUTPUT REQUIREMENTS:**
✓ Character features IDENTICAL to reference image but in Nendoroid 2등신 style
✓ COMPLETE full-body figure visible from head to feet in 2-head-tall proportions
✓ Large head = small body size (1:1 ratio)
✓ SINGLE-COLOR WHITE figure with cute deformed style
✓ Professional prototype photography quality  
✓ Clean gradient background composition
✓ ABSOLUTELY NO COLOR VARIATIONS - skin/hair/clothes/accessories all IDENTICAL WHITE
✓ NO cropping or partial body shots
✓ NO realistic or normal human proportions
✓ NO tonal differences, shadow variations, or material color distinctions

EXECUTE: Create the FULL-BODY 2등신 Nendoroid SINGLE-COLOR WHITE prototype figure with ZERO TONAL VARIATIONS but PERFECT character accuracy in deformed cute style.`;
  }


  // 유틸리티 메서드들
  private getBase64Data(base64String: string): string {
    const parts = base64String.split(',');
    return parts.length > 1 ? parts[1] : base64String;
  }

  private getMimeType(base64String: string): string | null {
    const match = base64String.match(/^data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+);base64,/);
    return match ? match[1] : null;
  }

  // API 재시도 로직
  private async retryApiCall<T>(
    apiCall: () => Promise<T>, 
    maxRetries: number = 2, 
    delay: number = 2000
  ): Promise<T> {
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        if (attempt > 1) {
          console.log(`🔄 Retry ${attempt}/${maxRetries}...`);
          await new Promise(resolve => setTimeout(resolve, delay));
        }
        return await apiCall();
      } catch (error: unknown) {
        console.error(`Attempt ${attempt} failed:`, error);
        
        if (attempt === maxRetries) {
          throw error;
        }
        
        const errorMessage = error instanceof Error ? error.message : String(error);
        if (errorMessage.includes('Internal error') || errorMessage.includes('500')) {
          continue;
        } else {
          throw error;
        }
      }
    }
    throw new Error('All retries failed');
  }

  // 데모 응답 생성 메서드들
  private async generateDemoResponse(request: GenerateRequest): Promise<GenerateResponse> {
    const requestId = generateId(12);
    
    // 시뮬레이션된 지연
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    return {
      success: true,
      data: {
        images: [
          '/demo/placeholder.svg',
        ],
        frontView: '/demo/placeholder.svg',
        metadata: {
          successCount: 1,
          failedCount: 0,
          requestId,
          model: 'gemini-demo-mode',
          provider: 'Demo Service',
          hasFrontBack: false,
          frontOnly: true
        }
      }
    };
  }

  private async generateDemoBackResponse(request: GenerateBackRequest): Promise<GenerateResponse> {
    const requestId = generateId(12);
    
    await new Promise(resolve => setTimeout(resolve, 2500));
    
    return {
      success: true,
      data: {
        images: [
          '/demo/placeholder.svg',
        ],
        frontView: '/demo/placeholder.svg',
        metadata: {
          successCount: 1,
          failedCount: 0,
          requestId,
          model: 'gemini-demo-mode',
          provider: 'Demo Service',
          hasFrontBack: true
        }
      }
    };
  }

  private async generateDemoWhiteResponse(request: ConvertToWhiteRequest): Promise<GenerateResponse> {
    const requestId = generateId(12);
    
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    return {
      success: true,
      data: {
        images: [
          '/demo/placeholder.svg',
        ],
        frontView: '/demo/placeholder.svg',
        metadata: {
          successCount: 1,
          failedCount: 0,
          requestId,
          model: 'gemini-demo-mode',
          provider: 'Demo Service',
          hasFrontBack: false
        }
      }
    };
  }


  // 이미지 분석 (추가 기능)
  public async analyzeImageForCharacterDescription(imageBase64: string): Promise<string> {
    if (this.isDemoMode) {
      return "귀여운 애니메이션 캐릭터로, 큰 눈과 밝은 표정이 특징적입니다. 네도로이드 피규어로 제작하기에 완벽한 디자인입니다.";
    }

    try {
      const imageData = this.getBase64Data(imageBase64);
      
      const result = await this.retryApiCall(async () => {
        if (!this.model) throw new Error('Model not initialized');
        
        const response = await this.model.generateContent([
          "이 이미지의 캐릭터를 자세히 분석하고, 네도로이드 피규어로 만들기 위한 특징들을 한국어로 설명해주세요.",
          {
            inlineData: {
              data: imageData,
              mimeType: this.getMimeType(imageBase64) || "image/jpeg"
            }
          }
        ]);

        return response.response.text();
      });

      return result;
    } catch (error) {
      console.error('Image analysis error:', error);
      return "이미지 분석 중 오류가 발생했습니다.";
    }
  }
}

// 싱글톤 인스턴스
export const geminiService = new GeminiService();
