import { frameMonitor } from '../utils/quality'
import { useEffect, useRef } from 'react'
import * as THREE from 'three'

const VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0);
  }
`

const FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  varying vec2 vUv;

  uniform float uTime;
  uniform vec2 uResolution;
  uniform vec2 uMouse;
  uniform vec2 uMouseVel;
  uniform float uRippleTime;
  uniform vec2 uRippleOrigin;
  uniform float uScroll;
  uniform float uScrollVel;
  uniform float uReducedMotion;

  // Polynomial smooth minimum for organic metaball merging
  float smin(float a, float b, float k) {
    float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
    return mix(b, a, h) - k * h * (1.0 - h);
  }

  // Subtle 3D surface wave for liquid feel
  float surfaceWave(vec3 p, float t) {
    float w = sin(p.x * 3.1 + t * 1.1) * cos(p.y * 2.7 - t * 0.9) * sin(p.z * 3.3 + t * 0.7);
    return w * 0.025;
  }

  float sceneSDF(vec3 p) {
    float t = uReducedMotion > 0.5 ? 0.0 : uTime;
    float scrollSpread = uScroll * 2.4;
    float scaleFade = clamp(1.0 - uScroll * 0.65, 0.2, 1.0);

    // Primary hero cluster positioned slightly right on desktop, framed upper-right on mobile
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec3 clusterOffset = vec3(
      aspect > 1.1 ? 0.42 : 0.35,
      (aspect > 1.1 ? 0.0 : 0.42) - uScroll * 0.35,
      0.0
    );

    vec3 c1 = clusterOffset + vec3(
      sin(t * 0.55) * 0.48 - scrollSpread * 0.45,
      cos(t * 0.43) * 0.36 + scrollSpread * 0.2,
      sin(t * 0.37) * 0.25
    );
    vec3 c2 = clusterOffset + vec3(
      cos(t * 0.48 + 1.4) * 0.58 + scrollSpread * 0.5,
      sin(t * 0.61 + 0.8) * 0.32 + scrollSpread * 0.15,
      cos(t * 0.42) * 0.28
    );
    vec3 c3 = clusterOffset + vec3(
      sin(t * 0.38 + 2.6) * 0.42,
      cos(t * 0.52 + 2.1) * 0.46 - scrollSpread * 0.25,
      sin(t * 0.59 + 1.2) * 0.3
    );
    vec3 c4 = clusterOffset + vec3(
      cos(t * 0.67 + 4.1) * 0.66 - scrollSpread * 0.35,
      sin(t * 0.44 + 3.2) * 0.28 + scrollSpread * 0.35,
      cos(t * 0.51 + 2.4) * 0.22
    );
    vec3 c5 = clusterOffset + vec3(
      sin(t * 0.74 + 5.0) * 0.35 + scrollSpread * 0.3,
      cos(t * 0.68 + 4.3) * 0.38 - scrollSpread * 0.1,
      sin(t * 0.47 + 3.7) * 0.32
    );

    // Cursor-driven fluid orb with inertia
    vec3 cursorPos = vec3(
      uMouse.x * aspect * 1.15,
      uMouse.y * 1.05,
      0.32
    );

    float d = length(p - c1) - 0.52 * scaleFade;
    d = smin(d, length(p - c2) - 0.42 * scaleFade, 0.46);
    d = smin(d, length(p - c3) - 0.37 * scaleFade, 0.44);
    d = smin(d, length(p - c4) - 0.28 * scaleFade, 0.38);
    d = smin(d, length(p - c5) - 0.25 * scaleFade, 0.36);

    // Cursor metaball merges gently with the cluster
    float cursorRadius = (0.24 + clamp(length(uMouseVel) * 0.14, 0.0, 0.12)) * scaleFade;
    d = smin(d, length(p - cursorPos) - cursorRadius, 0.48);

    // Click ripple deformation
    if (uRippleTime > 0.0 && uRippleTime < 2.6) {
      vec3 rippleCenter = vec3(uRippleOrigin.x * aspect * 1.15, uRippleOrigin.y * 1.05, 0.25);
      float distToRipple = length(p.xy - rippleCenter.xy);
      float waveFront = uRippleTime * 1.75;
      float ring = exp(-pow((distToRipple - waveFront) * 4.5, 2.0));
      float decay = exp(-uRippleTime * 1.45);
      d += sin((distToRipple - waveFront) * 16.0) * ring * decay * 0.065;
    }

    // Subtle organic liquid micro-motion + scroll velocity stretch
    float velWarp = sin(p.y * 4.2 + t * 2.0) * clamp(uScrollVel, -0.35, 0.35) * 0.14;
    d += surfaceWave(p, t) * scaleFade + velWarp * scaleFade;

    return d;
  }

  vec3 calcNormal(vec3 p) {
    const float eps = 0.0025;
    vec2 h = vec2(eps, 0.0);
    return normalize(vec3(
      sceneSDF(p + h.xyy) - sceneSDF(p - h.xyy),
      sceneSDF(p + h.yxy) - sceneSDF(p - h.yxy),
      sceneSDF(p + h.yyx) - sceneSDF(p - h.yyx)
    ));
  }

  // Procedural studio + iridescent chrome environment map
  vec3 sampleEnvironment(vec3 r) {
    // Base dark studio gradient
    float horizon = smoothstep(-0.35, 0.45, r.y);
    vec3 sky = mix(vec3(0.03, 0.04, 0.07), vec3(0.16, 0.20, 0.28), horizon);

    // Crisp studio softbox strips for Apple-like liquid chrome reflections
    float strip1 = smoothstep(0.65, 0.96, dot(r, normalize(vec3(0.65, 0.75, 0.45))));
    float strip2 = smoothstep(0.72, 0.98, dot(r, normalize(vec3(-0.8, 0.4, 0.35))));
    float strip3 = smoothstep(0.78, 0.99, dot(r, normalize(vec3(0.1, -0.85, 0.5))));
    float rimBand = exp(-abs(r.y - 0.12) * 7.5);

    vec3 col = sky;
    col += vec3(0.95, 0.97, 1.0) * strip1 * 1.45;
    col += vec3(0.55, 0.85, 1.0) * strip2 * 1.1;
    col += vec3(0.72, 0.62, 1.0) * strip3 * 0.75;
    col += vec3(0.45, 0.75, 0.95) * rimBand * 0.42;

    // Subtle metallic sheen bands
    float sheen = sin(r.x * 5.0 + r.y * 3.0) * 0.5 + 0.5;
    col += vec3(0.08, 0.10, 0.14) * sheen;

    return col;
  }

  // Thin-film rainbow iridescence at grazing angles
  vec3 thinFilmIridescence(float cosTheta, float phase) {
    float d = 1.0 - clamp(cosTheta, 0.0, 1.0);
    vec3 spectral = 0.5 + 0.5 * cos(6.28318 * (d * 1.35 + phase + vec3(0.0, 0.33, 0.67)));
    return spectral * pow(d, 2.2) * 0.55;
  }

  void main() {
    vec2 uv = (gl_FragCoord.xy - 0.5 * uResolution.xy) / min(uResolution.x, uResolution.y);
    // Keep horizontal spread responsive
    uv *= 1.85;

    vec3 ro = vec3(0.0, 0.0, 2.8);
    vec3 rd = normalize(vec3(uv, -1.65));

    float t = 0.0;
    float d = 0.0;
    bool hit = false;

    for (int i = 0; i < 68; i++) {
      vec3 p = ro + rd * t;
      d = sceneSDF(p);
      if (d < 0.0025) {
        hit = true;
        break;
      }
      if (t > 6.5) break;
      t += d * 0.88;
    }

    if (!hit) {
      gl_FragColor = vec4(0.0, 0.0, 0.0, 0.0);
      return;
    }

    vec3 p = ro + rd * t;
    vec3 n = calcNormal(p);
    vec3 v = normalize(ro - p);
    vec3 r = reflect(-v, n);

    float ndotv = max(dot(n, v), 0.0);
    float fresnel = pow(1.0 - ndotv, 3.2);

    vec3 env = sampleEnvironment(r);
    vec3 irid = thinFilmIridescence(ndotv, uTime * 0.04 + p.x * 0.25 + p.y * 0.18);

    // Chrome base tint + specular highlights
    vec3 chrome = mix(vec3(0.07, 0.09, 0.13), env, 0.88);
    chrome += irid;

    // Specular key light
    vec3 keyDir = normalize(vec3(0.6, 0.8, 0.7));
    vec3 halfVec = normalize(keyDir + v);
    float spec = pow(max(dot(n, halfVec), 0.0), 64.0);
    chrome += vec3(1.0, 0.99, 0.98) * spec * 0.9;

    // Fresnel edge glow
    chrome += vec3(0.55, 0.86, 1.0) * fresnel * 0.35;

    // Smooth anti-aliased silhouette + scroll fade
    float alpha = (1.0 - uScroll * 0.82) * smoothstep(0.0, 0.18, ndotv + 0.14);
    alpha = clamp(alpha, 0.0, 1.0);

    gl_FragColor = vec4(chrome, alpha);
  }
`

