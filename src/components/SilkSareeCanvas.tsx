import { useEffect, useRef, useState } from 'react';

interface SilkSareeCanvasProps {
  imageSrc: string;
  maskSrc: string;
  alt: string;
  className?: string;
}

const VERTEX_SHADER_SRC = `
  attribute vec2 a_position;
  attribute vec2 a_texCoord;
  varying vec2 v_uv;
  void main() {
    gl_Position = vec4(a_position, 0.0, 1.0);
    v_uv = a_texCoord;
  }
`;

// High-craft GPU silk breeze shader:
// - Uses saree-mask.png so face, eyes, hair, jasmine, neck, arms, hands, and jewelry have ZERO motion (0.000).
// - Applies gentle multi-frequency traveling waves across loose saree drapes & zari pleats.
// - Adds whisper-subtle anisotropic silk sheen along moving wave crests matching warm temple oil lamps.
const FRAGMENT_SHADER_SRC = `
  precision mediump float;

  uniform sampler2D u_image;
  uniform sampler2D u_mask;
  uniform float u_time;
  uniform float u_isMobile;

  varying vec2 v_uv;

  void main() {
    // Sample feathered saree motion mask
    float mask = texture2D(u_mask, v_uv).r;

    if (mask < 0.004) {
      // Fast-path: completely stationary anatomy & transparent areas — pixel-identical original sample
      gl_FragColor = texture2D(u_image, v_uv);
      return;
    }

    // Soft multi-octave breeze waves flowing gracefully down-left to right
    float t = u_time;
    float p1 = v_uv.x * 7.2 + v_uv.y * 5.8 - t * 1.15;
    float p2 = v_uv.x * 11.5 - v_uv.y * 6.4 - t * 0.82;
    float p3 = v_uv.x * 4.4 + v_uv.y * 9.2 - t * 1.48;

    float waveX = sin(p1) * 0.56 + sin(p2 + 1.3) * 0.28 + cos(p3 + 0.6) * 0.16;
    float waveY = cos(p1 * 0.92 + 0.4) * 0.48 + sin(p2 * 1.08 + 2.1) * 0.32 + sin(p3 * 0.78) * 0.20;

    // Gentle amplitude in UV space (~3.2–4.2px max displacement on 1312x1199 desktop; lighter on mobile)
    // Taper vertical displacement near bottom edge (v_uv.y -> 1.0) so bottom saree never pulls up
    float bottomGuard = smoothstep(1.0, 0.91, v_uv.y);
    float edgeAmp = mix(1.0, 0.62, u_isMobile);

    vec2 offset = vec2(
      waveX * 0.0036 * mask * edgeAmp,
      waveY * 0.0017 * mask * bottomGuard * edgeAmp
    );

    // Subtle secondary fold breathing (horizontal sweep along lower skirt & outer pallu)
    float breath = sin(t * 0.55 + v_uv.y * 2.8 - v_uv.x * 1.9) * 0.0014 * mask * edgeAmp;
    offset.x += breath;

    vec2 sampleUv = clamp(v_uv + offset, vec2(0.001), vec2(0.999));

    // Safety check: avoid pulling displaced pixels from frozen anatomy (mask == 0)
    float srcMask = texture2D(u_mask, sampleUv).r;
    float safeBlend = smoothstep(0.0, 0.16, srcMask);
    vec2 finalUv = mix(v_uv, sampleUv, safeBlend);

    vec4 color = texture2D(u_image, finalUv);

    // Extremely subtle warm candlelight sheen gliding along the crests of the silk waves
    float crest = smoothstep(0.15, 0.95, waveX) * mask;
    float lum = dot(color.rgb, vec3(0.299, 0.587, 0.114));
    // Accentuates silk highlights and gold zari threads slightly without washing out rich maroon
    float sheen = crest * (0.018 + 0.026 * smoothstep(0.28, 0.72, lum)) * edgeAmp;
    vec3 warmTint = vec3(1.0, 0.86, 0.58);
    color.rgb += warmTint * sheen * color.a;

    gl_FragColor = color;
  }
`;

