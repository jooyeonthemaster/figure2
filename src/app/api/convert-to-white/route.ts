import { NextRequest, NextResponse } from 'next/server';
import { geminiService } from '@/lib/geminiService';
import { ConvertToWhiteRequest, GenerateResponse } from '@/types';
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

    const body = await request.json() as ConvertToWhiteRequest;

    // 요청 데이터 검증
    const validation = validateConvertToWhiteRequest(body);
    if (!validation.isValid) {
      return NextResponse.json(
        { success: false, error: validation.error },
        { status: 400, headers }
      );
    }

    console.log(`🎨 Starting white conversion for ${body.viewType} view`);

    // 화이트 변환 실행
    const result: GenerateResponse = await geminiService.convertToWhiteFigure(body);

    if (!result.success) {
      console.error('❌ White conversion failed:', result.error);
      return NextResponse.json(
        { success: false, error: result.error || ERROR_MESSAGES.apiError },
        { status: 500, headers }
      );
    }

    console.log(`✅ White conversion completed. Request ID: ${result.data?.metadata.requestId}`);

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
function validateConvertToWhiteRequest(body: ConvertToWhiteRequest): { isValid: boolean; error?: string } {
  // 필수 필드 검증
  if (!body.figureImage) {
    return { isValid: false, error: '피규어 이미지가 필요합니다.' };
  }

  if (!body.viewType) {
    return { isValid: false, error: '뷰 타입을 지정해주세요.' };
  }

  // Base64 형식 검증
  const base64Regex = /^data:image\/(jpeg|jpg|png|webp);base64,/;
  if (!base64Regex.test(body.figureImage)) {
    return { isValid: false, error: ERROR_MESSAGES.fileType };
  }

  // 파일 크기 검증 (대략적)
  const base64Data = body.figureImage.split(',')[1];
  const sizeInBytes = (base64Data.length * 3) / 4;
  
  if (sizeInBytes > FILE_CONFIG.maxSize) {
    return { isValid: false, error: ERROR_MESSAGES.fileSize };
  }

  // 뷰 타입 검증
  const validViewTypes = ['front', 'back'];
  if (!validViewTypes.includes(body.viewType)) {
    return { isValid: false, error: '유효하지 않은 뷰 타입입니다. (front 또는 back)' };
  }

  return { isValid: true };
}




