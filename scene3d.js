/**
 * APK INDUSTRIES — High-Contrast Luxury WebGL Backdrop
 * Inspired by Image 1 (pitch-black top -> deep steel/sapphire blue -> misty slate horizon)
 * transitioning smoothly on scroll into Image 6 (velvet black with crisp fine star-dust).
 * Zero wireframe shapes, zero cubes, zero external libraries.
 */
(function () {
  "use strict";

  const canvas = document.getElementById("world-canvas");
  if (!canvas) return;

  const prefersReducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const state = {
    mode: "horizon",
    scrollTarget: 0,
    scrollSmooth: 0,
    mouseX: 0,
    mouseY: 0,
    mxSmooth: 0,
    mySmooth: 0,
    time: 0,
  };

  window.APKWorld = {
    setMode(mode) {
      if (mode === "horizon" || mode === "silk" || mode === "caustics") {
        state.mode = mode;
      }
    },
  };

  function updateScroll() {
    const maxS = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    state.scrollTarget = Math.min(1, Math.max(0, window.scrollY / maxS));
  }
  window.addEventListener("scroll", updateScroll, { passive: true });
  window.addEventListener(
    "mousemove",
    (e) => {
      state.mouseX = e.clientX / Math.max(1, window.innerWidth) - 0.5;
      state.mouseY = 0.5 - e.clientY / Math.max(1, window.innerHeight);
    },
    { passive: true }
  );

  const gl = canvas.getContext("webgl", { antialias: true, alpha: false, powerPreference: "high-performance" });
  if (!gl) {
    canvas.style.background = "linear-gradient(180deg, #000000 0%, #050b16 38%, #1e3b5c 72%, #7d96b0 100%)";
    return;
  }

  const VS = `
    attribute vec2 aPos;
    varying vec2 vUv;
    void main() {
      vUv = aPos * 0.5 + 0.5;
      gl_Position = vec4(aPos, 0.0, 1.0);
    }
  `;

  const FS = `
    precision highp float;
    varying vec2 vUv;
    uniform vec2 uRes;
    uniform float uTime;
    uniform float uScroll;
    uniform vec2 uMouse;
    uniform int uMode;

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
      for (int i = 0; i < 4; i++) {
        v += a * noise(p);
        p = p * 2.04 + vec2(3.1, 7.4);
        a *= 0.5;
      }
      return v;
    }

    // Subtle crisp star-dust layer matching Image 6
    float dustLayer(vec2 uv, float scale, float drift) {
      vec2 gv = uv * scale + vec2(drift * 0.04, drift * 0.14);
      vec2 id = floor(gv);
      vec2 f  = fract(gv) - 0.5;
      float rnd = hash(id);
      if (rnd < 0.90) return 0.0;
      vec2 offset = vec2(hash(id + 1.3) - 0.5, hash(id + 4.7) - 0.5) * 0.6;
      float d = length(f - offset);
      float twinkle = 0.65 + 0.35 * sin(uTime * 1.4 + rnd * 40.0);
      return smoothstep(0.095, 0.015, d) * twinkle;
    }

    void main() {
      vec2 uv = vUv;
      float aspect = uRes.x / max(1.0, uRes.y);
      vec2 p = (uv - 0.5) * vec2(aspect, 1.0);

      vec3 pitchBlack  = vec3(0.002, 0.004, 0.008);  // #000102 pure luxury black
      vec3 deepNavy    = vec3(0.025, 0.068, 0.135);  // #061122
      vec3 steelBlue   = vec3(0.118, 0.258, 0.420);  // #1E426B (Image 1 mid-tone)
      vec3 mistSlate   = vec3(0.455, 0.560, 0.665);  // #748FAA (Image 1 bright horizon)
      vec3 electricBlu = vec3(0.145, 0.388, 0.922);  // #2563EB
      vec3 iceWhite    = vec3(0.950, 0.970, 0.995);  // #F2F7FE

      // Image 1 iconic hero contrast: pitch black top -> steel blue -> misty silver-blue bottom
      float heroWeight = 1.0 - smoothstep(0.02, 0.26, uScroll);
      float cloudWave = (fbm(vec2(uv.x * 2.2 + uTime * 0.025, uv.y * 1.8)) - 0.5) * 0.06;
      float gradY = clamp(1.0 - uv.y + cloudWave + uMouse.y * 0.03, 0.0, 1.0);

      vec3 heroCol = pitchBlack;
      heroCol = mix(heroCol, deepNavy,  smoothstep(0.32, 0.58, gradY));
      heroCol = mix(heroCol, steelBlue, smoothstep(0.50, 0.78, gradY));
      heroCol = mix(heroCol, mistSlate, smoothstep(0.72, 1.02, gradY));
      // Subtle center studio backlight lifting behind the hero centerpiece
      float centerLift = exp(-length((uv - vec2(0.5 + uMouse.x * 0.05, 0.22)) * vec2(1.4, 2.2)) * 1.65);
      heroCol += iceWhite * centerLift * 0.11;

      // Deep luxury editorial background below the hero (velvet black + faint sapphire sheen)
      vec3 bodyCol = pitchBlack;
      if (uMode == 1) {
        // Liquid Silk variation
        float w = fbm(p * 1.45 + vec2(uTime * 0.06, uScroll * 1.1) + uMouse * 0.08);
        float ridge = smoothstep(0.45, 0.92, w);
        bodyCol = mix(pitchBlack, deepNavy * 1.25, ridge * 0.7);
        bodyCol += electricBlu * pow(ridge, 3.0) * 0.22;
      } else if (uMode == 2) {
        // Architectural Glass Curtain variation
        float band = pow(smoothstep(0.85, 0.0, abs(sin(p.x * 3.1 + sin(p.y * 1.2 + uTime * 0.14) * 0.35))), 4.0);
        bodyCol = mix(pitchBlack, deepNavy, smoothstep(0.0, 1.0, 1.0 - uv.y) * 0.38);
        bodyCol += mix(steelBlue, electricBlu, 0.5) * band * 0.18;
      } else {
        // Clean Horizon default: ultra-minimal obsidian with subtle ambient blue glow
        float breath = 0.88 + 0.12 * sin(uTime * 0.55);
        float halo = exp(-length(p - vec2(0.0 + uMouse.x * 0.18, -0.35 + sin(uScroll * 6.0) * 0.2)) * 1.6);
        bodyCol += deepNavy * halo * 0.65 * breath;
      }

      // Fine drifting dust field (prominent below hero, echoing Image 6)
      float dustA = dustLayer(uv * vec2(aspect, 1.0), 18.0, uTime * 0.22 + uScroll * 6.0);
      float dustB = dustLayer(uv * vec2(aspect, 1.0) + 1.7, 32.0, uTime * 0.12 + uScroll * 9.0);
      float dustStrength = (dustA * 0.42 + dustB * 0.28) * (1.0 - heroWeight * 0.72);
      bodyCol += mix(iceWhite, vec3(0.55, 0.78, 1.0), 0.35) * dustStrength;

      vec3 col = mix(bodyCol, heroCol, heroWeight);

      // Gentle film grain to prevent gradient banding
      float g = (hash(uv * uRes + fract(uTime * 2.13)) - 0.5) * 0.014;
      gl_FragColor = vec4(max(vec3(0.0), col + g), 1.0);
    }
  `;

  function compile(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      console.error("Shader error:", gl.getShaderInfoLog(s));
      return null;
    }
    return s;
  }

  const vs = compile(gl.VERTEX_SHADER, VS);
  const fs = compile(gl.FRAGMENT_SHADER, FS);
  if (!vs || !fs) return;
  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(prog, "aPos");
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  const uRes = gl.getUniformLocation(prog, "uRes");
  const uTime = gl.getUniformLocation(prog, "uTime");
  const uScroll = gl.getUniformLocation(prog, "uScroll");
  const uMouse = gl.getUniformLocation(prog, "uMouse");
  const uMode = gl.getUniformLocation(prog, "uMode");

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    canvas.width = Math.round(window.innerWidth * dpr);
    canvas.height = Math.round(window.innerHeight * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
  }
  window.addEventListener("resize", resize);
  resize();
  updateScroll();

  function render() {
    state.time += prefersReducedMotion ? 0.002 : 0.016;
    state.scrollSmooth += (state.scrollTarget - state.scrollSmooth) * 0.07;
    state.mxSmooth += (state.mouseX - state.mxSmooth) * 0.05;
    state.mySmooth += (state.mouseY - state.mySmooth) * 0.05;

    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.uniform1f(uTime, state.time);
    gl.uniform1f(uScroll, state.scrollSmooth);
    gl.uniform2f(uMouse, state.mxSmooth, state.mySmooth);
    gl.uniform1i(uMode, state.mode === "horizon" ? 0 : state.mode === "silk" ? 1 : 2);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    requestAnimationFrame(render);
  }

  requestAnimationFrame(render);
})();
