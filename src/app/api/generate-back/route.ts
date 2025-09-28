import { NextRequest, NextResponse } from 'next/server';
import { geminiService } from '@/lib/geminiService';
import { GenerateBackRequest, GenerateResponse } from '@/types';
import { FILE_CONFIG, ERROR_MESSAGES } from '@/lib/constants';
import { getErrorMessage } from '@/lib/utils';

export async function POST(request: NextRequest) {
  try {
    // CORS 헤더 설정
    const headers = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    };

    const body = await request.json() as GenerateBackRequest;

    // 요청 데이터 검증
    const validation = validateGenerateBackRequest(body);
    if (!validation.isValid) {
      return NextResponse.json(
        { success: false, error: validation.error },
        { status: 400, headers }
      );
    }

    console.log(`🔄 Starting back view generation for style: ${body.style.name}`);

    // 뒷면 이미지 생성 실행
    const result: GenerateResponse = await geminiService.generateBackView(body);

    if (!result.success) {
      console.error('❌ Back view generation failed:', result.error);
      return NextResponse.json(
        { success: false, error: result.error || ERROR_MESSAGES.apiError },
        { status: 500, headers }
      );
    }

    console.log(`✅ Back view generation completed. Request ID: ${result.data?.metadata.requestId}`);

    return NextResponse.json(result, { headers });

  } catch (error) {
    console.error('🚨 API Route Error:', error);
    
    return NextResponse.json(
      { 
        success: false, 
        error: getErrorMessage(error)
      },
      { status: 500 }
    );
  }
}

export async function OPTIONS(request: NextRequest) {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}

// 요청 검증 함수
function validateGenerateBackRequest(body: GenerateBackRequest): { isValid: boolean; error?: string } {
  // 필수 필드 검증
  if (!body.frontImage) {
    return { isValid: false, error: '앞면 이미지가 필요합니다.' };
  }

  if (!body.style || !body.style.name || !body.style.category) {
    return { isValid: false, error: '피규어 스타일 정보가 필요합니다.' };
  }

  // Base64 형식 검증
  const base64Regex = /^data:image\/(jpeg|jpg|png|webp);base64,/;
  if (!base64Regex.test(body.frontImage)) {
    return { isValid: false, error: ERROR_MESSAGES.fileType };
  }

  // 파일 크기 검증 (대략적)
  const base64Data = body.frontImage.split(',')[1];
  const sizeInBytes = (base64Data.length * 3) / 4;
  
  if (sizeInBytes > FILE_CONFIG.maxSize) {
    return { isValid: false, error: ERROR_MESSAGES.fileSize };
  }

  // 스타일 카테고리 검증
  const validCategories = ['cute', 'chibi', 'realistic', 'cartoon'];
  if (!validCategories.includes(body.style.category)) {
    return { isValid: false, error: '유효하지 않은 스타일입니다.' };
  }

  // 커스텀 프롬프트 길이 검증
  if (body.customPrompt && body.customPrompt.length > 500) {
    return { isValid: false, error: '커스텀 프롬프트는 500자 이하여야 합니다.' };
  }

  return { isValid: true };
}




