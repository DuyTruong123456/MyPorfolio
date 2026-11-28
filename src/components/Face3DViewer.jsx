import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'

import fbxUrl from '../../Meshy_AI_Portrait_with_Glasses_0527085020_texture_fbx 2/Meshy_AI_Portrait_with_Glasses_0527085020_texture.fbx?url'
import baseColorUrl from '../../Meshy_AI_Portrait_with_Glasses_0527085020_texture_fbx 2/Meshy_AI_Portrait_with_Glasses_0527085020_texture.png?url'

const assetBase = new URL(
  '../../Meshy_AI_Portrait_with_Glasses_0527085020_texture_fbx 2/',
  import.meta.url,
).href

function loadTexture(textureLoader, url) {
  return new Promise((resolve, reject) => {
    textureLoader.load(url, resolve, undefined, reject)
  })
}

function configureColorMap(texture, anisotropy = 4) {
  texture.colorSpace = THREE.SRGBColorSpace
  texture.flipY = true
  texture.minFilter = THREE.LinearMipmapLinearFilter
  texture.magFilter = THREE.LinearFilter
  texture.anisotropy = anisotropy
  texture.needsUpdate = true
  return texture
}

function frameCameraToObject(camera, controls, object, fitOffset = 1.28) {
  const box = new THREE.Box3().setFromObject(object)
  if (box.isEmpty()) return false

  const size = box.getSize(new THREE.Vector3())
  const center = box.getCenter(new THREE.Vector3())
  const maxDim = Math.max(size.x, size.y, size.z, 0.001)

  const fov = (camera.fov * Math.PI) / 180
  let distance = maxDim / (2 * Math.tan(fov / 2))
  distance *= fitOffset

  camera.position.set(center.x, center.y + maxDim * 0.02, center.z + distance)
  camera.near = distance / 100
  camera.far = distance * 100
  camera.updateProjectionMatrix()

  controls.target.copy(center)
  controls.update()
  return true
}

function prepareMeshes(model) {
  let meshCount = 0

  model.traverse((child) => {
    if (!child.isMesh) return
    meshCount += 1

    child.castShadow = false
    child.receiveShadow = false
    child.frustumCulled = true

    const geometry = child.geometry
    if (!geometry) return

    geometry.computeVertexNormals()
    if (geometry.attributes.normal) {
      geometry.attributes.normal.needsUpdate = true
    }
  })

  return meshCount
}

function applyPortraitMaterials(
  model,
  colorMap,
  mouthUniform,
  finalCenterUniform,
  finalSizeUniform,
) {
  const material = new THREE.MeshLambertMaterial({
    map: colorMap,
    color: 0xffffff,
  })

  material.onBeforeCompile = (shader) => {
    shader.uniforms.uMouthOpen = mouthUniform
    shader.uniforms.uFinalCenter = finalCenterUniform
    shader.uniforms.uFinalSize = finalSizeUniform

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        /* glsl */ `
        #include <common>
        uniform float uMouthOpen;
        uniform vec3 uFinalCenter;
        uniform vec3 uFinalSize;
        varying vec3 vNormPos;
        `,
      )
      .replace(
        '#include <project_vertex>',
        /* glsl */ `
        vec4 wp = modelMatrix * vec4(transformed, 1.0);
        vec3 normPos = (wp.xyz - uFinalCenter) / max(uFinalSize, vec3(0.001));
        vNormPos = normPos;

        vec3 worldDelta = vec3(0.0);
        if (uMouthOpen > 0.001) {
          float frontMask = smoothstep(0.0, 0.14, normPos.z);
          float xLip = exp(-pow(normPos.x / 0.095, 2.0));
          float mouthY = 0.075;

          float upperLip = exp(-pow((normPos.y - (mouthY + 0.022)) / 0.022, 2.0));
          float lowerLip = exp(-pow((normPos.y - (mouthY - 0.024)) / 0.036, 2.0));
          float jawSoft = exp(-pow((normPos.y - (mouthY - 0.075)) / 0.055, 2.0)) *
                          exp(-pow(normPos.x / 0.13, 2.0));

          float lift = upperLip * xLip * frontMask * 0.009 * uMouthOpen;
          float drop = (lowerLip * xLip * 0.030 + jawSoft * 0.016) * frontMask * uMouthOpen;

          worldDelta.y = (lift - drop) * uFinalSize.y;
          worldDelta.z = -lowerLip * xLip * frontMask * 0.012 * uMouthOpen * uFinalSize.z;
        }

        vec4 mvPosition = viewMatrix * vec4(wp.xyz + worldDelta, 1.0);
        gl_Position = projectionMatrix * mvPosition;
        `,
      )

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        /* glsl */ `
        #include <common>
        uniform float uMouthOpen;
        varying vec3 vNormPos;
        `,
      )
      .replace(
        '#include <map_fragment>',
        /* glsl */ `
        #include <map_fragment>
        if (uMouthOpen > 0.01) {
          float front = smoothstep(0.02, 0.15, vNormPos.z);
          float slitX = exp(-pow(vNormPos.x / 0.072, 2.0));
          float slitH = 0.007 + 0.022 * uMouthOpen;
          float slitY = exp(-pow((vNormPos.y - 0.068) / slitH, 2.0));
          float cavity = clamp(front * slitX * slitY * uMouthOpen * 1.25, 0.0, 0.92);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.04, 0.012, 0.018), cavity);
        }
        `,
      )
  }

  model.traverse((child) => {
    if (!child.isMesh) return

    const previous = child.material
    if (Array.isArray(previous)) previous.forEach((m) => m?.dispose?.())
    else previous?.dispose?.()

    child.material = material
  })
}

