# 🔥 Firebase 설정 가이드 - FiguresAI

## 📋 현재 프로젝트 정보
- **프로젝트 이름**: `figure`
- **프로젝트 ID**: `figure-db242`
- **프로젝트 번호**: `1034448516531`
- **웹 API 키**: `AIzaSyDDOQ6p3eiPGiVuL9T90T5LlvVWzTDSSNQ`

---

## 🚀 1단계: Firebase Console 설정

### 🔐 Authentication 설정

#### 1.1 Authentication 활성화
1. [Firebase Console](https://console.firebase.google.com) → `figure-db242` 프로젝트 선택
2. 좌측 메뉴 → **Authentication** 클릭
3. **시작하기** 버튼 클릭

#### 1.2 로그인 제공업체 설정

##### 📧 이메일/비밀번호 로그인
1. **Sign-in method** 탭 클릭
2. **이메일/비밀번호** 선택
3. **사용 설정** 토글 ON
4. **저장** 클릭

##### 🌟 Google 로그인
1. **Google** 제공업체 선택
2. **사용 설정** 토글 ON
3. **프로젝트 지원 이메일**: `jooyeon74397430@gmail.com` 입력
4. **저장** 클릭

#### 1.3 승인된 도메인 추가
1. **Settings** 탭 클릭
2. **승인된 도메인** 섹션에 추가:
   - `localhost`
   - `figuresai.com` (배포 도메인)
   - `figures2.vercel.app` (Vercel 배포 시)

---

## 🗄️ 2단계: Firestore Database 설정

### 2.1 Firestore 생성
1. 좌측 메뉴 → **Firestore Database** 클릭
2. **데이터베이스 만들기** 클릭
3. **프로덕션 모드에서 시작** 선택
4. **위치 선택**: `asia-northeast3 (Seoul)` 권장
5. **완료** 클릭

### 2.2 보안 규칙 설정
**Rules** 탭에서 다음 규칙 적용:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // 사용자 문서 - 본인만 읽기/쓰기 가능
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // 생성 기록 - 본인 것만 읽기/쓰기, 관리자는 모든 것 읽기 가능
    match /generations/{generationId} {
      allow read, write: if request.auth != null && 
        (request.auth.uid == resource.data.userId || 
         request.auth.token.email in ['jooyeon74397430@gmail.com']);
      
      allow create: if request.auth != null && 
        request.auth.uid == request.resource.data.userId;
    }
    
    // 관리자만 접근 가능한 컬렉션
    match /admin/{document=**} {
      allow read, write: if request.auth != null && 
        request.auth.token.email in ['jooyeon74397430@gmail.com'];
    }
  }
}
```

### 2.3 인덱스 생성
**Indexes** 탭에서 다음 인덱스 생성:

1. **generations 컬렉션**:
   - `userId` (Ascending) + `createdAt` (Descending)
   - `createdAt` (Descending) + `userId` (Ascending)
   - `style.category` (Ascending) + `createdAt` (Descending)

---

## 📦 3단계: Storage 설정 (이미지 저장용)

### 3.1 Storage 활성화
1. 좌측 메뉴 → **Storage** 클릭
2. **시작하기** 클릭
3. **프로덕션 모드에서 시작** 선택
4. **위치**: `asia-northeast3 (Seoul)` 선택
5. **완료** 클릭

### 3.2 Storage 보안 규칙
```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    // 사용자별 이미지 폴더
    match /users/{userId}/{allPaths=**} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // 생성된 피규어 이미지 (공개 읽기, 소유자만 쓰기)
    match /figures/{userId}/{allPaths=**} {
      allow read: if true; // 공개 읽기
      allow write: if request.auth != null && request.auth.uid == userId;
    }
    
    // 관리자 전용
    match /admin/{allPaths=**} {
      allow read, write: if request.auth != null && 
        request.auth.token.email in ['jooyeon74397430@gmail.com'];
    }
  }
}
```

---

## ⚙️ 4단계: 환경 변수 최종 확인

### 4.1 @env.txt 파일 내용 확인
```bash
# AI Service Configuration
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_DEMO_MODE=true
DISABLE_SAFETY_CHECKER=true

# Application Settings
NEXT_PUBLIC_APP_NAME=FiguresAI
NEXT_PUBLIC_APP_VERSION=1.0.0
NEXT_PUBLIC_BASE_URL=http://localhost:3000

# File Upload Configuration
NEXT_PUBLIC_MAX_FILE_SIZE=10485760
NEXT_PUBLIC_ALLOWED_FILE_TYPES=image/jpeg,image/png,image/webp

# Firebase Configuration
NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSyDDOQ6p3eiPGiVuL9T90T5LlvVWzTDSSNQ
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=figure-db242.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=figure-db242
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=figure-db242.firebasestorage.app
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=1034448516531
NEXT_PUBLIC_FIREBASE_APP_ID=1:1034448516531:web:8cb7543fb0362fad4747c6
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=G-RNF8MRSWB7

# Development Environment
NODE_ENV=development
```

### 4.2 .env.local 파일 생성 (실제 운영용)
```bash
# .env.local 파일에 위 내용을 복사하세요
# @env.txt 파일의 내용을 그대로 .env.local에 붙여넣기
```

---

## 🔧 5단계: Firebase CLI 설정 (선택사항)

### 5.1 Firebase CLI 설치
```bash
npm install -g firebase-tools
```

### 5.2 로그인 및 프로젝트 초기화
```bash
# Firebase 로그인
firebase login

