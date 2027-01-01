// The American flag at the bottom of every page. It hangs still until you scroll down to it. Four jets
// come over the hills, one pulls up out of the formation for the ones who never came home, and the
// wind off the jets snaps the flag open. Turn it up flies them again and plays our track.
(function () {
  var root = document.querySelector(".glory");
  if (!root) return;
  var stage = root.querySelector(".glory-stage");
  var cloth = root.querySelector(".cloth");
  var fx = root.querySelector(".fx");
  var loud = root.querySelector("[data-loud]");
  var still = root.querySelector("[data-still]");
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var send = function (n) {
    if (typeof window.gtag === "function")
      window.gtag("event", n, { page_path: location.pathname });
  };

  // ---------------------------------------------------------------- the flag itself, to the official layout
  function drawFlag(h) {
    var w = Math.round(h * 1.9);
    var c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    var g = c.getContext("2d");
    var s = h / 13;
    for (var i = 0; i < 13; i++) {
      g.fillStyle = i % 2 ? "#ffffff" : "#b31942";
      g.fillRect(0, Math.round(i * s), w, Math.ceil(s) + 1);
    }
    var cw = h * 0.76,
      ch = s * 7;
    g.fillStyle = "#0a3161";
    g.fillRect(0, 0, cw, ch);
    g.fillStyle = "#ffffff";
    var r = h * 0.0308;
    for (var row = 0; row < 9; row++)
      for (var col = 0; col < (row % 2 ? 5 : 6); col++) {
        var x = h * 0.063 * (row % 2 ? 2 + col * 2 : 1 + col * 2);
        var y = h * 0.0538 * (row + 1);
        g.beginPath();
        for (var k = 0; k < 10; k++) {
          var a = -Math.PI / 2 + (k * Math.PI) / 5,
            q = k % 2 ? r * 0.382 : r;
          g[k ? "lineTo" : "moveTo"](x + Math.cos(a) * q, y + Math.sin(a) * q);
        }
        g.closePath();
        g.fill();
      }
    // stitched seams and hems
    g.strokeStyle = "rgba(0,0,0,.20)";
    g.lineWidth = Math.max(1, h / 700);
    for (i = 1; i < 13; i++) {
      g.beginPath();
      g.moveTo(i < 7 ? cw : 0, i * s);
      g.lineTo(w, i * s);
      g.stroke();
    }
    g.strokeRect(-2, -2, cw + 2, ch + 2);
    g.beginPath();
    for (i = 0; i < 3; i++) {
      g.moveTo(w - h * (0.012 + i * 0.012), 0);
      g.lineTo(w - h * (0.012 + i * 0.012), h);
    }
    g.stroke();
    g.fillStyle = "#e9e4da";
    g.fillRect(0, 0, h * 0.022, h);
    return c;
  }

  var VS = [
    "attribute vec2 a;",
    "uniform float t,wind,open,aspect,viewH,lift;uniform vec2 look;",
    "varying vec2 uv;varying vec3 n;varying float dz;varying vec3 wp;",
    "const float L=1.9;",
    "vec3 pos(vec2 p){",
    "  float u=p.x,v=p.y;",
    // the wind: long rolls first, then smaller ripples riding on them, slanting down from the top corner
    "  float d=u*1.0+(1.0-v)*.40;",
    "  float w=wind;",
    "  float env=pow(u,.72);",
    "  float slow=sin(t*.37)*.5+sin(t*.23+1.7)*.5;",
    "  float p1=d*8.1-t*4.6+slow*.7;",
    "  float p2=d*12.6-t*7.1+v*1.7+1.3;",
    "  float p3=d*22.-t*10.5-v*3.4;",
    "  float z=env*w*(.150*sin(p1)+.058*sin(p2)+.016*sin(p3));",
    "  z+=env*w*.03*sin(v*5.+t*1.9+u*3.);",
    "  float x=L*u*(1.-.085*w)+env*w*.030*cos(p1)*1.2;",
    "  float y=v-.5-u*u*(.13-.055*w)+env*w*(.026*sin(p1*.5+1.)+.012*cos(p2));",
    "  vec3 fly=vec3(x,y,z);",
    // hanging still, before the wind gets there
    "  float hx=u*.36+.03*sin(u*24.+v*2.)*u;",
    "  float hy=v-.5-u*(.20+.66*v);",
    "  float hz=.085*sin(u*27.+v*2.2+sin(t*.8)*.25)*smoothstep(0.,.12,u);",
    "  vec3 hang=vec3(hx,hy,hz);",
    "  float m=smoothstep(0.,1.,clamp(open*1.75-u*.75,0.,1.));",
    "  float snap=sin(m*3.14159)*.22*u;",
    "  vec3 r=mix(hang,fly,m);r.z+=snap;r.y+=snap*.35;",
    "  return r;",
    "}",
    "void main(){",
    "  vec3 p=pos(a);float e=.004;",
    "  vec3 du=pos(a+vec2(e,0.))-pos(a-vec2(e,0.));vec3 dv=pos(a+vec2(0.,e))-pos(a-vec2(0.,e));",
    "  n=normalize(cross(du,dv));uv=a;dz=p.z;",
    "  p.x-=.87;",
    "  float cy=cos(look.x),sy=sin(look.x),cx=cos(look.y),sx=sin(look.y);",
    "  p=vec3(p.x*cy+p.z*sy,p.y,-p.x*sy+p.z*cy);p=vec3(p.x,p.y*cx-p.z*sx,p.y*sx+p.z*cx);",
    "  n=vec3(n.x*cy+n.z*sy,n.y,-n.x*sy+n.z*cy);",
    "  wp=p;float k=3.4/(3.4-p.z);",
    "  gl_Position=vec4(p.x*k*2./(viewH*aspect),(p.y*k+lift)*2./viewH,-p.z*.2,1.);",
    "}",
  ].join("\n");
  var FS = [
    "precision highp float;",
    "uniform sampler2D tex;uniform float lit,beat,px;varying vec2 uv;varying vec3 n;varying float dz;varying vec3 wp;",
    "void main(){",
    "  vec3 c=texture2D(tex,vec2(uv.x,1.-uv.y)).rgb;c=pow(c,vec3(2.2));",
    "  vec3 N=normalize(n);if(N.z<0.)N=-N;",
    "  vec3 V=normalize(vec3(-wp.xy*.3,1.));",
    "  vec3 K=normalize(vec3(-.62,.42,.66));",
    "  vec3 B=normalize(vec3(.78,-.12,.34));",
    "  float key=max(dot(N,K),0.);",
    "  float back=pow(max(dot(N,B),0.),1.4);",
    "  float weave=.955+.045*sin(uv.x*1500.)*sin(uv.y*790.)*px;",
    "  float hol=smoothstep(-.20,.10,dz);",
    "  vec3 H=normalize(K+V);float sp=pow(max(dot(N,H),0.),26.)*.16;",
    "  float edge=pow(1.-max(dot(N,V),0.),2.2);",
    "  vec3 col=c*(.045+pow(key,1.25)*1.5*vec3(1.,.965,.91))*mix(.42,1.08,hol);",
    "  col+=c*back*vec3(1.,.50,.18)*(.95+beat*.6);",
    "  col+=sp*vec3(1.,.95,.88)*(.35+c);",
    "  col+=edge*vec3(1.,.46,.13)*.26*(1.+beat);",
    "  col*=weave*mix(.10,1.,lit);",
    "  col=col*(1.+col*.12)/(1.+col*.42);",
    "  gl_FragColor=vec4(pow(col,vec3(1./2.2)),1.);",
    "}",
  ].join("\n");
  // the pole and the brass ball on top
  var PV =
    "attribute vec2 a;uniform vec4 box;uniform float aspect,viewH,lift;uniform vec2 look;varying vec2 q;void main(){q=a*2.-1.;vec2 p=mix(box.xy,box.zw,a);p.x-=.87;p.x=p.x*cos(look.x);gl_Position=vec4(p.x*2./(viewH*aspect),(p.y+lift)*2./viewH,.1,1.);}";
  var PF =
    "precision highp float;varying vec2 q;uniform float ball,lit;void main(){if(ball>.5){float r=dot(q,q);if(r>1.)discard;vec3 n=vec3(q,sqrt(1.-r));float d=max(dot(n,normalize(vec3(-.55,.55,.62))),0.);float s=pow(d,22.);float o=pow(max(dot(n,normalize(vec3(.9,-.1,.3))),0.),2.);vec3 c=vec3(.62,.36,.08)*(.12+d)+s*vec3(1.,.9,.7)+o*vec3(.9,.38,.08);gl_FragColor=vec4(pow(c*mix(.12,1.,lit),vec3(.4545)),smoothstep(1.,.94,r));}else{float x=q.x;float d=pow(max(1.-abs(x+.38),0.),2.);float o=smoothstep(.35,1.,x);vec3 c=vec3(.03)+vec3(.60,.60,.58)*d+vec3(.85,.34,.06)*o*.8;gl_FragColor=vec4(pow(c*mix(.12,1.,lit),vec3(.4545))*smoothstep(-1.,-.72,q.y),smoothstep(-1.,-.85,q.y));}}";

  var gl = null,
    prog,
    pole,
    count,
    U = {},
    PU = {};
  function shader(type, src) {
    var s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS))
      throw new Error(gl.getShaderInfoLog(s));
    return s;
  }
  function link(v, f, names, out) {
    var p = gl.createProgram();
    gl.attachShader(p, shader(gl.VERTEX_SHADER, v));
    gl.attachShader(p, shader(gl.FRAGMENT_SHADER, f));
    gl.bindAttribLocation(p, 0, "a");
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS))
      throw new Error(gl.getProgramInfoLog(p));
    names.forEach(function (n) {
      out[n] = gl.getUniformLocation(p, n);
    });
    return p;
  }
  var mesh, quad;
  function setup() {
    gl = cloth.getContext("webgl", {
      alpha: true,
      antialias: true,
      premultipliedAlpha: false,
      preserveDrawingBuffer: root.hasAttribute("data-shot"),
    });
    if (!gl) return false;
    prog = link(
      VS,
      FS,
      "t wind open aspect viewH lift look tex lit beat px".split(" "),
      U,
    );
    pole = link(PV, PF, "box aspect viewH lift look ball lit".split(" "), PU);
    var nx = 190,
      ny = 90,
      v = [],
      ix = [];
    for (var j = 0; j <= ny; j++)
      for (var i = 0; i <= nx; i++) v.push(i / nx, j / ny);
    for (j = 0; j < ny; j++)
      for (i = 0; i < nx; i++) {
        var a = j * (nx + 1) + i;
        ix.push(a, a + 1, a + nx + 1, a + 1, a + nx + 2, a + nx + 1);
      }
    count = ix.length;
    mesh = [gl.createBuffer(), gl.createBuffer()];
    gl.bindBuffer(gl.ARRAY_BUFFER, mesh[0]);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh[1]);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW);
    quad = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]),
      gl.STATIC_DRAW,
    );
    var tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    var small = Math.min(window.innerWidth, 1400) < 700;
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      drawFlag(small ? 620 : 1040),
    );
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    var an = gl.getExtension("EXT_texture_filter_anisotropic");
    if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    gl.enable(gl.DEPTH_TEST);
    gl.enableVertexAttribArray(0);
    cloth.addEventListener("webglcontextlost", function (e) {
      e.preventDefault();
      gl = null;
      root.classList.remove("live", "ready");
    });
    return true;
  }

  var W = 1,
    H = 1,
    dpr = 1,
    g2 = fx.getContext("2d");
  function size() {
    var b = stage.getBoundingClientRect();
    W = Math.max(1, b.width);
    H = Math.max(1, b.height);
    dpr = Math.min(window.devicePixelRatio || 1, W < 700 ? 2 : 1.6);
    cloth.width = Math.round(W * dpr);
    cloth.height = Math.round(H * dpr);
    var d = Math.min(dpr, 1.5);
    fx.width = Math.round(W * d);
    fx.height = Math.round(H * d);
    g2.setTransform(d, 0, 0, d, 0, 0);
  }

  // ---------------------------------------------------------------- state
  var time = 3,
    open = 0,
    lit = 0,
    wind = 0.9,
    gust = 0,
    beat = 0,
    lookX = 0.16,
    lookY = -0.05,
    aimX = 0.16,
    aimY = -0.05,
    started = false,
    seen = false,
    held = calm,
    born = 0,
    last = 0,
    raf = 0;

  function drawCloth() {
    if (!gl) return;
    var asp = W / H,
      vh = Math.max(1.62, 2.3 / asp),
      up = asp > 1.6 ? 0.1 : vh * 0.09;
    gl.viewport(0, 0, cloth.width, cloth.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, mesh[0]);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh[1]);
    gl.uniform1f(U.t, time);
    gl.uniform1f(U.wind, wind + gust * 0.35 + beat * 0.3);
    gl.uniform1f(U.open, open);
    gl.uniform1f(U.aspect, asp);
    gl.uniform1f(U.viewH, vh);
    gl.uniform1f(U.lift, up);
    gl.uniform2f(U.look, lookX, lookY);
    gl.uniform1f(U.lit, lit);
    gl.uniform1f(U.beat, beat);
    gl.uniform1f(U.px, W * dpr > 1300 ? 1 : 0);
    gl.uniform1i(U.tex, 0);
    gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0);
    gl.useProgram(pole);
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.uniform1f(PU.aspect, asp);
    gl.uniform1f(PU.viewH, vh);
    gl.uniform1f(PU.lift, up);
    gl.uniform2f(PU.look, lookX, lookY);
    gl.uniform1f(PU.lit, lit);
    gl.uniform1f(PU.ball, 0);
    gl.uniform4f(PU.box, -0.03, -vh * (asp > 1.6 ? 0.42 : 0.4) - up, 0.004, 0.53);
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.uniform1f(PU.ball, 1);
    gl.uniform4f(PU.box, -0.047, 0.515, 0.021, 0.583);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.disable(gl.BLEND);
  }

  // ---------------------------------------------------------------- the flyover
  var flight = -1,
    smoke = [],
    puff = document.createElement("canvas");
  puff.width = puff.height = 64;
  (function () {
    var g = puff.getContext("2d"),
      r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, "rgba(255,240,224,.8)");
    r.addColorStop(0.45, "rgba(255,226,200,.3)");
    r.addColorStop(1, "rgba(255,220,190,0)");
    g.fillStyle = r;
    g.fillRect(0, 0, 64, 64);
  })();
  // half of a jet seen from below, nose at the right, mirrored for the other half
  var JET = [1, 0, 0.74, 0.045, 0.52, 0.07, 0.36, 0.13, 0.14, 0.17, -0.3, 0.6, -0.46, 0.6, -0.42, 0.17, -0.56, 0.16, -0.78, 0.38, -0.92, 0.38, -0.86, 0.1, -0.95, 0.07];
  function drawJet(x, y, a, s, burn) {
    g2.save();
    g2.translate(x, y);
    g2.rotate(a);
    g2.scale(s, s * 0.82);
    var f = g2.createLinearGradient(-0.9, 0, -1.9, 0);
    f.addColorStop(0, "rgba(255,240,214," + burn + ")");
    f.addColorStop(0.35, "rgba(255,160,70," + 0.75 * burn + ")");
    f.addColorStop(1, "rgba(240,118,34,0)");
    g2.fillStyle = f;
    g2.beginPath();
    g2.moveTo(-0.9, -0.06);
    g2.lineTo(-1.95, 0);
    g2.lineTo(-0.9, 0.06);
    g2.fill();
    g2.beginPath();
    for (var i = 0; i < JET.length; i += 2) g2[i ? "lineTo" : "moveTo"](JET[i], JET[i + 1]);
    for (i = JET.length - 2; i >= 0; i -= 2) g2.lineTo(JET[i], -JET[i + 1]);
    g2.closePath();
    var m = g2.createLinearGradient(0, -0.6, 0, 0.6);
    m.addColorStop(0, "#0d0b0a");
    m.addColorStop(0.5, "#2a2420");
    m.addColorStop(1, "#b4622a");
    g2.fillStyle = m;
    g2.fill();
    g2.restore();
  }
  // where each jet is, t seconds after they come over the hill
  var SPOTS = [
    [0, 0],
    [-1.55, -1.02],
    [-1.55, 1.02],
    [-3.1, 2.04],
  ];
  function place(i, t) {
    var s = Math.max(20, Math.min(46, W * 0.03)),
      go = t / 2.05,
      x = -W * 0.1 + go * W * 1.45,
      y = H * (0.5 - 0.36 * go + 0.03 * go * go),
      a = -Math.atan2(H * (0.36 - 0.06 * go), W * 1.45);
    var c = Math.cos(a),
      n = Math.sin(a),
      u = SPOTS[i][0] * s * 1.25,
      v = SPOTS[i][1] * s * 1.25;
    x += u * c - v * n;
    y += u * n + v * c;
    // the third jet leaves the formation and climbs
    if (i === 1) {
      var up = Math.max(0, t - 0.62);
      y -= H * 1.15 * up * up;
      x -= W * 0.12 * up * up;
      a = Math.atan2(Math.tan(a) * W * 0.7 - 2.3 * H * up, W * 0.7 - W * 0.24 * up);
    }
    return { x: x, y: y, a: a, s: s };
  }
  function drawSky(dt) {
    g2.clearRect(0, 0, W, H);
    var i, k, b;
    if (flight >= 0) {
      for (i = 0; i < 4; i++) {
        var n = Math.min(60, Math.max(1, Math.round(dt / 0.006)));
        for (k = 0; k < n; k++) {
          b = place(i, flight + (dt * k) / n);
          if (b.x > -80 && b.x < W + 80 && b.y > -80)
            smoke.push([b.x - Math.cos(b.a) * b.s * 1.5, b.y - Math.sin(b.a) * b.s * 1.5, 0, b.s * 0.17, Math.random()]);
        }
      }
      flight += dt;
      if (flight > 3.4) flight = -1;
    }
    for (i = 0, k = 0; i < smoke.length; i++) {
      b = smoke[i];
      b[2] += dt;
      if (b[2] > 7.5) continue;
      smoke[k++] = b;
      var f = 1 - b[2] / 7.5,
        r = b[3] * (1 + Math.pow(b[2], 0.8) * 1.15 * (0.7 + b[4] * 0.6));
      b[0] += dt * (5 + b[4] * 5);
      b[1] += dt * (b[4] - 0.5) * 5;
      g2.globalAlpha = Math.min(1, b[2] * 14) * f * f * (b[2] < 0.5 ? 0.62 : 0.62 / Math.pow(b[2] * 2, 0.55));
      g2.drawImage(puff, b[0] - r, b[1] - r, r * 2, r * 2);
    }
    smoke.length = k;
    g2.globalAlpha = 1;
    if (flight >= 0)
      for (i = 3; i >= 0; i--) {
        b = place(i, flight);
        drawJet(b.x, b.y, b.a, b.s, 0.8 + Math.random() * 0.2);
      }
  }

  // ---------------------------------------------------------------- the music
  var song = null,
    ears = null,
    bins = null,
    floor = 0;
  function hear(dt) {
    var v = 0;
    if (ears && song && !song.paused) {
      ears.getByteFrequencyData(bins);
      for (var i = 1; i < 9; i++) v += bins[i];
      v /= 8 * 255;
      floor += (v - floor) * Math.min(1, dt * 1.6);
      v = Math.max(0, Math.min(1, (v - floor * 0.92) * 5));
    }
    beat += (v - beat) * Math.min(1, dt * (v > beat ? 26 : 5));
    root.style.setProperty("--beat", beat.toFixed(3));
  }
  // the sound of four jets going over, made from noise so there is nothing to download
  function roar(ctx) {
    var n = ctx.sampleRate * 4,
      buf = ctx.createBuffer(1, n, ctx.sampleRate),
      d = buf.getChannelData(0),
      low = 0;
    for (var i = 0; i < n; i++) {
      low = low * 0.965 + (Math.random() * 2 - 1) * 0.035;
      d[i] = low * 7 + (Math.random() * 2 - 1) * 0.16;
    }
    var src = ctx.createBufferSource(),
      f = ctx.createBiquadFilter(),
      g = ctx.createGain(),
      t = ctx.currentTime;
    src.buffer = buf;
    f.type = "lowpass";
    f.frequency.setValueAtTime(260, t);
    f.frequency.exponentialRampToValueAtTime(5200, t + 1.0);
    f.frequency.exponentialRampToValueAtTime(140, t + 3.8);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.75, t + 1.05);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 3.9);
    src.connect(f);
    f.connect(g);
    if (ctx.createStereoPanner) {
      var p = ctx.createStereoPanner();
      p.pan.setValueAtTime(-0.9, t);
      p.pan.linearRampToValueAtTime(0.9, t + 2.1);
      g.connect(p);
      p.connect(ctx.destination);
    } else g.connect(ctx.destination);
    src.start();
  }
  function paint() {
    var on = song && !song.paused;
    if (loud) {
      loud.textContent = on ? "Turn it off" : "Turn it up";
      loud.setAttribute("aria-pressed", on ? "true" : "false");
    }
    if (still) {
      still.textContent = held ? "Wave the flag" : "Pause the flag";
      still.setAttribute("aria-pressed", held ? "true" : "false");
    }
  }
  if (loud)
    loud.addEventListener("click", function () {
      if (song && !song.paused) {
        song.pause();
        return;
      }
      if (!song) {
        song = new Audio(root.getAttribute("data-song"));
        song.loop = true;
        song.volume = 0.85;
        song.addEventListener("playing", paint);
        song.addEventListener("pause", paint);
        try {
          var AC = window.AudioContext || window.webkitAudioContext;
          var ctx = new AC();
          ears = ctx.createAnalyser();
          ears.fftSize = 512;
          ears.smoothingTimeConstant = 0.55;
          bins = new Uint8Array(ears.frequencyBinCount);
          ctx.createMediaElementSource(song).connect(ears);
          ears.connect(ctx.destination);
          song.ctx = ctx;
        } catch (e) {
          ears = null;
        }
        send("flag_music");
      }
      if (song.ctx) {
        if (song.ctx.state === "suspended") song.ctx.resume();
        roar(song.ctx);
      }
      flight = 0;
      setTimeout(function () {
        gust = 1.7;
      }, 900);
      held = false;
      var p = song.play();
      if (p && p.catch) p.catch(function () {});
      paint();
      wake();
    });
  if (still)
    still.addEventListener("click", function () {
      held = !held;
      if (held && song) song.pause();
      paint();
      wake();
    });

  // ---------------------------------------------------------------- running it
  function hit() {
    var words = root.querySelectorAll(".glory-big span");
    [].forEach.call(words, function (w, i) {
      setTimeout(
        function () {
          w.classList.add("in");
          stage.classList.remove("shake");
          void stage.offsetWidth;
          stage.classList.add("shake");
          gust = Math.max(gust, 0.8);
        },
        1900 + i * 210,
      );
    });
    setTimeout(
      function () {
        root.classList.add("done");
      },
      1900 + words.length * 210 + 250,
    );
  }
  function frame(now) {
    raf = 0;
    var real = Math.min(0.4, (now - last) / 1000 || 0.016),
      dt = Math.min(0.05, real);
    last = now;
    if (!held) {
      var since = (now - born) / 1000;
      lit = Math.min(1, Math.max(0, (since - 0.1) * 2.4));
      open +=
        (Math.min(1, Math.max(0, (since - 1.15) / 1.35)) - open) *
        Math.min(1, dt * 14);
      hear(dt);
      gust *= Math.exp(-dt * 1.3);
      time += dt * (1 + gust * 0.55 + beat * 0.5);
      lookX += (aimX - lookX) * Math.min(1, dt * 3);
      lookY += (aimY - lookY) * Math.min(1, dt * 3);
      drawCloth();
      drawSky(real);
    }
    if (seen && !held && !document.hidden) raf = requestAnimationFrame(frame);
  }
  function wake() {
    if (raf || !seen || held || !started) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }
  function start() {
    if (started) return;
    try {
      if (!setup()) throw 0;
    } catch (e) {
      gl = null;
      started = true;
      root.classList.remove("ready");
      return;
    }
    started = true;
    size();
    root.classList.add("live");
    if (calm || root.hasAttribute("data-shot")) {
      open = lit = 1;
      time = parseFloat(root.getAttribute("data-shot")) || 5.2;
      born = -1e6;
      wind = 1;
      root.classList.add("lit", "done");
      [].forEach.call(root.querySelectorAll(".glory-big span"), function (w) {
        w.classList.add("in");
      });
      drawCloth();
      paint();
      if (root.hasAttribute("data-shot")) held = true;
      return;
    }
    born = performance.now();
    flight = 0;
    setTimeout(function () {
      root.classList.add("lit");
    }, 60);
    setTimeout(function () {
      gust = 1.6;
    }, 1150);
    hit();
    wake();
  }
  stage.addEventListener("pointermove", function (e) {
    var b = stage.getBoundingClientRect();
    aimX = 0.16 + ((e.clientX - b.left) / b.width - 0.5) * 0.42;
    aimY = -0.05 + ((e.clientY - b.top) / b.height - 0.5) * 0.18;
    gust = Math.min(1.5, gust + Math.abs(e.movementX || 0) * 0.006);
  });
  stage.addEventListener("pointerdown", function () {
    gust = 1.6;
  });
  window.addEventListener("resize", function () {
    if (!started) return;
    size();
    if (held || !seen) drawCloth();
  });
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      if (song) song.pause();
    } else wake();
  });
  var able = function () {
    try {
      var g = document.createElement("canvas").getContext("webgl");
      if (!g) return;
      var x = g.getExtension("WEBGL_lose_context");
      if (x) x.loseContext();
      root.classList.add("ready");
    } catch (e) {}
  };
  if ("IntersectionObserver" in window) {
    var near = new IntersectionObserver(
      function (es) {
        if (!es[es.length - 1].isIntersecting) return;
        near.disconnect();
        if (!started) able();
      },
      { rootMargin: "120% 0px" },
    );
    near.observe(root);
    new IntersectionObserver(
      function (es) {
        seen = es[es.length - 1].isIntersecting;
        if (!seen) {
          if (song) song.pause();
          return;
        }
        wake();
      },
      { threshold: 0.02 },
    ).observe(root);
    var go = new IntersectionObserver(
      function (es) {
        if (!es[es.length - 1].isIntersecting) return;
        go.disconnect();
        seen = true;
        start();
      },
      { threshold: 0.3 },
    );
    go.observe(stage);
  } else {
    able();
    seen = true;
    start();
  }
  paint();
})();
