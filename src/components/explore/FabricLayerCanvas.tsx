import { useEffect, useRef, useState } from 'react';

interface FabricLayerCanvasProps {
  imageSrc: string;
  maskSrc: string;
  alt: string;
  width: number;
  height: number;
  className?: string;
  /** Phase offset so adjacent garments never move synchronously */
  phaseOffset?: number;
  /** Breeze propagation speed multiplier */
  speed?: number;
  /** Direction of traveling silk wave in radians (0 = left-to-right) */
  waveAngle?: number;
  /** UV displacement strength (tuned for clearly visible, distortion-free silk breeze) */
  amplitude?: number;
  /** Analytical fold highlight & subtle self-shadowing intensity */
  foldLightStrength?: number;
  /** Subtle warm specular silk sheen gliding along crests */
  sheenStrength?: number;
  /** Warm tint matching each garment's lighting (pass a stable constant array) */
  shimmerColor?: readonly [number, number, number];
}

const DEFAULT_SHIMMER: readonly [number, number, number] = [1.0, 0.88, 0.62];

const VERTEX_SHADER_SRC = `
  attribute vec2 a_position;
  attribute vec2 a_texCoord;
  varying vec2 v_uv;
  void main() {
    gl_Position = vec4(a_position, 0.0, 1.0);
    v_uv = a_texCoord;
  }
`;

// Realistic GPU Silk Breeze Shader:
// - Localized strictly by garment mask (faces, hair, neck, hands, jewellery, and arch frame = 0.0000).
// - Layered directional traveling sine waves + organic gust modulation for natural wind flow.
// - Analytical surface curvature slope creates authentic 3D sunlit crests and soft fold shadows.
const FRAGMENT_SHADER_SRC = `
  precision mediump float;

  uniform sampler2D u_image;
  uniform sampler2D u_mask;
  uniform float u_time;
  uniform float u_angle;
  uniform float u_amplitude;
  uniform float u_foldLight;
  uniform float u_sheen;
  uniform vec3 u_shimmerColor;

  varying vec2 v_uv;

  float waveHeight(vec2 uv, float t) {
    float c = cos(u_angle);
    float s = sin(u_angle);
    vec2 r = vec2(uv.x * c - uv.y * s, uv.x * s + uv.y * c);

    // Primary graceful silk swell (natural 5–7s breeze feel)
    float w1 = sin(r.x * 8.4 + r.y * 2.4 - t * 1.45);
    // Secondary organic diagonal cross-wave
    float w2 = sin(r.x * 13.8 - r.y * 5.2 - t * 1.08 + 1.4) * 0.45;
    // Soft flutter along loose outer folds
    float w3 = cos(r.x * 5.6 + r.y * 9.4 - t * 1.85 + 0.7) * 0.30;
    // Gentle breeze gust envelope
    float gust = 0.80 + 0.20 * sin(t * 0.55 + uv.x * 1.8);

    return (w1 + w2 + w3) * 0.62 * gust;
  }

  void main() {
    float mask = texture2D(u_mask, v_uv).r;

    if (mask < 0.005) {
      // Fast path: 100% stationary face, hair, neck, hands, jewellery, and gold arch frame
      gl_FragColor = texture2D(u_image, v_uv);
      return;
    }

    float t = u_time;
    float hC = waveHeight(v_uv, t);
    float eps = 0.01;
    float hX = waveHeight(v_uv + vec2(eps, 0.0), t);
    float hY = waveHeight(v_uv + vec2(0.0, eps), t);

    // Analytical slope gradient for 3D silk fold light & perpendicular drape motion
    vec2 grad = vec2(hX - hC, hY - hC) / eps;

    // Gentle bottom anchor so garments stay grounded while outer pallu/dupatta edges flow freely
    float bottomGuard = smoothstep(1.0, 0.96, v_uv.y);

    vec2 dir = vec2(cos(u_angle), sin(u_angle));
    vec2 perp = vec2(-dir.y, dir.x);

    vec2 offset = (
      dir * (hC * u_amplitude) +
      perp * (grad.x * u_amplitude * 0.08)
    ) * mask * bottomGuard;

    vec2 sampleUv = clamp(v_uv + offset, vec2(0.001), vec2(0.999));

    // Smooth boundary guard avoids pulling pixels from frozen skin/jewellery/arch border
    float srcMask = texture2D(u_mask, sampleUv).r;
    vec2 finalUv = mix(v_uv, sampleUv, smoothstep(0.0, 0.14, srcMask));

    vec4 color = texture2D(u_image, finalUv);

    // 3D fold shading: sunlit rising crests brighten gently, troughs deepen softly
    float slopeLight = dot(normalize(vec2(-0.62, -0.78)), grad) * 0.11;
    float foldShade = clamp(slopeLight, -0.60, 0.88) * u_foldLight * mask;

    // Subtle warm golden silk/zari sheen riding moving wave crests
    float lum = dot(color.rgb, vec3(0.299, 0.587, 0.114));
    float crest = smoothstep(0.05, 0.86, hC) * mask;
    float zariBoost = 0.60 + 0.90 * smoothstep(0.26, 0.72, lum);
    float sheen = crest * u_sheen * zariBoost;

    color.rgb *= (1.0 + foldShade);
    color.rgb += u_shimmerColor * sheen * color.a;

    gl_FragColor = color;
  }
`;

