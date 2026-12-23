/* Pixel deferred lighting. The movement is drawn, not computed: every leaf, reed, cloud and ripple is a frame from frames.webp / water.webp.
   1. each depth layer is lit at game-pixel size, once per animation frame   2. the layers are put together at screen size, so the view can glide between game pixels. */
(() => {
  const A = window.KTA, V = `#version 300 es
precision highp float;`, MAXL = 20;
  let gl, cv, P = {}, tex = {}, sets = {}, ready = false, buf, FR = null; const PAD = 12, NL = 7;
  const quadV = V + `in vec2 p;void main(){gl_Position=vec4(p*2.-1.,0,1);}`;
  const gV = V + `in vec2 p;in vec4 r;in vec4 u;in vec4 k;in vec4 j;uniform vec2 R;out vec2 q;flat out vec4 U,K,J;void main(){q=p*r.zw;U=u;K=k;J=j;gl_Position=vec4((r.xy+p*r.zw)/R*2.-1.,0,1);}`;
  const com = `float B(ivec2 p){int x=p.x&3,y=p.y&3;int m[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5);return (float(m[y*4+x])+.5)/16.;}
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+vec2(7.1,3.7);a*=.5;}return s;}`;
  const gF = V + `in vec2 q;flat in vec4 U,K,J;uniform sampler2D C,N,Fr,Lu;uniform float LH;layout(location=0)out vec4 a;layout(location=1)out vec4 b;
void main(){ivec2 i=ivec2(floor(q));if(int(gl_FragCoord.y/LH)!=int(J.y)||i.x<0||i.y<0||i.x>=int(U.z)||i.y>=int(U.w))discard;if(K.x<0.)i.x=int(U.z)-1-i.x;vec3 c,n;
if(K.z<0.){vec4 t=texelFetch(C,ivec2(U.xy)+i,0);if(t.a<.5)discard;c=t.rgb;n=texelFetch(N,ivec2(U.xy)+i,0).rgb;}
else{int e=int(texelFetch(Fr,ivec2(U.xy)+i,0).r*255.+.5),row=int(K.z)*2;if(e==255)discard;if(e==0)e=int(texelFetch(Fr,ivec2(J.zw)+i,0).r*255.+.5);if(e==255)discard;c=texelFetch(Lu,ivec2(e,row),0).rgb;n=vec3(texelFetch(Lu,ivec2(e,row+1),0).rg,0.);}
if(K.x<0.)n.x=1.-n.x;a=vec4(mix(c,vec3(1),J.x),1);b=vec4(n.xy,max(n.z*.9,J.x),K.y);}`;
  const lF = V + `uniform sampler2D C,N;uniform vec2 R;uniform float T,Fl,Day,LH,Dr;uniform vec3 sky[6],halo[3],fog,amb,ground,moonC,cl[3];uniform vec4 moon;uniform vec4 Lp[${MAXL}];uniform vec4 Lc[${MAXL}];uniform int Ln;layout(location=0)out vec4 o;layout(location=1)out vec4 o2;${com}
vec3 skyc(vec2 p,ivec2 i,out float lum){float b=B(i);float v=pow(clamp(p.y/Fl,0.,1.),1.15)*5.;int k=int(min(floor(v),4.));vec3 c=v-float(k)>b?sky[k+1]:sky[k];lum=0.;
if(Day<.5){float w=fb(p*.013+vec2(p.y*.01,2.));float dens=.0035+.011*smoothstep(.5,.75,w);float s=h(p+.5);if(s<dens){float tw=.55+.45*sin(T*(1.+s*900.)+s*4000.);float m=h(p+9.);c=mix(c,m<.12?vec3(1.,.86,.66):m<.5?vec3(.95,.98,1.):vec3(.52,.74,.82),(m<.3?1.:.6)*tw*(1.-p.y/Fl*.8));}
 vec2 g=floor(p/46.);vec2 sc=g*46.+6.+floor(34.*vec2(h(g+3.),h(g+8.)));if(h(g+1.)<.3){vec2 d=abs(p-sc);float tw=.5+.5*sin(T*1.4+g.x*7.+g.y*3.);if(d.x+d.y<(tw>.6?3.:2.)&&min(d.x,d.y)<.5)c=mix(c,vec3(.97,1.,.94),d.x+d.y<.5?1.:.55);}}
 vec2 d=p-moon.xy;float r=length(d)/moon.z;
 if(r<=1.){float lit=length(d-moon.z*vec2(.13,-.12))/moon.z;if(lit>.965){c=halo[0];lum=1.;}else{vec2 m=d/moon.z;float cr=fb(m*3.2+4.);float e=0.;vec3 z[6]=vec3[6](vec3(-.34,-.22,.2),vec3(.2,.3,.26),vec3(.3,-.36,.12),vec3(-.2,.42,.1),vec3(-.02,-.04,.08),vec3(.52,.02,.11));for(int q=0;q<6;q++){float f=length(m-z[q].xy)/z[q].z;e=max(e,f<1.?(f>.74?(m.y-z[q].y>0.?1.:.35):.5):0.);}
 float t=cr*.55+e*.55+smoothstep(.75,1.,r)*.5;vec3 d0=Day>.5?vec3(.17,.27,.34):vec3(.016,.03,.055),d1=Day>.5?vec3(.27,.4,.47):vec3(.06,.115,.165);c=mix(d0,d1,floor(t*3.+b)/3.);}}
 else{float a=atan(d.y,d.x);float ray=.5+.5*sin(a*9.+fb(vec2(a*2.,1.4))*7.);float k=r-1.;float I=.9*exp(-k*6.5)+.46*exp(-k*1.7)*(.72+.28*ray);float q=floor(I*7.+b)/7.;c=mix(c,q>.62?halo[0]:q>.3?halo[1]:halo[2],clamp(q*1.15,0.,1.));lum=q>.75?.8:0.;}
 return c;}
void main(){ivec2 tc=ivec2(gl_FragCoord.xy),i=tc;int la=i.y/int(LH);i-=ivec2(${PAD},la*int(LH));vec2 p=vec2(i);float lum=0.;o2=vec4(0);if(la==0){o=vec4(skyc(p,i,lum),1);o2=vec4(lum);return;}vec4 a=texelFetch(C,tc,0);if(a.a<.5){o=vec4(0);return;}
 vec4 g=texelFetch(N,tc,0);vec3 n=vec3(g.xy*2.-1.,0.);n.z=sqrt(max(0.,1.-dot(n.xy,n.xy)));float z=g.w,b=B(i);if(la==1)p.x=mod(p.x+${PAD}.+Dr,R.x)-${PAD}.;vec2 m2=normalize(vec2(moon.x-p.x,p.y-moon.y));
 if(la==1){float r=length(p-moon.xy)/moon.z,t=clamp(dot(n.xy,m2)*.5+n.y*.28+.12,0.,1.)*.75+exp(-max(r-1.,0.)*.8)*.72;vec3 k=t+b*.34>1.08?cl[2]:t+b*.34>.62?cl[1]:cl[0];float al=n.y<-.45&&b>.5?.45:.9;o=vec4(k*al,al);return;}
 vec3 ld=normalize(vec3(m2*vec2(.8,.75),.62));
 float df=max(dot(n,ld),0.);df=floor(df*6.+.25+b*.5)/6.;float rim=pow(1.-n.z,1.6)*max(dot(normalize(n.xy+1e-4),m2),0.);rim=floor(rim*3.+b*.6)/3.;
 vec3 c=a.rgb*(mix(ground,amb,n.y*.5+.5)+moonC*df)+moonC*rim*moon.w*(1.-z*.7)*(.35+a.rgb);
 float fg=clamp(z*z*1.05+(Day>.5?.02:.0),0.,.92);float low=smoothstep(64.,0.,Fl-p.y)*step(.3,z)*.5;fg=clamp(fg+low*(.6+.8*fb(vec2(p.x*.02,p.y*.05))),0.,.94);c=mix(c,fog,floor(fg*16.+b*.8)/16.);
 vec3 s=vec3(0);for(int k=0;k<Ln;k++){vec3 L=vec3(Lp[k].x-p.x,p.y-Lp[k].y,Lp[k].z);float d=length(L.xy)/Lp[k].w;if(d>=1.)continue;float t=1.-d*d;t*=t;float w=max(dot(n,normalize(L)),0.)*.95+.16;float dz=clamp(1.-abs(z-Lc[k].w)*2.6,0.,1.);s+=Lc[k].rgb*t*w*dz;}
 float sl=max(s.r,max(s.g,s.b));if(sl>0.){float lim=1.25*(1.-exp(-sl*1.05));float q=floor(lim*8.+.2+b*.6)/8.;s*=q/sl;c+=s*(a.rgb*1.15+.05);}
 if(g.z>.05){float f=.86+.14*sin(T*7.+floor(p.x/9.)*3.1)*sin(T*3.3+floor(p.x/9.));vec3 e=a.rgb*(Day>.5?.82:1.18*f);c=mix(c,e,g.z>.95?1.:clamp(1.-z*.35,0.,1.));lum=g.z>.95?.9:Day>.5?0.:.55*(1.-z*.5);}
 o=vec4(c,1);o2=vec4(lum);}`;
  const bF = V + `uniform sampler2D C,O,L;uniform vec2 R,S,Q;uniform float LH,Off[${NL}];uniform int M;out vec4 o;void main(){vec2 u=gl_FragCoord.xy;if(M==0){vec3 s=vec3(0);for(int y=0;y<4;y++)for(int x=0;x<4;x++){ivec2 i=ivec2(u-.5)*4+ivec2(x,y);vec4 v=texelFetch(O,min(i,ivec2(R)-1),0);s+=v.rgb*v.a*1.15;float a=v.a;if(i.y<int(LH))for(int l=${NL - 1};l>=0&&a<.99;l--){ivec2 e=ivec2(int(mod(float(i.x)-floor(Off[l]+.5)+${PAD}.,Q.x)),i.y+l*int(LH));vec4 c=texelFetch(C,e,0);s+=c.rgb*texelFetch(L,e,0).r*(1.-a);a+=(1.-a)*c.a;}}o=vec4(s/16.,1);return;}
vec3 s=vec3(0);float w=0.;for(int i=-6;i<=6;i++){float k=exp(-float(i*i)/13.);s+=texture(C,(u+S*float(i))/R).rgb*k;w+=k;}o=vec4(s/w,1);}`;
  const wF = V + `uniform sampler2D C,O,G,Wt;uniform vec2 R,GR,Q;uniform float T,Wl,Day,LH,Sc,OH,Kw,Off[${NL}],Top[${NL}];uniform vec4 moon;uniform vec3 deep,shal,glint;uniform vec4 Rg[6];out vec4 o;${com}
/* x is a place in the scene in game pixels, with a fraction: edges stay sharp but may fall between two game pixels */
vec3 at(vec2 x){vec4 c=vec4(0);ivec2 v=clamp(ivec2(floor(x)),ivec2(0),ivec2(R)-1);vec4 w=texelFetch(O,v,0);x.y=clamp(x.y,.5,LH-.5);
 for(int l=${NL - 1};l>=0;l--){if(x.y<Top[l])continue;vec2 t=vec2(x.x+${PAD}.-Off[l],x.y)-.5,i=floor(t),f=clamp((t-i-.5)*Sc+.5,0.,1.);t=i+f+.5;t.y=clamp(t.y,.5,LH-.5)+float(l)*LH;c+=(1.-c.a)*textureLod(C,t/Q,0.);if(c.a>.995)break;}return mix(c.rgb,w.rgb,w.a);}
void main(){vec2 x=vec2(gl_FragCoord.x,OH-gl_FragCoord.y)/Sc,p=floor(x);ivec2 i=ivec2(p);float b=B(i);vec3 c;float shore=Wl+floor(3.*vn(vec2(p.x*.045,1.))+1.6*h(vec2(floor(p.x/5.),7.))-1.5);
 if(p.y<shore)c=at(x);else{float d=p.y-shore,k=d/max(1.,R.y-shore),rp=0.;for(int q=0;q<6;q++){float a=T-Rg[q].z;if(a>0.&&a<2.2){float r=length((p-Rg[q].xy)*vec2(1.,2.6));float w=r-a*34.;rp+=exp(-w*w*.09)*(1.-a/2.2);}}
  int e=128,fr=int(Kw);if(Kw>=0.)e=int(texelFetch(Wt,ivec2(int(mod(p.x+floor(p.x/256.)*61.,256.))+fr%8*256,min(int(d),127)+fr/8*128),0).r*255.+.5);float off=float(e>>4)-8.+floor(rp*4.);int w=e>>2&3,m=Kw>=0.?e&3:0;
  vec3 f=at(vec2(x.x+off,floor(shore-d*1.22-2.)-floor(rp*3.)+.5));c=mix(mix(shal,deep,floor(k*4.+b)/4.),f,.76-.3*k);
  if(d<1.)c*=.62;if(w==1)c=mix(c,mix(shal,glint,.5),.3);else if(w==2)c=mix(c,glint,.42);else if(w==3)c*=.8;
  float mx=abs(p.x+.5-moon.x-Off[0])/(moon.z*(.45+k*1.1));if(m>0&&mx<float(m)*.36+(b-.5)*.2)c=mix(c,glint,mx<.36?.78:mx<.7?.62:.42);if(rp>.45)c=mix(c,glint,.45);}
 vec3 g=textureLod(G,(p+.5)/4./GR,0.).rgb;float gm=max(g.r,max(g.g,g.b));if(gm>0.){float vf=p.y<shore?texelFetch(O,clamp(i,ivec2(0),ivec2(R)-1),0).a:0.;c+=g/gm*floor(min(gm*(Day>.5?.3:.8),1.)*10.+b)/10.*.62*(1.-vf*.85);}
 vec2 v=(p/R-.5)*vec2(1.,.8);float vg=1.-smoothstep(.36,.75,length(v))*(Day>.5?.16:.42);c*=floor(vg*14.+b)/14.;o=vec4(c,1);}`;
  const prog = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(p, x); } gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); return p; };
  const done = async p => { const x = gl.getExtension('KHR_parallel_shader_compile'); while (x && !gl.getProgramParameter(p, x.COMPLETION_STATUS_KHR)) await new Promise(r => setTimeout(r, 16)); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p) + gl.getAttachedShaders(p).map(s => gl.getShaderInfoLog(s)).join(' ')); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[n] = gl.getUniformLocation(p, n); } return { p, u }; };
  const mkT = (w, h, flt, rx) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, flt); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, rx ? gl.REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; };
  const mkF = (...t) => { const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); t.forEach((x, i) => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, x, 0)); gl.drawBuffers(t.map((_, i) => gl.COLOR_ATTACHMENT0 + i)); return f; };
  function set(id, W, H, LH) { let s = sets[id]; if (s && s.W === W && s.H === H && s.LH === LH) return s; if (s) { s.t.forEach(t => gl.deleteTexture(t)); s.f.forEach(f => gl.deleteFramebuffer(f)); } const N = gl.NEAREST, Li = gl.LINEAR, TW = W + 2 * PAD, TH = LH * NL, gw = Math.ceil(W / 4), gh = Math.ceil(H / 4), a = mkT(TW, TH, N), b = mkT(TW, TH, N), l = mkT(TW, TH, Li, 1), m = mkT(TW, TH, N), g1 = mkT(gw, gh, Li), g2 = mkT(gw, gh, Li), o = mkT(W, H, N); return sets[id] = { W, H, LH, TW, TH, gw, gh, a, b, l, m, g1, g2, o, fresh: true, t: [a, b, l, m, g1, g2, o], f: [mkF(a, b), mkF(l, m), mkF(g1), mkF(g2)] }; }
  async function init() {
    cv = document.createElement('canvas'); gl = cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true }); if (!gl) throw Error('no graphics card for webgl2'); const page = document.documentElement.classList;
    /* sleep, a driver update or too many tabs can take the graphics card away: show the still picture, then build it all again */
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); ready = false; page.add('still'); });
    cv.addEventListener('webglcontextrestored', () => { P = {}; tex = {}; sets = {}; FR = null; load().then(() => page.remove('still')).catch(e => console.warn('Scene lighting is off:', e.message)); });
    await load();
  }
  async function load() {
    const pr = { g: prog(gV, gF), l: prog(quadV, lF), b: prog(quadV, bF), w: prog(quadV, wF) };
    const up = async (src, k) => { const im = new Image(); im.src = src; await im.decode(); tex[k] = mkT(1, 1, gl.NEAREST); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, im); return im; }; const M = window.KTF_, art = M ? Promise.all([up('assets/frames.webp', 'fr'), up(M.lut, 'lu'), up('assets/water.webp', 'wt')]).then(([im, lut]) => { FR = M.m; window.KTL.art = { im, lut, m: M.m }; }).catch(() => { }) : 0; await Promise.all([up(A.c, 'c'), up(A.n, 'n')]); for (const k in pr) P[k] = await done(pr[k]);
    P.q = gl.createVertexArray(); gl.bindVertexArray(P.q); const q = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, q); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    P.i = gl.createVertexArray(); gl.bindVertexArray(P.i); gl.bindBuffer(gl.ARRAY_BUFFER, q); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); let off = 0; for (const [n, s] of [['r', 4], ['u', 4], ['k', 4], ['j', 4]]) { const l = gl.getAttribLocation(P.g.p, n); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, s, gl.FLOAT, false, 64, off); gl.vertexAttribDivisor(l, 1); off += s * 4; } gl.bindVertexArray(null); await Promise.race([art, new Promise(r => setTimeout(r, 3000))]); ready = true;  // the poster picture stands in until the frames are here
  }
  const bind = (u, t, n) => { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(u, n); };
  const lay = z => z > .9 ? 2 : z > .65 ? 3 : z > .45 ? 4 : z > .25 ? 5 : 6, DEP = [1, 1, .93, .72, .53, .38, .06];
  /* v: {id,W,H,S,OW,OH,t,tick,k,sx,drift,floor,water,moon,mode,props:[name,x,y,z,flip,-,phase,flash,frame],clouds:[name,x,y,flip,phase],lights:[x,y,h,r,[rgb],z],rings,over,dirty} */
  function render(v, ctx) {
    const { W, H, OW, OH } = v, LH = Math.min(H, v.water + 6), s = set(v.id, W, H, LH), c = v.mode, day = c.day ? 1 : 0; if (cv.width < OW || cv.height < OH) { cv.width = Math.max(cv.width, OW); cv.height = Math.max(cv.height, OH); }
    gl.disable(gl.BLEND); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); let u; const off = DEP.map(z => v.sx * (.06 - z)), dr = v.drift % s.TW; off[1] += dr;
    if (v.dirty || s.fresh) { gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, s.o); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, v.over); }
    if (v.tick || s.fresh || s.art !== !!FR) {
      s.fresh = false; s.art = !!FR; const Q = [], top = s.top = [-9, ...Array(NL - 1).fill(9999)], put = (n, x, y, z, fl, l, k, flash) => {
        const f = FR && FR[n], m = f || A.m[n]; if (!m) return; const [ax, ay, w, h, cx, b] = m, i = f ? ((k % f[7]) + f[7]) % f[7] : 0; const X = Math.round(x - (fl < 0 ? w - cx : cx)) + PAD, Y = Math.round(y - b) + l * LH;
        top[l] = Math.min(top[l], Y - l * LH - 1); for (const e of l === 1 && X + w > s.TW ? [0, -s.TW] : l === 1 && X < 0 ? [0, s.TW] : [0]) Q.push(X + e, Y, w, h, f ? ax + i % f[6] * w : ax, f ? ay + (i / f[6] | 0) * h : ay, w, h, fl, z, f ? f[8] : -1, 0, flash || 0, l, ax, ay); };
      if (FR) for (const p of v.clouds) put(p[0], p[1], p[2], 1, p[3], 1, Math.floor(v.k / 3) + p[4]);
      for (const p of v.props) put(p[0], p[1], p[2], p[3], p[4], lay(p[3]), p[8] ?? v.k + p[6], p[7]);
      gl.viewport(0, 0, s.TW, s.TH); gl.bindFramebuffer(gl.FRAMEBUFFER, s.f[0]); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.useProgram(P.g.p); u = P.g.u; gl.uniform2f(u.R, s.TW, s.TH); gl.uniform1f(u.LH, LH); bind(u.C, tex.c, 0); bind(u.N, tex.n, 1); bind(u.Fr, tex.fr || tex.c, 2); bind(u.Lu, tex.lu || tex.c, 3); gl.bindVertexArray(P.i); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(Q), gl.DYNAMIC_DRAW); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, Q.length / 16);
      gl.bindVertexArray(P.q); gl.bindFramebuffer(gl.FRAMEBUFFER, s.f[1]); gl.useProgram(P.l.p); u = P.l.u; gl.uniform2f(u.R, s.TW, s.TH); gl.uniform1f(u.LH, LH); gl.uniform1f(u.Dr, dr); gl.uniform1f(u.T, v.t); gl.uniform1f(u.Fl, v.floor); gl.uniform1f(u.Day, day); gl.uniform3fv(u.sky, c.sky); gl.uniform3fv(u.halo, c.halo); gl.uniform3fv(u.cl, c.cloud); for (const k of ['fog', 'amb', 'ground', 'moonC']) gl.uniform3fv(u[k], c[k]); gl.uniform4f(u.moon, ...v.moon, c.rim); const L = v.lights.slice(0, MAXL); gl.uniform1i(u.Ln, L.length); if (L.length) { gl.uniform4fv(u.Lp, L.flatMap(l => l.slice(0, 4))); gl.uniform4fv(u.Lc, L.flatMap(l => [...l[4], l[5]])); } bind(u.C, s.a, 0); bind(u.N, s.b, 1); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.useProgram(P.b.p); u = P.b.u; gl.uniform1f(u.LH, LH); gl.uniform1fv(u.Off, off); gl.uniform2f(u.Q, s.TW, s.TH); const blur = (f, src, m, x, y) => { gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.viewport(0, 0, s.gw, s.gh); gl.uniform1i(u.M, m); gl.uniform2f(u.R, m ? s.gw : W, m ? s.gh : H); gl.uniform2f(u.S, x, y); bind(u.C, src, 0); bind(u.O, s.o, 2); bind(u.L, s.m, 3); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }; blur(s.f[2], s.l, 0, 0, 0); blur(s.f[3], s.g1, 1, 1, 0); blur(s.f[2], s.g2, 1, 0, 1);
    }
    gl.bindVertexArray(P.q); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, OW, OH); gl.useProgram(P.w.p); u = P.w.u; gl.uniform2f(u.R, W, H); gl.uniform2f(u.Q, s.TW, s.TH); gl.uniform2f(u.GR, s.gw, s.gh); gl.uniform1f(u.T, v.t); gl.uniform1f(u.Wl, v.water); gl.uniform1f(u.LH, LH); gl.uniform1f(u.Sc, v.S); gl.uniform1f(u.OH, OH); gl.uniform1f(u.Kw, FR ? v.k % 48 : -1); gl.uniform1fv(u.Off, off); gl.uniform1fv(u.Top, s.top); gl.uniform1f(u.Day, day); gl.uniform4f(u.moon, ...v.moon, 0); for (const k of ['deep', 'shal', 'glint']) gl.uniform3fv(u[k], c[k]); gl.uniform4fv(u.Rg, v.rings); bind(u.C, s.l, 0); bind(u.O, s.o, 1); bind(u.G, s.g1, 2); bind(u.Wt, tex.wt || tex.c, 3); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    ctx.drawImage(cv, 0, cv.height - OH, OW, OH, 0, 0, OW, OH);
  }
  window.KTL = { init, render, art: null, get ready() { return ready; }, map: A.m };
})();
