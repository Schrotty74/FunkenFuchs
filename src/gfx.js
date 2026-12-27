/* ===== Grafikstufen und Effekte auf dem Grafikchip (WebGL 2; auf Apple-Geräten läuft das über Metal) ===== */
const Gfx = (() => {
  const LEVEL = {
    niedrig: { name: 'Niedrig', info: 'Für ältere Geräte und lange Akkulaufzeit. Geringe Auflösung, wenige Teilchen.', dpr: 1, px: 1.2e6, tex: 1, bg: .6, motes: .35, parts: 110, mul: .5, gl: 0, fx: 0 },
    mittel: { name: 'Mittel', info: 'Scharfes Bild mit den normalen Effekten.', dpr: 1.5, px: 2.6e6, tex: 1.5, bg: .8, motes: .7, parts: 260, mul: .8, gl: 0, fx: 0 },
    hoch: { name: 'Hoch', info: 'Volle Schärfe, dazu Leuchten und Farbstimmung vom Grafikchip.', dpr: 2, px: 5e6, tex: 2, bg: 1, motes: 1, parts: 460, mul: 1, gl: 1, fx: 0 },
    ultra: { name: 'Ultra', info: 'Alles an: Lichtstrahlen, Hitzeflimmern, Wasserwellen, Tiere und Sternschnuppen, Vordergrund, doppelt so viele Teilchen.', dpr: 3, px: 8.5e6, tex: 2.5, bg: 1.5, motes: 2, parts: 1000, mul: 1.9, gl: 2, fx: 1 }
  };
  const ORDER = Object.keys(LEVEL);
  /* je Welt: Schwelle und Stärke des Leuchtens, Flimmern, Lichtquelle (x, y von oben), Strahlenstärke, Farbton */
  const MOOD = {
    dschungel: [.8, .5, 0, .72, .1, .5, [1.02, 1.02, .97]], hoehle: [.55, .9, 0, .5, .4, .25, [1, 1, 1.05]], wueste: [.84, .45, .5, .62, .4, .4, [1.04, 1, .96]], eis: [.9, .4, 0, .7, .15, .25, [.98, 1, 1.04]], vulkan: [.6, .85, 1, .6, .3, .5, [1.05, 1, .97]],
    riff: [.8, .5, 2, .5, 0, .6, [.98, 1.02, 1.03]], wolken: [.985, .1, 0, .68, .2, .1, [1, 1, 1]], zucker: [.97, .14, 0, .5, .1, .08, [1, .985, .995]], spuk: [.6, .8, 0, .62, .3, .5, [1.02, 1, 1.03]], stern: [.6, .85, 0, .63, .37, .35, [1, 1, 1.05]], schatz: [.68, .7, 0, .5, .3, .3, [1.03, 1.01, .97]]
  };
  let gl = null, cv = null, prog = {}, scene, a, b, w = 0, h = 0, failed = false, chip = '';
  const VS = `#version 300 es
  in vec2 p; out vec2 v; void main(){ v=p*.5+.5; gl_Position=vec4(p,0.,1.); }`, HEAD = `#version 300 es
  precision highp float; in vec2 v; out vec4 o; uniform sampler2D s; `;
  const FS = {
    bright: HEAD + `uniform float th; uniform vec2 px; void main(){ vec3 c=vec3(0.); for(int i=0;i<4;i++){ vec2 d=vec2(float(i%2)*2.-1.,float(i/2)*2.-1.); c+=texture(s,v+d*px).rgb; } c*=.25; float m=max(c.r,max(c.g,c.b)); o=vec4(c*smoothstep(th,1.,m),1.); }`,
    blur: HEAD + `uniform vec2 d; void main(){ vec3 c=texture(s,v).rgb*.2270; c+=(texture(s,v+d*1.3846).rgb+texture(s,v-d*1.3846).rgb)*.3162; c+=(texture(s,v+d*3.2308).rgb+texture(s,v-d*3.2308).rgb)*.0703; o=vec4(c,1.); }`,
    mix: HEAD + `uniform sampler2D g; uniform float t,st,warp,ray,hit,ultra,asp; uniform vec2 sun; uniform vec3 tint; 
    void main(){ vec2 u=v;
      if(warp>1.5){ u.x+=sin(v.y*22.+t*1.7)*.0016+sin(v.y*51.-t*2.3)*.0007; u.y+=sin(v.x*17.+t*1.3)*.0016; }
      else if(warp>0.){ float k=warp*smoothstep(.62,.0,v.y); u.x+=(sin(v.y*95.-t*5.)+sin(v.y*47.-t*3.1+v.x*9.))*.0011*k; }
      vec3 c=texture(s,u).rgb;
      if(hit>.01){ vec2 q=(v-.5)*hit*.012; c.r=texture(s,u+q).r; c.b=texture(s,u-q).b; }
      vec3 bl=texture(g,u).rgb; c+=bl*st*(1.-c*.55);
      if(ray>0.){ vec2 d=(sun-v)/20.; vec2 q=v; float e=1.; vec3 r=vec3(0.); float n=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453); q+=d*n; for(int i=0;i<18;i++){ q+=d; r+=texture(g,q).rgb*e; e*=.92; } c+=r*ray*.075*(1.-c*.6); }
      if(ultra>.5&&warp>1.5){ vec2 q=vec2(v.x*asp,v.y)*7.; float k=0.; for(int i=0;i<3;i++){ float f=float(i); q+=vec2(sin(q.y*1.3+t*.7+f*2.),cos(q.x*1.2-t*.6+f)); k+=abs(sin(q.x+q.y*.6+f)); } c+=vec3(.5,.9,1.)*pow(max(0.,1.-k/3.*1.15),3.)*.55*smoothstep(0.,1.,v.y); }
      c*=tint; float l=dot(c,vec3(.299,.587,.114)); c=mix(vec3(l),c,1.09); c=mix(c,c*c*(3.-2.*c),.16);
      o=vec4(c,1.); }`
  };
  function make(f) { const p = gl.createProgram(); for (const [k, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, f]]) { const s = gl.createShader(k); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s); } gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const q = gl.getActiveUniform(p, i).name; u[q] = gl.getUniformLocation(p, q); } return { p, u }; }
  const tex = () => { const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); for (const [k, q] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, q); return x; };
  const target = () => { const x = tex(); return { x, f: gl.createFramebuffer() }; };
  function init(canvas) {
    if (gl || failed) return !!gl; cv = canvas;
    try {
      gl = cv.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' }); if (!gl) throw Error('kein WebGL 2');
      for (const k in FS) prog[k] = make(FS[k]);
      const q = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, q); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      scene = tex(); a = target(); b = target(); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); w = h = 0;
      const d = gl.getExtension('WEBGL_debug_renderer_info'); chip = String(gl.getParameter(d ? d.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
      cv.addEventListener('webglcontextlost', e => { e.preventDefault(); gl = null; failed = true; });
    } catch { gl = null; failed = true; }
    return !!gl;
  }
  function present(src, id, t, lv, hit) {
    if (!gl || gl.isContextLost()) return false;
    if (cv.width !== src.width || cv.height !== src.height || !w) { cv.width = src.width; cv.height = src.height; w = Math.max(1, src.width >> 2); h = Math.max(1, src.height >> 2); if (Math.max(w, h) > 480) { const k = 480 / Math.max(w, h); w = Math.round(w * k); h = Math.round(h * k); } for (const q of [a, b]) { gl.bindTexture(gl.TEXTURE_2D, q.x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.bindFramebuffer(gl.FRAMEBUFFER, q.f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, q.x, 0); } }
    const [th, st, warp, sx, sy, ray, tint] = MOOD[id], ultra = lv > 1, pass = (P, f, x) => { gl.useProgram(P.p); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.viewport(0, 0, f ? w : cv.width, f ? h : cv.height); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, x); gl.uniform1i(P.u.s, 0); }, tri = () => gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, scene); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    pass(prog.bright, a.f, scene); gl.uniform1f(prog.bright.u.th, th); gl.uniform2f(prog.bright.u.px, 1 / cv.width, 1 / cv.height); tri();
    for (let i = 0; i < (ultra ? 4 : 2); i++) { const k = 1 + i * 1.1; pass(prog.blur, b.f, a.x); gl.uniform2f(prog.blur.u.d, k / w, 0); tri(); pass(prog.blur, a.f, b.x); gl.uniform2f(prog.blur.u.d, 0, k / h); tri(); }
    const P = prog.mix, u = P.u; pass(P, null, scene); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, a.x); gl.uniform1i(u.g, 1);
    gl.uniform1f(u.t, t / 60); gl.uniform1f(u.st, st * (ultra ? 1.15 : .8)); gl.uniform1f(u.warp, ultra ? warp : 0); gl.uniform1f(u.ray, ultra ? ray : 0); gl.uniform1f(u.hit, ultra ? hit : 0); gl.uniform1f(u.ultra, ultra ? 1 : 0); gl.uniform1f(u.asp, cv.width / cv.height); gl.uniform2f(u.sun, sx, 1 - sy); gl.uniform3f(u.tint, ...tint); tri();
    return true;
  }
  return { LEVEL, ORDER, init, present, get chip() { return chip; }, get ok() { return !!gl; } };
})();
