import * as THREE from 'three';

/**
 * 電影級程序化 GLSL 著色器庫（v4：零海平線硬切邊 × 雙面水下折射視角 × 即時平面鏡射）
 * 1. AtmosphericSkyMaterial：瑞利／米氏大氣散射漸層＋柔和雲幕＋日暈
 * 2. PlanarMirrorWaterMaterial：
 *    - 即時採樣鏡面反射貼圖（tReflection），含雙頻波紋法線擾動與烏尤尼鹽湖 Voronoi 結晶裂紋
 *    - 遠景完全套用與天空穹頂相同的日暈＋地平線色並於邊緣柔滑漸隱（徹底消除任何硬黑橫線！）
 *    - 啟用 DoubleSide：當鏡頭潛入水面下（!gl_FrontFacing）時自動呈現真實水底折射光與史奈爾窗波面！
 * 3. FlowBeamMaterial：清晰醒目的方向性光流脈衝
 * 4. FresnelShieldMaterial：俐落切面光學玻璃結界
 * 5. CinematicFilmShader：極微電影色差、膠片微粒與暗角
 */

export function createAtmosphericSkyMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uTopColor: { value: new THREE.Color('#23344d') },
      uMidColor: { value: new THREE.Color('#c88b61') },
      uHorizonColor: { value: new THREE.Color('#f0cfac') },
      uSunDir: { value: new THREE.Vector3(0.24, 0.2, -0.94).normalize() },
      uSunColor: { value: new THREE.Color('#fff2d9') },
      uSunIntensity: { value: 0.72 },
      uTime: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vWorldDir;
      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldDir = normalize(worldPos.xyz);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uTopColor;
      uniform vec3 uMidColor;
      uniform vec3 uHorizonColor;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      uniform float uSunIntensity;
      uniform float uTime;

      varying vec3 vWorldDir;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }
      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
          f.y
        );
      }
      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
        for (int i = 0; i < 5; i++) {
          v += a * noise(p);
          p = rot * p * 2.03;
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec3 dir = normalize(vWorldDir);
        float h = clamp(dir.y, -0.45, 1.0);

        vec3 col = mix(uHorizonColor, uMidColor, smoothstep(0.0, 0.28, h));
        col = mix(col, uTopColor, smoothstep(0.22, 0.85, h));

        // 柔和遠景層雲
        if (dir.y > 0.025) {
          vec2 cloudUv = dir.xz / (dir.y + 0.18) * 0.92 + vec2(uTime * 0.007, -uTime * 0.004);
          float c1 = fbm(cloudUv);
          float c2 = fbm(cloudUv * 2.2 + vec2(3.1, 1.7));
          float cloud = smoothstep(0.48, 0.82, c1 * 0.72 + c2 * 0.28);
          float elevMask = smoothstep(0.025, 0.20, dir.y) * (1.0 - smoothstep(0.54, 0.94, dir.y));
          vec3 cloudTint = mix(uHorizonColor, uSunColor, 0.4);
          col = mix(col, cloudTint, cloud * elevMask * 0.32);
        }

        // 太陽瑞利光暈與日輪
        float sunDot = max(dot(dir, normalize(uSunDir)), 0.0);
        col += uSunColor * pow(sunDot, 7.0) * 0.2 * uSunIntensity;
        col += uSunColor * pow(sunDot, 42.0) * 0.3 * uSunIntensity;
        col += uSunColor * pow(sunDot, 320.0) * 0.68 * uSunIntensity;

        // 地平線下方保持與 uHorizonColor 完全一致至 -0.22，徹底杜絕俯視角水面外緣出現深藍橫線！
        if (dir.y < -0.22) {
          col = mix(uHorizonColor, uTopColor * 0.52, smoothstep(-0.22, -0.75, dir.y));
        }

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}