# 프로젝트 초기화
firebase init

# 선택할 기능들:
# - Firestore
# - Storage
# - Hosting (배포용)
```

### 5.3 firebase.json 설정
```json
{
  "firestore": {
    "rules": "firestore.rules",
    "indexes": "firestore.indexes.json"
  },
  "storage": {
    "rules": "storage.rules"
  },
  "hosting": {
    "public": "out",
    "ignore": [
      "firebase.json",
      "**/.*",
      "**/node_modules/**"
    ],
    "rewrites": [
      {
        "source": "**",
        "destination": "/index.html"
      }
    ]
  }
}
```

---

## 🔒 6단계: 보안 설정

### 6.1 API 키 제한 설정
1. [Google Cloud Console](https://console.cloud.google.com) 접속
2. `figure-db242` 프로젝트 선택
3. **API 및 서비스** → **사용자 인증 정보**
4. **웹 API 키** 클릭
5. **애플리케이션 제한사항**:
   - **HTTP 리퍼러** 선택
   - 허용 도메인 추가:
     - `localhost:3000/*`
     - `localhost:3001/*`
     - `figuresai.com/*`
     - `*.vercel.app/*`

### 6.2 Firebase Authentication 보안
1. **Authentication** → **Settings** → **User actions**
2. **이메일 인증** 활성화 (선택사항)
3. **비밀번호 정책** 설정:
   - 최소 6자
   - 대소문자 혼합 권장

---

## 📊 7단계: Firestore 컬렉션 구조

### 7.1 users 컬렉션
```typescript
{
  uid: string,
  email: string,
  displayName: string,
  photoURL: string,
  createdAt: Timestamp,
  updatedAt: Timestamp,
  lastLoginAt: Timestamp,
  generationCount: number,
  lastGenerationAt: Timestamp
}
```

### 7.2 generations 컬렉션
```typescript
{
  userId: string,
  originalImage: string,
  generatedImages: string[],
  style: {
    name: string,
    description: string,
    category: string
  },
  metadata: {
    requestId: string,
    model: string,
    provider: string,
    successCount: number,
    failedCount: number
  },
  createdAt: Timestamp,
  isPublic: boolean,
  isFavorite: boolean,
  tags: string[],
  downloadCount: number,
  lastDownloadAt: Timestamp
}
```

---

## 🚨 8단계: 필수 체크리스트

### ✅ Firebase Console 설정
- [ ] Authentication 활성화
- [ ] 이메일/비밀번호 로그인 활성화
- [ ] Google 로그인 활성화
- [ ] 승인된 도메인 추가
- [ ] Firestore 데이터베이스 생성
- [ ] 보안 규칙 설정
- [ ] Storage 활성화 (선택사항)

### ✅ 환경 변수 설정
- [ ] @env.txt 파일 내용을 .env.local에 복사
- [ ] Firebase 설정 값 모두 입력
- [ ] API 키 보안 설정

### ✅ 테스트
- [ ] Google 로그인 테스트
- [ ] 이메일 회원가입 테스트
- [ ] 이메일 로그인 테스트
- [ ] 비밀번호 재설정 테스트
- [ ] 마이페이지 접근 테스트
- [ ] 관리자 페이지 접근 테스트 (관리자 계정)

---

## 🛠️ 9단계: 문제 해결

### 🚨 일반적인 오류들

#### "auth/operation-not-allowed"
→ Firebase Console에서 해당 로그인 제공업체 활성화 필요

#### "auth/unauthorized-domain"
→ Firebase Console → Authentication → Settings → 승인된 도메인에 현재 도메인 추가

#### "auth/api-key-not-valid"
→ API 키 확인 또는 Google Cloud Console에서 API 키 제한 설정 확인

#### Firestore 권한 오류
→ 보안 규칙에서 사용자 권한 확인

### 🔍 디버깅 팁
```typescript
// Firebase 연결 상태 확인
console.log('Firebase Config:', {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY?.slice(0, 10) + '...',
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN
});

// 인증 상태 로깅
auth.onAuthStateChanged((user) => {
  console.log('Auth state changed:', user ? user.email : 'No user');
});
```

---

## 🎯 10단계: 프로덕션 배포 준비

### 10.1 환경별 설정
```bash
# 개발 환경 (.env.local)
NEXT_PUBLIC_BASE_URL=http://localhost:3000

# 프로덕션 환경 (.env.production)
NEXT_PUBLIC_BASE_URL=https://figuresai.com
```

### 10.2 Firebase 호스팅 (선택사항)
```bash
# 빌드
npm run build

# Firebase 배포
firebase deploy --only hosting
```

### 10.3 Vercel 배포 (추천)
```bash
# Vercel CLI 설치
npm i -g vercel

# 배포
vercel

# 환경 변수 설정
vercel env add NEXT_PUBLIC_FIREBASE_API_KEY
vercel env add NEXT_PUBLIC_FIREBASE_PROJECT_ID
# ... (모든 Firebase 환경 변수)
```

---

## 🎉 완료! 

이제 Firebase가 완전히 설정되었습니다. 

**중요**: @env.txt 파일의 내용을 .env.local 파일에 복사하면 모든 기능이 정상 작동합니다!

```bash
# @env.txt 파일 내용을 .env.local에 복사
cp @env.txt .env.local
```

🚀 **모든 로그인 기능이 완벽하게 작동할 준비가 완료되었습니다!**




