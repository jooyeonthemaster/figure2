// 피규어 스타일 정의
export const FIGURE_STYLES = [
  {
    name: 'Cute Chibi',
    description: '귀엽고 동그란 치비 스타일의 네도로이드 피규어',
    category: 'chibi' as const,
    preview: '/styles/chibi.jpg',
    color: '#ff69b4',
    features: ['큰 눈', '작은 몸', '귀여운 표정', '파스텔 톤']
  },
  {
    name: 'Simple Cute',
    description: '깔끔하고 단순한 귀여운 스타일',
    category: 'cute' as const,
    preview: '/styles/cute.jpg',
    color: '#ffc0cb',
    features: ['단순한 선', '부드러운 색감', '친근한 느낌', '미니멀']
  },
  {
    name: 'Cartoon Style',
    description: '밝고 활기찬 카툰 스타일',
    category: 'cartoon' as const,
    preview: '/styles/cartoon.jpg',
    color: '#87ceeb',
    features: ['생동감 있는 표현', '밝은 색상', '역동적', '재미있는 포즈']
  },
  {
    name: 'Mini Realistic',
    description: '작지만 디테일한 현실적인 스타일',
    category: 'realistic' as const,
    preview: '/styles/realistic.jpg',
    color: '#dda0dd',
    features: ['정교한 디테일', '현실적 비율', '세밀한 표현', '프리미엄']
  },
] as const;

// 컬러 팔레트
export const COLOR_PALETTES = [
  {
    name: 'Neon Pink',
    colors: ['#ff2d95', '#ff69b4', '#ffc0cb', '#ffe4e1'],
    description: '네온 핑크 계열'
  },
  {
    name: 'Cyber Blue',
    colors: ['#00e5ff', '#87ceeb', '#b0e0e6', '#e0f6ff'],
    description: '사이버 블루 계열'
  },
  {
    name: 'Electric Purple',
    colors: ['#8a2be2', '#9370db', '#dda0dd', '#e6e6fa'],
    description: '일렉트릭 퍼플 계열'
  },
  {
    name: 'Neon Yellow',
    colors: ['#ffe27a', '#ffff00', '#fffacd', '#fffff0'],
    description: '네온 옐로우 계열'
  },
  {
    name: 'Pastel Rainbow',
    colors: ['#ffb3ba', '#ffdfba', '#ffffba', '#baffc9', '#bae1ff'],
    description: '파스텔 무지개'
  },
] as const;

// 파일 설정
export const FILE_CONFIG = {
  maxSize: 10 * 1024 * 1024, // 10MB
  allowedTypes: ['image/jpeg', 'image/png', 'image/webp'],
  allowedExtensions: ['.jpg', '.jpeg', '.png', '.webp'],
  maxDimensions: { width: 2048, height: 2048 },
  minDimensions: { width: 256, height: 256 }
} as const;

// API 엔드포인트
export const API_ENDPOINTS = {
  generate: '/api/generate',
  generateBack: '/api/generate-back',
  convertToWhite: '/api/convert-to-white',
} as const;

// 애니메이션 설정
export const ANIMATION_CONFIG = {
  duration: {
    fast: 0.2,
    normal: 0.3,
    slow: 0.5,
  },
  easing: {
    easeOut: [0.0, 0.0, 0.2, 1],
    easeIn: [0.4, 0.0, 1, 1],
    easeInOut: [0.4, 0.0, 0.2, 1],
  },
  spring: {
    stiff: { type: "spring", stiffness: 300, damping: 30 },
    bouncy: { type: "spring", stiffness: 100, damping: 10 },
    smooth: { type: "spring", stiffness: 200, damping: 20 },
  }
} as const;

// 반응형 브레이크포인트
export const BREAKPOINTS = {
  xs: 375,
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  '2xl': 1536,
} as const;

// 모바일 우선 설정 (380px 기준)
export const MOBILE_CONFIG = {
  baseWidth: 380,
  padding: 16,
  margin: 8,
  borderRadius: 12,
  headerHeight: 60,
  footerHeight: 80,
  bottomNavHeight: 70,
} as const;

// 토스트 알림 설정
export const TOAST_CONFIG = {
  duration: {
    short: 2000,
    normal: 4000,
    long: 6000,
  },
  position: {
    top: 'top-4',
    bottom: 'bottom-4',
    center: 'top-1/2 transform -translate-y-1/2',
  }
} as const;

// 로딩 메시지
export const LOADING_MESSAGES = [
  '🎨 AI가 당신의 이미지를 분석하고 있어요...',
  '✨ 네도로이드 스타일로 변환 중이에요...',
  '🎭 완벽한 피규어를 만들고 있어요...',
  '🌟 거의 완성되었어요!',
  '🎯 마지막 터치를 추가하고 있어요...',
] as const;

// 에러 메시지
export const ERROR_MESSAGES = {
  fileSize: '파일 크기는 10MB 이하여야 합니다.',
  fileType: '지원되는 형식: JPG, PNG, WebP',
  fileDimensions: '이미지 크기는 256x256 이상, 2048x2048 이하여야 합니다.',
  networkError: '네트워크 연결을 확인해주세요.',
  apiError: 'AI 서비스에 일시적인 문제가 발생했습니다.',
  unknownError: '알 수 없는 오류가 발생했습니다.',
  noApiKey: 'API 키가 설정되지 않았습니다.',
} as const;

// 성공 메시지
export const SUCCESS_MESSAGES = {
  imageGenerated: '🎉 피규어가 성공적으로 생성되었습니다!',
  imageSaved: '💾 이미지가 저장되었습니다!',
  imageDownloaded: '⬇️ 이미지가 다운로드되었습니다!',
} as const;

// 스토리지 키
export const STORAGE_KEYS = {
  userPreferences: 'figuresai_user_preferences',
  generationHistory: 'figuresai_generation_history',
  favoriteStyles: 'figuresai_favorite_styles',
  lastUsedColors: 'figuresai_last_colors',
} as const;

// 데모 데이터
export const DEMO_IMAGES = [
  '/demo/sample-1.png',
  '/demo/sample-2.png',
  '/demo/sample-3.png',
  '/demo/sample-4.png',
] as const;

// 소셜 미디어 링크
export const SOCIAL_LINKS = {
  twitter: 'https://twitter.com/figuresai',
  instagram: 'https://instagram.com/figuresai',
  discord: 'https://discord.gg/figuresai',
  github: 'https://github.com/figuresai',
} as const;

// 앱 정보
export const APP_INFO = {
  name: 'FiguresAI',
  version: '1.0.0',
  description: 'AI로 만드는 네도로이드 스타일 피규어',
  author: 'FiguresAI Team',
  url: 'https://figuresai.com',
} as const;