function compileShader(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.error('Fabric shader compile error:', gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export function FabricLayerCanvas({
  imageSrc,
  maskSrc,
  alt,
  width,
  height,
  className = '',
  phaseOffset = 0,
  speed = 1.15,
  waveAngle = -0.38,
  amplitude = 0.015,
  foldLightStrength = 0.22,
  sheenStrength = 0.095,
  shimmerColor = DEFAULT_SHIMMER,
}: FabricLayerCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [fallbackStatic, setFallbackStatic] = useState(false);

  const shimmerR = shimmerColor[0];
  const shimmerG = shimmerColor[1];
  const shimmerB = shimmerColor[2];

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setFallbackStatic(true);
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl', {
      alpha: true,
      premultipliedAlpha: false,
      antialias: true,
      powerPreference: 'default',
    });
    if (!gl) {
      setFallbackStatic(true);
      return;
    }

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER_SRC);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SRC);
    if (!vs || !fs) {
      setFallbackStatic(true);
      return;
    }

    const program = gl.createProgram();
    if (!program) {
      setFallbackStatic(true);
      return;
    }
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error('Fabric program link error:', gl.getProgramInfoLog(program));
      setFallbackStatic(true);
      return;
    }

    gl.useProgram(program);

    const posBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const posLoc = gl.getAttribLocation(program, 'a_position');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const uvBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, uvBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 1, 1, 1, 0, 0, 1, 0]), gl.STATIC_DRAW);
    const uvLoc = gl.getAttribLocation(program, 'a_texCoord');
    gl.enableVertexAttribArray(uvLoc);
    gl.vertexAttribPointer(uvLoc, 2, gl.FLOAT, false, 0, 0);

    const uImage = gl.getUniformLocation(program, 'u_image');
    const uMask = gl.getUniformLocation(program, 'u_mask');
    const uTime = gl.getUniformLocation(program, 'u_time');
    const uAngle = gl.getUniformLocation(program, 'u_angle');
    const uAmplitude = gl.getUniformLocation(program, 'u_amplitude');
    const uFoldLight = gl.getUniformLocation(program, 'u_foldLight');
    const uSheen = gl.getUniformLocation(program, 'u_sheen');
    const uShimmer = gl.getUniformLocation(program, 'u_shimmerColor');

    const img = new Image();
    const maskImg = new Image();
    let disposed = false;
    let rafId = 0;
    let loaded = 0;
    let hidden = document.hidden;
    let inView = true;

    // Use universal gl.RGBA for both image & mask textures (rock-solid across all browsers/GPUs)
    const createTex = (unit: number, source: HTMLImageElement) => {
      const tex = gl.createTexture();
      gl.activeTexture(unit === 0 ? gl.TEXTURE0 : gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
      return tex;
    };

    let imageTex: WebGLTexture | null = null;
    let maskTex: WebGLTexture | null = null;
    const startTime = performance.now();

    const drawFrame = (now: number) => {
      if (disposed || hidden || !inView) {
        rafId = 0;
        return;
      }
      const elapsed = (now - startTime) * 0.001 * speed + phaseOffset;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(uTime, elapsed);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      rafId = requestAnimationFrame(drawFrame);
    };

    const ensureLoop = () => {
      if (!rafId && loaded === 2 && !disposed && !hidden && inView) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    const onReady = () => {
      if (disposed) return;
      loaded += 1;
      if (loaded < 2) return;

      const isMobile = window.innerWidth < 768;
      const maxDim = isMobile ? 680 : 960;
      const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
      canvas.width = Math.round(img.naturalWidth * scale);
      canvas.height = Math.round(img.naturalHeight * scale);

      imageTex = createTex(0, img);
      maskTex = createTex(1, maskImg);
      gl.uniform1i(uImage, 0);
      gl.uniform1i(uMask, 1);
      gl.uniform1f(uAngle, waveAngle);
      gl.uniform1f(uAmplitude, amplitude);
      gl.uniform1f(uFoldLight, foldLightStrength);
      gl.uniform1f(uSheen, sheenStrength);
      gl.uniform3f(uShimmer, shimmerR, shimmerG, shimmerB);

      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

      ensureLoop();
    };

    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
        if (inView) ensureLoop();
      },
      { threshold: 0.05 }
    );
    io.observe(canvas);

    const onVisibility = () => {
      hidden = document.hidden;
      if (!hidden) ensureLoop();
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      if (rafId) cancelAnimationFrame(rafId);
      setFallbackStatic(true);
    };

    img.crossOrigin = 'anonymous';
    maskImg.crossOrigin = 'anonymous';
    img.onload = onReady;
    maskImg.onload = onReady;
    img.onerror = () => setFallbackStatic(true);
    maskImg.onerror = () => setFallbackStatic(true);
    img.src = imageSrc;
    maskImg.src = maskSrc;

    document.addEventListener('visibilitychange', onVisibility);
    canvas.addEventListener('webglcontextlost', onContextLost);

    return () => {
      disposed = true;
      io.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', onVisibility);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      if (imageTex) gl.deleteTexture(imageTex);
      if (maskTex) gl.deleteTexture(maskTex);
      gl.deleteBuffer(posBuf);
      gl.deleteBuffer(uvBuf);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [imageSrc, maskSrc, phaseOffset, speed, waveAngle, amplitude, foldLightStrength, sheenStrength, shimmerR, shimmerG, shimmerB]);

  if (fallbackStatic) {
    return (
      <img
        src={imageSrc}
        alt={alt}
        className={className}
        draggable={false}
      />
    );
  }

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={alt}
      width={width}
      height={height}
      className={className}
    />
  );
}