export function createPlanarMirrorWaterMaterial(
  reflectionTexture: THREE.Texture
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uReflectionMap: { value: reflectionTexture },
      uDeepColor: { value: new THREE.Color('#1d2730') },
      uReflectColor: { value: new THREE.Color('#e3ba93') },
      uHorizonColor: { value: new THREE.Color('#f0cfac') },
      uSunColor: { value: new THREE.Color('#fff1d4') },
      uSunDir: { value: new THREE.Vector3(0.24, 0.2, -0.94).normalize() },
      uSunIntensity: { value: 0.72 },
      uWaveAmp: { value: 0.22 },
      uSaltAmount: { value: 0.65 },
      uReflectStrength: { value: 0.78 },
      uOpacity: { value: 0.96 },
    },
    vertexShader: /* glsl */ `
      uniform float uTime;
      uniform float uWaveAmp;
      varying vec3 vWorldPos;
      varying vec4 vClipPos;

      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        float w1 = sin(worldPos.x * 0.48 + uTime * 0.85) * cos(worldPos.z * 0.42 + uTime * 0.65);
        float w2 = sin((worldPos.x * 0.95 - worldPos.z * 0.78) + uTime * 1.35) * 0.42;
        worldPos.y += (w1 + w2) * 0.045 * uWaveAmp;
        vWorldPos = worldPos.xyz;
        vClipPos = projectionMatrix * viewMatrix * worldPos;
        gl_Position = vClipPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform sampler2D uReflectionMap;
      uniform vec3 uDeepColor;
      uniform vec3 uReflectColor;
      uniform vec3 uHorizonColor;
      uniform vec3 uSunColor;
      uniform vec3 uSunDir;
      uniform float uSunIntensity;
      uniform float uWaveAmp;
      uniform float uSaltAmount;
      uniform float uReflectStrength;
      uniform float uOpacity;

      varying vec3 vWorldPos;
      varying vec4 vClipPos;

      vec2 hash2(vec2 p) {
        p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
        return fract(sin(p) * 43758.5453);
      }

      float saltCrustEdge(vec2 x) {
        vec2 n = floor(x);
        vec2 f = fract(x);
        float md = 8.0;
        vec2 mg, mr;
        for (int j = -1; j <= 1; j++) {
          for (int i = -1; i <= 1; i++) {
            vec2 g = vec2(float(i), float(j));
            vec2 o = hash2(n + g);
            vec2 r = g + o - f;
            float d = dot(r, r);
            if (d < md) {
              md = d;
              mr = r;
              mg = g;
            }
          }
        }
        md = 8.0;
        for (int j = -1; j <= 1; j++) {
          for (int i = -1; i <= 1; i++) {
            vec2 g = mg + vec2(float(i), float(j));
            vec2 o = hash2(n + g);
            vec2 r = g + o - f;
            if (dot(mr - r, mr - r) > 0.0001) {
              md = min(md, dot(0.5 * (mr + r), normalize(r - mr)));
            }
          }
        }
        return md;
      }

      float waveNoise(vec2 p) {
        float a = sin(p.x * 1.1 + uTime * 0.9) * cos(p.y * 0.95 - uTime * 0.72);
        float b = sin(p.x * 2.7 - p.y * 2.1 + uTime * 1.45) * 0.42;
        float c = cos(p.x * 5.2 + p.y * 4.4 - uTime * 2.1) * 0.16;
        return a + b + c;
      }

      void main() {
        vec2 p = vWorldPos.xz;
        float dist = length(vWorldPos.xz - cameraPosition.xz);

        // 雙頻水面微法線
        float eps = 0.16;
        float h0 = waveNoise(p * 0.55);
        float hx = waveNoise((p + vec2(eps, 0.0)) * 0.55);
        float hz = waveNoise((p + vec2(0.0, eps)) * 0.55);
        vec2 grad = vec2(hx - h0, hz - h0) / eps;

        float amp = max(uWaveAmp, 0.03);
        vec3 N = normalize(vec3(-grad.x * 0.095 * amp, 1.0, -grad.y * 0.095 * amp));
        vec3 V = normalize(cameraPosition - vWorldPos);
        vec3 L = normalize(uSunDir);

        // 若鏡頭潛入水下（觀察水面底側 !gl_FrontFacing），呈現真實水下史奈爾窗＋銀藍波紋折射！
        if (!gl_FrontFacing) {
          vec3 Ndown = -N;
          float cosUnder = max(dot(Ndown, V), 0.0);
          float snell = smoothstep(0.12, 0.72, cosUnder);
          float caustic = smoothstep(0.35, 1.15, abs(h0)) * 0.35;
          vec3 underCol = mix(uDeepColor * 0.9, mix(uReflectColor, uSunColor, 0.45), snell * 0.65);
          underCol += vec3(0.45, 0.72, 0.86) * caustic;
          float fadeEdge = 1.0 - smoothstep(48.0, 96.0, dist);
          gl_FragColor = vec4(underCol, (0.52 + (1.0 - snell) * 0.34) * fadeEdge);
          return;
        }

        // 正面鏡面反射採樣
        vec2 ndc = (vClipPos.xy / max(vClipPos.w, 0.0001)) * 0.5 + 0.5;
        vec2 reflUv = vec2(ndc.x, 1.0 - ndc.y);
        vec2 distort = N.xz * (0.04 + 0.052 * uWaveAmp) / (1.0 + dist * 0.035);
        reflUv = clamp(reflUv + distort, vec2(0.004), vec2(0.996));

        vec2 px = vec2(0.0022, 0.0038) * (0.65 + uWaveAmp * 1.4);
        vec3 reflCol = texture2D(uReflectionMap, reflUv).rgb * 0.44;
        reflCol += texture2D(uReflectionMap, clamp(reflUv + vec2(px.x, 0.0), 0.004, 0.996)).rgb * 0.14;
        reflCol += texture2D(uReflectionMap, clamp(reflUv - vec2(px.x, 0.0), 0.004, 0.996)).rgb * 0.14;
        reflCol += texture2D(uReflectionMap, clamp(reflUv + vec2(0.0, px.y), 0.004, 0.996)).rgb * 0.14;
        reflCol += texture2D(uReflectionMap, clamp(reflUv - vec2(0.0, px.y), 0.004, 0.996)).rgb * 0.14;

        // 烏尤尼鹽湖龜裂鹽結晶紋路
        float saltRidge = 0.0;
        if (uSaltAmount > 0.01) {
          float edgeDist = saltCrustEdge(p * 0.58);
          float detailFade = 1.0 - smoothstep(10.0, 36.0, dist);
          saltRidge = (1.0 - smoothstep(0.015, 0.092, edgeDist)) * uSaltAmount * detailFade;
        }

        float cosTheta = max(dot(N, V), 0.0);
        float fresnel = 0.08 + 0.92 * pow(1.0 - cosTheta, 3.6);
        float mirrorFactor = clamp(mix(0.28, 0.92, fresnel) * uReflectStrength * (1.0 - saltRidge * 0.65), 0.0, 0.94);

        vec3 baseWater = mix(uDeepColor, uReflectColor * 0.52, clamp(fresnel * 0.42, 0.0, 0.62));
        vec3 col = mix(baseWater, reflCol, mirrorFactor);

        vec3 saltColor = mix(uHorizonColor, vec3(0.94, 0.91, 0.86), 0.55);
        col = mix(col, saltColor, saltRidge * 0.45);

        // 克制碎金日光波光（不搶蓋前景白色標籤）
        vec3 H = normalize(L + V);
        float spec = pow(max(dot(N, H), 0.0), 180.0) * (1.0 - saltRidge * 0.8);
        col += uSunColor * spec * (0.2 + 0.45 * uWaveAmp);

        // 與天空穹頂完全同步的地平線大氣色＋日暈，在大半徑範圍內完全融為一體（零地平線硬切線！）
        vec3 viewHorizDir = normalize(vec3(vWorldPos.x - cameraPosition.x, 0.0, vWorldPos.z - cameraPosition.z));
        float hSunDot = max(dot(viewHorizDir, L), 0.0);
        vec3 exactSkyHorizon = uHorizonColor + uSunColor * pow(hSunDot, 7.0) * 0.2 * uSunIntensity;
        float horizonFade = smoothstep(22.0, 92.0, dist);
        col = mix(col, exactSkyHorizon, horizonFade);

        float outerSoftFade = 1.0 - smoothstep(145.0, 275.0, dist);
        float baseAlpha = mix(uOpacity, 1.0, smoothstep(14.0, 52.0, dist));
        gl_FragColor = vec4(col, baseAlpha * outerSoftFade);
      }
    `,
  });
}

