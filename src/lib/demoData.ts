// 데모용 샘플 데이터
export const DEMO_FIGURES = {
  samples: [
    {
      id: 'demo-1',
      name: '큐트 치비 걸',
      style: 'chibi',
      frontView: '/demo/placeholder.svg',
      backView: '/demo/placeholder.svg',
      whiteVersion: '/demo/placeholder.svg',
      colors: ['#ff69b4', '#ffc0cb', '#ffe4e1'],
      description: '큰 눈과 귀여운 표정이 특징인 치비 스타일 피규어'
    },
    {
      id: 'demo-2',
      name: '심플 큐트 보이',
      style: 'cute',
      frontView: '/demo/placeholder.svg',
      backView: '/demo/placeholder.svg',
      whiteVersion: '/demo/placeholder.svg',
      colors: ['#87ceeb', '#b0e0e6', '#e0f6ff'],
      description: '깔끔하고 단순한 귀여운 스타일의 남성 캐릭터'
    },
    {
      id: 'demo-3',
      name: '카툰 히어로',
      style: 'cartoon',
      frontView: '/demo/placeholder.svg',
      backView: '/demo/placeholder.svg',
      whiteVersion: '/demo/placeholder.svg',
      colors: ['#ffd700', '#ff6347', '#32cd32'],
      description: '밝고 활기찬 카툰 스타일의 히어로 캐릭터'
    },
    {
      id: 'demo-4',
      name: '미니 리얼리스틱',
      style: 'realistic',
      frontView: '/demo/placeholder.svg',
      backView: '/demo/placeholder.svg',
      whiteVersion: '/demo/placeholder.svg',
      colors: ['#dda0dd', '#e6e6fa', '#f0f8ff'],
      description: '정교한 디테일과 현실적인 비율의 프리미엄 피규어'
    }
  ],
  
  // 랜덤 샘플 선택
  getRandomSample() {
    const randomIndex = Math.floor(Math.random() * this.samples.length);
    return this.samples[randomIndex];
  },
  
  // 스타일별 샘플 선택
  getSampleByStyle(style: string) {
    return this.samples.find(sample => sample.style === style) || this.samples[0];
  }
};

// 데모용 로딩 메시지 시퀀스
export const DEMO_LOADING_SEQUENCE = [
  { message: '🎨 AI가 당신의 이미지를 분석하고 있어요...', duration: 1000 },
  { message: '✨ 네도로이드 스타일로 변환 중이에요...', duration: 1500 },
  { message: '🎭 완벽한 피규어를 만들고 있어요...', duration: 1000 },
  { message: '🌟 거의 완성되었어요!', duration: 800 },
  { message: '🎯 마지막 터치를 추가하고 있어요...', duration: 700 }
];

// 데모용 성공 스토리
export const DEMO_SUCCESS_STORIES = [
  {
    user: '치비러버',
    rating: 5,
    comment: '정말 귀여운 피규어가 나왔어요! AI가 제 캐릭터의 특징을 완벽하게 살려줬네요 💕',
    figure: 'demo-1',
    date: '2024-01-15'
  },
  {
    user: '피규어콜렉터',
    rating: 5,
    comment: '디테일이 정말 놀라워요. 실제로 제작하고 싶을 정도로 퀄리티가 높아요!',
    figure: 'demo-4',
    date: '2024-01-14'
  },
  {
    user: '애니덕후',
    rating: 5,
    comment: '제가 그린 팬아트를 이렇게 멋진 피규어로 만들어주다니! 감동이에요 🥺',
    figure: 'demo-2',
    date: '2024-01-13'
  }
];

// 데모용 통계
export const DEMO_STATS = {
  totalGenerated: 15847,
  activeUsers: 3241,
  averageRating: 4.8,
  successRate: 98.5
};

// 데모용 인기 스타일
export const DEMO_POPULAR_STYLES = [
  { name: 'Cute Chibi', percentage: 45, trend: '+12%' },
  { name: 'Simple Cute', percentage: 28, trend: '+8%' },
  { name: 'Cartoon Style', percentage: 18, trend: '+5%' },
  { name: 'Mini Realistic', percentage: 9, trend: '+15%' }
];

// 데모용 컬러 팔레트 인기도
export const DEMO_POPULAR_COLORS = [
  { name: 'Neon Pink', usage: 34, color: '#ff2d95' },
  { name: 'Cyber Blue', usage: 28, color: '#00e5ff' },
  { name: 'Electric Purple', usage: 22, color: '#8a2be2' },
  { name: 'Neon Yellow', usage: 16, color: '#ffe27a' }
];
