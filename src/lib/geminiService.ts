import { GoogleGenAI } from "@google/genai";
import { FigureStyle, GenerateRequest, GenerateResponse, GenerateBackRequest, ConvertToWhiteRequest } from "@/types";
import { FIGURE_STYLES, LOADING_MESSAGES, ERROR_MESSAGES } from "@/lib/constants";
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
      
      // 사용자 프롬프트 기반 네도로이드 프롬프트
      const baseDescription = request.customPrompt 
        ? `Transform this character into a premium Nendoroid collectible figure. ${request.customPrompt}`
        : `Transform this character into a premium Nendoroid collectible figure with optimal cute style`;
        
      const figurePrompt = this.createDetailedPrompt(
        baseDescription,
        "Nendoroid collectible figure",
        "high-quality 3D collectible figure",
        "clean white studio background"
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

  // 뒷면 생성
  public async generateBackView(request: GenerateBackRequest): Promise<GenerateResponse> {
    if (this.isDemoMode) {
      return this.generateDemoBackResponse(request);
    }

    try {
      const prompt = this.buildBackViewPrompt(request);
      const imageData = this.getBase64Data(request.frontImage);
      
      const result = await this.retryApiCall(async () => {
        if (!this.model) throw new Error('Model not initialized');
        
        const response = await this.model.generateContent([
          prompt,
          {
            inlineData: {
              data: imageData,
              mimeType: this.getMimeType(request.frontImage) || "image/jpeg"
            }
          }
        ]);

        return response;
      });

      return this.generateDemoBackResponse(request);

    } catch (error) {
      console.error('Gemini API Error:', error);
      return {
        success: false,
        error: getErrorMessage(error)
      };
    }
  }

  // 화이트 변환
  public async convertToWhiteFigure(request: ConvertToWhiteRequest): Promise<GenerateResponse> {
    if (this.isDemoMode) {
      return this.generateDemoWhiteResponse(request);
    }

    try {
      const prompt = this.buildWhiteConversionPrompt(request);
      const imageData = this.getBase64Data(request.figureImage);
      
      const result = await this.retryApiCall(async () => {
        if (!this.model) throw new Error('Model not initialized');
        
        const response = await this.model.generateContent([
          prompt,
          {
            inlineData: {
              data: imageData,
              mimeType: this.getMimeType(request.figureImage) || "image/jpeg"
            }
          }
        ]);

        return response;
      });

      return this.generateDemoWhiteResponse(request);

    } catch (error) {
      console.error('Gemini API Error:', error);
      return {
        success: false,
        error: getErrorMessage(error)
      };
    }
  }

  // 가이드 기반 상세 프롬프트 생성 메서드
  private createDetailedPrompt(
    baseDescription: string,
    style: string,
    quality: string = "high-quality",
    background: string = "clean white studio background"
  ): string {
    return `🎯 MISSION: Create a ${quality} image based on the following specifications.

**[CRITICAL REQUIREMENTS]**
1. **STYLE**: ${style}
2. **QUALITY**: Professional ${quality} rendering
3. **BACKGROUND**: ${background}
4. **LIGHTING**: Professional studio lighting with soft shadows

**DETAILED DESCRIPTION:**
${baseDescription}

**TECHNICAL SPECIFICATIONS:**
- High resolution output
- Clean, professional finish
- Proper depth and dimension
- Realistic material representation

**FINAL OUTPUT REQUIREMENTS:**
✓ Single high-quality image
✓ Professional photography quality
✓ Clean composition
✓ Proper lighting and shadows

EXECUTE: Create the specified image with all requirements met.`;
  }

  // 프롬프트 생성 메서드들 (규칙 기반)
  private buildFigurePrompt(request: GenerateRequest): string {
    const { style, colors, customPrompt } = request;
    
    return `
🎯 CHARACTER PERSONALITY & STYLE REQUIREMENTS:
- Transform this character into a premium Nendoroid collectible figure
- CRITICAL: Preserve ALL unique character traits, personality, and distinctive features
- Style preference: ${style?.description || 'auto-style'}

🚨 MANDATORY: Even if the source image is flat, 2D artwork, or simple drawing, 
you MUST create a realistic 3D Nendoroid figure that captures the character's 
essence and personality in physical collectible form.

🎨 VISUAL SPECIFICATIONS:
- Create a 1.5-head-tall Nendoroid figure (head is 1/3 of total height)
- Use ${style?.category || 'cute'} style characteristics
- Apply these color preferences: ${colors?.join(', ') || 'original colors'}
- Material: High-quality PVC/ABS plastic finish
- Surface: Smooth, premium collectible quality

🔧 TECHNICAL REQUIREMENTS:
- 3D printing compatible design
- Minimum 3mm thickness for all parts
- Articulated joints (neck, arms, waist)
- Stable base for standing
- Interchangeable parts compatibility

📐 COMPOSITION:
- Front-facing view
- Clean white background
- Professional product photography lighting
- Sharp focus, high resolution
- Commercial product presentation

${customPrompt ? `\n🎭 ADDITIONAL CUSTOM REQUIREMENTS:\n${customPrompt}` : ''}

Please analyze this image and provide detailed description for creating a Nendoroid figure in ${style?.name || 'cute'} style.
Focus on character features, proportions, colors, and design elements that would work well for a collectible figure.
`;
  }

  private buildBackViewPrompt(request: GenerateBackRequest): string {
    const { style, customPrompt } = request;
    
    return `
🔄 BACK VIEW GENERATION:
Based on the front view Nendoroid figure provided, create the corresponding back view.

🎯 REQUIREMENTS:
- Maintain exact same style: ${style.description}
- Preserve all design elements and proportions
- Show back details (hair, clothing, accessories)
- Keep same lighting and background
- Ensure design consistency with front view

📐 TECHNICAL SPECS:
- Same 1.5-head-tall proportions
- Matching material finish
- Consistent color palette
- Professional product photography

${customPrompt ? `\n🎭 ADDITIONAL REQUIREMENTS:\n${customPrompt}` : ''}

Create a perfect back view companion to the front view figure!
`;
  }

  private buildWhiteConversionPrompt(request: ConvertToWhiteRequest): string {
    return `
🎨 WHITE FIGURE CONVERSION:
Convert this ${request.viewType} view Nendoroid figure to a clean white version.

🎯 REQUIREMENTS:
- Transform all colored parts to clean white
- Maintain all details and textures
- Preserve shadows and depth
- Keep original proportions exactly
- Professional white figure presentation

🔧 SPECIFICATIONS:
- Pure white PVC/ABS material appearance
- Subtle gray shadows for depth
- Clean white background
- Product photography quality
- Prototype/unpainted figure aesthetic

Create a beautiful white prototype version perfect for customization!
`;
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