function compileShader(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export function SilkSareeCanvas({
  imageSrc,
  maskSrc,
  alt,
  className = '',
}: SilkSareeCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [fallbackStatic, setFallbackStatic] = useState(false);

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
      setFallbackStatic(true);
      return;
    }

    gl.useProgram(program);

    // Full-bleed quad matching natural image aspect ratio (1312 x 1199)
    const positions = new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]);
    const texCoords = new Float32Array([0, 1, 1, 1, 0, 0, 1, 0]);

    const posBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
    gl.bufferData(gl.ARRAY_BUFFER, positions, gl.STATIC_DRAW);
    const posLoc = gl.getAttribLocation(program, 'a_position');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const uvBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, uvBuf);
    gl.bufferData(gl.ARRAY_BUFFER, texCoords, gl.STATIC_DRAW);
    const uvLoc = gl.getAttribLocation(program, 'a_texCoord');
    gl.enableVertexAttribArray(uvLoc);
    gl.vertexAttribPointer(uvLoc, 2, gl.FLOAT, false, 0, 0);

    const uImage = gl.getUniformLocation(program, 'u_image');
    const uMask = gl.getUniformLocation(program, 'u_mask');
    const uTime = gl.getUniformLocation(program, 'u_time');
    const uIsMobile = gl.getUniformLocation(program, 'u_isMobile');

    const img = new Image();
    const maskImg = new Image();
    let disposed = false;
    let rafId = 0;
    let loaded = 0;
    let hidden = document.hidden;

    const createTexture = (unit: number, source: HTMLImageElement, isMask = false) => {
      const tex = gl.createTexture();
      gl.activeTexture(unit === 0 ? gl.TEXTURE0 : gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      if (isMask) {
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, gl.LUMINANCE, gl.UNSIGNED_BYTE, source);
      } else {
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
      }
      return tex;
    };

    let imageTex: WebGLTexture | null = null;
    let maskTex: WebGLTexture | null = null;

    const startTime = performance.now();

    const drawFrame = (now: number) => {
      if (disposed || hidden) return;
      const isMobile = window.innerWidth < 768 ? 1.0 : 0.0;
      const elapsed = (now - startTime) * 0.001;

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(uTime, elapsed);
      gl.uniform1f(uIsMobile, isMobile);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      rafId = requestAnimationFrame(drawFrame);
    };

    const onAssetReady = () => {
      if (disposed) return;
      loaded += 1;
      if (loaded < 2) return;

      // Match natural image dimensions capped for ultra-crisp 60 FPS GPU fillrate
      const isMobile = window.innerWidth < 768;
      const scale = isMobile ? 0.72 : 1.0;
      canvas.width = Math.round(img.naturalWidth * scale);
      canvas.height = Math.round(img.naturalHeight * scale);

      imageTex = createTexture(0, img, false);
      maskTex = createTexture(1, maskImg, true);
      gl.uniform1i(uImage, 0);
      gl.uniform1i(uMask, 1);

      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

      rafId = requestAnimationFrame(drawFrame);
    };

    const handleVisibility = () => {
      hidden = document.hidden;
      if (!hidden && loaded === 2 && !disposed) {
        rafId = requestAnimationFrame(drawFrame);
      } else {
        cancelAnimationFrame(rafId);
      }
    };

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      cancelAnimationFrame(rafId);
      setFallbackStatic(true);
    };

    img.crossOrigin = 'anonymous';
    maskImg.crossOrigin = 'anonymous';
    img.onload = onAssetReady;
    maskImg.onload = onAssetReady;
    img.onerror = () => setFallbackStatic(true);
    maskImg.onerror = () => setFallbackStatic(true);
    img.src = imageSrc;
    maskImg.src = maskSrc;

    document.addEventListener('visibilitychange', handleVisibility);
    canvas.addEventListener('webglcontextlost', handleContextLost);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', handleVisibility);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      if (imageTex) gl.deleteTexture(imageTex);
      if (maskTex) gl.deleteTexture(maskTex);
      gl.deleteBuffer(posBuf);
      gl.deleteBuffer(uvBuf);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [imageSrc, maskSrc]);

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
      width={1312}
      height={1199}
      className={className}
      style={{ aspectRatio: '1312 / 1199' }}
    />
  );
}
