import React, { Component, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Float, Html, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { ItemCategory } from '../types';
import { Hero3DFallback } from './Hero3DFallback';

interface Hero3DCanvasProps {
  onSelectCategory?: (category: ItemCategory) => void;
}

const isSoftwareGl = (() => {
  if (typeof document === 'undefined') return true;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
})();

function hasWebGLSupport(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

function createPlaqueTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 192;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#3157D5';
    ctx.fillRect(24, 24, 52, 52);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 28px Inter, sans-serif';
    ctx.fillText('CF', 32, 60);
    ctx.fillStyle = '#172554';
    ctx.font = 'bold 34px Inter, sans-serif';
    ctx.fillText('CGC FINDHUB', 94, 56);
    ctx.fillStyle = '#64748B';
    ctx.font = '600 22px Inter, sans-serif';
    ctx.fillText('CAMPUS COLLECTION BOX', 94, 88);
    ctx.fillStyle = '#EEF2FF';
    ctx.fillRect(24, 114, 464, 48);
    ctx.fillStyle = '#3157D5';
    ctx.font = '600 20px Inter, sans-serif';
    ctx.fillText('DROP FOUND ITEMS · VERIFIED RETURN', 42, 145);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createIdCardTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 360;
  canvas.height = 220;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, 360, 220);
    ctx.fillStyle = '#172554';
    ctx.fillRect(0, 0, 360, 56);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 20px Inter, sans-serif';
    ctx.fillText('CITY GROUP OF COLLEGES', 22, 36);
    ctx.fillStyle = '#EEF2FF';
    ctx.fillRect(24, 78, 86, 108);
    ctx.fillStyle = '#3157D5';
    ctx.beginPath();
    ctx.arc(67, 116, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(43, 144, 48, 30);
    ctx.fillStyle = '#172554';
    ctx.fillRect(130, 86, 175, 16);
    ctx.fillStyle = '#94A3B8';
    ctx.fillRect(130, 116, 140, 12);
    ctx.fillRect(130, 140, 115, 12);
    ctx.fillStyle = '#3157D5';
    ctx.fillRect(130, 168, 92, 14);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// 1. Central Premium Lost & Found Collection Box (Composite Multi-Part Group)
const CollectionBoxModel: React.FC = () => {
  const plaqueTexture = useMemo(() => createPlaqueTexture(), []);

  useEffect(() => {
    return () => {
      plaqueTexture.dispose();
    };
  }, [plaqueTexture]);

  return (
    <group position={[0, -0.35, 0]}>
      {/* Base Pedestal */}
      <RoundedBox args={[2.05, 0.16, 1.55]} radius={0.05} smoothness={4} position={[0, -0.78, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#172554" roughness={0.45} metalness={0.25} />
      </RoundedBox>

      {/* Main White Body */}
      <RoundedBox args={[1.86, 1.42, 1.38]} radius={0.08} smoothness={4} position={[0, 0, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#FFFFFF" roughness={0.32} metalness={0.08} />
      </RoundedBox>

      {/* Royal Blue Top Lid */}
      <RoundedBox args={[1.98, 0.28, 1.48]} radius={0.07} smoothness={4} position={[0, 0.78, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#3157D5" roughness={0.28} metalness={0.18} />
      </RoundedBox>

      {/* Recessed Drop Slot */}
      <RoundedBox args={[1.06, 0.08, 0.24]} radius={0.02} smoothness={2} position={[0, 0.91, 0.1]}>
        <meshStandardMaterial color="#0F172A" roughness={0.6} metalness={0.4} />
      </RoundedBox>

      {/* Brushed Steel Slot Frame */}
      <RoundedBox args={[1.18, 0.04, 0.34]} radius={0.015} smoothness={2} position={[0, 0.92, 0.1]}>
        <meshStandardMaterial color="#CBD5E1" roughness={0.25} metalness={0.8} />
      </RoundedBox>

      {/* Front Brand Plaque */}
      <mesh position={[0, 0.08, 0.7]}>
        <planeGeometry args={[1.48, 0.56]} />
        <meshStandardMaterial map={plaqueTexture} roughness={0.3} metalness={0.05} />
      </mesh>

      {/* Metallic Side Handles */}
      <RoundedBox args={[0.08, 0.32, 0.52]} radius={0.03} smoothness={3} position={[-0.96, 0.1, 0]}>
        <meshStandardMaterial color="#94A3B8" roughness={0.25} metalness={0.85} />
      </RoundedBox>
      <RoundedBox args={[0.08, 0.32, 0.52]} radius={0.03} smoothness={3} position={[0.96, 0.1, 0]}>
        <meshStandardMaterial color="#94A3B8" roughness={0.25} metalness={0.85} />
      </RoundedBox>
    </group>
  );
};

// 2. Floating Backpack (Composite Group)
const BackpackModel: React.FC<{ onClick: () => void }> = ({ onClick }) => {
  const [hovered, setHovered] = useState(false);
  return (
    <Float speed={1.8} rotationIntensity={0.25} floatIntensity={0.45}>
      <group
        position={[-1.95, 0.95, 0.25]}
        rotation={[0.15, 0.45, -0.1]}
        scale={hovered ? 1.09 : 1}
        onClick={onClick}
        onPointerOver={() => {
          setHovered(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = 'auto';
        }}
      >
        <RoundedBox args={[0.72, 0.92, 0.42]} radius={0.14} smoothness={4} castShadow>
          <meshStandardMaterial color="#1E3A8A" roughness={0.72} metalness={0.05} />
        </RoundedBox>
        <RoundedBox args={[0.56, 0.48, 0.16]} radius={0.08} smoothness={3} position={[0, -0.14, 0.22]}>
          <meshStandardMaterial color="#3157D5" roughness={0.68} metalness={0.08} />
        </RoundedBox>
        {/* Reflective zipper bar */}
        <RoundedBox args={[0.42, 0.04, 0.04]} radius={0.01} smoothness={2} position={[0, 0.04, 0.3]}>
          <meshStandardMaterial color="#E2E8F0" roughness={0.2} metalness={0.85} />
        </RoundedBox>
        {/* Top Handle */}
        <mesh position={[0, 0.5, -0.04]}>
          <torusGeometry args={[0.13, 0.032, 10, 24, Math.PI]} />
          <meshStandardMaterial color="#172554" roughness={0.6} />
        </mesh>
        {hovered && (
          <Html position={[0, 0.72, 0]} center distanceFactor={8}>
            <div className="px-2.5 py-1 rounded-lg bg-deep-navy text-white text-[11px] font-semibold whitespace-nowrap shadow-md pointer-events-none">
              Bags &amp; Backpacks
            </div>
          </Html>
        )}
      </group>
    </Float>
  );
};

// 3. Floating Smartphone (Composite Group)
const SmartphoneModel: React.FC<{ onClick: () => void }> = ({ onClick }) => {
  const [hovered, setHovered] = useState(false);
  return (
    <Float speed={2.1} rotationIntensity={0.3} floatIntensity={0.5}>
      <group
        position={[1.95, 1.05, 0.35]}
        rotation={[-0.18, -0.48, 0.14]}
        scale={hovered ? 1.1 : 1}
        onClick={onClick}
        onPointerOver={() => {
          setHovered(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = 'auto';
        }}
      >
        <RoundedBox args={[0.52, 0.96, 0.07]} radius={0.06} smoothness={4} castShadow>
          <meshStandardMaterial color="#1E293B" roughness={0.25} metalness={0.8} />
        </RoundedBox>
        <RoundedBox args={[0.45, 0.86, 0.02]} radius={0.04} smoothness={3} position={[0, 0, 0.036]}>
          <meshStandardMaterial color="#3157D5" emissive="#1D4ED8" emissiveIntensity={0.35} roughness={0.12} metalness={0.1} />
        </RoundedBox>
        <RoundedBox args={[0.32, 0.1, 0.01]} radius={0.02} smoothness={2} position={[0, 0.2, 0.05]}>
          <meshStandardMaterial color="#FFFFFF" roughness={0.2} />
        </RoundedBox>
        <RoundedBox args={[0.14, 0.16, 0.02]} radius={0.02} smoothness={2} position={[-0.12, 0.3, -0.04]}>
          <meshStandardMaterial color="#0F172A" roughness={0.2} metalness={0.9} />
        </RoundedBox>
        {hovered && (
          <Html position={[0, 0.72, 0]} center distanceFactor={8}>
            <div className="px-2.5 py-1 rounded-lg bg-deep-navy text-white text-[11px] font-semibold whitespace-nowrap shadow-md pointer-events-none">
              Electronics &amp; Phones
            </div>
          </Html>
        )}
      </group>
    </Float>
  );
};

// 4. Floating Keys & Lanyard (Composite Group)
const KeysModel: React.FC<{ onClick: () => void }> = ({ onClick }) => {
  const [hovered, setHovered] = useState(false);
  return (
    <Float speed={2.4} rotationIntensity={0.35} floatIntensity={0.48}>
      <group
        position={[-1.75, -0.82, 0.7]}
        rotation={[0.25, 0.3, 0.3]}
        scale={hovered ? 1.12 : 1}
        onClick={onClick}
        onPointerOver={() => {
          setHovered(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = 'auto';
        }}
      >
        {/* Key ring */}
        <mesh>
          <torusGeometry args={[0.16, 0.025, 12, 32]} />
          <meshStandardMaterial color="#CBD5E1" roughness={0.18} metalness={0.95} />
        </mesh>
        {/* Lanyard tag */}
        <RoundedBox args={[0.18, 0.48, 0.04]} radius={0.02} smoothness={3} position={[-0.18, 0.25, 0]} rotation={[0, 0, 0.35]}>
          <meshStandardMaterial color="#3157D5" roughness={0.65} />
        </RoundedBox>
        {/* Key 1 */}
        <RoundedBox args={[0.08, 0.44, 0.03]} radius={0.01} smoothness={2} position={[0.06, -0.32, 0.02]} rotation={[0, 0, 0.16]}>
          <meshStandardMaterial color="#E2E8F0" roughness={0.2} metalness={0.92} />
        </RoundedBox>
        {/* Key 2 */}
        <RoundedBox args={[0.08, 0.38, 0.03]} radius={0.01} smoothness={2} position={[0.2, -0.26, -0.02]} rotation={[0, 0, 0.45]}>
          <meshStandardMaterial color="#E99A32" roughness={0.24} metalness={0.88} />
        </RoundedBox>
        {hovered && (
          <Html position={[0, 0.58, 0]} center distanceFactor={8}>
            <div className="px-2.5 py-1 rounded-lg bg-deep-navy text-white text-[11px] font-semibold whitespace-nowrap shadow-md pointer-events-none">
              Campus &amp; Hostel Keys
            </div>
          </Html>
        )}
      </group>
    </Float>
  );
};

// 5. Floating Leather Wallet (Composite Group)
const WalletModel: React.FC<{ onClick: () => void }> = ({ onClick }) => {
  const [hovered, setHovered] = useState(false);
  return (
    <Float speed={1.7} rotationIntensity={0.24} floatIntensity={0.4}>
      <group
        position={[1.85, -0.78, 0.65]}
        rotation={[0.22, -0.45, -0.18]}
        scale={hovered ? 1.1 : 1}
        onClick={onClick}
        onPointerOver={() => {
          setHovered(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = 'auto';
        }}
      >
        <RoundedBox args={[0.78, 0.54, 0.16]} radius={0.05} smoothness={4} castShadow>
          <meshStandardMaterial color="#7C4A2D" roughness={0.72} metalness={0.05} />
        </RoundedBox>
        <RoundedBox args={[0.72, 0.48, 0.06]} radius={0.03} smoothness={3} position={[0, 0.04, 0.07]}>
          <meshStandardMaterial color="#5E351E" roughness={0.75} metalness={0.04} />
        </RoundedBox>
        {/* Peeking transit/campus card */}
        <RoundedBox args={[0.42, 0.24, 0.02]} radius={0.02} smoothness={2} position={[0.1, 0.22, 0]}>
          <meshStandardMaterial color="#3157D5" roughness={0.3} metalness={0.15} />
        </RoundedBox>
        {hovered && (
          <Html position={[0, 0.56, 0]} center distanceFactor={8}>
            <div className="px-2.5 py-1 rounded-lg bg-deep-navy text-white text-[11px] font-semibold whitespace-nowrap shadow-md pointer-events-none">
              Wallets &amp; Cards
            </div>
          </Html>
        )}
      </group>
    </Float>
  );
};

// 6. Floating Student ID Card (Composite Group)
const IdCardModel: React.FC<{ onClick: () => void }> = ({ onClick }) => {
  const [hovered, setHovered] = useState(false);
  const cardTex = useMemo(() => createIdCardTexture(), []);

  useEffect(() => {
    return () => {
      cardTex.dispose();
    };
  }, [cardTex]);

  return (
    <Float speed={2.2} rotationIntensity={0.28} floatIntensity={0.5}>
      <group
        position={[0.05, 1.55, 0.45]}
        rotation={[0.1, 0.2, -0.08]}
        scale={hovered ? 1.1 : 1}
        onClick={onClick}
        onPointerOver={() => {
          setHovered(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = 'auto';
        }}
      >
        <RoundedBox args={[0.88, 0.55, 0.04]} radius={0.04} smoothness={3} castShadow>
          <meshStandardMaterial color="#FFFFFF" roughness={0.28} metalness={0.05} />
        </RoundedBox>
        <mesh position={[0, 0, 0.022]}>
          <planeGeometry args={[0.84, 0.51]} />
          <meshStandardMaterial map={cardTex} roughness={0.25} />
        </mesh>
        {/* Lanyard clip */}
        <RoundedBox args={[0.16, 0.12, 0.05]} radius={0.02} smoothness={2} position={[0, 0.31, 0]}>
          <meshStandardMaterial color="#94A3B8" roughness={0.22} metalness={0.88} />
        </RoundedBox>
        {hovered && (
          <Html position={[0, 0.55, 0]} center distanceFactor={8}>
            <div className="px-2.5 py-1 rounded-lg bg-deep-navy text-white text-[11px] font-semibold whitespace-nowrap shadow-md pointer-events-none">
              Documents / ID Cards
            </div>
          </Html>
        )}
      </group>
    </Float>
  );
};

const SceneRig: React.FC<{ onSelectCategory?: (category: ItemCategory) => void }> = ({
  onSelectCategory,
}) => {
  const rigRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (!rigRef.current) return;
    const targetRotY = state.pointer.x * 0.22;
    const targetRotX = -state.pointer.y * 0.12;
    rigRef.current.rotation.y = THREE.MathUtils.damp(
      rigRef.current.rotation.y,
      targetRotY,
      4.5,
      delta,
    );
    rigRef.current.rotation.x = THREE.MathUtils.damp(
      rigRef.current.rotation.x,
      targetRotX,
      4.5,
      delta,
    );
  });

  return (
    <group ref={rigRef}>
      <CollectionBoxModel />
      <BackpackModel onClick={() => onSelectCategory?.('Bags')} />
      <SmartphoneModel onClick={() => onSelectCategory?.('Electronics')} />
      <KeysModel onClick={() => onSelectCategory?.('Keys')} />
      <WalletModel onClick={() => onSelectCategory?.('Wallets')} />
      <IdCardModel onClick={() => onSelectCategory?.('Documents / ID Cards')} />
    </group>
  );
};

class WebGLErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: React.ReactNode; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

export const Hero3DCanvas: React.FC<Hero3DCanvasProps> = ({ onSelectCategory }) => {
  const [contextLost, setContextLost] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const webglAvailable = useMemo(() => hasWebGLSupport(), []);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  if (!webglAvailable || contextLost || reducedMotion) {
    return <Hero3DFallback onSelectCategory={onSelectCategory} />;
  }

  return (
    <WebGLErrorBoundary fallback={<Hero3DFallback onSelectCategory={onSelectCategory} />}>
      <div className="relative w-full h-[380px] sm:h-[460px] rounded-[18px] overflow-hidden select-none">
        <Suspense fallback={<Hero3DFallback onSelectCategory={onSelectCategory} isLoading />}>
          <Canvas
            shadows={!isSoftwareGl}
            dpr={isSoftwareGl ? 1 : [1, 2]}
            camera={{ position: [0, 0.35, 6.2], fov: 42 }}
            gl={{
              antialias: !isSoftwareGl,
              alpha: true,
              powerPreference: 'high-performance',
            }}
            onCreated={({ gl }) => {
              gl.toneMapping = THREE.ACESFilmicToneMapping;
              gl.toneMappingExposure = 1.05;
              const canvas = gl.domElement;
              canvas.addEventListener('webglcontextlost', (e) => {
                e.preventDefault();
                setContextLost(true);
              });
              canvas.addEventListener('webglcontextrestored', () => {
                setContextLost(false);
              });
            }}
          >
            {/* Three-point studio lighting with warm key + cool fill */}
            <hemisphereLight args={['#EEF2FF', '#CBD5E1', 0.9]} />
            <directionalLight
              position={[5, 7, 5]}
              intensity={1.55}
              color="#FFFBF2"
              castShadow={!isSoftwareGl}
              shadow-mapSize-width={1024}
              shadow-mapSize-height={1024}
              shadow-bias={-0.0005}
            />
            <directionalLight position={[-5, 3, -3]} intensity={0.65} color="#93C5FD" />
            <pointLight position={[0, 2.2, 2.5]} intensity={0.4} color="#3157D5" />

            <SceneRig onSelectCategory={onSelectCategory} />

            {!isSoftwareGl && (
              <ContactShadows
                position={[0, -1.35, 0]}
                opacity={0.28}
                scale={8}
                blur={2.4}
                far={4}
                color="#172554"
              />
            )}
          </Canvas>
        </Suspense>

        {/* Subtle interactive caption */}
        <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 px-3.5 py-1.5 rounded-full bg-surface-white/90 border border-border-subtle text-[11px] font-medium text-secondary-text shadow-xs whitespace-nowrap">
          Move cursor to inspect · Click any floating item to filter
        </div>
      </div>
    </WebGLErrorBoundary>
  );
};

export default Hero3DCanvas;
