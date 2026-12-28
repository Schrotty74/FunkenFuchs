/* ===== Grafikstufen und Effekte auf dem Grafikchip (WebGL 2; auf Apple-Geräten läuft das über Metal) ===== */
const Gfx = (() => {
  const LEVEL = {
    niedrig: { dpr: 1, px: 1.2e6, tex: 1, bg: .6, motes: .35, parts: 110, mul: .5, gl: 0, fx: 0 },
    mittel: { dpr: 1.5, px: 2.6e6, tex: 1.5, bg: .8, motes: .7, parts: 260, mul: .8, gl: 0, fx: 0 },
    hoch: { dpr: 2, px: 5e6, tex: 2, bg: 1, motes: 1, parts: 460, mul: 1, gl: 1, fx: 0 },
    ultra: { dpr: 3, px: 8.5e6, tex: 2.5, bg: 1.5, motes: 2, parts: 1000, mul: 1.9, gl: 2, fx: 1 }
  };
  const ORDER = Object.keys(LEVEL), RES = { 720: 1280 * 720, 1080: 1920 * 1080, 2160: 3840 * 2160 }; /* Pixelzahl je wählbarer Auflösung */
  /* je Welt: Schwelle und Stärke des Leuchtens, Flimmern, Lichtquelle (x, y von oben), Strahlenstärke, Farbton */
  const MOOD = {
    dschungel: [.8, .5, 0, .72, .1, .5, [1.02, 1.02, .97]], hoehle: [.55, .9, 0, .5, .4, .25, [1, 1, 1.05]], wueste: [.84, .45, .5, .62, .4, .4, [1.04, 1, .96]], eis: [.9, .4, 0, .7, .15, .25, [.98, 1, 1.04]], vulkan: [.6, .85, 1, .6, .3, .5, [1.05, 1, .97]],
    riff: [.8, .5, 2, .5, 0, .6, [.98, 1.02, 1.03]], wolken: [.985, .1, 0, .68, .2, .1, [1, 1, 1]], zucker: [.97, .14, 0, .5, .1, .08, [1, .985, .995]], spuk: [.6, .8, 0, .62, .3, .5, [1.02, 1, 1.03]], stern: [.6, .85, 0, .63, .37, .35, [1, 1, 1.05]], schatz: [.68, .7, 0, .5, .3, .3, [1.03, 1.01, .97]]
  };
  /* Safari (und jeder Browser auf dem iPhone) kopiert eine große Zeichenfläche nur sehr langsam zu WebGL. Dort bleibt das
     Spielbild direkt sichtbar, WebGL bekommt nur eine kleine Kopie und legt das Licht als durchsichtige Ebene darüber. */
  const overlay = /AppleWebKit/.test(navigator.userAgent) && !/Chrom(e|ium)\//.test(navigator.userAgent), pic = () => { const c = document.createElement('canvas'); return { c, g: c.getContext('2d', { alpha: false }) }; }, small = overlay && pic(), still = overlay && pic();
  let gl = null, cv = null, prog = {}, scene, a, b, w = 0, h = 0, failed = false, chip = '';
  const VS = `#version 300 es
  in vec2 p; out vec2 v; void main(){ v=p*.5+.5; gl_Position=vec4(p,0.,1.); }`, HEAD = `#version 300 es
  precision highp float; in vec2 v; out vec4 o; uniform sampler2D s; `;
  const LIGHT = `if(ray>0.){ vec2 d=(sun-v)/20.; vec2 q=v; float e=1.; vec3 r=vec3(0.); float n=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453); q+=d*n; for(int i=0;i<18;i++){ q+=d; r+=texture(g,q).rgb*e; e*=.92; } c+=r*ray*.075*(1.-c*.6); }
      if(ultra>.5&&warp>1.5){ vec2 q=vec2(v.x*asp,v.y)*7.; float k=0.; for(int i=0;i<3;i++){ float f=float(i); q+=vec2(sin(q.y*1.3+t*.7+f*2.),cos(q.x*1.2-t*.6+f)); k+=abs(sin(q.x+q.y*.6+f)); } c+=vec3(.5,.9,1.)*pow(max(0.,1.-k/3.*1.15),3.)*.55*smoothstep(0.,1.,v.y); }
`;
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
      ${LIGHT}      c*=tint; float l=dot(c,vec3(.299,.587,.114)); c=mix(vec3(l),c,1.09); c=mix(c,c*c*(3.-2.*c),.16);
      o=vec4(c,1.); }`,
    over: HEAD + `uniform sampler2D g; uniform float t,st,warp,ray,ultra,asp; uniform vec2 sun; uniform vec3 tint;
    void main(){ vec3 b=texture(s,v).rgb,c=b; c+=texture(g,v).rgb*st*(1.-c*.55);
      ${LIGHT}
      c=min(b+(c-b)*tint,1.); vec3 k=(c-b)/max(1.-b,.35); float m=clamp(max(k.r,max(k.g,k.b)),0.,1.);
      o=vec4(clamp(c-b*(1.-m),0.,m),m); }` /* Deckkraft so klein, dass über dem Spielbild b gerade c entsteht. Ab .65 Helligkeit etwas weniger Licht, sonst wird die kleine Kopie sichtbar. Kein Farbwert über m, sonst läuft er in Safari über */
  };
  function make(f) { const p = gl.createProgram(); for (const [k, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, f]]) { const s = gl.createShader(k); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s); } gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const q = gl.getActiveUniform(p, i).name; u[q] = gl.getUniformLocation(p, q); } return { p, u }; }
  const tex = () => { const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); for (const [k, q] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, q); return x; };
  const target = () => { const x = tex(); return { x, f: gl.createFramebuffer() }; };
  function init(canvas) {
    if (gl || failed) return !!gl; cv = canvas;
    try {
      gl = cv.getContext('webgl2', { alpha: overlay, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' }); if (!gl) throw Error('kein WebGL 2');
      for (const k in FS) prog[k] = make(FS[k]);
      const q = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, q); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      scene = tex(); a = target(); b = target(); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); w = h = 0;
      const d = gl.getExtension('WEBGL_debug_renderer_info'); chip = String(gl.getParameter(d ? d.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
      cv.addEventListener('webglcontextlost', e => { e.preventDefault(); gl = null; failed = true; });
    } catch { gl = null; failed = true; }
    return !!gl;
  }
  /* Ersatz für Flimmern und Farbton aus dem Shader, direkt auf dem Spielbild */
  function grade(src, t, warp, tint) {
    const W = src.width, H = src.height, g = src.getContext('2d'), max = Math.max(...tint); g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
    if (warp) {
      const c = still.c; if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } still.g.drawImage(src, 0, 0);
      for (let y = warp > 1.5 ? 0 : Math.floor(H * .38 / 4) * 4; y < H; y += 4) { const v = 1 - (y + 2) / H, k = 1 - v / .62, d = warp > 1.5 ? Math.sin(v * 22 + t * 1.7) * .0016 + Math.sin(v * 51 - t * 2.3) * .0007 : (Math.sin(v * 95 - t * 5) + Math.sin(v * 47 - t * 3.1)) * .0011 * warp * Math.max(0, k * k * (3 - 2 * k)); g.drawImage(c, 0, y, W, 4, -d * W, y, W, 4); }
    }
    g.globalCompositeOperation = 'multiply'; g.fillStyle = `rgb(${tint.map(v => Math.round(v / max * 255))})`; g.fillRect(0, 0, W, H); g.restore();
  }
  function present(src, id, t, lv, hit) {
    if (!gl || gl.isContextLost()) return false;
    const W = overlay ? src.width >> 1 : src.width, H = overlay ? src.height >> 1 : src.height;
    if (cv.width !== W || cv.height !== H || !w) { cv.width = W; cv.height = H; w = Math.max(1, src.width >> 2); h = Math.max(1, src.height >> 2); if (Math.max(w, h) > 480) { const k = 480 / Math.max(w, h); w = Math.round(w * k); h = Math.round(h * k); } for (const q of [a, b]) { gl.bindTexture(gl.TEXTURE_2D, q.x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.bindFramebuffer(gl.FRAMEBUFFER, q.f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, q.x, 0); } if (overlay) { small.c.width = w; small.c.height = h; } }
    if (overlay) small.g.drawImage(src, 0, 0, w, h);
    const [th, st, warp, sx, sy, ray, tint] = MOOD[id] || Art.TH[id].mood, ultra = lv > 1, pass = (P, f, x) => { gl.useProgram(P.p); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.viewport(0, 0, f ? w : cv.width, f ? h : cv.height); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, x); gl.uniform1i(P.u.s, 0); }, tri = () => gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, scene); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, overlay ? small.c : src);
    pass(prog.bright, a.f, scene); gl.uniform1f(prog.bright.u.th, th); gl.uniform2f(prog.bright.u.px, 1 / cv.width, 1 / cv.height); tri();
    for (let i = 0; i < (ultra ? 4 : 2); i++) { const k = 1 + i * 1.1; pass(prog.blur, b.f, a.x); gl.uniform2f(prog.blur.u.d, k / w, 0); tri(); pass(prog.blur, a.f, b.x); gl.uniform2f(prog.blur.u.d, 0, k / h); tri(); }
    const P = overlay ? prog.over : prog.mix, u = P.u; pass(P, null, scene); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, a.x); gl.uniform1i(u.g, 1);
    gl.uniform1f(u.t, t / 60); gl.uniform1f(u.st, st * (ultra ? 1.15 : .8)); gl.uniform1f(u.warp, ultra ? warp : 0); gl.uniform1f(u.ray, ultra ? ray : 0); gl.uniform1f(u.hit, ultra ? hit : 0); gl.uniform1f(u.ultra, ultra ? 1 : 0); gl.uniform1f(u.asp, cv.width / cv.height); gl.uniform2f(u.sun, sx, 1 - sy); gl.uniform3f(u.tint, ...tint); tri();
    if (overlay) grade(src, t / 60, ultra ? warp : 0, tint);
    return true;
  }
  return { LEVEL, ORDER, RES, overlay, init, present, get chip() { return chip; }, get ok() { return !!gl; } };
})();
