/**
 * Felfel 3D Extruded Logo Engine
 * Builds a true 3D beveled sculpture directly from the exact Felfel angular logo geometry
 * with scroll-driven 360° turning, spring physics, pointer drag, and WebGL + Canvas2D fallback.
 */

(function (global) {
  'use strict';

  // --- Vector & Matrix Utilities ---
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function cross(a, b) {
    return [
      a[1] * b[2] - a[2] * b[1],
      a[2] * b[0] - a[0] * b[2],
      a[0] * b[1] - a[1] * b[0]
    ];
  }
  function len(a) { return Math.hypot(a[0], a[1], a[2]); }
  function normalize(a) {
    const l = len(a) || 1;
    return [a[0] / l, a[1] / l, a[2] / l];
  }

  function mat4Multiply(a, b) {
    const out = new Float32Array(16);
    for (let c = 0; c < 4; c++) {
      for (let r = 0; r < 4; r++) {
        out[c * 4 + r] =
          a[r] * b[c * 4] +
          a[4 + r] * b[c * 4 + 1] +
          a[8 + r] * b[c * 4 + 2] +
          a[12 + r] * b[c * 4 + 3];
      }
    }
    return out;
  }

  function mat4Perspective(fovRad, aspect, near, far) {
    const f = 1.0 / Math.tan(fovRad * 0.5);
    const nf = 1 / (near - far);
    return new Float32Array([
      f / aspect, 0, 0, 0,
      0, f, 0, 0,
      0, 0, (far + near) * nf, -1,
      0, 0, 2 * far * near * nf, 0
    ]);
  }

  function mat4Translate(x, y, z) {
    return new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]);
  }
  function mat4RotateX(r) {
    const c = Math.cos(r), s = Math.sin(r);
    return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]);
  }
  function mat4RotateY(r) {
    const c = Math.cos(r), s = Math.sin(r);
    return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]);
  }
  function mat4RotateZ(r) {
    const c = Math.cos(r), s = Math.sin(r);
    return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  }

  function transformPoint(m, p) {
    const w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15] || 1;
    return [
      (m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12]) / w,
      (m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]) / w,
      (m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]) / w
    ];
  }
  function transformVec(m, v) {
    return [
      m[0] * v[0] + m[4] * v[1] + m[8] * v[2],
      m[1] * v[0] + m[5] * v[1] + m[9] * v[2],
      m[2] * v[0] + m[6] * v[1] + m[10] * v[2]
    ];
  }

  // --- Concave 2D Polygon Ear-Clipping Triangulation ---
  function signedArea2D(poly) {
    let a = 0;
    for (let i = 0; i < poly.length; i++) {
      const p0 = poly[i], p1 = poly[(i + 1) % poly.length];
      a += p0[0] * p1[1] - p1[0] * p0[1];
    }
    return a * 0.5;
  }

  function pointInTri2D(p, a, b, c) {
    const s = (p1, p2, p3) => (p1[0] - p3[0]) * (p2[1] - p3[1]) - (p2[0] - p3[0]) * (p1[1] - p3[1]);
    const d1 = s(p, a, b), d2 = s(p, b, c), d3 = s(p, c, a);
    const hasNeg = (d1 < -1e-8) || (d2 < -1e-8) || (d3 < -1e-8);
    const hasPos = (d1 > 1e-8) || (d2 > 1e-8) || (d3 > 1e-8);
    return !(hasNeg && hasPos);
  }

  function earClip(poly) {
    const idx = poly.map((_, i) => i);
    const tris = [];
    let guard = 0;
    while (idx.length > 3 && guard < 300) {
      guard++;
      let clipped = false;
      const n = idx.length;
      for (let i = 0; i < n; i++) {
        const i0 = idx[(i - 1 + n) % n];
        const i1 = idx[i];
        const i2 = idx[(i + 1) % n];
        const a = poly[i0], b = poly[i1], c = poly[i2];
        const cr = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
        if (cr <= 1e-7) continue;
        let hasInside = false;
        for (let k = 0; k < n; k++) {
          const j = idx[k];
          if (j === i0 || j === i1 || j === i2) continue;
          if (pointInTri2D(poly[j], a, b, c)) {
            hasInside = true;
            break;
          }
        }
        if (!hasInside) {
          tris.push([i0, i1, i2]);
          idx.splice(i, 1);
          clipped = true;
          break;
        }
      }
      if (!clipped) break;
    }
    if (idx.length === 3) tris.push([idx[0], idx[1], idx[2]]);
    return tris;
  }

  // --- Safe Bevel Inset Along Inward Vertex Bisectors ---
  function computeInsetPolygon(poly, bevelDist) {
    const n = poly.length;
    const out = [];
    for (let i = 0; i < n; i++) {
      const prev = poly[(i - 1 + n) % n];
      const curr = poly[i];
      const next = poly[(i + 1) % n];

      const e1x = curr[0] - prev[0], e1y = curr[1] - prev[1];
      const e2x = next[0] - curr[0], e2y = next[1] - curr[1];
      const l1 = Math.hypot(e1x, e1y) || 1;
      const l2 = Math.hypot(e2x, e2y) || 1;

      // For CCW polygon, inward normal of edge (dx, dy) is (-dy, dx)
      const n1x = -e1y / l1, n1y = e1x / l1;
      const n2x = -e2y / l2, n2y = e2x / l2;

      let bx = n1x + n2x;
      let by = n1y + n2y;
      const bl = Math.hypot(bx, by);
      if (bl < 1e-4) {
        bx = n1x; by = n1y;
      } else {
        bx /= bl; by /= bl;
      }

      const cosHalf = Math.max(0.55, bx * n1x + by * n1y);
      const maxSafe = Math.min(l1, l2) * 0.22;
      const dist = Math.min(bevelDist / cosHalf, maxSafe, bevelDist * 1.45);
      out.push([curr[0] + bx * dist, curr[1] + by * dist]);
    }
    return out;
  }

  // --- Build Exact 3D Beveled Felfel Logo Mesh ---
  function buildFelfelLogo3DMesh() {
    // Exact pixel-traced logo vertices from photo-2.png
    const RED_PX = [
      [592, 328], [594, 384], [634, 364], [630, 410], [672, 392],
      [668, 428], [714, 418], [572, 538], [454, 610], [216, 502], [450, 492]
    ];
    const GREEN_PX = [
      [716, 178], [778, 258], [726, 332], [718, 406], [680, 414],
      [686, 376], [644, 392], [646, 346], [602, 368], [604, 324],
      [694, 298], [740, 254], [674, 220]
    ];

    const all = RED_PX.concat(GREEN_PX);
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const [x, y] of all) {
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
    const cx = (minX + maxX) * 0.5;
    const cy = (minY + maxY) * 0.5;
    const scaleFactor = 3.25 / Math.max(maxX - minX, maxY - minY);

    function toCCWWorld(pxPts) {
      const pts = pxPts.map(([x, y]) => [(x - cx) * scaleFactor, -(y - cy) * scaleFactor]);
      if (signedArea2D(pts) < 0) pts.reverse();
      return pts;
    }

    const faces = [];

    function pushTri(a, b, c, color, forceNormal) {
      let n = forceNormal;
      if (!n) {
        const cr = cross(sub(b, a), sub(c, a));
        const l = len(cr);
        if (l < 1e-7) return;
        n = [cr[0] / l, cr[1] / l, cr[2] / l];
      }
      faces.push({ a, b, c, normal: n, color });
    }

    function extrudeBeveledPiece(outer2D, faceCol, bevelCol, sideCol, innerZ, outerZ, bevelSize) {
      const inset2D = computeInsetPolygon(outer2D, bevelSize);
      const tris = earClip(inset2D);

      // 1. Front Cap (+outerZ, normal +Z)
      for (const [i0, i1, i2] of tris) {
        pushTri(
          [inset2D[i0][0], inset2D[i0][1], outerZ],
          [inset2D[i1][0], inset2D[i1][1], outerZ],
          [inset2D[i2][0], inset2D[i2][1], outerZ],
          faceCol,
          [0, 0, 1]
        );
      }

      // 2. Back Cap (-outerZ, normal -Z, reversed winding)
      for (const [i0, i1, i2] of tris) {
        pushTri(
          [inset2D[i0][0], inset2D[i0][1], -outerZ],
          [inset2D[i2][0], inset2D[i2][1], -outerZ],
          [inset2D[i1][0], inset2D[i1][1], -outerZ],
          faceCol,
          [0, 0, -1]
        );
      }

      const n = outer2D.length;
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        const o0 = outer2D[i], o1 = outer2D[j];
        const in0 = inset2D[i], in1 = inset2D[j];

        // Front bevel quad (o0 -> o1 -> in1 -> in0)
        const fo0 = [o0[0], o0[1], innerZ];
        const fo1 = [o1[0], o1[1], innerZ];
        const fi1 = [in1[0], in1[1], outerZ];
        const fi0 = [in0[0], in0[1], outerZ];
        pushTri(fo0, fo1, fi1, bevelCol);
        pushTri(fo0, fi1, fi0, bevelCol);

        // Side wall quad (+innerZ to -innerZ)
        const bo0 = [o0[0], o0[1], -innerZ];
        const bo1 = [o1[0], o1[1], -innerZ];
        const ex = o1[0] - o0[0], ey = o1[1] - o0[1];
        const el = Math.hypot(ex, ey) || 1;
        const sideNorm = [ey / el, -ex / el, 0]; // Outward normal for CCW edge
        pushTri(fo0, bo0, bo1, sideCol, sideNorm);
        pushTri(fo0, bo1, fo1, sideCol, sideNorm);

        // Back bevel quad (bo0 -> bi0 -> bi1 -> bo1)
        const bi0 = [in0[0], in0[1], -outerZ];
        const bi1 = [in1[0], in1[1], -outerZ];
        pushTri(bo0, bi0, bi1, bevelCol);
        pushTri(bo0, bi1, bo1, bevelCol);
      }
    }

    const redOuter = toCCWWorld(RED_PX);
    const greenOuter = toCCWWorld(GREEN_PX);

    // Sculpted 3D depth with crisp chamfered edges matching #F11B24 and #1B9E54
    extrudeBeveledPiece(
      redOuter,
      [0.95, 0.11, 0.14], // Front/Back: exact #F11B24
      [0.99, 0.24, 0.24], // Chamfer highlight catch
      [0.68, 0.06, 0.10], // Deep anodized crimson side wall
      0.16,
      0.22,
      0.022
    );

    extrudeBeveledPiece(
      greenOuter,
      [0.11, 0.62, 0.33], // Front/Back: exact #1B9E54
      [0.20, 0.74, 0.43], // Chamfer highlight catch
      [0.07, 0.42, 0.22], // Deep emerald side wall
      0.16,
      0.22,
      0.020
    );

    return faces;
  }

  // --- Main Controller Class ---
  class FelfelPepper3D {
    constructor(canvas, options = {}) {
      this.canvas = canvas;
      this.shadowEl = options.shadowEl || null;
      this.onTurnUpdate = options.onTurnUpdate || null;
      this.faces = buildFelfelLogo3DMesh();

      // Auto-turn + interactive drag state (zero scroll hijacking)
      this.autoTurn = options.autoTurn !== undefined ? options.autoTurn : true;
      this.autoTurnSpeed = options.autoTurnSpeed || 0.65;
      this.spinDir = 1;
      this.autoTurnBlend = 1;
      this.idleTimer = 0;
      this.wireframe = false;
      this.baseYaw = -0.18;
      this.basePitch = 0.08;
      this.targetScrollTurn = 0;
      this.scrollTurn = 0;
      this.autoTurnOffset = 0;
      this.dragYaw = 0;
      this.dragPitch = 0;
      this.velYaw = 0;
      this.velPitch = 0;
      this.pointerParallaxX = 0;
      this.pointerParallaxY = 0;
      this.isDragging = false;
      this.lastX = 0;
      this.lastY = 0;
      this.time = 0;
      this.lastTs = 0;
      this.rafId = null;
      this.theme = options.theme || 'light';

      this.gl = null;
      this.ctx2d = null;
      this.initRenderer();
      this.bindEvents();
      this.resize();
      this.start();
    }

    initRenderer() {
      let gl = null;
      try {
        gl = this.canvas.getContext('webgl', {
          alpha: true,
          antialias: true,
          premultipliedAlpha: false,
          powerPreference: 'high-performance'
        }) || this.canvas.getContext('experimental-webgl', { alpha: true, antialias: true });
      } catch (_) {
        gl = null;
      }

      if (gl) {
        this.gl = gl;
        this.setupWebGL();
      } else {
        this.ctx2d = this.canvas.getContext('2d');
      }
    }

    setupWebGL() {
      const gl = this.gl;
      const vsSource = `
        attribute vec3 aPosition;
        attribute vec3 aNormal;
        attribute vec3 aColor;
        uniform mat4 uProjection;
        uniform mat4 uModelView;
        varying vec3 vNormal;
        varying vec3 vColor;
        varying vec3 vViewPos;
        void main() {
          vec4 mvPos = uModelView * vec4(aPosition, 1.0);
          vViewPos = -mvPos.xyz;
          vNormal = normalize(mat3(uModelView) * aNormal);
          vColor = aColor;
          gl_Position = uProjection * mvPos;
        }
      `;

      const fsSource = `
        precision mediump float;
        varying vec3 vNormal;
        varying vec3 vColor;
        varying vec3 vViewPos;
        uniform float uDarkTheme;
        uniform float uWireOverlay;

        void main() {
          if (uWireOverlay > 0.5) {
            vec3 wireCol = mix(vec3(0.10, 0.10, 0.10), vec3(0.98, 0.96, 0.94), uDarkTheme);
            gl_FragColor = vec4(wireCol, 0.62);
            return;
          }

          vec3 N = normalize(vNormal);
          vec3 V = normalize(vViewPos);

          // Studio 3-point specular lighting for crisp 3D beveled edges
          vec3 L1 = normalize(vec3(0.55, 0.72, 0.85));  // Front-right key light
          vec3 L2 = normalize(vec3(-0.80, -0.20, 0.55)); // Soft left fill
          vec3 L3 = normalize(vec3(0.15, 0.80, -0.75));  // Rim highlight

          float d1 = max(dot(N, L1), 0.0);
          float d2 = max(dot(N, L2), 0.0);
          float d3 = max(dot(N, L3), 0.0);

          vec3 H1 = normalize(L1 + V);
          float spec = pow(max(dot(N, H1), 0.0), 42.0) * 0.45;
          float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.0) * (0.18 + 0.14 * uDarkTheme);

          float ambient = mix(0.42, 0.34, uDarkTheme);
          vec3 lit = vColor * (ambient + d1 * 0.66 + d2 * 0.22)
                   + vec3(1.0, 0.98, 0.96) * spec
                   + vec3(1.0, 0.90, 0.88) * (d3 * 0.18 + fresnel * 0.42);

          gl_FragColor = vec4(clamp(lit, 0.0, 1.0), 1.0);
        }
      `;

      const compile = (type, src) => {
        const s = gl.createShader(type);
        gl.shaderSource(s, src);
        gl.compileShader(s);
        return s;
      };

      const prog = gl.createProgram();
      gl.attachShader(prog, compile(gl.VERTEX_SHADER, vsSource));
      gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fsSource));
      gl.linkProgram(prog);
      gl.useProgram(prog);
      this.program = prog;

      const triCount = this.faces.length * 3;
      const positions = new Float32Array(triCount * 3);
      const normals = new Float32Array(triCount * 3);
      const colors = new Float32Array(triCount * 3);
      const wirePositions = new Float32Array(this.faces.length * 6 * 3);

      let pi = 0, wi = 0;
      for (const f of this.faces) {
        for (const v of [f.a, f.b, f.c]) {
          positions[pi] = v[0]; positions[pi + 1] = v[1]; positions[pi + 2] = v[2];
          normals[pi] = f.normal[0]; normals[pi + 1] = f.normal[1]; normals[pi + 2] = f.normal[2];
          colors[pi] = f.color[0]; colors[pi + 1] = f.color[1]; colors[pi + 2] = f.color[2];
          pi += 3;
        }
        for (const [e0, e1] of [[f.a, f.b], [f.b, f.c], [f.c, f.a]]) {
          wirePositions[wi++] = e0[0] * 1.003; wirePositions[wi++] = e0[1] * 1.003; wirePositions[wi++] = e0[2] * 1.006;
          wirePositions[wi++] = e1[0] * 1.003; wirePositions[wi++] = e1[1] * 1.003; wirePositions[wi++] = e1[2] * 1.006;
        }
      }

      this.triVertCount = triCount;
      this.wireVertCount = this.faces.length * 6;

      const makeBuf = (data) => {
        const buf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
        return buf;
      };
      this.posBuf = makeBuf(positions);
      this.normBuf = makeBuf(normals);
      this.colBuf = makeBuf(colors);
      this.wireBuf = makeBuf(wirePositions);

      this.locs = {
        aPosition: gl.getAttribLocation(prog, 'aPosition'),
        aNormal: gl.getAttribLocation(prog, 'aNormal'),
        aColor: gl.getAttribLocation(prog, 'aColor'),
        uProjection: gl.getUniformLocation(prog, 'uProjection'),
        uModelView: gl.getUniformLocation(prog, 'uModelView'),
        uDarkTheme: gl.getUniformLocation(prog, 'uDarkTheme'),
        uWireOverlay: gl.getUniformLocation(prog, 'uWireOverlay')
      };

      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LEQUAL);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.clearColor(0, 0, 0, 0);
    }

    bindEvents() {
      const c = this.canvas;
      c.style.cursor = 'grab';

      c.addEventListener('pointerdown', (e) => {
        this.isDragging = true;
        this.autoTurnBlend = 0;
        this.idleTimer = 0;
        this.velYaw = 0;
        this.velPitch = 0;
        this.lastX = e.clientX;
        this.lastY = e.clientY;
        c.setPointerCapture && c.setPointerCapture(e.pointerId);
        c.style.cursor = 'grabbing';
      });

      window.addEventListener('pointermove', (e) => {
        const rect = c.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          this.pointerParallaxX = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width - 0.5) * 2));
          this.pointerParallaxY = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height - 0.5) * 2));
        }
        if (!this.isDragging) return;
        const dx = e.clientX - this.lastX;
        const dy = e.clientY - this.lastY;
        this.lastX = e.clientX;
        this.lastY = e.clientY;
        this.velYaw = dx * 0.012;
        this.velPitch = dy * 0.010;
        if (Math.abs(dx) > 1.5) this.spinDir = dx > 0 ? 1 : -1;
        this.dragYaw += this.velYaw;
        this.dragPitch = Math.max(-0.9, Math.min(0.9, this.dragPitch + this.velPitch));
        this.idleTimer = 0;
      });

      const stopDrag = () => {
        if (!this.isDragging) return;
        this.isDragging = false;
        this.idleTimer = 0;
        c.style.cursor = 'grab';
      };
      window.addEventListener('pointerup', stopDrag);
      window.addEventListener('pointercancel', stopDrag);
      window.addEventListener('resize', () => this.resize());
    }

    // Directly drive the 3D turn angle from scroll position (radians)
    setScrollTurn(radians) {
      this.targetScrollTurn = radians;
    }

    setTheme(theme) { this.theme = theme; }

    toggleAutoTurn() {
      this.autoTurn = !this.autoTurn;
      return this.autoTurn;
    }

    toggleWireframe() {
      this.wireframe = !this.wireframe;
      return this.wireframe;
    }

    resetPose() {
      this.dragYaw = 0;
      this.dragPitch = 0;
      this.velYaw = 0;
      this.velPitch = 0;
      this.autoTurnOffset = 0;
    }

    resize() {
      const rect = this.canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(260, Math.round(rect.width * dpr));
      const h = Math.max(220, Math.round(rect.height * dpr));
      if (this.canvas.width !== w || this.canvas.height !== h) {
        this.canvas.width = w;
        this.canvas.height = h;
      }
      if (this.gl) this.gl.viewport(0, 0, w, h);
    }

    computeModelView() {
      const totalTurn = this.scrollTurn + this.autoTurnOffset + this.dragYaw;
      const idleFloat = Math.sin(this.time * 1.8) * 0.055;

      // Faithful manual orientation + smooth self-rotation (no sway/parallax tug)
      const yaw = this.baseYaw + totalTurn;
      const pitch = this.basePitch + this.dragPitch + Math.sin(totalTurn) * 0.08;
      const bankZ = Math.sin(totalTurn * 2.0) * 0.035;

      let mv = mat4Translate(0, idleFloat, -5.15);
      mv = mat4Multiply(mv, mat4RotateY(yaw));
      mv = mat4Multiply(mv, mat4RotateX(pitch));
      mv = mat4Multiply(mv, mat4RotateZ(bankZ));

      if (this.shadowEl) {
        const edgeRatio = Math.abs(Math.cos(yaw));
        const sx = 0.45 + edgeRatio * 0.58;
        const op = 0.18 + edgeRatio * 0.16 - idleFloat * 0.4;
        this.shadowEl.style.transform = `translateX(-50%) scaleX(${sx.toFixed(3)})`;
        this.shadowEl.style.opacity = Math.max(0.12, op).toFixed(3);
      }

      if (this.onTurnUpdate) {
        const deg = Math.round(((totalTurn * 180) / Math.PI) % 360);
        this.onTurnUpdate((deg + 360) % 360);
      }

      return mv;
    }

    renderWebGL(mv, proj) {
      const gl = this.gl;
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.useProgram(this.program);

      gl.uniformMatrix4fv(this.locs.uProjection, false, proj);
      gl.uniformMatrix4fv(this.locs.uModelView, false, mv);
      gl.uniform1f(this.locs.uDarkTheme, this.theme === 'dark' ? 1.0 : 0.0);
      gl.uniform1f(this.locs.uWireOverlay, 0.0);

      gl.bindBuffer(gl.ARRAY_BUFFER, this.posBuf);
      gl.enableVertexAttribArray(this.locs.aPosition);
      gl.vertexAttribPointer(this.locs.aPosition, 3, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, this.normBuf);
      gl.enableVertexAttribArray(this.locs.aNormal);
      gl.vertexAttribPointer(this.locs.aNormal, 3, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, this.colBuf);
      gl.enableVertexAttribArray(this.locs.aColor);
      gl.vertexAttribPointer(this.locs.aColor, 3, gl.FLOAT, false, 0, 0);

      gl.drawArrays(gl.TRIANGLES, 0, this.triVertCount);

      if (this.wireframe) {
        gl.uniform1f(this.locs.uWireOverlay, 1.0);
        gl.bindBuffer(gl.ARRAY_BUFFER, this.wireBuf);
        gl.vertexAttribPointer(this.locs.aPosition, 3, gl.FLOAT, false, 0, 0);
        gl.disableVertexAttribArray(this.locs.aNormal);
        gl.disableVertexAttribArray(this.locs.aColor);
        gl.drawArrays(gl.LINES, 0, this.wireVertCount);
      }
    }

    renderCanvas2D(mv, proj) {
      const ctx = this.ctx2d;
      const w = this.canvas.width, h = this.canvas.height;
      ctx.clearRect(0, 0, w, h);
      const mvp = mat4Multiply(proj, mv);
      const L1 = normalize([0.55, 0.72, 0.85]);
      const projected = [];

      for (const f of this.faces) {
        const pa = transformPoint(mvp, f.a);
        const pb = transformPoint(mvp, f.b);
        const pc = transformPoint(mvp, f.c);
        const n = normalize(transformVec(mv, f.normal));
        if (n[2] < -0.15 && !this.wireframe) continue;
        const lit = 0.38 + Math.max(0, dot(n, L1)) * 0.68;
        projected.push({
          z: (pa[2] + pb[2] + pc[2]) / 3,
          pts: [
            [(pa[0] * 0.5 + 0.5) * w, (1 - (pa[1] * 0.5 + 0.5)) * h],
            [(pb[0] * 0.5 + 0.5) * w, (1 - (pb[1] * 0.5 + 0.5)) * h],
            [(pc[0] * 0.5 + 0.5) * w, (1 - (pc[1] * 0.5 + 0.5)) * h]
          ],
          fill: `rgb(${Math.min(255, Math.round(f.color[0] * lit * 255))},${Math.min(255, Math.round(f.color[1] * lit * 255))},${Math.min(255, Math.round(f.color[2] * lit * 255))})`
        });
      }
      projected.sort((a, b) => b.z - a.z);
      for (const tri of projected) {
        ctx.beginPath();
        ctx.moveTo(tri.pts[0][0], tri.pts[0][1]);
        ctx.lineTo(tri.pts[1][0], tri.pts[1][1]);
        ctx.lineTo(tri.pts[2][0], tri.pts[2][1]);
        ctx.closePath();
        ctx.fillStyle = tri.fill;
        ctx.fill();
        ctx.strokeStyle = this.wireframe ? (this.theme === 'dark' ? 'rgba(255,255,255,0.55)' : 'rgba(20,20,20,0.45)') : tri.fill;
        ctx.lineWidth = this.wireframe ? 1.15 : 0.4;
        ctx.stroke();
      }
    }

    frame(ts) {
      if (!this.lastTs) this.lastTs = ts;
      const dt = Math.min(0.05, (ts - this.lastTs) / 1000);
      this.lastTs = ts;
      this.time += dt;

      // Smooth spring-damped scroll turn interpolation
      this.scrollTurn += (this.targetScrollTurn - this.scrollTurn) * (1 - Math.exp(-9.5 * dt));

      if (this.isDragging) {
        this.autoTurnBlend = 0;
        this.idleTimer = 0;
      } else {
        this.dragYaw += this.velYaw;
        this.dragPitch = Math.max(-0.9, Math.min(0.9, this.dragPitch + this.velPitch));
        this.velYaw *= Math.pow(0.08, dt);
        this.velPitch *= Math.pow(0.08, dt);

        this.idleTimer += dt;
        const settled = Math.abs(this.velYaw) < 0.002 && Math.abs(this.velPitch) < 0.002;
        if (this.autoTurn && this.idleTimer > 1.8 && settled) {
          this.autoTurnBlend = Math.min(1, this.autoTurnBlend + dt * 0.9);
          this.autoTurnOffset += dt * this.autoTurnSpeed * this.spinDir * this.autoTurnBlend;
        }
      }

      const aspect = this.canvas.width / (this.canvas.height || 1);
      const proj = mat4Perspective(0.58, aspect, 0.1, 30.0);
      const mv = this.computeModelView();

      if (this.gl) this.renderWebGL(mv, proj);
      else if (this.ctx2d) this.renderCanvas2D(mv, proj);

      this.rafId = requestAnimationFrame((t) => this.frame(t));
    }

    start() {
      if (!this.rafId) this.rafId = requestAnimationFrame((t) => this.frame(t));
    }
  }

  global.FelfelPepper3D = FelfelPepper3D;
})(window);