const PARTICLE_VERTEX = /* glsl */ `
  attribute float aScale;
  attribute float aPhase;
  uniform float uTime;
  uniform float uScroll;
  uniform vec2 uMouse;
  varying float vAlpha;
  varying float vPhase;

  void main() {
    vec3 pos = position;

    // Idle orbital drift
    float angle = uTime * 0.18 + aPhase * 6.2831;
    pos.x += sin(angle) * 0.18;
    pos.y += cos(angle * 0.85) * 0.14;
    pos.z += sin(angle * 0.6) * 0.15;

    // Scroll transforms tight cluster into expansive flowing stream
    float stream = uScroll * 2.6;
    pos.x += (pos.x * 0.9 + sin(aPhase * 12.0 + uTime * 0.5) * 0.5) * stream;
    pos.y += (cos(aPhase * 9.0) * 0.8 - uScroll * 0.6) * stream;

    // Subtle cursor attraction
    pos.x += uMouse.x * 0.22 * (1.0 - uScroll * 0.5);
    pos.y += uMouse.y * 0.22 * (1.0 - uScroll * 0.5);

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    gl_PointSize = aScale * (210.0 / max(-mvPosition.z, 1.0)) * (1.0 + uScroll * 0.45);

    vAlpha = (0.35 + 0.45 * sin(uTime * 1.2 + aPhase * 10.0)) * (0.65 + uScroll * 0.35);
    vPhase = aPhase;
  }
`

