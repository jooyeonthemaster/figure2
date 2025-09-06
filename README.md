# 🎨 FiguresAI - AI 네도로이드 피규어 생성기

> AI로 만드는 나만의 네도로이드 스타일 피규어 ✨

당신의 이미지를 업로드하고 원하는 스타일을 선택하면, AI가 멋진 네도로이드 스타일 피규어로 변환해드립니다!

![FiguresAI Banner](https://via.placeholder.com/800x400/ff2d95/ffffff?text=FiguresAI)

---

## 🚀 주요 기능

### 🎭 **AI 피규어 생성**
- 🤖 **Gemini AI** 기반 고품질 이미지 생성
- 🎨 **4가지 스타일** - 치비, 큐트, 카툰, 리얼리스틱
- 🔄 **앞면/뒷면** 생성 지원
- ⚪ **화이트 버전** 변환 기능

### 🔐 **완전한 인증 시스템**
- 🌟 **Google 간편 로그인**
- 📧 **이메일/비밀번호** 로그인
- 👤 **게스트 체험** 모드
- 🔒 **Firebase Auth** 기반 보안

### 📱 **모바일 최적화**
- 📐 **380px 기준** 모바일 퍼스트 디자인
- ✨ **PWA 지원** - 앱처럼 설치 가능
- 🎬 **Framer Motion** 고급 애니메이션
- 🌈 **네온 테마** 디자인 시스템

### 🏠 **마이페이지**
- 📊 **개인 통계** - 생성 수, 즐겨찾기 등
- 🖼️ **생성 히스토리** - 내가 만든 모든 피규어
- ❤️ **즐겨찾기** 관리
- 📥 **다운로드** 기능

### 👑 **관리자 시스템**
- 📈 **전체 통계** 대시보드
- 👥 **사용자별 관리** - 이미지 검색/삭제
- 🔍 **고급 필터** - 날짜, 스타일, 사용자별
- 📊 **실시간 모니터링**

---

## 🛠️ 기술 스택

### **Frontend**
- ⚡ **Next.js 15.x** (App Router)
- ⚛️ **React 19.x**
- 🔷 **TypeScript 5.x**
- 🎨 **Tailwind CSS v4**
- 🎬 **Framer Motion**

### **Backend & AI**
- 🤖 **Gemini AI** (이미지 생성)
- 🔥 **Firebase Auth** (인증)
- 🗄️ **Firestore** (데이터베이스)
- 📦 **Firebase Storage** (파일 저장)

### **개발 도구**
- 📝 **React Hook Form** + **Zod** (폼 검증)
- 🎯 **ESLint** + **TypeScript** (코드 품질)
- 🚀 **Vercel** (배포)

---

## 📦 설치 및 실행

### 1. 프로젝트 클론
```bash
git clone https://github.com/your-username/figures2.git
cd figures2
```

### 2. 의존성 설치
```bash
npm install
```

### 3. 환경 변수 설정
```bash
# @env.txt 파일의 내용을 .env.local에 복사
cp @env.txt .env.local
```

### 4. Firebase 설정
1. [Firebase Console](https://console.firebase.google.com)에서 프로젝트 설정
2. Authentication 활성화 (Google + 이메일/비밀번호)
3. Firestore Database 생성
4. 보안 규칙 적용 (`firestore.rules` 파일 참조)

### 5. 개발 서버 실행
```bash
npm run dev
```

🌐 **http://localhost:3000**에서 확인!

---

## 🔥 Firebase 설정 가이드

### 📋 **현재 프로젝트 정보**
- **프로젝트 ID**: `figure-db242`
- **프로젝트 번호**: `1034448516531`
- **관리자**: `jooyeon74397430@gmail.com`

### 🔐 **Authentication 설정**
1. Firebase Console → Authentication → 시작하기
2. **로그인 제공업체** 활성화:
   - ✅ 이메일/비밀번호
   - ✅ Google (OAuth)
3. **승인된 도메인** 추가:
   - `localhost`
   - 배포 도메인

### 🗄️ **Firestore 설정**
1. Firestore Database 생성 (Seoul 리전 권장)
2. 보안 규칙 적용:
```javascript
// 사용자는 본인 데이터만 접근
// 관리자는 모든 데이터 접근 가능
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth.uid == userId;
    }
    match /generations/{generationId} {
      allow read, write: if request.auth.uid == resource.data.userId;
      allow read, delete: if request.auth.token.email in ['jooyeon74397430@gmail.com'];
    }
  }
}
```

---

## 📱 사용법

### 1. **회원가입/로그인**
- 🌟 **Google 계정**으로 간편 로그인
- 📧 **이메일**로 회원가입 후 로그인
- 👤 **게스트**로 체험 (저장 불가)

### 2. **피규어 생성**
1. 📸 **이미지 업로드** - 드래그앤드롭 또는 클릭
2. 🎨 **스타일 선택** - 4가지 네도로이드 스타일
3. ⚡ **AI 생성** - 실시간 진행률 확인
4. 🎉 **결과 확인** - 다운로드 또는 저장

### 3. **마이페이지**
- 📊 **통계 확인** - 총 생성 수, 즐겨찾기 등
- 🖼️ **히스토리** - 생성한 모든 피규어 관리
- ❤️ **즐겨찾기** - 마음에 드는 피규어 컬렉션
- 📥 **다운로드** - 개별 이미지 다운로드

### 4. **관리자 기능** (관리자만)
- 📈 **대시보드** - 전체 서비스 통계
- 👥 **사용자 관리** - 모든 사용자 이미지 관리
- 🔍 **검색/필터** - 다양한 조건으로 검색
- 🗑️ **관리 권한** - 부적절한 콘텐츠 삭제

---

## 🎨 피규어 스타일

### 🎀 **Cute Chibi**
- 큰 눈, 작은 몸
- 귀여운 표정
- 파스텔 톤
- 동그란 디자인

### 💕 **Simple Cute**
- 단순한 선
- 부드러운 색감
- 친근한 느낌
- 미니멀 디자인

### 🌟 **Cartoon Style**
- 생동감 있는 표현
- 밝은 색상
- 역동적 포즈
- 재미있는 디자인

### ✨ **Mini Realistic**
- 정교한 디테일
- 현실적 비율
- 세밀한 표현
- 프리미엄 품질

---

## 🔧 개발자 정보

### 📁 **프로젝트 구조**
```
src/
├── app/                    # Next.js App Router
│   ├── api/               # API 라우트
│   ├── profile/           # 마이페이지
│   ├── admin/             # 관리자 페이지
│   └── layout.tsx         # 루트 레이아웃
├── components/            # UI 컴포넌트
│   ├── ui/               # 기본 UI
│   ├── forms/            # 폼 컴포넌트
│   ├── layout/           # 레이아웃
│   └── sections/         # 페이지 섹션
├── lib/                  # 유틸리티
├── providers/            # Context Provider
├── hooks/                # 커스텀 훅
└── types/                # TypeScript 타입
```

### 🎯 **주요 컴포넌트**
- `MobileLayout` - 380px 기준 모바일 레이아웃
- `ImageUpload` - 드래그앤드롭 이미지 업로드
- `StyleSelector` - 피규어 스타일 선택 UI
- `LoginForm` - 완전한 인증 시스템
- `AuthProvider` - Firebase 인증 상태 관리

### 🔥 **Firebase 서비스**
- `geminiService` - AI 이미지 생성
- `firestore` - 데이터베이스 작업
- `firebaseConfig` - 설정 검증 및 디버깅

---

## 🚀 배포

### **Vercel 배포** (추천)
```bash
# Vercel CLI 설치
npm i -g vercel

# 프로젝트 배포
vercel

# 환경 변수 설정
vercel env add NEXT_PUBLIC_FIREBASE_API_KEY
vercel env add NEXT_PUBLIC_FIREBASE_PROJECT_ID
# ... (모든 환경 변수)
```

### **Firebase 호스팅**
```bash
# Firebase CLI 설치
npm i -g firebase-tools

# 로그인 및 초기화
firebase login
firebase init hosting

# 빌드 및 배포
npm run build
firebase deploy
```

---

## 📊 환경 변수

### **필수 환경 변수**
```bash
# AI 서비스
GEMINI_API_KEY=your_gemini_api_key
GEMINI_DEMO_MODE=true

# Firebase 설정
NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSyDDOQ6p3eiPGiVuL9T90T5LlvVWzTDSSNQ
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=figure-db242.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=figure-db242
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=figure-db242.firebasestorage.app
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=1034448516531
NEXT_PUBLIC_FIREBASE_APP_ID=1:1034448516531:web:8cb7543fb0362fad4747c6
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=G-RNF8MRSWB7

# 앱 설정
NEXT_PUBLIC_APP_NAME=FiguresAI
NEXT_PUBLIC_BASE_URL=http://localhost:3000
NEXT_PUBLIC_MAX_FILE_SIZE=10485760
```

---

## 🛡️ 보안

### **Firebase 보안 규칙**
- ✅ **사용자 격리** - 본인 데이터만 접근
- ✅ **관리자 권한** - 특정 이메일만 관리자 권한
- ✅ **데이터 검증** - 스키마 기반 데이터 검증
- ✅ **파일 제한** - 크기 및 형식 제한

### **API 보안**
- ✅ **CORS 설정** - 허용된 도메인만 접근
- ✅ **입력 검증** - Zod 스키마 검증
- ✅ **에러 처리** - 안전한 에러 메시지
- ✅ **레이트 리미팅** - Firebase 내장 보호

---

## 🎯 주요 페이지

### 🏠 **홈페이지** (`/`)
- 이미지 업로드 → 스타일 선택 → AI 생성 → 결과 확인

### 🏠 **마이페이지** (`/profile`)
- 개인 통계, 생성 히스토리, 즐겨찾기 관리

### 👑 **관리자 페이지** (`/admin`)
- 전체 통계, 사용자별 이미지 관리, 고급 검색

---

## 🎨 디자인 시스템

### **컬러 팔레트**
- 🌸 **Primary**: `#ff2d95` (네온 핑크)
- 💙 **Secondary**: `#00e5ff` (네온 시안)
- ⭐ **Accent**: `#ffe27a` (네온 옐로우)
- 💜 **Purple**: `#8a2be2` (일렉트릭 퍼플)

### **타이포그래피**
- **제목**: Geist Sans (볼드)
- **본문**: Geist Sans (일반)
- **코드**: Geist Mono

### **애니메이션**
- **Framer Motion** 기반 부드러운 전환
- **글래스모피즘** 효과
- **3D 텍스트** 효과
- **마이크로 인터랙션**

---

## 📋 개발 가이드

### **컴포넌트 작성 규칙**
1. **파일 크기**: 500줄 이하 권장
2. **하나의 기능**: 한 파일에 하나의 주요 기능
3. **타입 안전성**: 모든 Props 타입 정의
4. **재사용성**: 공통 컴포넌트 분리

### **폴더 구조 규칙**
- **컴포넌트**: PascalCase (예: `UserProfile.tsx`)
- **유틸리티**: camelCase (예: `authUtils.ts`)
- **폴더**: kebab-case (예: `user-profile/`)

### **코딩 스타일**
- ✅ **ESLint** + **TypeScript** 준수
- ✅ **Prettier** 자동 포맷팅
- ✅ **모바일 퍼스트** 반응형 디자인
- ✅ **접근성** 고려

---

## 🚨 문제 해결

### **일반적인 오류**

#### 🔥 Firebase 인증 오류
```bash
# 해결 방법:
1. Firebase Console → Authentication 활성화 확인
2. 로그인 제공업체 (Google, 이메일) 활성화
3. 승인된 도메인에 localhost 추가
```

#### 📦 패키지 관련 오류
```bash
# clsx 오류 해결
npm install clsx tailwind-merge

# Firebase 오류 해결
npm install firebase
```

#### 🎨 스타일 오류
```bash
# Tailwind CSS 재빌드
npm run dev
```

### **디버깅 팁**
```typescript
// Firebase 상태 확인
import { checkFirebaseStatus } from '@/lib/firebaseConfig';
await checkFirebaseStatus();

// 인증 상태 확인
import { useAuth } from '@/providers';
const { user, loading } = useAuth();
console.log('User:', user?.email);
```

---

## 🎉 기여하기

### **개발 환경 설정**
1. 프로젝트 포크
2. 브랜치 생성: `git checkout -b feature/새기능`
3. 변경사항 커밋: `git commit -m 'feat: 새 기능 추가'`
4. 푸시: `git push origin feature/새기능`
5. Pull Request 생성

### **코드 기여 가이드라인**
- 📝 **타입 안전성** 유지
- 🎨 **디자인 시스템** 준수
- 📱 **모바일 최적화** 고려
- ✨ **애니메이션** 일관성 유지

---

## 📄 라이선스

MIT License - 자유롭게 사용하세요!

---

## 👥 팀

**FiguresAI Team**
- 🎨 **기획/디자인**: AI 피규어 생성 서비스
- 💻 **개발**: Next.js + Firebase + AI 통합
- 🚀 **배포**: Vercel + Firebase Hosting

---

## 🔗 링크

- 🌐 **웹사이트**: [https://figuresai.com](https://figuresai.com)
- 📱 **데모**: [http://localhost:3000](http://localhost:3000)
- 📊 **관리자**: [http://localhost:3000/admin](http://localhost:3000/admin)
- 🔥 **Firebase**: [https://console.firebase.google.com/project/figure-db242](https://console.firebase.google.com/project/figure-db242)

---

## 📞 지원

문제가 있으시면 [Issues](https://github.com/your-username/figures2/issues)에 등록해주세요!

---

**Made with ❤️ by FiguresAI Team**

*AI로 만드는 나만의 특별한 피규어* ✨