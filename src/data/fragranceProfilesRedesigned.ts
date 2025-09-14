export interface FragranceNote {
  citrus: number;    // 시트러스 (0-10)
  floral: number;    // 플로럴 (0-10)
  woody: number;     // 우디 (0-10)
  musk: number;      // 머스크 (0-10)
  fruity: number;    // 프루티 (0-10)
  spicy: number;     // 스파이시 (0-10)
}

export interface PersonalityMatch {
  ageRange: string;
  gender: 'male' | 'female' | 'unisex';
  traits: string[];
  fashionStyle: string[];
  occasions: string[];
  timeOfDay: string;
  season: string[];
}

export interface FragranceProfile {
  id: string;
  number: number;
  mainScent: string;
  uniqueCharacter: string; // 각 향만의 독특한 특징
  description: string;
  notes: FragranceNote;
  recommendationReason: string;
  personalityMatch: PersonalityMatch;
  imageAnalysisKeywords: string[];
  intensityLevel: 'light' | 'medium' | 'strong';
}

export const fragranceProfilesRedesigned: FragranceProfile[] = [
  {
    id: 'ACSCENT01',
    number: 1,
    mainScent: '블랙베리',
    uniqueCharacter: '도시적이고 모던한 과일향의 세련된 달콤함',
    description: '달콤하면서도 신선한 과즙이 터지는 듯한 프루티한 향으로, 도시적이고 모던한 과일 향을 대표합니다. 시크하면서도 세련된 이미지를 주는 베리류 특유의 감각적인 향취를 가지고 있으며, 다른 베리 계열보다 더욱 성숙하고 세련된 달콤함을 선사합니다.',
    notes: {
      citrus: 2,
      floral: 3,
      woody: 5,
      musk: 2,
      fruity: 7,
      spicy: 1
    },
    recommendationReason: 'AC\'SCENT1은 현대적이고 세련된 감각의 20-30대 남성에게 특히 잘 어울립니다. 날렵한 이목구비와 단정한 헤어스타일을 가진 분들에게 추천드리며, 특히 가죽 재킷이나 다크 톤의 의상을 선호하고, 최소한의 액세서리를 착용하는 미니멀리스트에게 적합합니다.',
    personalityMatch: {
      ageRange: '20-30세',
      gender: 'male',
      traits: ['현대적인', '세련된', '도시적인', '미니멀한'],
      fashionStyle: ['다크 톤 의상', '가죽 재킷', '미니멀 액세서리'],
      occasions: ['도시적 모임', '비즈니스 캐주얼', '저녁 약속'],
      timeOfDay: '저녁',
      season: ['가을', '겨울']
    },
    imageAnalysisKeywords: ['날렵한', '단정한', '현대적인', '세련된'],
    intensityLevel: 'medium'
  },
  {
    id: 'ACSCENT02',
    number: 2,
    mainScent: '만다린 오렌지',
    uniqueCharacter: '아침 햇살처럼 밝고 경쾌한 에너지',
    description: '밝고 경쾌한 시트러스 향으로, 에너지 넘치는 상큼함이 특징입니다. 일반 오렌지보다 더욱 섬세하고 우아한 시트러스 향을 가지고 있으며, 생동감 있고 활기찬 첫인상을 전달합니다.',
    notes: {
      citrus: 8,
      floral: 6,
      woody: 3,
      musk: 3,
      fruity: 7,
      spicy: 1
    },
    recommendationReason: 'AC\'SCENT2는 도시적이고 세련된 감각의 25-35세 여성에게 특히 잘 어울립니다. 깔끔한 라인의 의상과 미니멀한 메이크업을 선호하는 분들에게 추천드리며, 특히 화이트나 베이지 톤의 모던한 수트, 심플한 원피스 등 세련된 스타일에 잘 어울립니다.',
    personalityMatch: {
      ageRange: '25-35세',
      gender: 'female',
      traits: ['도시적인', '세련된', '깔끔한', '모던한'],
      fashionStyle: ['모던한 수트', '심플한 원피스', '미니멀 메이크업'],
      occasions: ['비즈니스 미팅', '모던 카페', '오전 모임'],
      timeOfDay: '오전',
      season: ['봄', '초여름']
    },
    imageAnalysisKeywords: ['깔끔한', '세련된', '도시적인', '모던한'],
    intensityLevel: 'light'
  },
  {
    id: 'ACSCENT03',
    number: 3,
    mainScent: '스트로베리',
    uniqueCharacter: '사랑스럽고 발랄한 로맨틱 에너지',
    description: '달콤하고 싱그러운 과즙이 터지는 듯한 프루티 향으로, 사랑스럽고 발랄한 에너지가 특징입니다. 다른 베리류보다 더욱 밝고 경쾌한 달콤함을 지니고 있으며, 귀여우면서도 매력적인 첫인상을 전달합니다.',
    notes: {
      citrus: 4,
      floral: 6,
      woody: 2,
      musk: 3,
      fruity: 8,
      spicy: 1
    },
    recommendationReason: 'AC\'SCENT3은 사랑스럽고 로맨틱한 감성의 20-30대 여성에게 특히 잘 어울립니다. 부드러운 웨이브 헤어나 하이포니테일의 발랄한 스타일, 화사한 미소가 매력적인 분들에게 추천드립니다.',
    personalityMatch: {
      ageRange: '20-30세',
      gender: 'female',
      traits: ['사랑스러운', '로맨틱한', '발랄한', '화사한'],
      fashionStyle: ['파스텔 원피스', '플로럴 패턴', '진주 액세서리'],
      occasions: ['데이트', '브런치', '소셜 모임'],
      timeOfDay: '오후',
      season: ['봄', '초여름']
    },
    imageAnalysisKeywords: ['부드러운', '화사한', '사랑스러운', '로맨틱한'],
    intensityLevel: 'light'
  },
  {
    id: 'ACSCENT04',
    number: 4,
    mainScent: '베르가못',
    uniqueCharacter: '지중해의 상쾌하고 우아한 시트러스',
    description: '신선하고 청량감 있는 시트러스 향으로, 이탈리아 지중해의 상쾌한 아침 공기를 연상시킵니다. 다른 시트러스 계열보다 더욱 우아하고 세련된 톤을 지니고 있으며, 밝고 고급스러운 첫인상을 전달합니다.',
    notes: {
      citrus: 8,
      floral: 7,
      woody: 3,
      musk: 4,
      fruity: 6,
      spicy: 1
    },
    recommendationReason: 'AC\'SCENT4는 세련되고 우아한 품격을 지닌 30-50대 남녀 모두에게 잘 어울립니다. 깔끔하고 단정한 스타일에 포인트를 주고 싶은 분들에게 추천드리며, 특히 아이보리나 베이지 톤의 리넨 수트, 실크 블라우스 등 고급스러운 서머 룩에 잘 어울립니다.',
    personalityMatch: {
      ageRange: '30-50세',
      gender: 'unisex',
      traits: ['세련된', '우아한', '품격있는', '지중해적'],
      fashionStyle: ['리넨 수트', '실크 블라우스', '플래티넘 주얼리'],
      occasions: ['비즈니스 미팅', '고급 리조트', 'VIP 라운지'],
      timeOfDay: '정오',
      season: ['여름']
    },
    imageAnalysisKeywords: ['우아한', '품격있는', '세련된', '지중해적'],
    intensityLevel: 'medium'
  },
  {
    id: 'ACSCENT05',
    number: 5,
    mainScent: '비터 오렌지',
    uniqueCharacter: '반전 매력의 강렬한 카리스마',
    description: '쌉싸래하면서도 강렬한 시트러스 향으로, 첫 향부터 강한 존재감을 드러냅니다. 일반 오렌지보다 더욱 깊이 있고 세련된 시트러스 노트가 특징이며, 도시적인 세련미와 카리스마를 동시에 표현합니다.',
    notes: {
      citrus: 7,
      floral: 3,
      woody: 6,
      musk: 3,
      fruity: 4,
      spicy: 8
    },
    recommendationReason: 'AC\'SCENT5는 카리스마 있고 자신감 넘치는 30-45세 남성에게 특히 잘 어울립니다. 또렷한 이목구비와 강인한 인상을 가진 분들에게 추천드리며, 특히 다크 네이비나 차콜 그레이의 테일러드 수트, 블랙 터틀넥 등 시크한 포멀룩에 잘 어울립니다.',
    personalityMatch: {
      ageRange: '30-45세',
      gender: 'male',
      traits: ['카리스마틱', '자신감있는', '강렬한', '도시적인'],
      fashionStyle: ['테일러드 수트', '블랙 터틀넥', '고급 메탈 시계'],
      occasions: ['중요 비즈니스 미팅', '특별한 저녁 약속', '포멀 이브닝'],
      timeOfDay: '저녁',
      season: ['가을', '겨울']
    },
    imageAnalysisKeywords: ['또렷한', '강인한', '카리스마틱', '자신감있는'],
    intensityLevel: 'strong'
  },
  {
    id: 'ACSCENT06',
    number: 6,
    mainScent: '캐럿',
    uniqueCharacter: '대지의 생명력을 담은 자연스러운 향기',
    description: '독특하고 청량한 신선함이 특징인 루트 향으로, 대지의 생명력을 연상시키는 특별한 향입니다. 다른 루트 계열과는 차별화되는 청량하고 독특한 향취를 가지고 있으며, 자연스럽고 건강한 이미지를 전달합니다.',
    notes: {
      citrus: 4,
      floral: 7,
      woody: 2,
      musk: 4,
      fruity: 3,
      spicy: 2
    },
    recommendationReason: 'AC\'SCENT6은 자연스럽고 건강한 아름다움을 추구하는 25-40대 여성에게 특히 잘 어울립니다. 맑고 투명한 피부와 자연스러운 이목구비를 가진 분들에게 추천드리며, 특히 화이트나 라이트 그린 톤의 린넨 원피스, 실크 블라우스 등 내추럴한 스타일에 잘 어울립니다.',
    personalityMatch: {
      ageRange: '25-40세',
      gender: 'female',
      traits: ['자연스러운', '건강한', '순수한', '에코컨셔스한'],
      fashionStyle: ['린넨 원피스', '실크 블라우스', '우드 액세서리'],
      occasions: ['브런치 모임', '가벼운 미팅', '봄 야외 활동'],
      timeOfDay: '오전',
      season: ['봄', '초여름']
    },
    imageAnalysisKeywords: ['맑고 투명한', '자연스러운', '건강한', '순수한'],
    intensityLevel: 'light'
  },
  {
    id: 'ACSCENT07',
    number: 7,
    mainScent: '로즈',
    uniqueCharacter: '클래식한 우아함의 정수',
    description: '고전적이고 우아한 플로럴 향으로, 섬세하고 깊이 있는 장미의 향취가 특징입니다. 다른 플로럴 계열보다 더욱 클래식하고 품격 있는 느낌을 주며, 우아하면서도 풍부한 향이 정제된 여성미를 표현합니다.',
    notes: {
      citrus: 5,
      floral: 9,
      woody: 2,
      musk: 3,
      fruity: 4,
      spicy: 1
    },
    recommendationReason: 'AC\'SCENT7은 우아하고 성숙한 매력을 지닌 35-50대 여성에게 특히 잘 어울립니다. 고전적인 이목구비와 기품 있는 분위기를 가진 분들에게 추천드리며, 특히 버건디나 딥레드 컬러의 실크 드레스, 블랙 이브닝 가운 등 고급스러운 포멀 웨어에 잘 어울립니다.',
    personalityMatch: {
      ageRange: '35-50세',
      gender: 'female',
      traits: ['우아한', '성숙한', '클래식한', '품격있는'],
      fashionStyle: ['실크 드레스', '이브닝 가운', '진주 네크리스'],
      occasions: ['오페라 공연', '클래식 콘서트', '고급 디너 파티'],
      timeOfDay: '황혼',
      season: ['가을']
    },
    imageAnalysisKeywords: ['고전적인', '기품있는', '우아한', '성숙한'],
    intensityLevel: 'strong'
  },
  {
    id: 'ACSCENT08',
    number: 8,
    mainScent: '튜베로즈',
    uniqueCharacter: '순백의 우아함과 강렬한 존재감',
    description: '관능적이고 깊이 있는 화이트 플로럴 향으로, 강렬하고 매혹적인 존재감이 특징입니다. 다른 화이트 플로럴보다 더욱 농밀하고 강렬한 향취를 지니며, 풍부하고 크리미한 꽃향이 고급스러운 여성미를 표현합니다.',
    notes: {
      citrus: 4,
      floral: 9,
      woody: 1,
      musk: 3,
      fruity: 5,
      spicy: 2
    },
    recommendationReason: 'AC\'SCENT8은 우아하고 세련된 매력을 지닌 30-45세 여성에게 특히 잘 어울립니다. 고전적인 이목구비와 기품 있는 분위기를 가진 분들에게 추천드리며, 특히 화이트나 크림 컬러의 이브닝 드레스, 실크 블라우스와 같은 고급스러운 의상에 잘 어울립니다.',
    personalityMatch: {
      ageRange: '30-45세',
      gender: 'female',
      traits: ['우아한', '세련된', '화이트플로럴', '고급스러운'],
      fashionStyle: ['이브닝 드레스', '실크 블라우스', '화이트 컬러 주얼리'],
      occasions: ['이브닝 파티', '웨딩', '고급 갈라 디너'],
      timeOfDay: '저녁',
      season: ['여름 밤']
    },
    imageAnalysisKeywords: ['고전적인', '기품있는', '우아한', '순백의'],
    intensityLevel: 'strong'
  },
  {
    id: 'ACSCENT09',
    number: 9,
    mainScent: '오렌지 블라썸',
    uniqueCharacter: '프렌치 시크의 우아한 완성',
    description: '청초하고 밝은 화이트 플로럴 향으로, 봄날 아침의 싱그러움을 담고 있습니다. 다른 화이트 플로럴보다 더욱 밝고 생기있는 느낌을 주며, 상큼하면서도 여성스러운 매력이 특징인 플로럴 노트입니다.',
    notes: {
      citrus: 6,
      floral: 8,
      woody: 3,
      musk: 4,
      fruity: 5,
      spicy: 2
    },
    recommendationReason: 'AC\'SCENT9는 세련되고 자신감 있는 30-40대 여성에게 특히 잘 어울립니다. 우아한 이목구비와 세련된 분위기를 가진 분들에게 추천드리며, 특히 샴페인 골드나 크림 컬러의 실크 블라우스, 테일러드 팬츠 수트 등 모던하면서도 페미닌한 의상에 잘 어울립니다.',
    personalityMatch: {
      ageRange: '30-40세',
      gender: 'female',
      traits: ['세련된', '자신감있는', '프렌치시크', '우아한'],
      fashionStyle: ['실크 블라우스', '테일러드 수트', '골드 주얼리'],
      occasions: ['비즈니스 미팅', '소셜 파티', '브런치 약속'],
      timeOfDay: '오전',
      season: ['늦봄']
    },
    imageAnalysisKeywords: ['우아한', '세련된', '자신감있는', '프렌치시크'],
    intensityLevel: 'medium'
  },
  {
    id: 'ACSCENT10',
    number: 10,
    mainScent: '튤립',
    uniqueCharacter: '봄의 투명하고 섬세한 아름다움',
    description: '부드럽고 섬세한 플로럴 향으로, 맑고 순수한 봄의 향기를 담고 있습니다. 다른 플로럴 계열보다 더욱 섬세하고 우아한 느낌을 주며, 자연스럽고 우아한 이미지를 전달하는 플로럴 노트입니다.',
    notes: {
      citrus: 4,
      floral: 8,
      woody: 2,
      musk: 3,
      fruity: 4,
      spicy: 1
    },
    recommendationReason: 'AC\'SCENT10은 맑고 순수한 이미지의 25-35세 여성에게 특히 잘 어울립니다. 깨끗한 이목구비와 투명한 피부를 가진 분들에게 추천드리며, 특히 파스텔 톤의 원피스나 화이트 블라우스, 플리츠 스커트 등 여성스러운 의상에 잘 어울립니다.',
    personalityMatch: {
      ageRange: '25-35세',
      gender: 'female',
      traits: ['맑고 순수한', '섬세한', '자연스러운', '투명한'],
      fashionStyle: ['파스텔 원피스', '화이트 블라우스', '진주 귀걸이'],
      occasions: ['봄 데이트', '가든 파티', '오후 티타임'],
      timeOfDay: '오전',
      season: ['초봄']
    },
    imageAnalysisKeywords: ['깨끗한', '투명한', '섬세한', '순수한'],
    intensityLevel: 'light'
  },
  {
    id: 'ACSCENT11',
    number: 11,
    mainScent: '라임',
    uniqueCharacter: '자유롭고 생동감 넘치는 청량함',
    description: '신선하고 생동감 있는 시트러스 향으로, 강렬하고 상쾌한 에너지가 특징입니다. 다른 시트러스 계열보다 더욱 톡 쏘는 듯한 생기발랄한 느낌을 주며, 카리브해의 청량감을 연상시키는 시트러스 노트입니다.',
    notes: {
      citrus: 7,
      floral: 2,
      woody: 4,
      musk: 2,
      fruity: 6,
      spicy: 4
    },
    recommendationReason: 'AC\'SCENT11은 활동적이고 자유로운 라이프스타일을 가진 25-40대 남녀 모두에게 잘 어울립니다. 건강하고 자연스러운 이미지를 가진 분들에게 추천드리며, 특히 린넨 셔츠, 화이트 코튼 원피스, 베이지 치노팬츠 등 내추럴한 스타일의 의상에 잘 어울립니다.',
    personalityMatch: {
      ageRange: '25-40세',
      gender: 'unisex',
      traits: ['활동적인', '자유로운', '건강한', '자연스러운'],
      fashionStyle: ['린넨 셔츠', '코튼 원피스', '라탄 백'],
      occasions: ['여름 휴가', '주말 브런치', '야외 활동'],
      timeOfDay: '한낮',
      season: ['여름']
    },
    imageAnalysisKeywords: ['건강한', '자연스러운', '활동적인', '자유로운'],
    intensityLevel: 'medium'
  },
  {
    id: 'ACSCENT12',
    number: 12,
    mainScent: '은방울꽃',
    uniqueCharacter: '순수함과 신비로운 몽환적 아름다움',
    description: '달콤하고 매혹적인 플로럴 향으로, 봄의 싱그러운 생명력을 담고 있습니다. 다른 플로럴 계열보다 더욱 청초하고 순수한 느낌을 주며, 아침 이슬에 젖은 은방울꽃처럼 투명하고 섬세한 향취가 특징입니다.',
    notes: {
      citrus: 2,
      floral: 8,
      woody: 5,
      musk: 6,
      fruity: 6,
      spicy: 1
    },
    recommendationReason: 'AC\'SCENT12는 우아하고 섬세한 매력을 지닌 28-38세 여성에게 특히 잘 어울립니다. 맑고 깨끗한 이목구비와 투명한 피부를 가진 분들에게 추천드리며, 특히 아이보리나 화이트 컬러의 시폰 원피스, 실크 블라우스 등 가볍고 여성스러운 의상에 잘 어울립니다.',
    personalityMatch: {
      ageRange: '28-38세',
      gender: 'female',
      traits: ['우아한', '섬세한', '순수한', '몽환적인'],
      fashionStyle: ['시폰 원피스', '실크 블라우스', '진주 액세서리'],
      occasions: ['봄 웨딩', '가든 파티', '갤러리 오프닝'],
      timeOfDay: '오전',
      season: ['초여름']
    },
    imageAnalysisKeywords: ['맑고 깨끗한', '투명한', '섬세한', '우아한'],
    intensityLevel: 'medium'
  },
  {
    id: 'ACSCENT13',
    number: 13,
    mainScent: '유자',
    uniqueCharacter: 'K-뷰티의 건강한 광채',
    description: '상큼하고 새콤달콤한 시트러스 향으로, 한국 특유의 깊이 있는 시트러스 향이 특징입니다. 다른 시트러스 계열보다 더욱 깊이 있고 복합적인 느낌을 주며, 레몬이나 오렌지와는 차별화되는 독특한 청량감을 선사합니다.',
    notes: {
      citrus: 8,
      floral: 2,
      woody: 3,
      musk: 6,
      fruity: 4,
      spicy: 3
    },
    recommendationReason: 'AC\'SCENT13은 생동감 있고 활력 넘치는 25-40대 남녀 모두에게 잘 어울립니다. 건강하고 깨끗한 이미지를 가진 분들에게 추천드리며, 특히 스포티한 캐주얼 웨어나 청량한 컬러의 오피스 룩, 린넨 소재의 내추럴한 의상에 잘 어울립니다.',
    personalityMatch: {
      ageRange: '25-40세',
      gender: 'unisex',
      traits: ['생동감있는', '활력넘치는', '건강한', 'K-스타일'],
      fashionStyle: ['스포티 캐주얼', '오피스 룩', '린넨 소재'],
      occasions: ['운동 후', '오피스 리프레시', '여름 데일리'],
      timeOfDay: '오후',
      season: ['사계절']
    },
    imageAnalysisKeywords: ['건강한', '깨끗한', '생동감있는', '활력넘치는'],
    intensityLevel: 'light'
  },
  {
    id: 'ACSCENT14',
    number: 14,
    mainScent: '민트',
    uniqueCharacter: '크리스탈 같은 맑은 청량감',
    description: '시원하고 상쾌한 허브 향으로, 크리스탈처럼 맑은 청량감이 특징입니다. 다른 허브 계열보다 더욱 깨끗하고 투명한 느낌을 주며, 첫 향에서 느껴지는 강렬한 쿨링감이 특징입니다.',
    notes: {
      citrus: 8,
      floral: 1,
      woody: 6,
      musk: 3,
      fruity: 4,
      spicy: 7
    },
    recommendationReason: 'AC\'SCENT14는 깨끗하고 세련된 감각의 28-42세 남녀 모두에게 잘 어울립니다. 맑고 단정한 이미지를 가진 분들에게 추천드리며, 특히 화이트 셔츠, 아이보리 니트, 페일 톤의 리넨 의상 등 깔끔한 스타일에 잘 어울립니다.',
    personalityMatch: {
      ageRange: '28-42세',
      gender: 'unisex',
      traits: ['깨끗한', '세련된', '맑고단정한', '투명한'],
      fashionStyle: ['화이트 셔츠', '아이보리 니트', '미니멀 디자인'],
      occasions: ['오피스', '미팅', '브런치', '미술관'],
      timeOfDay: '오전',
      season: ['여름']
    },
    imageAnalysisKeywords: ['맑고 단정한', '깨끗한', '세련된', '투명한'],
    intensityLevel: 'strong'
  },
  {
    id: 'ACSCENT15',
    number: 15,
    mainScent: '페티그레인',
    uniqueCharacter: '활기차고 세련된 지중해 에너지',
    description: '청량하고 스파클링한 시트러스 향으로, 신선하고 깊이 있는 향취가 특징입니다. 다른 시트러스 계열보다 더욱 세련되고 깊이 있는 느낌을 주며, 이탈리아 아말피 해안의 상쾌한 공기를 연상시키는 시트러스 노트입니다.',
    notes: {
      citrus: 8,
      floral: 7,
      woody: 2,
      musk: 4,
      fruity: 3,
      spicy: 3
    },
    recommendationReason: 'AC\'SCENT15는 활기차고 세련된 감각의 30-45세 남녀에게 모두 잘 어울립니다. 건강하고 생기 있는 이미지의 소유자에게 특히 추천드리며, 화이트 리넨 수트, 파스텔 톤의 셔츠, 크림진 등 밝고 깨끗한 스타일링에 완벽한 조화를 이룹니다.',
    personalityMatch: {
      ageRange: '30-45세',
      gender: 'unisex',
      traits: ['활기찬', '세련된', '건강한', '생기있는'],
      fashionStyle: ['리넨 수트', '파스텔 셔츠', '모던 주얼리'],
      occasions: ['주말 브런치', '리조트 바캉스', '야외 웨딩'],
      timeOfDay: '오전',
      season: ['여름']
    },
    imageAnalysisKeywords: ['건강한', '생기있는', '활기찬', '세련된'],
    intensityLevel: 'medium'
  },
  {
    id: 'ACSCENT16',
    number: 16,
    mainScent: '샌달우드',
    uniqueCharacter: '깊이 있는 명상적 고요함',
    description: '따뜻하고 깊이 있는 우디 향으로, 크리미한 텍스처와 오리엔탈한 매력이 특징입니다. 다른 우디 계열보다 더욱 부드럽고 고급스러운 느낌을 주며, 오랜 시간 숙성된 나무의 기품 있는 향취가 특징입니다.',
    notes: {
      citrus: 1,
      floral: 1,
      woody: 9,
      musk: 3,
      fruity: 1,
      spicy: 8
    },
    recommendationReason: 'AC\'SCENT16은 카리스마 있고 성숙한 매력의 35-50대 남녀에게 잘 어울립니다. 깊이 있는 눈빛과 중후한 분위기를 지닌 분들에게 특히 추천드리며, 캐시미어 코트, 블랙 수트, 심플한 실크 드레스 등 고급스러운 의상에 완벽한 조화를 이룹니다.',
    personalityMatch: {
      ageRange: '35-50세',
      gender: 'male',
      traits: ['카리스마있는', '성숙한', '깊이있는', '중후한'],
      fashionStyle: ['캐시미어 코트', '블랙 수트', '빈티지 골드 주얼리'],
      occasions: ['고급 다이닝', '이브닝 파티', 'VIP 리셉션'],
      timeOfDay: '저녁',
      season: ['늦가을', '겨울']
    },
    imageAnalysisKeywords: ['깊이있는', '중후한', '성숙한', '카리스마있는'],
    intensityLevel: 'medium'
  },
  {
    id: 'ACSCENT17',
    number: 17,
    mainScent: '레몬페퍼',
    uniqueCharacter: '예술적 영감의 독창적 매력',
    description: '상큼하면서도 스파이시한 향으로, 톡 쏘는 듯한 생동감이 특징입니다. 다른 시트러스 계열보다 더욱 매콤하고 강렬한 느낌을 주며, 레몬의 상큼함과 후추의 스파이시함이 절묘하게 어우러진 독특한 향입니다.',
    notes: {
      citrus: 6,
      floral: 1,
      woody: 8,
      musk: 3,
      fruity: 1,
      spicy: 7
    },
    recommendationReason: 'AC\'SCENT17은 자유분방하면서도 세련된 감각의 28-45세 남녀에게 잘 어울립니다. 카리스마 있고 독특한 개성의 소유자에게 특히 추천드리며, 보헤미안 스타일의 실크 원피스, 빈티지 레더 재킷, 캐주얼한 블랙 앙상블 등 유니크한 스타일에 완벽한 조화를 이룹니다.',
    personalityMatch: {
      ageRange: '28-45세',
      gender: 'unisex',
      traits: ['자유분방한', '세련된', '카리스마있는', '독특한'],
      fashionStyle: ['보헤미안 스타일', '빈티지 레더', '에스닉 액세서리'],
      occasions: ['갤러리 오프닝', '재즈바', '문학 모임'],
      timeOfDay: '밤',
      season: ['가을']
    },
    imageAnalysisKeywords: ['카리스마있는', '독특한', '자유분방한', '예술적인'],
    intensityLevel: 'medium'
  },
  {
    id: 'ACSCENT18',
    number: 18,
    mainScent: '핑크페퍼',
    uniqueCharacter: '도시적 세련미의 스파이시 카리스마',
    description: '매콤달콤하면서도 스파이시한 향으로, 현대적이고 세련된 스파이시함이 특징입니다. 다른 페퍼 계열보다 더욱 부드럽고 세련된 느낌을 주며, 강렬한 첫인상 속에 숨겨진 달콤한 매력이 돋보입니다.',
    notes: {
      citrus: 1,
      floral: 1,
      woody: 7,
      musk: 3,
      fruity: 1,
      spicy: 8
    },
    recommendationReason: 'AC\'SCENT18은 도시적이고 세련된 감각의 30-45세 남성에게 특히 잘 어울립니다. 또렷한 이목구비와 시크한 분위기를 지닌 분들에게 추천드리며, 블랙 터틀넥, 네이비 수트, 그레이 캐시미어 코트 등 모노톤의 세련된 의상에 완벽한 조화를 이룹니다.',
    personalityMatch: {
      ageRange: '30-45세',
      gender: 'male',
      traits: ['도시적인', '세련된', '또렷한', '시크한'],
      fashionStyle: ['블랙 터틀넥', '네이비 수트', '럭셔리 워치'],
      occasions: ['비즈니스 미팅', '고급 레스토랑', '칵테일 파티'],
      timeOfDay: '저녁',
      season: ['가을', '겨울']
    },
    imageAnalysisKeywords: ['또렷한', '시크한', '도시적인', '세련된'],
    intensityLevel: 'strong'
  },
  {
    id: 'ACSCENT19',
    number: 19,
    mainScent: '바다소금',
    uniqueCharacter: '지중해 해안의 청정한 자유로움',
    description: '미네랄한 워터리 향으로, 해변의 짭조름한 공기를 담아낸 청량감이 특징입니다. 다른 워터리 계열보다 더욱 자연스럽고 청정한 느낌을 주며, 마치 해변가의 아침 공기를 들이마시는 듯한 상쾌한 향취가 특징입니다.',
    notes: {
      citrus: 8,
      floral: 3,
      woody: 5,
      musk: 2,
      fruity: 4,
      spicy: 1
    },
    recommendationReason: 'AC\'SCENT19 자유롭고 활동적인 라이프스타일을 가진 25-40세 남성에게 특히 잘 어울립니다. 건강하고 자연스러운 이미지를 가진 분들에게 추천드리며, 화이트 리넨 셔츠, 베이지 치노팬츠, 네이비 블레이저 등 내추럴한 스타일의 서머 룩에 완벽한 조화를 이룹니다.',
    personalityMatch: {
      ageRange: '25-40세',
      gender: 'male',
      traits: ['자유로운', '활동적인', '건강한', '자연스러운'],
      fashionStyle: ['리넨 셔츠', '치노팬츠', '패브릭 시계'],
      occasions: ['해변 산책', '요트 투어', '아웃도어 브런치'],
      timeOfDay: '한낮',
      season: ['여름']
    },
    imageAnalysisKeywords: ['건강한', '자연스러운', '자유로운', '활동적인'],
    intensityLevel: 'light'
  },
  {
    id: 'ACSCENT20',
    number: 20,
    mainScent: '타임',
    uniqueCharacter: '자연과 도시의 조화로운 감성',
    description: '허브러스하고 스파이시한 향으로, 깊이 있는 아로마틱한 특성이 돋보입니다. 다른 허브 계열보다 더욱 진하고 강렬한 느낌을 주며, 마치 산속 깊은 곳에서 자란 야생 허브의 강인한 향취가 특징입니다.',
    notes: {
      citrus: 1,
      floral: 1,
      woody: 8,
      musk: 1,
      fruity: 1,
      spicy: 7
    },
    recommendationReason: 'AC\'SCENT20은 자연과 도시의 감성을 동시에 지닌 30-45세 남성에게 특히 잘 어울립니다. 강인하면서도 부드러운 이미지를 가진 분들에게 추천드리며, 트위드 재킷, 캐시미어 터틀넥, 가죽 부츠 등 클래식하면서도 러기드한 스타일에 완벽한 조화를 이룹니다.',
    personalityMatch: {
      ageRange: '30-45세',
      gender: 'male',
      traits: ['자연적인', '강인한', '부드러운', '클래식한'],
      fashionStyle: ['트위드 재킷', '캐시미어 터틀넥', '수공예 액세서리'],
      occasions: ['가을 산책', '주말 캠핑', '컨트리 하우스'],
      timeOfDay: '오후',
      season: ['가을', '겨울']
    },
    imageAnalysisKeywords: ['강인하면서 부드러운', '자연적인', '클래식한', '중후한'],
    intensityLevel: 'medium'
  },
  {
    id: 'ACSCENT21',
    number: 21,
    mainScent: '머스크',
    uniqueCharacter: '파리지엔느의 고급스러운 우아함',
    description: '부드럽고 포근한 머스크 향으로, 벨벳처럼 부드러운 관능미가 특징입니다. 다른 머스크 계열보다 더욱 세련되고 고급스러운 느낌을 주며, 마치 고급 파리 살롱의 우아한 공기를 담은 듯한 특별한 향취입니다.',
    notes: {
      citrus: 2,
      floral: 3,
      woody: 4,
      musk: 7,
      fruity: 1,
      spicy: 4
    },
    recommendationReason: 'AC\'SCENT21은 우아하고 성숙한 매력을 지닌 35-50세 여성에게 특히 잘 어울립니다. 깊이 있는 눈매와 고전적인 이목구비를 가진 분들에게 추천드리며, 블랙 시폰 드레스, 화이트 실크 블라우스, 샴페인 골드 컬러의 이브닝 가운 등 고급스러운 의상에 완벽한 조화를 이룹니다.',
    personalityMatch: {
      ageRange: '35-50세',
      gender: 'female',
      traits: ['우아한', '성숙한', '깊이있는', '고전적인'],
      fashionStyle: ['시폰 드레스', '실크 블라우스', '앤티크 진주'],
      occasions: ['오페라 감상', '갤러리 오프닝', '고급 디너 파티'],
      timeOfDay: '저녁',
      season: ['가을', '겨울']
    },
    imageAnalysisKeywords: ['깊이있는', '고전적인', '우아한', '성숙한'],
    intensityLevel: 'light'
  },
  {
    id: 'ACSCENT22',
    number: 22,
    mainScent: '화이트로즈',
    uniqueCharacter: '모던한 순수함의 완성',
    description: '섬세하고 순수한 로즈 향으로, 이슬을 머금은 하얀 장미처럼 맑고 깨끗한 향취가 특징입니다. 다른 로즈 계열보다 더욱 청초하고 우아한 느낌을 주며, 순백의 장미가 피워내는 섬세하고 맑은 향이 특징입니다.',
    notes: {
      citrus: 2,
      floral: 6,
      woody: 2,
      musk: 8,
      fruity: 2,
      spicy: 2
    },
    recommendationReason: 'AC\'SCENT22는 맑고 우아한 이미지의 25-35세 여성에게 특히 잘 어울립니다. 투명한 피부와 부드러운 이목구비를 가진 분들에게 추천드리며, 화이트 슬립 드레스, 아이보리 실크 블라우스, 크림 컬러의 니트 원피스 등 밝고 여성스러운 의상에 완벽한 조화를 이룹니다.',
    personalityMatch: {
      ageRange: '25-35세',
      gender: 'female',
      traits: ['맑고 우아한', '순수한', '부드러운', '투명한'],
      fashionStyle: ['화이트 드레스', '실크 블라우스', '진주 귀걸이'],
      occasions: ['웨딩', '가든 파티', '브런치 모임'],
      timeOfDay: '오전',
      season: ['봄', '여름']
    },
    imageAnalysisKeywords: ['투명한', '부드러운', '맑고 우아한', '순수한'],
    intensityLevel: 'medium'
  },
  {
    id: 'ACSCENT23',
    number: 23,
    mainScent: '스웨이드',
    uniqueCharacter: '도시적 세련미와 클래식 럭셔리',
    description: '부드럽고 섬세한 가죽 향으로, 고급스러운 스웨이드 특유의 포근하고 세련된 향취가 특징입니다. 다른 레더 계열보다 더욱 부드럽고 섬세한 느낌을 주며, 마치 최고급 수제화의 섬세한 가죽 향을 담아낸 듯한 고급스러운 향입니다.',
    notes: {
      citrus: 2,
      floral: 6,
      woody: 8,
      musk: 7,
      fruity: 1,
      spicy: 4
    },
    recommendationReason: 'AC\'SCENT23은 도시적이고 세련된 감각의 28-35세 여성에게 특히 잘 어울립니다. 또렷한 이목구비와 시크한 분위기를 가진 분들에게 추천드리며, 특히 베이지 톤의 캐시미어 코트, 화이트 실크 블라우스, 스웨이드 재킷 등 고급스러운 소재감의 의상에 잘 어울립니다.',
    personalityMatch: {
      ageRange: '28-35세',
      gender: 'female',
      traits: ['도시적인', '세련된', '또렷한', '시크한'],
      fashionStyle: ['캐시미어 코트', '실크 블라우스', '미니멀 골드 주얼리'],
      occasions: ['하이엔드 부티크', '미술관 전시', '고급 레스토랑'],
      timeOfDay: '오후',
      season: ['가을', '겨울']
    },
    imageAnalysisKeywords: ['또렷한', '시크한', '도시적인', '세련된'],
    intensityLevel: 'medium'
  },
  {
    id: 'ACSCENT24',
    number: 24,
    mainScent: '이탈리안만다린',
    uniqueCharacter: '자연스러운 감각적 매력',
    description: '밝고 산뜻한 시트러스 향으로, 피부에 와닿는 따뜻한 햇살같은 첫인상이 특징입니다. 다른 만다린 계열보다 더욱 세련되고 감각적인 느낌을 주며, 이탈리아의 지중해성 기후가 만들어낸 풍부하고 달콤한 향취가 특징입니다.',
    notes: {
      citrus: 7,
      floral: 3,
      woody: 5,
      musk: 8,
      fruity: 5,
      spicy: 1
    },
    recommendationReason: 'AC\'SCENT24는 자연스럽고 감각적인 매력을 지닌 25-35세 여성에게 특히 잘 어울립니다. 맑고 투명한 피부와 건강한 생기를 가진 분들에게 추천드리며, 실크 슬립 드레스, 캐시미어 가디건, 화이트 코튼 셔츠 등 부드러운 소재의 내추럴한 의상에 잘 어울립니다.',
    personalityMatch: {
      ageRange: '25-35세',
      gender: 'female',
      traits: ['자연스러운', '감각적인', '맑고투명한', '건강한'],
      fashionStyle: ['슬립 드레스', '캐시미어 가디건', '가는 체인 목걸이'],
      occasions: ['햇살 비치는 데이트', '주말 브런치', '갤러리 산책'],
      timeOfDay: '오후',
      season: ['봄', '여름']
    },
    imageAnalysisKeywords: ['맑고 투명한', '건강한', '자연스러운', '감각적인'],
    intensityLevel: 'light'
  },
  {
    id: 'ACSCENT25',
    number: 25,
    mainScent: '라벤더',
    uniqueCharacter: '클래식한 남성미의 시작',
    description: '차분하고 아로마틱한 허브 향으로, 고급스러운 평온함이 특징입니다. 다른 허브 계열보다 더욱 클래식하고 우아한 느낌을 주며, 영국의 고택에서 느낄 수 있는 품격 있는 허브 향취가 특징입니다.',
    notes: {
      citrus: 3,
      floral: 3,
      woody: 8,
      musk: 8,
      fruity: 1,
      spicy: 7
    },
    recommendationReason: 'AC\'SCENT25는 성숙하고 지적인 매력의 30-45세 남성에게 특히 잘 어울립니다. 또렷한 이목구비와 시크한 분위기를 가진 분들에게 추천드리며, 블랙 터틀넥, 네이비 캐시미어 코트, 빈티지한 가죽 소파를 연상시키는 브라운 컬러의 의상 등 클래식하면서도 모던한 스타일에 완벽한 조화를 이룹니다.',
    personalityMatch: {
      ageRange: '30-45세',
      gender: 'male',
      traits: ['성숙한', '지적인', '또렷한', '시크한'],
      fashionStyle: ['터틀넥', '캐시미어 코트', '빈티지 시계'],
      occasions: ['비즈니스 미팅', '위스키 바', '재즈 공연'],
      timeOfDay: '저녁',
      season: ['늦가을', '겨울']
    },
    imageAnalysisKeywords: ['또렷한', '시크한', '성숙한', '지적인'],
    intensityLevel: 'medium'
  },
  {
    id: 'ACSCENT26',
    number: 26,
    mainScent: '이탈리안사이프러스',
    uniqueCharacter: '젊은 남성의 모던한 세련미',
    description: '시원하고 청량한 우디 향으로, 숲속의 상쾌한 공기를 연상시키는 특징이 있습니다. 다른 우디 계열보다 더욱 프레시하고 시원한 느낌을 주며, 지중해 사이프러스 숲의 청량한 향취가 특징입니다.',
    notes: {
      citrus: 2,
      floral: 1,
      woody: 8,
      musk: 6,
      fruity: 4,
      spicy: 7
    },
    recommendationReason: 'AC\'SCENT26은 카리스마 있고 도시적인 감각의 25-35세 남성에게 특히 잘 어울립니다. 시크한 눈매와 또렷한 이목구비를 가진 분들에게 추천드리며, 블랙 레더 재킷, 피티드 블랙 셔츠, 슬림 팬츠 등 모던하고 시크한 스타일에 완벽한 조화를 이룹니다.',
    personalityMatch: {
      ageRange: '25-35세',
      gender: 'male',
      traits: ['카리스마있는', '도시적인', '시크한', '또렷한'],
      fashionStyle: ['레더 재킷', '피티드 셔츠', '블랙 메탈 액세서리'],
      occasions: ['트렌디한 바', '현대 미술관', '감각적인 레스토랑'],
      timeOfDay: '해질녘',
      season: ['가을', '겨울']
    },
    imageAnalysisKeywords: ['시크한', '또렷한', '카리스마있는', '도시적인'],
    intensityLevel: 'strong'
  },
  {
    id: 'ACSCENT27',
    number: 27,
    mainScent: '스모키 블렌드 우드',
    uniqueCharacter: '깊이 있는 우디향의 최상급 럭셔리',
    description: '그윽하고 짙은 우디 향으로, 오크 배럴에서 숙성된 듯한 고급스러운 스모키함이 특징입니다. 다른 우디 계열보다 더욱 깊고 농밀한 느낌을 주며, 위스키처럼 오랜 시간 숙성된 듯한 깊이 있는 향취가 특징입니다.',
    notes: {
      citrus: 1,
      floral: 3,
      woody: 9,
      musk: 7,
      fruity: 4,
      spicy: 7
    },
    recommendationReason: 'AC\'SCENT27은 카리스마 있고 성숙한 매력의 35-45세 남성에게 특히 잘 어울립니다. 깊이 있는 눈매와 중후한 분위기를 가진 분들에게 추천드리며, 다크 그레이 울 코트, 블랙 캐시미어 터틀넥, 테일러드 수트 등 고급스러운 포멀 웨어에 완벽한 조화를 이룹니다.',
    personalityMatch: {
      ageRange: '35-45세',
      gender: 'male',
      traits: ['카리스마있는', '성숙한', '깊이있는', '중후한'],
      fashionStyle: ['울 코트', '캐시미어 터틀넥', '백금 커프스'],
      occasions: ['고급 시가 바', '프라이빗 다이닝', 'VIP 라운지'],
      timeOfDay: '저녁',
      season: ['늦가을', '겨울']
    },
    imageAnalysisKeywords: ['깊이있는', '중후한', '카리스마있는', '성숙한'],
    intensityLevel: 'strong'
  },
  {
    id: 'ACSCENT28',
    number: 28,
    mainScent: '레더',
    uniqueCharacter: '현대적 남성의 세련된 라이프스타일',
    description: '고급스럽고 세련된 가죽 향으로, 맞춤 제작된 가죽 재킷처럼 도시적이고 세련된 향취가 특징입니다. 다른 레더 계열보다 더욱 모던하고 럭셔리한 느낌을 주며, 최고급 가죽 제품에서 느낄 수 있는 고급스러운 향이 특징입니다.',
    notes: {
      citrus: 2,
      floral: 1,
      woody: 6,
      musk: 7,
      fruity: 5,
      spicy: 8
    },
    recommendationReason: 'AC\'SCENT28은 모던하고 세련된 감각의 30-40세 남성에게 특히 잘 어울립니다. 깊이 있는 눈매와 시크한 분위기를 가진 분들에게 추천드리며, 블랙 슈트, 화이트 셔츠, 가죽 디테일의 모던한 의상 등 컨템포러리한 스타일에 완벽한 조화를 이룹니다.',
    personalityMatch: {
      ageRange: '30-40세',
      gender: 'male',
      traits: ['모던한', '세련된', '깊이있는', '시크한'],
      fashionStyle: ['블랙 슈트', '화이트 셔츠', '가죽 스트랩 시계'],
      occasions: ['현대 아트 갤러리', '부티크 호텔', '미쉐린 레스토랑'],
      timeOfDay: '저녁',
      season: ['사계절']
    },
    imageAnalysisKeywords: ['깊이있는', '시크한', '모던한', '세련된'],
    intensityLevel: 'strong'
  },
  {
    id: 'ACSCENT29',
    number: 29,
    mainScent: '바이올렛',
    uniqueCharacter: '아방가르드한 현대적 실험',
    description: '짙고 깊이 있는 플로럴 향으로, 고전적인 플로럴의 우아함을 현대적으로 재해석한 특징이 있습니다. 다른 플로럴 계열보다 더욱 신비롭고 강렬한 느낌을 주며, 아방가르드한 감성이 돋보이는 향취가 특징입니다.',
    notes: {
      citrus: 2,
      floral: 6,
      woody: 7,
      musk: 6,
      fruity: 4,
      spicy: 2
    },
    recommendationReason: 'AC\'SCENT29는 강렬하고 아방가르드한 매력을 지닌 30-45세 여성에게 특히 잘 어울립니다. 또렷한 이목구비와 카리스마 있는 분위기를 지닌 분들에게 추천드리며, 특히 블랙 페더 드레스, 구조적인 디자인의 이브닝 가운, 모던한 쿠튀르 스타일 등 드라마틱한 패션에 완벽한 조화를 이룹니다.',
    personalityMatch: {
      ageRange: '30-45세',
      gender: 'female',
      traits: ['강렬한', '아방가르드한', '또렷한', '카리스마있는'],
      fashionStyle: ['페더 드레스', '구조적 디자인', '볼드한 액세서리'],
      occasions: ['패션 위크', '현대 미술 갈라', '하이엔드 파티'],
      timeOfDay: '밤',
      season: ['겨울']
    },
    imageAnalysisKeywords: ['또렷한', '카리스마있는', '강렬한', '아방가르드한'],
    intensityLevel: 'strong'
  },
  {
    id: 'ACSCENT30',
    number: 30,
    mainScent: '무화과',
    uniqueCharacter: '지중해 철학자의 우아한 여유',
    description: '달콤하면서도 청아한 과일 향으로, 지중해 정원의 우아한 감성을 담고 있습니다. 다른 프루티 계열보다 더욱 섬세하고 고급스러운 느낌을 주며, 햇살을 받은 무화과 나무의 푸른 잎과 달콤한 과실의 조화로운 향취가 특징입니다.',
    notes: {
      citrus: 3,
      floral: 5,
      woody: 6,
      musk: 7,
      fruity: 6,
      spicy: 3
    },
    recommendationReason: 'AC\'SCENT30은 세련되고 여유로운 감각의 35-45세 남녀 모두에게 잘 어울립니다. 우아한 이목구비와 편안한 분위기를 가진 분들에게 추천드리며, 리넨 셔츠, 캐시미어 니트, 화이트 린넨 팬츠 등 고급스러운 캐주얼 웨어에 완벽한 조화를 이룹니다.',
    personalityMatch: {
      ageRange: '35-45세',
      gender: 'unisex',
      traits: ['세련된', '여유로운', '우아한', '편안한'],
      fashionStyle: ['리넨 셔츠', '캐시미어 니트', '실크 스카프'],
      occasions: ['호텔 브런치', '요트 투어', '와인 시음'],
      timeOfDay: '오후',
      season: ['이른 봄', '늦여름']
    },
    imageAnalysisKeywords: ['우아한', '편안한', '세련된', '여유로운'],
    intensityLevel: 'medium'
  }
];

