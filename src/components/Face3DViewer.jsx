import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { frameMonitor, useQuality } from '../utils/quality'

// The scanned bust has no bones. Use the original frontal projection (600px)
// to locate the lips and eyes independently of camera rotation and GLB quantization.
function portraitMaterial(mesh, map, expression) {
  const material = new THREE.MeshBasicMaterial({ map })
  const rest = mesh.matrixWorld.clone()
  material.onBeforeCompile = (shader) => {
    shader.uniforms.face = { value: expression }
    shader.uniforms.rest = { value: rest }
    shader.vertexShader =
      'uniform vec4 face; uniform mat4 rest; varying vec3 landmark;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
      vec3 p = (rest * vec4(position,1.)).xyz;
      landmark = vec3(300.+300.*p.x,300.-300.*p.y,p.z);
      vec2 lip = landmark.xy - vec2(284.,260.);
      float front = smoothstep(.15,.38,p.z);
      float jaw = exp(-dot(lip/vec2(38.,45.),lip/vec2(38.,45.))) * smoothstep(-4.,12.,lip.y);
      vec2 corner = vec2(abs(lip.x)-28.,lip.y);
      float smile = exp(-dot(corner,corner)/340.);
      vec3 transformed = position;
      transformed.y += front * (face.y*smile*6. - face.x*jaw*14.) / (300.*rest[1].y);
    `,
      )
    shader.fragmentShader =
      'uniform vec4 face; varying vec3 landmark;\n' +
      shader.fragmentShader.replace(
        '#include <map_fragment>',
        `
      #include <map_fragment>
      float front = smoothstep(.2,.4,landmark.z);
      vec2 lip = (landmark.xy - vec2(284.,260.5)) / vec2(28.,1.+face.x*5.);
      float opening = 1.-smoothstep(.42,1.2,dot(lip,lip));
      diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.045,.009,.012),front*opening*smoothstep(.01,.45,face.x));
      vec2 eye = landmark.xy - (landmark.x < 282. ? vec2(239.,177.) : vec2(327.,173.));
      vec2 mask = eye / vec2(21.,9.);
      float lid = front * (1.-smoothstep(.48,1.2,dot(mask,mask)));
      float iris = exp(-.07*dot(eye-vec2(face.w*3.,0.),eye-vec2(face.w*3.,0.)));
      diffuseColor.rgb *= 1.-.46*lid*iris;
      vec3 skin = vec3(.53,.36,.28) * (.57+.43*smoothstep(0.,3.,abs(eye.y-3.)));
      diffuseColor.rgb = mix(diffuseColor.rgb,skin,lid*face.z);
    `,
      )
  }
  return material
}

export default function Face3DViewer({
  className = '',
  mood = 'idle',
  mouth,
  onTap,
  onFallback,
}) {
  const mount = useRef(null)
  const driver = useRef({})
  const [status, setStatus] = useState('loading')
  const quality = useQuality()
  useEffect(() => {
    driver.current.mood = mood
    driver.current.tap = onTap
    driver.current.wake?.()
  }, [mood, onTap])

  useEffect(() => {
    const el = mount.current
    const state = driver.current
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(34, 1, 0.05, 20)
    const face = new THREE.Vector4()
    let renderer,
      controls,
      model,
      map,
      raf = 0,
      timer = 0,
      visible = false,
      disposed = false
    let next = 0,
      started = 0,
      blink = 0,
      gaze = 0,
      down
    const sample = frameMonitor(quality, quality.fps)
    function wake() {
      if (!disposed && model && visible && !document.hidden && !raf)
        raf = requestAnimationFrame(draw)
    }
    function draw(now) {
      raf = 0
      if (disposed || !visible || document.hidden) return
      if (now < next - 1) return wake()
      const interval = 1000 / quality.fps
      next = Math.max(next + interval, now + interval * 0.5)
      sample(now)
      const elapsed = now - started
      const speaking = state.mood === 'speaking'
      const thinking = state.mood === 'thinking'
      const greeting = !reduced && elapsed < 1100
      const goodbye = state.mood === 'bye'
      const nod = greeting
        ? Math.sin((elapsed / 1100) * Math.PI * 2) * 0.075
        : 0
      let moving = false
      function ease(current, target) {
        if (Math.abs(current - target) < 0.002) return target
        moving = true
        return current + (target - current) * 0.32
      }
      face.x = ease(face.x, speaking ? mouth?.current || 0 : 0)
      face.y = ease(
        face.y,
        greeting || goodbye || state.mood === 'happy' ? 1 : 0.16,
      )
      face.z =
        blink && now - blink < 190
          ? Math.sin((Math.PI * (now - blink)) / 190)
          : 0
      face.w = ease(face.w, gaze)
      if (!reduced) {
        model.rotation.x = ease(
          model.rotation.x,
          nod +
            (state.mood === 'typing'
              ? 0.12
              : thinking
                ? -0.08
                : speaking
                  ? Math.sin(now * 0.006) * 0.036
                  : 0),
        )
        model.rotation.y = ease(
          model.rotation.y,
          gaze * 0.11 + (thinking ? 0.13 : 0),
        )
        model.rotation.z = ease(
          model.rotation.z,
          goodbye ? -0.09 : thinking ? 0.055 : 0,
        )
      }
      const damping = controls.update()
      renderer.render(scene, camera)
      if (moving || damping || speaking || greeting || now - blink < 190) wake()
    }
    function scheduleBlink() {
      if (reduced || !visible || document.hidden || disposed) return
      timer = setTimeout(
        () => {
          blink = performance.now()
          wake()
          scheduleBlink()
        },
        3500 + Math.random() * 3000,
      )
    }
    function visibility() {
      clearTimeout(timer)
      if (visible && !document.hidden) {
        wake()
        scheduleBlink()
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      visibility()
    })
    const resize = new ResizeObserver(() => {
      const w = el.clientWidth,
        h = el.clientHeight
      if (!w || !h || !renderer) return
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h, false)
      wake()
    })
    function move(e) {
      if (e.buttons || reduced || e.pointerType === 'touch') return
      gaze = Math.max(-1, Math.min(1, (2 * e.offsetX) / el.clientWidth - 1))
      wake()
    }
    function leave() {
      gaze = 0
      wake()
    }
    function start(e) {
      down = [e.clientX, e.clientY]
    }
    function end(e) {
      if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 6)
        state.tap?.()
    }
    function cleanup() {
      disposed = true
      cancelAnimationFrame(raf)
      clearTimeout(timer)
      observer.disconnect()
      resize.disconnect()
      document.removeEventListener('visibilitychange', visibility)
      controls?.dispose()
      model?.traverse((m) => {
        if (m.isMesh) {
          m.geometry.dispose()
          m.material.dispose()
        }
      })
      map?.dispose()
      renderer?.dispose()
      renderer?.domElement.remove()
    }
    function fail() {
      if (disposed) return
      cleanup()
      onFallback?.(true)
      setStatus('fallback')
    }
    async function load() {
      const base = '/portrait/' + quality.name
      const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
      const gltf = await loader.loadAsync(base + '.glb')
      model = gltf.scene
      if (disposed) {
        cleanup()
        return
      }
      map = await new THREE.TextureLoader().loadAsync(base + '.webp')
      if (disposed) {
        map.dispose()
        return
      }
      map.colorSpace = THREE.SRGBColorSpace
      model.updateMatrixWorld(true)
      model.traverse((m) => {
        if (!m.isMesh) return
        m.material.dispose()
        m.material = portraitMaterial(m, map, face)
      })
      scene.add(model)
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: quality.name !== 'low',
      })
      renderer.setPixelRatio(Math.min(devicePixelRatio, quality.dpr))
      const canvas = renderer.domElement
      el.append(canvas)
      canvas.addEventListener('webglcontextlost', fail)
      canvas.addEventListener('pointermove', move)
      canvas.addEventListener('pointerleave', leave)
      canvas.addEventListener('pointerdown', start)
      canvas.addEventListener('pointerup', end)
      camera.position.set(-0.08, 0.19, 3.28)
      controls = new OrbitControls(camera, canvas)
      controls.target.set(-0.08, 0.19, 0)
      controls.enablePan = false
      controls.enableDamping = !reduced
      controls.dampingFactor = 0.16
      controls.minDistance = 2
      controls.maxDistance = 5
      controls.update()
      controls.addEventListener('change', wake)
      state.wake = wake
      started = performance.now()
      resize.observe(el)
      observer.observe(el)
      document.addEventListener('visibilitychange', visibility)
      onFallback?.(false)
      setStatus('ready')
    }
    // Defer loading until after StrictMode's initial setup/cleanup cycle.
    queueMicrotask(() => {
      if (!disposed) load().catch(fail)
    })
    return cleanup
  }, [quality, mouth, onFallback])
  return (
    <div className={'face-viewer ' + className}>
      <div
        ref={mount}
        className="face-viewer__canvas"
        aria-label="Interactive 3D portrait"
      />
      {status !== 'ready' && (
        <img src="/portrait/poster.webp" alt="Trường" onClick={onTap} />
      )}
    </div>
  )
}
