'use client';

import { useEffect, useRef } from 'react';
import styles from './VideoIntro.module.css';

export default function CinematicLayer() {
  const canvasRef = useRef(null);
  const frameRef = useRef(null);
  const sceneRef = useRef(null);

  useEffect(() => {
    let THREE;
    let mounted = true;

    const init = async () => {
      THREE = await import('three');
      if (!mounted || !canvasRef.current) return;

      const canvas = canvasRef.current;
      const W = window.innerWidth;
      const H = window.innerHeight;

      // Renderer
      const renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: false,
        powerPreference: 'high-performance',
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(W, H);
      renderer.setClearColor(0x000000, 0);

      // Scene & Camera
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(60, W / H, 0.1, 200);
      camera.position.set(0, 0, 30);

      // Particle geometry
      const COUNT = 280;
      const positions = new Float32Array(COUNT * 3);
      const sizes = new Float32Array(COUNT);
      const alphas = new Float32Array(COUNT);
      const phases = new Float32Array(COUNT);

      for (let i = 0; i < COUNT; i++) {
        const i3 = i * 3;
        positions[i3]     = (Math.random() - 0.5) * 80;
        positions[i3 + 1] = (Math.random() - 0.5) * 50;
        positions[i3 + 2] = (Math.random() - 0.5) * 40 - 5;
        sizes[i]  = Math.random() * 3.5 + 0.5;
        alphas[i] = Math.random() * 0.6 + 0.1;
        phases[i] = Math.random() * Math.PI * 2;
      }

      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geometry.setAttribute('aSize',    new THREE.BufferAttribute(sizes, 1));
      geometry.setAttribute('aAlpha',   new THREE.BufferAttribute(alphas, 1));
      geometry.setAttribute('aPhase',   new THREE.BufferAttribute(phases, 1));

      // Shader material - warm orange/gold bokeh
      const material = new THREE.ShaderMaterial({
        uniforms: {
          uTime:    { value: 0 },
          uMouse:   { value: new THREE.Vector2(0, 0) },
          uPixelRatio: { value: renderer.getPixelRatio() },
        },
        vertexShader: /* glsl */`
          attribute float aSize;
          attribute float aAlpha;
          attribute float aPhase;
          uniform float uTime;
          uniform vec2  uMouse;
          uniform float uPixelRatio;
          varying float vAlpha;

          void main() {
            vAlpha = aAlpha;
            vec3 pos = position;
            // Slow sine-wave drift
            pos.x += sin(uTime * 0.18 + aPhase) * 1.8;
            pos.y += cos(uTime * 0.12 + aPhase * 1.3) * 1.2;
            pos.z += sin(uTime * 0.09 + aPhase * 0.7) * 0.9;
            // Subtle mouse parallax
            pos.x += uMouse.x * (pos.z * 0.03 + 0.3);
            pos.y += uMouse.y * (pos.z * 0.03 + 0.3);

            vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
            gl_PointSize = (aSize * uPixelRatio * 220.0) / -mvPos.z;
            gl_Position = projectionMatrix * mvPos;
          }
        `,
        fragmentShader: /* glsl */`
          varying float vAlpha;

          void main() {
            vec2 uv = gl_PointCoord - 0.5;
            float d = length(uv);
            if (d > 0.5) discard;

            // Soft bokeh disk with warm color
            float soft = 1.0 - smoothstep(0.1, 0.5, d);
            // Warm orange core → soft gold halo
            vec3 warmOrange = vec3(1.0, 0.55, 0.15);
            vec3 softGold   = vec3(1.0, 0.82, 0.45);
            vec3 col = mix(softGold, warmOrange, smoothstep(0.0, 0.3, d));

            gl_FragColor = vec4(col, soft * vAlpha * 0.7);
          }
        `,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });

      const particles = new THREE.Points(geometry, material);
      scene.add(particles);
      sceneRef.current = { renderer, scene, camera, material, geometry };

      // Mouse tracking
      const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
      const onMouseMove = (e) => {
        mouse.tx = (e.clientX / W - 0.5) * 2;
        mouse.ty = -(e.clientY / H - 0.5) * 2;
      };
      window.addEventListener('mousemove', onMouseMove);

      // Resize
      const onResize = () => {
        const W2 = window.innerWidth;
        const H2 = window.innerHeight;
        camera.aspect = W2 / H2;
        camera.updateProjectionMatrix();
        renderer.setSize(W2, H2);
      };
      window.addEventListener('resize', onResize);

      // Animate
      let clock = 0;
      const tick = () => {
        if (!mounted) return;
        frameRef.current = requestAnimationFrame(tick);
        clock += 0.016;

        mouse.x += (mouse.tx - mouse.x) * 0.04;
        mouse.y += (mouse.ty - mouse.y) * 0.04;

        material.uniforms.uTime.value  = clock;
        material.uniforms.uMouse.value.set(mouse.x, mouse.y);

        renderer.render(scene, camera);
      };
      tick();

      // Cleanup store
      sceneRef.current.cleanup = () => {
        window.removeEventListener('mousemove', onMouseMove);
        window.removeEventListener('resize', onResize);
        geometry.dispose();
        material.dispose();
        renderer.dispose();
      };
    };

    init();

    return () => {
      mounted = false;
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
      if (sceneRef.current?.cleanup) sceneRef.current.cleanup();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className={styles.cinematicCanvas}
      aria-hidden="true"
    />
  );
}