function disposeModel(obj) {
  const materials = new Set()

  obj?.traverse?.((child) => {
    if (!child.isMesh) return
    child.geometry?.dispose?.()
    const m = child.material
    if (m) materials.add(m)
  })

  materials.forEach((m) => m.dispose?.())
}

export default function Face3DViewer({
  className = '',
  compact = false,
  externalMouthRef = null,
  externalSpeakingRef = null,
}) {
  const mountRef = useRef(null)
  const [status, setStatus] = useState('Loading 3D face...')

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return

    let disposed = false
    let raf = 0
    let model = null
    const mouthUniform = { value: 0 }
    const modelCenterUniform = { value: new THREE.Vector3() }
    const modelSizeUniform = { value: new THREE.Vector3(1, 1, 1) }

    const scene = new THREE.Scene()

    const camera = new THREE.PerspectiveCamera(38, 1, 0.01, 2000)
    camera.position.set(0, 0, 3)

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    })
    renderer.setClearColor(0x000000, 0)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.NoToneMapping
    const maxAniso = renderer.capabilities.getMaxAnisotropy?.() ?? 4
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    mount.appendChild(renderer.domElement)

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.08
    controls.enablePan = false
    controls.minDistance = 0.5
    controls.maxDistance = 12
    controls.autoRotate = false

    // Soft studio lighting (similar to Meshy preview — no harsh specular).
    scene.add(new THREE.HemisphereLight(0xfff6ee, 0x1a2430, 1.35))
    const front = new THREE.DirectionalLight(0xffffff, 0.45)
    front.position.set(0, 1.5, 4)
    scene.add(front)
    const left = new THREE.DirectionalLight(0xe8f4ff, 0.22)
    left.position.set(-3, 0.5, 2)
    scene.add(left)

    const textureLoader = new THREE.TextureLoader()

    const handleResize = () => {
      const width = mount.clientWidth
      const height = mount.clientHeight
      if (width === 0 || height === 0) return
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      renderer.setSize(width, height, false)
    }

    const resizeObserver = new ResizeObserver(handleResize)
    resizeObserver.observe(mount)
    handleResize()

    const loadPortrait = async () => {
      try {
        setStatus('Loading 3D face...')

        const colorMap = await loadTexture(textureLoader, baseColorUrl)
        if (disposed) return
        configureColorMap(colorMap, maxAniso)

        setStatus('Rendering portrait...')

        const loader = new FBXLoader()
        loader.setResourcePath(assetBase)

        const loaded = await new Promise((resolve, reject) => {
          loader.load(fbxUrl, resolve, undefined, reject)
        })

        if (disposed) {
          disposeModel(loaded)
          return
        }

        const meshCount = prepareMeshes(loaded)
        if (meshCount === 0) throw new Error('FBX contains no meshes')

        const box = new THREE.Box3().setFromObject(loaded)
        const center = box.getCenter(new THREE.Vector3())
        const size = box.getSize(new THREE.Vector3())
        const maxDim = Math.max(size.x, size.y, size.z, 0.001)

        loaded.position.sub(center)
        loaded.scale.setScalar(1.75 / maxDim)
        loaded.updateMatrixWorld(true)

        const finalBox = new THREE.Box3().setFromObject(loaded)
        modelCenterUniform.value.copy(finalBox.getCenter(new THREE.Vector3()))
        modelSizeUniform.value.copy(finalBox.getSize(new THREE.Vector3()))

        applyPortraitMaterials(
          loaded,
          colorMap,
          mouthUniform,
          modelCenterUniform,
          modelSizeUniform,
        )

        model = loaded
        scene.add(model)

        if (!frameCameraToObject(camera, controls, model)) {
          throw new Error('Could not frame portrait')
        }

        setStatus('Drag to rotate • Scroll to zoom')
      } catch (error) {
        console.error('Face3DViewer:', error)
        if (!disposed) setStatus('Failed to load 3D face.')
      }
    }

    const animate = () => {
      if (disposed) return

      const targetMouth = externalMouthRef?.current ?? 0
      const speakingNow = externalSpeakingRef?.current ?? false

      // Smooth lip-sync interpolation + subtle head nod while speaking
      mouthUniform.value += (targetMouth - mouthUniform.value) * 0.28

      if (model) {
        const targetNod = speakingNow
          ? Math.sin(performance.now() * 0.006) * 0.035 +
            mouthUniform.value * 0.03
          : 0
        model.rotation.x += (targetNod - model.rotation.x) * 0.12
      }

      controls.update()
      renderer.render(scene, camera)
      raf = requestAnimationFrame(animate)
    }

    raf = requestAnimationFrame(animate)
    loadPortrait()

    return () => {
      disposed = true
      cancelAnimationFrame(raf)
      resizeObserver.disconnect()
      controls.dispose()

      if (model) {
        disposeModel(model)
        scene.remove(model)
      }

      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [externalMouthRef, externalSpeakingRef])

  return (
    <div
      className={`face-viewer${compact ? ' face-viewer--compact' : ''}${className ? ` ${className}` : ''}`}
      aria-label="Interactive 3D portrait"
    >
      <div ref={mountRef} className="face-viewer__canvas" />
      {!compact && (
        <div className="face-viewer__status" role="status" aria-live="polite">
          {status}
        </div>
      )}
    </div>
  )
}
