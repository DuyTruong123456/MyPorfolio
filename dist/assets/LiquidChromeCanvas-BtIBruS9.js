import{S as e,d as t,p as n,x as r}from"./index-DIL_ywiC.js";import{I as i,K as a,Y as o,Z as s,a as c,at as l,ht as u,o as d,ot as f,q as p,t as m}from"./three.module-OLv11UzK.js";var h=e(r(),1),g=n(),_=`
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0);
  }
`,v=`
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
`,y=`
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
`,b=`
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
`;function x({quality:e,scrollProgressRef:n,scrollVelocityRef:r}){let x=(0,h.useRef)(null);return(0,h.useEffect)(()=>{let h=x.current;if(!h)return;let g=window.matchMedia(`(prefers-reduced-motion: reduce)`).matches,S;try{S=new m({alpha:!0,antialias:!1,powerPreference:`default`})}catch{return}S.setPixelRatio(Math.min(window.devicePixelRatio||1,e.dpr)),S.setSize(h.clientWidth,h.clientHeight),S.setClearColor(0,0),h.appendChild(S.domElement);let C=new l,w=new a(-1,1,1,-1,0,1),T={uTime:{value:0},uResolution:{value:new u(h.clientWidth*S.getPixelRatio(),h.clientHeight*S.getPixelRatio())},uMouse:{value:new u(0,0)},uMouseVel:{value:new u(0,0)},uRippleTime:{value:10},uRippleOrigin:{value:new u(0,0)},uScroll:{value:0},uScrollVel:{value:0},uReducedMotion:{value:+!!g}},E=new o(2,2),D=new f({vertexShader:_,fragmentShader:v,uniforms:T,transparent:!0,depthWrite:!1}),O=new i(E,D);C.add(O);let k=new l,A=new p(45,h.clientWidth/Math.max(h.clientHeight,1),.1,50);A.position.z=4.6;let j=e.name===`high`?190:70,M=new Float32Array(j*3),N=new Float32Array(j),P=new Float32Array(j);for(let e=0;e<j;e++){let t=.8+Math.random()*2.2,n=Math.random()*Math.PI*2,r=Math.acos(2*Math.random()-1);M[e*3]=t*Math.sin(r)*Math.cos(n)+.35,M[e*3+1]=t*Math.sin(r)*Math.sin(n)*.72,M[e*3+2]=t*Math.cos(r)*.6,N[e]=.4+Math.random()*1.15,P[e]=Math.random()}let F=new d;F.setAttribute(`position`,new c(M,3)),F.setAttribute(`aScale`,new c(N,1)),F.setAttribute(`aPhase`,new c(P,1));let I={uTime:{value:0},uScroll:{value:0},uMouse:{value:new u(0,0)}},L=new f({vertexShader:y,fragmentShader:b,uniforms:I,transparent:!0,depthWrite:!1,blending:2}),R=new s(F,L);k.add(R);let z=new u(0,0),B=new u(0,0),V=new u(0,0),H=-10,U=e=>{let t=h.getBoundingClientRect(),n=(e.clientX-t.left)/Math.max(t.width,1)*2-1,r=-((e.clientY-t.top)/Math.max(t.height,1)*2-1);z.set(n,r)},W=e=>{let t=h.getBoundingClientRect(),n=(e.clientX-t.left)/Math.max(t.width,1)*2-1,r=-((e.clientY-t.top)/Math.max(t.height,1)*2-1);T.uRippleOrigin.value.set(n,r),H=performance.now()*.001},G=()=>{if(!h)return;let t=h.clientWidth,n=Math.max(h.clientHeight,1),r=Math.min(window.devicePixelRatio||1,e.dpr);S.setPixelRatio(r),S.setSize(t,n),T.uResolution.value.set(t*r,n*r),A.aspect=t/n,A.updateProjectionMatrix()};window.addEventListener(`pointermove`,U,{passive:!0}),window.addEventListener(`pointerdown`,W,{passive:!0}),window.addEventListener(`resize`,G,{passive:!0}),S.autoClear=!1;let K=performance.now()*.001,q=0,J=t(e,e.background),Y=0,X=(t=performance.now())=>{if(q=requestAnimationFrame(X),document.hidden||t<Y-1)return;let i=1e3/e.background;Y=Math.max(Y+i,t+i*.5),J(t);let a=performance.now()*.001,o=a-K;V.copy(B),B.lerp(z,.065);let s=B.x-V.x,c=B.y-V.y,l=n?.current??0,u=r?.current??0;r&&(r.current*=.9),T.uTime.value=o,T.uMouse.value.copy(B),T.uMouseVel.value.set(s*14,c*14),T.uRippleTime.value=a-H,T.uScroll.value=l,T.uScrollVel.value+=(u-T.uScrollVel.value)*.12,I.uTime.value=o,I.uScroll.value=l,I.uMouse.value.copy(B),S.clear(),S.render(k,A),S.render(C,w)};return X(),()=>{cancelAnimationFrame(q),window.removeEventListener(`pointermove`,U),window.removeEventListener(`pointerdown`,W),window.removeEventListener(`resize`,G),E.dispose(),D.dispose(),F.dispose(),L.dispose(),S.dispose(),S.domElement.parentNode===h&&h.removeChild(S.domElement)}},[e,n,r]),(0,g.jsx)(`div`,{ref:x,className:`liquid-chrome-canvas`,"aria-hidden":`true`})}export{x as default};