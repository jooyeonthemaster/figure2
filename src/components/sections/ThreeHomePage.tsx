"use client";

import { Canvas } from "@react-three/fiber";
import { OrbitControls, Environment, Float, Sparkles, Html, useGLTF } from "@react-three/drei";
import { Suspense, useRef, useState, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import Image from "next/image";
import { Button } from "@/components/ui";
import { motion } from "framer-motion";

// 기본 피규어 형태 (3D 모델 없을 때)
function DefaultFigure() {
  const modelRef = useRef<THREE.Group>(null);
  
  useFrame(({ clock }) => {
    if (modelRef.current) {
      // 부드러운 회전 애니메이션
      modelRef.current.rotation.y = clock.getElapsedTime() * 0.3;
      // 부드러운 상하 움직임
      modelRef.current.position.y = Math.sin(clock.getElapsedTime() * 0.8) * 0.1;
    }
  });

  return (
    <Float
      speed={0.5}
      rotationIntensity={0.2}
      floatIntensity={0.3}
      floatingRange={[-0.1, 0.1]}
    >
      <group ref={modelRef} position={[0, 0, 0]}>
        {/* 피규어 몸체 */}
        <mesh position={[0, 0, 0]}>
          <cylinderGeometry args={[0.3, 0.4, 1.2, 8]} />
          <meshStandardMaterial color="#ff2d95" />
        </mesh>
        
        {/* 피규어 머리 */}
        <mesh position={[0, 0.8, 0]}>
          <sphereGeometry args={[0.4, 16, 16]} />
          <meshStandardMaterial color="#ffc0cb" />
        </mesh>
        
        {/* 피규어 팔 */}
        <mesh position={[-0.5, 0.2, 0]}>
          <cylinderGeometry args={[0.1, 0.1, 0.8, 6]} />
          <meshStandardMaterial color="#ff2d95" />
        </mesh>
        <mesh position={[0.5, 0.2, 0]}>
          <cylinderGeometry args={[0.1, 0.1, 0.8, 6]} />
          <meshStandardMaterial color="#ff2d95" />
        </mesh>
      </group>
    </Float>
  );
}

// 안전한 3D 모델 로더 (파일 존재 시에만 로드)
function SafeFigureModel({ onLoaded }: { onLoaded: () => void }) {
  const [useDefault, setUseDefault] = useState(true);
  
  // 3D 모델 파일이 있는지 확인
  useEffect(() => {
    fetch('/models/figure.glb', { method: 'HEAD' })
      .then(response => {
        if (response.ok) {
          setUseDefault(false); // 파일이 있으면 3D 모델 사용
        }
      })
      .catch(() => {
        // 파일이 없거나 에러 시 기본 피규어 유지
        setUseDefault(true);
      });
  }, []);

  if (useDefault) {
    // 모델이 없거나 아직 확인되지 않았을 때는 아무것도 렌더하지 않음
    return null;
  }

  // 3D 모델 파일이 있을 때만 로드
  return (
    <Suspense fallback={null}>
      <ActualModel onLoaded={onLoaded} />
    </Suspense>
  );
}

// 실제 3D 모델 컴포넌트
function ActualModel({ onLoaded }: { onLoaded: () => void }) {
  const { scene } = useGLTF('/models/figure.glb');
  const modelRef = useRef<THREE.Group>(null);
  
  // 컴포넌트가 마운트되면(= 모델 로딩 완료) 상위에 알림
  useEffect(() => {
    onLoaded();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  
  useFrame(({ clock }) => {
    if (modelRef.current) {
      // 부드러운 회전 애니메이션
      modelRef.current.rotation.y = clock.getElapsedTime() * 0.3;
      // 부드러운 상하 움직임
      modelRef.current.position.y = Math.sin(clock.getElapsedTime() * 0.8) * 0.1;
    }
  });

  return (
    <Float
      speed={0.5}
      rotationIntensity={0.2}
      floatIntensity={0.3}
      floatingRange={[-0.1, 0.1]}
    >
      <primitive 
        ref={modelRef}
        object={scene} 
        position={[0, -0.5, 0]} 
        scale={[1.5, 1.5, 1.5]}
      />
    </Float>
  );
}

// 3D 타이틀 텍스트
function Title3D() {
  return (
    <group position={[0, 2, 0]}>
      <Float
        speed={0.3}
        rotationIntensity={0.05}
        floatIntensity={0.2}
      >
        <Html
          position={[0, 0, 0]}
          center
          distanceFactor={8}
        >
          <div className="text-center pointer-events-none">
            <h1 className="text-4xl md:text-5xl font-bold gradient-text leading-tight">
              나만의 최애<br />
              피규어 디퓨저
            </h1>
            <p className="text-lg text-muted-foreground mt-2">
              AI로 만드는 네도로이드 스타일 피규어
            </p>
          </div>
        </Html>
      </Float>
    </group>
  );
}

// 파티클 효과
function ParticleEffects() {
  return (
    <>
      <Sparkles
        count={80}
        scale={[8, 8, 8]}
        size={2}
        speed={0.4}
        color="#ff2d95"
      />
      <Sparkles
        count={50}
        scale={[6, 6, 6]}
        size={1.5}
        speed={0.6}
        color="#00e5ff"
      />
      <Sparkles
        count={30}
        scale={[4, 4, 4]}
        size={1}
        speed={0.8}
        color="#8a2be2"
      />
    </>
  );
}

// 3D 씬 컴포넌트
function Scene({ onModelLoaded }: { onModelLoaded: () => void }) {
  return (
    <>
      {/* 조명 설정 */}
      <ambientLight intensity={0.6} />
      <directionalLight
        position={[3, 3, 3]}
        intensity={0.8}
        castShadow
      />
      <pointLight
        position={[-3, 1, 1]}
        intensity={0.4}
        color="#ff2d95"
      />
      
      {/* 환경 설정 */}
      <Environment preset="dawn" />
      
      {/* 메인 피규어 3D 모델 */}
      <SafeFigureModel onLoaded={onModelLoaded} />
      
      {/* 파티클 효과 */}
      <ParticleEffects />
      
      {/* 컨트롤 */}
      <OrbitControls
        enableZoom={false}
        enablePan={false}
        enableRotate={true}
        autoRotate={true}
        autoRotateSpeed={0.3}
        minPolarAngle={Math.PI / 4}
        maxPolarAngle={Math.PI - Math.PI / 4}
        dampingFactor={0.05}
        enableDamping={true}
      />
    </>
  );
}

// 로딩 컴포넌트
function ThreeLoading() {
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-background/80 backdrop-blur-sm">
      <div className="text-center">
        <div className="w-16 h-16 mx-auto mb-4">
          <div className="w-full h-full bg-gradient-to-br from-primary to-secondary rounded-2xl flex items-center justify-center animate-pulse">
            <span className="text-2xl text-white">🎨</span>
          </div>
        </div>
        <p className="text-muted-foreground">3D 씬 로딩 중...</p>
      </div>
    </div>
  );
}

// 메인 3D 홈페이지 컴포넌트
interface ThreeHomePageProps {
  onCreateClick: () => void;
  onGalleryClick: () => void;
}

export default function ThreeHomePage({ onCreateClick, onGalleryClick }: ThreeHomePageProps) {
  const [isCanvasReady, setIsCanvasReady] = useState(false);
  const [isModelLoaded, setIsModelLoaded] = useState(false);

  return (
    <div className="relative w-full h-full overflow-hidden">
      {/* 3D Canvas */}
      <Canvas
        camera={{ 
          position: [0, 0, 4], 
          fov: 50 
        }}
        dpr={[1, 1.5]}
        gl={{ 
          antialias: true,
          alpha: true,
          powerPreference: "high-performance"
        }}
        onCreated={() => setIsCanvasReady(true)}
      >
        <Suspense fallback={null}> 
          <Scene onModelLoaded={() => setIsModelLoaded(true)} />
        </Suspense>
      </Canvas>

      {/* 로딩 오버레이 */}
      {!(isCanvasReady && isModelLoaded) && <ThreeLoading />}
    </div>
  );
}
