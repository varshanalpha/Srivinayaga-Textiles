import { useEffect, useRef, useState } from 'react';

interface FabricLayerCanvasProps {
  imageSrc: string;
  maskSrc: string;
  alt: string;
  width: number;
  height: number;
  className?: string;
  /** Phase offset so adjacent cards never move synchronously */
  phaseOffset?: number;
  /** Wave speed multiplier */
  speed?: number;
  /** Subtle UV displacement strength (keep small to preserve crisp zari patterns) */
  amplitude?: number;
  /** Subtle silk sheen highlight strength */
  sheenStrength?: number;
  /** Tint for warm light gliding across fabric crests */
  shimmerColor?: [number, number, number];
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

const FRAGMENT_SHADER_SRC = `
  precision mediump float;

  uniform sampler2D u_image;
  uniform sampler2D u_mask;
  uniform float u_time;
  uniform float u_amplitude;
  uniform float u_sheen;
  uniform vec3 u_shimmerColor;

  varying vec2 v_uv;

  void main() {
    float mask = texture2D(u_mask, v_uv).r;

    if (mask < 0.004) {
      gl_FragColor = texture2D(u_image, v_uv);
      return;
    }

    float t = u_time;
    float p1 = v_uv.x * 6.8 + v_uv.y * 5.2 - t * 1.45;
    float p2 = v_uv.x * 10.6 - v_uv.y * 6.0 - t * 1.02;
    float p3 = v_uv.x * 4.2 + v_uv.y * 8.4 - t * 1.85;

    float waveX = sin(p1) * 0.56 + sin(p2 + 1.1) * 0.28 + cos(p3 + 0.5) * 0.16;
    float waveY = cos(p1 * 0.9 + 0.4) * 0.46 + sin(p2 * 1.05 + 2.0) * 0.34 + sin(p3 * 0.8) * 0.20;

    float bottomGuard = smoothstep(1.0, 0.92, v_uv.y);
    vec2 offset = vec2(
      waveX * u_amplitude * mask,
      waveY * u_amplitude * 0.45 * mask * bottomGuard
    );

    vec2 sampleUv = clamp(v_uv + offset, vec2(0.001), vec2(0.999));
    float srcMask = texture2D(u_mask, sampleUv).r;
    vec2 finalUv = mix(v_uv, sampleUv, smoothstep(0.0, 0.18, srcMask));

    vec4 color = texture2D(u_image, finalUv);

    // Whisper-subtle anisotropic silk & gold-zari shimmer riding wave crests
    float crest = smoothstep(0.18, 0.96, waveX) * mask;
    float lum = dot(color.rgb, vec3(0.299, 0.587, 0.114));
    float sheen = crest * u_sheen * (0.55 + 0.85 * smoothstep(0.26, 0.72, lum));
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
  speed = 1,
  amplitude = 0.0032,
  sheenStrength = 0.036,
  shimmerColor = [1.0, 0.88, 0.62],
}: FabricLayerCanvasProps) {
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
    const uAmplitude = gl.getUniformLocation(program, 'u_amplitude');
    const uSheen = gl.getUniformLocation(program, 'u_sheen');
    const uShimmer = gl.getUniformLocation(program, 'u_shimmerColor');

    const img = new Image();
    const maskImg = new Image();
    let disposed = false;
    let rafId = 0;
    let loaded = 0;
    let hidden = document.hidden;
    let inView = true;

    const createTex = (unit: number, source: HTMLImageElement, isMask = false) => {
      const tex = gl.createTexture();
      gl.activeTexture(unit === 0 ? gl.TEXTURE0 : gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      if (isMask) {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, gl.LUMINANCE, gl.UNSIGNED_BYTE, source);
      } else {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
      }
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
      const elapsed = ((now - startTime) * 0.001 * speed) + phaseOffset;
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

      // Crisp native resolution capped at 920px wide for silky multi-canvas 60 FPS
      const scale = Math.min(1, 920 / img.naturalWidth);
      canvas.width = Math.round(img.naturalWidth * scale);
      canvas.height = Math.round(img.naturalHeight * scale);

      imageTex = createTex(0, img, false);
      maskTex = createTex(1, maskImg, true);
      gl.uniform1i(uImage, 0);
      gl.uniform1i(uMask, 1);
      gl.uniform1f(uAmplitude, amplitude);
      gl.uniform1f(uSheen, sheenStrength);
      gl.uniform3fv(uShimmer, shimmerColor);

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
  }, [imageSrc, maskSrc, phaseOffset, speed, amplitude, sheenStrength, shimmerColor]);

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