// 개선된 추천 알고리즘
export function recommendFragrancesAdvanced(
  surveyData: {
    lifestyle: string;
    style: string;
    fashionStyle: string;
    personalDescription: string;
  },
  imageAnalysisKeywords?: string[]
): FragranceProfile[] {
  const scores = fragranceProfilesRedesigned.map(fragrance => {
    let score = 0;
    let matchDetails = {
      lifestyle: 0,
      style: 0,
      fashion: 0,
      personality: 0,
      image: 0
    };
    
    // 1. 라이프스타일 매칭 (더 세밀한 매칭)
    const lifestyleMatching = {
      active: ['활동적인', '자유로운', '건강한', '생동감있는', '에너지넘치는'],
      calm: ['차분한', '평화로운', '고요한', '명상적인', '안정적인'],
      social: ['사교적인', '매력적인', '화려한', '친근한', '따뜻한'],
      creative: ['예술적인', '독창적인', '실험적인', '독특한', '혁신적인']
    };
    
    const userLifestyleTraits = lifestyleMatching[surveyData.lifestyle as keyof typeof lifestyleMatching] || [];
    userLifestyleTraits.forEach(trait => {
      if (fragrance.personalityMatch.traits.includes(trait)) {
        matchDetails.lifestyle += 12;
      }
    });
    
    // 2. 스타일 매칭 (향조 조합 고려)
    if (surveyData.style === 'sophisticated') {
      if (fragrance.notes.woody > 6 || fragrance.notes.musk > 6) matchDetails.style += 15;
      if (fragrance.intensityLevel === 'medium' || fragrance.intensityLevel === 'strong') matchDetails.style += 10;
    }
    if (surveyData.style === 'classic') {
      if (fragrance.notes.floral > 7 || fragrance.personalityMatch.traits.includes('클래식한')) matchDetails.style += 15;
    }
    if (surveyData.style === 'minimal') {
      if (fragrance.intensityLevel === 'light') matchDetails.style += 15;
      if (fragrance.notes.citrus > 6 || fragrance.personalityMatch.traits.includes('깔끔한')) matchDetails.style += 10;
    }
    if (surveyData.style === 'warm') {
      if (fragrance.notes.fruity > 6 || fragrance.notes.musk > 5) matchDetails.style += 15;
      if (fragrance.personalityMatch.traits.includes('따뜻한') || fragrance.personalityMatch.traits.includes('포근한')) matchDetails.style += 10;
    }
    
    // 3. 패션 스타일 매칭 (더 구체적인 매칭)
    const fashionCompatibility = {
      casual: fragrance.personalityMatch.occasions.some(o => o.includes('브런치') || o.includes('캐주얼') || o.includes('주말')),
      business: fragrance.personalityMatch.occasions.some(o => o.includes('미팅') || o.includes('오피스') || o.includes('비즈니스')),
      street: fragrance.personalityMatch.traits.includes('트렌디한') || fragrance.personalityMatch.traits.includes('개성있는') || fragrance.personalityMatch.traits.includes('도시적인'),
      feminine: fragrance.personalityMatch.traits.includes('여성스러운') || fragrance.personalityMatch.traits.includes('로맨틱한') || fragrance.personalityMatch.traits.includes('사랑스러운'),
      vintage: fragrance.personalityMatch.traits.includes('빈티지한') || fragrance.personalityMatch.traits.includes('클래식한') || fragrance.personalityMatch.traits.includes('고전적인'),
      minimal: fragrance.personalityMatch.traits.includes('미니멀한') || fragrance.personalityMatch.traits.includes('깨끗한') || fragrance.personalityMatch.traits.includes('깔끔한')
    };
    
    if (fashionCompatibility[surveyData.fashionStyle as keyof typeof fashionCompatibility]) {
      matchDetails.fashion += 20;
    }
    
    // 4. 개인 설명 텍스트 분석 (더 정교한 키워드 매칭)
    const description = surveyData.personalDescription.toLowerCase();
    const keywordMapping = {
      '활동': ['활동적인', '자유로운', '건강한'],
      '차분': ['차분한', '고요한', '안정적인'],
      '세련': ['세련된', '도시적인', '모던한'],
      '모던': ['현대적인', '도시적인', '세련된'],
      '자연': ['자연스러운', '건강한', '순수한'],
      '로맨틱': ['로맨틱한', '사랑스러운', '여성스러운'],
      '강인': ['강인한', '카리스마있는', '자신감있는'],
      '부드': ['부드러운', '포근한', '따뜻한'],
      '신비': ['신비로운', '매혹적인', '독특한'],
      '자유': ['자유로운', '활동적인', '개방적인']
    };
    
    Object.entries(keywordMapping).forEach(([keyword, related]) => {
      if (description.includes(keyword)) {
        related.forEach(rel => {
          if (fragrance.personalityMatch.traits.includes(rel)) {
            matchDetails.personality += 8;
          }
        });
      }
    });
    
    // 5. 이미지 분석 키워드 매칭 (가중치 증가)
    if (imageAnalysisKeywords) {
      imageAnalysisKeywords.forEach(keyword => {
        if (fragrance.imageAnalysisKeywords.some(fkw => 
          fkw.includes(keyword) || keyword.includes(fkw)
        )) {
          matchDetails.image += 10;
        }
      });
    }
    
    // 총점 계산
    score = matchDetails.lifestyle + matchDetails.style + matchDetails.fashion + 
            matchDetails.personality + matchDetails.image;
    
    return { fragrance, score, matchDetails };
  });
  
  // 점수 기준 정렬 후 다양성 확보
  const sorted = scores.sort((a, b) => b.score - a.score);
  
  // 상위 8개 중에서 다양한 특성을 가진 3개 선택 (다양성 증대)
  const selected: FragranceProfile[] = [];
  const usedIntensities = new Set<string>();
  const usedGenders = new Set<string>();
  const usedAgeRanges = new Set<string>();
  
  // 최고 점수 항목은 무조건 선택
  if (sorted.length > 0) {
    selected.push(sorted[0].fragrance);
    usedIntensities.add(sorted[0].fragrance.intensityLevel);
    usedGenders.add(sorted[0].fragrance.personalityMatch.gender);
    usedAgeRanges.add(sorted[0].fragrance.personalityMatch.ageRange);
  }
  
  // 나머지 2개는 다양성을 고려하여 선택
  for (let i = 1; i < sorted.length && selected.length < 3; i++) {
    const item = sorted[i];
    const fragrance = item.fragrance;
    
    // 다양성 체크: 강도, 성별, 연령대가 겹치지 않도록
    const intensityDifferent = !usedIntensities.has(fragrance.intensityLevel);
    const genderDifferent = !usedGenders.has(fragrance.personalityMatch.gender) || fragrance.personalityMatch.gender === 'unisex';
    const ageRangeDifferent = !usedAgeRanges.has(fragrance.personalityMatch.ageRange);
    
    // 충분히 다른 특성을 가진 경우에만 선택
    if (intensityDifferent || genderDifferent || ageRangeDifferent) {
      selected.push(fragrance);
      usedIntensities.add(fragrance.intensityLevel);
      usedGenders.add(fragrance.personalityMatch.gender);
      usedAgeRanges.add(fragrance.personalityMatch.ageRange);
    }
  }
  
  // 만약 3개가 안 되면 상위 3개 그대로 반환
  if (selected.length < 3) {
    return sorted.slice(0, 3).map(item => item.fragrance);
  }
  
  return selected;
}