const PARTICLE_FRAGMENT = /* glsl */ `
  varying float vAlpha;
  varying float vPhase;

  void main() {
    vec2 center = gl_PointCoord - 0.5;
    float dist = length(center);
    if (dist > 0.5) discard;

    float glow = smoothstep(0.5, 0.05, dist);
    vec3 chromeTint = mix(vec3(0.75, 0.88, 1.0), vec3(0.45, 0.92, 0.88), vPhase);
    gl_FragColor = vec4(chromeTint, glow * vAlpha * 0.72);
  }
`

export default function LiquidChromeCanvas({
  quality,
  scrollProgressRef,
  scrollVelocityRef,
}) {
  const mountRef = useRef(null)

  useEffect(() => {
    const container = mountRef.current
    if (!container) return undefined

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches

    let renderer
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: false,
        powerPreference: 'default',
      })
    } catch {
      return undefined
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, quality.dpr))
    renderer.setSize(container.clientWidth, container.clientHeight)
    renderer.setClearColor(0x000000, 0)
    container.appendChild(renderer.domElement)

    // 1. Raymarched Metaball Pass (Orthographic full-screen quad)
    const metaballScene = new THREE.Scene()
    const metaballCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)

    const metaballUniforms = {
      uTime: { value: 0 },
      uResolution: {
        value: new THREE.Vector2(
          container.clientWidth * renderer.getPixelRatio(),
          container.clientHeight * renderer.getPixelRatio(),
        ),
      },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uMouseVel: { value: new THREE.Vector2(0, 0) },
      uRippleTime: { value: 10.0 },
      uRippleOrigin: { value: new THREE.Vector2(0, 0) },
      uScroll: { value: 0 },
      uScrollVel: { value: 0 },
      uReducedMotion: { value: prefersReducedMotion ? 1.0 : 0.0 },
    }

    const quadGeo = new THREE.PlaneGeometry(2, 2)
    const metaballMat = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms: metaballUniforms,
      transparent: true,
      depthWrite: false,
    })
    const quadMesh = new THREE.Mesh(quadGeo, metaballMat)
    metaballScene.add(quadMesh)

    // 2. Flowing Particle Field Pass (Perspective)
    const particleScene = new THREE.Scene()
    const particleCamera = new THREE.PerspectiveCamera(
      45,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.1,
      50,
    )
    particleCamera.position.z = 4.6

    const particleCount = quality.name === 'high' ? 190 : 70
    const positions = new Float32Array(particleCount * 3)
    const scales = new Float32Array(particleCount)
    const phases = new Float32Array(particleCount)

    for (let i = 0; i < particleCount; i++) {
      const radius = 0.8 + Math.random() * 2.2
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta) + 0.35
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta) * 0.72
      positions[i * 3 + 2] = radius * Math.cos(phi) * 0.6
      scales[i] = 0.4 + Math.random() * 1.15
      phases[i] = Math.random()
    }

    const particleGeo = new THREE.BufferGeometry()
    particleGeo.setAttribute(
      'position',
      new THREE.BufferAttribute(positions, 3),
    )
    particleGeo.setAttribute('aScale', new THREE.BufferAttribute(scales, 1))
    particleGeo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1))

    const particleUniforms = {
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
    }

    const particleMat = new THREE.ShaderMaterial({
      vertexShader: PARTICLE_VERTEX,
      fragmentShader: PARTICLE_FRAGMENT,
      uniforms: particleUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
    const particles = new THREE.Points(particleGeo, particleMat)
    particleScene.add(particles)

    // Smooth pointer state with inertia
    const targetMouse = new THREE.Vector2(0, 0)
    const currentMouse = new THREE.Vector2(0, 0)
    const prevMouse = new THREE.Vector2(0, 0)
    let rippleStart = -10

    const onPointerMove = (e) => {
      const rect = container.getBoundingClientRect()
      const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1
      const ny = -(((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1)
      targetMouse.set(nx, ny)
    }

    const onPointerDown = (e) => {
      const rect = container.getBoundingClientRect()
      const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1
      const ny = -(((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1)
      metaballUniforms.uRippleOrigin.value.set(nx, ny)
      rippleStart = performance.now() * 0.001
    }

    const onResize = () => {
      if (!container) return
      const w = container.clientWidth
      const h = Math.max(container.clientHeight, 1)
      const dpr = Math.min(window.devicePixelRatio || 1, quality.dpr)
      renderer.setPixelRatio(dpr)
      renderer.setSize(w, h)
      metaballUniforms.uResolution.value.set(w * dpr, h * dpr)
      particleCamera.aspect = w / h
      particleCamera.updateProjectionMatrix()
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerdown', onPointerDown, { passive: true })
    window.addEventListener('resize', onResize, { passive: true })

    renderer.autoClear = false
    const startTime = performance.now() * 0.001
    let rafId = 0

    const sample = frameMonitor(quality, quality.background)
    let next = 0
    const animate = (time = performance.now()) => {
      rafId = requestAnimationFrame(animate)
      if (document.hidden || time < next - 1) return
      const interval = 1000 / quality.background
      next = Math.max(next + interval, time + interval * 0.5)
      sample(time)

      const now = performance.now() * 0.001
      const elapsed = now - startTime

      // Fluid inertia interpolation
      prevMouse.copy(currentMouse)
      currentMouse.lerp(targetMouse, 0.065)
      const velX = currentMouse.x - prevMouse.x
      const velY = currentMouse.y - prevMouse.y

      const scrollVal = scrollProgressRef?.current ?? 0
      const targetVel = scrollVelocityRef?.current ?? 0
      if (scrollVelocityRef) {
        scrollVelocityRef.current *= 0.9
      }

      metaballUniforms.uTime.value = elapsed
      metaballUniforms.uMouse.value.copy(currentMouse)
      metaballUniforms.uMouseVel.value.set(velX * 14, velY * 14)
      metaballUniforms.uRippleTime.value = now - rippleStart
      metaballUniforms.uScroll.value = scrollVal
      metaballUniforms.uScrollVel.value +=
        (targetVel - metaballUniforms.uScrollVel.value) * 0.12

      particleUniforms.uTime.value = elapsed
      particleUniforms.uScroll.value = scrollVal
      particleUniforms.uMouse.value.copy(currentMouse)

      renderer.clear()
      renderer.render(particleScene, particleCamera)
      renderer.render(metaballScene, metaballCamera)
    }

    animate()

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('resize', onResize)
      quadGeo.dispose()
      metaballMat.dispose()
      particleGeo.dispose()
      particleMat.dispose()
      renderer.dispose()
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement)
      }
    }
  }, [quality, scrollProgressRef, scrollVelocityRef])

  return (
    <div ref={mountRef} className="liquid-chrome-canvas" aria-hidden="true" />
  )
}
