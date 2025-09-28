// Firebase 설정 검증 및 디버깅 도구

export const validateFirebaseConfig = () => {
  const config = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
    measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID
  };

  // 필수 설정 확인
  const requiredFields = ['apiKey', 'authDomain', 'projectId', 'storageBucket', 'messagingSenderId', 'appId'];
  const missing = requiredFields.filter(field => !config[field as keyof typeof config]);

  if (missing.length > 0) {
    console.error('🚨 Missing Firebase configuration:', missing);
    return false;
  }

  // 설정 값 검증
  if (!config.apiKey?.startsWith('AIza')) {
    console.error('🚨 Invalid Firebase API key format');
    return false;
  }

  if (!config.authDomain?.includes('.firebaseapp.com')) {
    console.error('🚨 Invalid Firebase auth domain format');
    return false;
  }

  if (!config.projectId) {
    console.error('🚨 Missing Firebase project ID');
    return false;
  }

  console.log('✅ Firebase configuration validated successfully');
  console.log('📊 Config summary:', {
    apiKey: config.apiKey.slice(0, 10) + '...',
    projectId: config.projectId,
    authDomain: config.authDomain
  });

  return true;
};

// Firebase 연결 상태 확인
export const checkFirebaseConnection = async () => {
  try {
    const { auth } = await import('./firebase');
    
    // 인증 상태 확인
    return new Promise((resolve) => {
      const unsubscribe = auth.onAuthStateChanged((user) => {
        console.log('🔐 Firebase Auth Status:', user ? `Logged in as ${user.email}` : 'Not logged in');
        unsubscribe();
        resolve(true);
      });
    });
  } catch (error) {
    console.error('🚨 Firebase connection error:', error);
    return false;
  }
};

// Firestore 연결 테스트
export const testFirestoreConnection = async () => {
  try {
    const { db } = await import('./firebase');
    const { doc, getDoc } = await import('firebase/firestore');
    
    // 테스트 문서 읽기 시도
    const testDoc = doc(db, 'test', 'connection');
    await getDoc(testDoc);
    
    console.log('✅ Firestore connection successful');
    return true;
  } catch (error) {
    console.error('🚨 Firestore connection error:', error);
    return false;
  }
};

// 전체 Firebase 상태 확인
export const checkFirebaseStatus = async () => {
  console.log('🔥 Checking Firebase status...');
  
  const configValid = validateFirebaseConfig();
  if (!configValid) return false;

  const authConnected = await checkFirebaseConnection();
  const firestoreConnected = await testFirestoreConnection();

  const allGood = configValid && authConnected && firestoreConnected;
  
  console.log(allGood ? '🎉 Firebase fully operational!' : '🚨 Firebase has issues');
  return allGood;
};

// Firebase 에러 메시지 한국어 변환
export const getFirebaseErrorMessage = (error: any): string => {
  const errorCode = error.code;
  
  switch (errorCode) {
    // Authentication 에러들
    case 'auth/user-not-found':
      return '등록되지 않은 이메일입니다.';
    case 'auth/wrong-password':
      return '비밀번호가 올바르지 않습니다.';
    case 'auth/email-already-in-use':
      return '이미 사용 중인 이메일입니다.';
    case 'auth/weak-password':
      return '비밀번호가 너무 약합니다. 6자 이상 입력해주세요.';
    case 'auth/invalid-email':
      return '유효하지 않은 이메일 형식입니다.';
    case 'auth/operation-not-allowed':
      return '이 로그인 방법은 현재 사용할 수 없습니다.';
    case 'auth/too-many-requests':
      return '너무 많은 로그인 시도입니다. 잠시 후 다시 시도해주세요.';
    case 'auth/network-request-failed':
      return '네트워크 연결을 확인해주세요.';
    case 'auth/popup-closed-by-user':
      return '로그인이 취소되었습니다.';
    case 'auth/cancelled-popup-request':
      return '로그인 팝업이 차단되었습니다.';
    
    // Firestore 에러들
    case 'permission-denied':
      return '권한이 없습니다.';
    case 'not-found':
      return '문서를 찾을 수 없습니다.';
    case 'already-exists':
      return '이미 존재하는 문서입니다.';
    case 'resource-exhausted':
      return '할당량이 초과되었습니다.';
    case 'failed-precondition':
      return '작업 조건이 충족되지 않습니다.';
    case 'unavailable':
      return '서비스를 일시적으로 사용할 수 없습니다.';
    
    // Storage 에러들
    case 'storage/object-not-found':
      return '파일을 찾을 수 없습니다.';
    case 'storage/unauthorized':
      return '파일에 접근할 권한이 없습니다.';
    case 'storage/quota-exceeded':
      return '저장 공간이 부족합니다.';
    case 'storage/invalid-format':
      return '지원하지 않는 파일 형식입니다.';
    
    default:
      return error.message || '알 수 없는 오류가 발생했습니다.';
  }
};