export function createFlowBeamMaterial(
  colorHex: string,
  options?: { speed?: number; pulseDensity?: number; opacity?: number; direction?: number }
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(colorHex) },
      uSpeed: { value: options?.speed ?? 0.58 },
      uDensity: { value: options?.pulseDensity ?? 2.8 },
      uOpacity: { value: options?.opacity ?? 0.92 },
      uDirection: { value: options?.direction ?? 1.0 },
      uDim: { value: 1.0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uColor;
      uniform float uSpeed;
      uniform float uDensity;
      uniform float uOpacity;
      uniform float uDirection;
      uniform float uDim;
      varying vec2 vUv;

      void main() {
        if (uDim <= 0.01) discard;
        float flow = fract(vUv.x * uDensity - uTime * uSpeed * uDirection);
        float head = smoothstep(0.0, 0.14, flow) * (1.0 - smoothstep(0.14, 0.72, flow));
        float core = pow(head, 1.45);
        float energy = (0.34 + core * 1.25) * uDim;
        vec3 finalCol = mix(uColor, vec3(1.0, 0.98, 0.92), core * 0.42);
        gl_FragColor = vec4(finalCol * (0.95 + core * 0.65), clamp(energy * uOpacity, 0.0, 0.96));
      }
    `,
  });
}

export function createFresnelShieldMaterial(
  colorHex: string,
  options?: { power?: number; opacity?: number }
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.NormalBlending,
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(colorHex) },
      uPower: { value: options?.power ?? 2.2 },
      uOpacity: { value: options?.opacity ?? 0.56 },
      uPulse: { value: 1.0 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vNormal;
      varying vec3 vViewPos;
      varying vec3 vWorldPos;
      void main() {
        vNormal = normalize(normalMatrix * normal);
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPos.xyz;
        vec4 mvPos = viewMatrix * worldPos;
        vViewPos = -mvPos.xyz;
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uColor;
      uniform float uPower;
      uniform float uOpacity;
      uniform float uPulse;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      varying vec3 vWorldPos;

      void main() {
        vec3 N = normalize(vNormal);
        vec3 V = normalize(vViewPos);
        float fresnel = pow(1.0 - clamp(abs(dot(N, V)), 0.0, 1.0), uPower);
        float gridY = smoothstep(0.92, 1.0, abs(sin(vWorldPos.y * 5.0 - uTime * 1.1)));
        float alpha = clamp((0.14 + fresnel * 0.78 + gridY * 0.14) * uOpacity * uPulse, 0.0, 0.82);
        vec3 col = mix(uColor, vec3(0.94, 0.99, 1.0), fresnel * 0.52 + gridY * 0.2);
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });
}

export const CinematicFilmShader = {
  uniforms: {
    tDiffuse: { value: null as THREE.Texture | null },
    uTime: { value: 0 },
    uVignetteDarkness: { value: 0.2 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform float uVignetteDarkness;
    varying vec2 vUv;

    float rand(vec2 co) {
      return fract(sin(dot(co, vec2(12.9898, 78.233))) * 43758.5453);
    }

    void main() {
      vec2 offset = (vUv - 0.5) * 0.0012;
      float r = texture2D(tDiffuse, vUv + offset).r;
      float g = texture2D(tDiffuse, vUv).g;
      float b = texture2D(tDiffuse, vUv - offset).b;
      vec3 col = vec3(r, g, b);

      vec2 centered = (vUv - 0.5) * 1.06;
      float dist = dot(centered, centered);
      float vignette = smoothstep(1.08, 0.24, dist * (1.0 + uVignetteDarkness));
      col *= mix(1.0 - uVignetteDarkness * 0.34, 1.0, vignette);

      float grain = (rand(vUv * 820.0 + fract(uTime)) - 0.5) * 0.012;
      col += grain;

      gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
    }
  `,
};
