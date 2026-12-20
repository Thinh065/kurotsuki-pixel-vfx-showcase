/* Pixel deferred lighting: props are drawn as albedo + normals, then lit, fogged, mirrored in water and dithered to a few tones. */
(() => {
  const A = window.KTA, V = `#version 300 es
precision highp float;`, MAXL = 20;
  let gl, cv, P = {}, tex = {}, sets = {}, ready = false, buf;
  const quadV = V + `in vec2 p;void main(){gl_Position=vec4(p*2.-1.,0,1);}`;
  const gV = V + `in vec2 p;in vec4 r;in vec4 u;in vec4 k;in vec2 j;uniform vec2 R;out vec2 q;flat out vec4 U,K;flat out vec2 J;void main(){q=p*r.zw;U=u;K=k;J=j;vec2 s=(r.xy+p*r.zw)/R*2.-1.;gl_Position=vec4(s.x,-s.y,0,1);}`;
  const gF = V + `in vec2 q;flat in vec4 U,K;flat in vec2 J;uniform sampler2D C,N;uniform float T;layout(location=0)out vec4 a;layout(location=1)out vec4 b;
void main(){ivec2 i=ivec2(floor(q));float up=1.-float(i.y)/U.w;float s=K.z>0.?floor(sin(T*1.15+float(i.y)*.07+K.w)*K.z*up*up+sin(T*2.7+float(i.x)*.21+float(i.y)*.13+K.w)*K.z*.28*up+.5):0.;
i.x+=int(s);if(J.y>0.)i.x+=int(floor(sin(T*44.)*J.y*up*5.+.5));if(i.x<0||i.x>=int(U.z)||i.y<0||i.y>=int(U.w))discard;if(K.x<0.)i.x=int(U.z)-1-i.x;vec4 c=texelFetch(C,ivec2(U.xy)+i,0);if(c.a<.5)discard;vec3 n=texelFetch(N,ivec2(U.xy)+i,0).rgb;
if(K.x<0.)n.x=1.-n.x;a=vec4(mix(c.rgb,vec3(1),J.x),1);b=vec4(n.xy,max(n.z*.9,J.x),K.y);}`;
  const com = `float B(ivec2 p){int x=p.x&3,y=p.y&3;int m[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5);return (float(m[y*4+x])+.5)/16.;}
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+vec2(7.1,3.7);a*=.5;}return s;}`;
  const lF = V + `uniform sampler2D C,N;uniform vec2 R;uniform float T,Fl,Day;uniform vec3 sky[6],halo[3],fog,amb,ground,moonC,cl[3];uniform vec4 moon;uniform vec4 Lp[${MAXL}];uniform vec4 Lc[${MAXL}];uniform int Ln;out vec4 o;${com}
vec3 skyc(vec2 p,ivec2 i,out float lum){float b=B(i);float v=pow(clamp(p.y/Fl,0.,1.),1.15)*5.;int k=int(min(floor(v),4.));vec3 c=v-float(k)>b?sky[k+1]:sky[k];lum=0.;
if(Day<.5){float w=fb(p*.013+vec2(p.y*.01,2.));float dens=.0035+.011*smoothstep(.5,.75,w);float s=h(p+.5);if(s<dens){float tw=.55+.45*sin(T*(1.+s*900.)+s*4000.);float m=h(p+9.);c=mix(c,m<.12?vec3(1.,.86,.66):m<.5?vec3(.95,.98,1.):vec3(.52,.74,.82),(m<.3?1.:.6)*tw*(1.-p.y/Fl*.8));}
 vec2 g=floor(p/46.);vec2 sc=g*46.+6.+floor(34.*vec2(h(g+3.),h(g+8.)));if(h(g+1.)<.3){vec2 d=abs(p-sc);float tw=.5+.5*sin(T*1.4+g.x*7.+g.y*3.);if(d.x+d.y<(tw>.6?3.:2.)&&min(d.x,d.y)<.5)c=mix(c,vec3(.97,1.,.94),d.x+d.y<.5?1.:.55);}}
 vec2 d=p-moon.xy;float r=length(d)/moon.z;
 if(r<=1.){float lit=length(d-moon.z*vec2(.13,-.12))/moon.z;if(lit>.965){c=halo[0];lum=1.;}else{vec2 m=d/moon.z;float cr=fb(m*3.2+4.);float e=0.;vec3 z[6]=vec3[6](vec3(-.34,-.22,.2),vec3(.2,.3,.26),vec3(.3,-.36,.12),vec3(-.2,.42,.1),vec3(-.02,-.04,.08),vec3(.52,.02,.11));for(int q=0;q<6;q++){float f=length(m-z[q].xy)/z[q].z;e=max(e,f<1.?(f>.74?(m.y-z[q].y>0.?1.:.35):.5):0.);}
 float t=cr*.55+e*.55+smoothstep(.75,1.,r)*.5;vec3 d0=Day>.5?vec3(.17,.27,.34):vec3(.016,.03,.055),d1=Day>.5?vec3(.27,.4,.47):vec3(.06,.115,.165);c=mix(d0,d1,floor(t*3.+b)/3.);}}
 else{float a=atan(d.y,d.x);float ray=.5+.5*sin(a*9.+fb(vec2(a*2.,T*.06))*7.);float k=r-1.;float I=.9*exp(-k*6.5)+.46*exp(-k*1.7)*(.72+.28*ray);float q=floor(I*7.+b)/7.;c=mix(c,q>.62?halo[0]:q>.3?halo[1]:halo[2],clamp(q*1.15,0.,1.));lum=q>.75?.8:0.;}
 float n=fb(vec2(p.x*.011-T*.011,p.y*.034+T*.002)),n2=fb(vec2((p.x+4.)*.011-T*.011,(p.y-5.)*.034+T*.002));float band=smoothstep(.06,.3,p.y/Fl)*(1.-smoothstep(.62,.95,p.y/Fl));float cv=(n-.53)*band*(Day>.5?5.5:4.4);
 if(cv>b*.5+(r<1.?.3:0.)){float near=exp(-max(r-1.,0.)*.85);float edge=clamp((n-n2)*9.+.35,0.,1.);float t=edge*.6+near*.75;vec3 k=t+b*.4>1.05?cl[2]:t+b*.4>.62?cl[1]:cl[0];c=mix(c,k,r<1.?.94:.88);lum=0.;}
 return c;}
void main(){ivec2 i=ivec2(gl_FragCoord.xy);i.y=int(R.y)-1-i.y;vec2 p=vec2(i);ivec2 tc=ivec2(i.x,int(R.y)-1-i.y);vec4 a=texelFetch(C,tc,0);float lum=0.;if(a.a<.5){o=vec4(skyc(p,i,lum),lum);return;}
 vec4 g=texelFetch(N,tc,0);vec3 n=vec3(g.xy*2.-1.,0.);n.z=sqrt(max(0.,1.-dot(n.xy,n.xy)));float z=g.w,b=B(i);vec2 m2=normalize(vec2(moon.x-p.x,p.y-moon.y));vec3 ld=normalize(vec3(m2*vec2(.8,.75),.62));
 float df=max(dot(n,ld),0.);df=floor(df*6.+.25+b*.5)/6.;float rim=pow(1.-n.z,1.6)*max(dot(normalize(n.xy+1e-4),m2),0.);rim=floor(rim*3.+b*.6)/3.;
 vec3 c=a.rgb*(mix(ground,amb,n.y*.5+.5)+moonC*df)+moonC*rim*moon.w*(1.-z*.7)*(.35+a.rgb);
 float fg=clamp(z*z*1.05+(Day>.5?.02:.0),0.,.92);float low=smoothstep(64.,0.,Fl-p.y)*step(.3,z)*.5;fg=clamp(fg+low*(.6+.8*fb(vec2(p.x*.02-T*.05,p.y*.05))),0.,.94);c=mix(c,fog,floor(fg*16.+b*.8)/16.);
 vec3 s=vec3(0);for(int k=0;k<Ln;k++){vec3 L=vec3(Lp[k].x-p.x,p.y-Lp[k].y,Lp[k].z);float d=length(L.xy)/Lp[k].w;if(d>=1.)continue;float t=1.-d*d;t*=t;float w=max(dot(n,normalize(L)),0.)*.95+.16;float dz=clamp(1.-abs(z-Lc[k].w)*2.6,0.,1.);s+=Lc[k].rgb*t*w*dz;}
 float sl=max(s.r,max(s.g,s.b));if(sl>0.){float lim=1.25*(1.-exp(-sl*1.05));float q=floor(lim*8.+.2+b*.6)/8.;s*=q/sl;c+=s*(a.rgb*1.15+.05);}
 if(g.z>.05){float f=.86+.14*sin(T*7.+floor(p.x/9.)*3.1)*sin(T*3.3+floor(p.x/9.));vec3 e=a.rgb*(Day>.5?.82:1.18*f);c=mix(c,e,g.z>.95?1.:clamp(1.-z*.35,0.,1.));lum=g.z>.95?.9:Day>.5?0.:.55*(1.-z*.5);}
 o=vec4(c,lum);}`;
  const bF = V + `uniform sampler2D C,O;uniform vec2 R,S;uniform int M;out vec4 o;void main(){vec2 u=gl_FragCoord.xy;if(M==0){vec3 s=vec3(0);for(int y=0;y<4;y++)for(int x=0;x<4;x++){ivec2 i=ivec2(u-.5)*4+ivec2(x,y);vec4 c=texelFetch(C,i,0);vec4 v=texelFetch(O,ivec2(i.x,int(R.y)-1-i.y),0);s+=c.rgb*c.a*(1.-v.a)+v.rgb*v.a*1.15;}o=vec4(s/16.,1);return;}
vec3 s=vec3(0);float w=0.;for(int i=-6;i<=6;i++){float k=exp(-float(i*i)/13.);s+=texture(C,(u+S*float(i))/R).rgb*k;w+=k;}o=vec4(s/w,1);}`;
  const wF = V + `uniform sampler2D C,O,G;uniform vec2 R,GR;uniform float T,Wl,Day,Flash;uniform vec4 moon;uniform vec3 deep,shal,glint;uniform vec4 Rg[6];out vec4 o;${com}
vec3 at(ivec2 i){i=clamp(i,ivec2(0),ivec2(R)-1);vec4 c=texelFetch(C,ivec2(i.x,int(R.y)-1-i.y),0);vec4 v=texelFetch(O,i,0);return mix(c.rgb,v.rgb,v.a);}
void main(){ivec2 i=ivec2(gl_FragCoord.xy);i.y=int(R.y)-1-i.y;vec2 p=vec2(i);float b=B(i);vec3 c;float shore=Wl+floor(2.*sin(p.x*.031)+1.5*sin(p.x*.083+1.)+.5);
 vec4 raw=texelFetch(C,ivec2(i.x,int(R.y)-1-i.y),0);
 if(p.y<shore)c=at(i);else{float d=p.y-shore,k=d/max(1.,R.y-shore);float am=1.+k*5.;float off=sin(p.y*.8-T*1.7+sin(p.x*.03+T*.4)*2.)*am*.5+(vn(vec2(p.x*.06,p.y*.4-T*.9))-.5)*am*1.6;float rp=0.;for(int q=0;q<6;q++){float a=T-Rg[q].z;if(a>0.&&a<2.2){float r=length((p-Rg[q].xy)*vec2(1.,2.6));float w=r-a*34.;rp+=exp(-w*w*.09)*(1.-a/2.2);}}off+=rp*4.;
  ivec2 s=ivec2(i.x+int(floor(off+.5)),int(shore-d*1.22-2.)-int(floor(rp*3.)));vec3 f=at(s);float fr=.74-.3*k;c=mix(mix(shal,deep,floor(k*4.+b)/4.),f,fr);
  float row=vn(vec2(p.x*.045+T*.12,floor(p.y)*.9-T*.35));float ln=step(.76-.03*k,row)*step(.35,h(vec2(floor(p.x/5.),p.y)));c+=glint*ln*.16;
  float mx=abs(p.x-moon.x)/(moon.z*(.45+k*1.1));float gl=(1.-smoothstep(.2,1.,mx))*step(.5,vn(vec2(p.x*.16+T*.5,p.y*1.3-T*1.8)));c=mix(c,glint,gl*step(b,.62)*.75);
  if(d<1.)c=mix(c,glint,.5);else if(d<3.&&vn(vec2(p.x*.22-T*.4,d+T*.6))>.56)c=mix(c,glint,.42);if(rp>.45)c=mix(c,glint,.45);}
 vec3 g=texture(G,vec2((p.x+.5)/R.x,1.-(p.y+.5)/R.y)*R/4./GR).rgb;float gm=max(g.r,max(g.g,g.b));if(gm>0.){ivec2 oi=clamp(i,ivec2(0),ivec2(R)-1);float vf=p.y<shore?texelFetch(O,oi,0).a:0.;c+=g/gm*floor(min(gm*(Day>.5?.3:.8),1.)*10.+b)/10.*.62*(1.-vf*.85);}
 vec2 v=(p/R-.5)*vec2(1.,.8);float vg=1.-smoothstep(.36,.75,length(v))*(Day>.5?.16:.42);c*=floor(vg*14.+b)/14.;o=vec4(c,1);}`;
  const prog = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(p, x); } gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); return p; };
  const done = async p => { const x = gl.getExtension('KHR_parallel_shader_compile'); while (x && !gl.getProgramParameter(p, x.COMPLETION_STATUS_KHR)) await new Promise(r => setTimeout(r, 16)); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p) + gl.getAttachedShaders(p).map(s => gl.getShaderInfoLog(s)).join(' ')); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[n] = gl.getUniformLocation(p, n); } return { p, u }; };
  const mkT = (w, h, flt) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, flt); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); return t; };
  const mkF = (...t) => { const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); t.forEach((x, i) => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, x, 0)); gl.drawBuffers(t.map((_, i) => gl.COLOR_ATTACHMENT0 + i)); return f; };
  function set(id, W, H) { let s = sets[id]; if (s && s.W === W && s.H === H) return s; if (s) { s.t.forEach(t => gl.deleteTexture(t)); s.f.forEach(f => gl.deleteFramebuffer(f)); } const N = gl.NEAREST, gw = Math.ceil(W / 4), gh = Math.ceil(H / 4), a = mkT(W, H, N), b = mkT(W, H, N), l = mkT(W, H, N), g1 = mkT(gw, gh, gl.LINEAR), g2 = mkT(gw, gh, gl.LINEAR), o = mkT(W, H, N); return sets[id] = { W, H, gw, gh, a, b, l, g1, g2, o, t: [a, b, l, g1, g2, o], f: [mkF(a, b), mkF(l), mkF(g1), mkF(g2)] }; }
  async function init() {
    cv = document.createElement('canvas'); gl = cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' }); if (!gl) throw Error('no webgl2');
    const pr = { g: prog(gV, gF), l: prog(quadV, lF), b: prog(quadV, bF), w: prog(quadV, wF) };
    const up = async (src, k) => { const im = new Image(); im.src = src; await im.decode(); tex[k] = mkT(1, 1, gl.NEAREST); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, im); }; await up(A.c, 'c'); await up(A.n, 'n'); for (const k in pr) P[k] = await done(pr[k]);
    P.q = gl.createVertexArray(); gl.bindVertexArray(P.q); const q = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, q); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    P.i = gl.createVertexArray(); gl.bindVertexArray(P.i); gl.bindBuffer(gl.ARRAY_BUFFER, q); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); let off = 0; for (const [n, s] of [['r', 4], ['u', 4], ['k', 4], ['j', 2]]) { const l = gl.getAttribLocation(P.g.p, n); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, s, gl.FLOAT, false, 56, off); gl.vertexAttribDivisor(l, 1); off += s * 4; } gl.bindVertexArray(null); ready = true;
  }
  const bind = (u, t, n) => { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(u, n); };
  /* v: {id,W,H,t,floor,water,moon,mode,props:[name,x,y,z,flip,sway,phase,flash,shake],lights:[x,y,h,r,[rgb],z],rings,over} */
  function render(v, ctx) {
    const { W, H } = v, s = set(v.id, W, H), c = v.mode; if (cv.width < W || cv.height < H) { cv.width = Math.max(cv.width, W); cv.height = Math.max(cv.height, H); }
    gl.disable(gl.BLEND); gl.viewport(0, 0, W, H); const d = new Float32Array(v.props.length * 14); v.props.forEach((p, i) => { const [x, y, w, h, cx, b] = A.m[p[0]], fl = p[4] < 0; d.set([Math.round(p[1] - (fl ? w - cx : cx)), Math.round(p[2] - b), w, h, x, y, w, h, fl ? -1 : 1, p[3], p[5] || 0, p[6] || 0, p[7] || 0, p[8] || 0], i * 14); });
    gl.bindFramebuffer(gl.FRAMEBUFFER, s.f[0]); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.useProgram(P.g.p); let u = P.g.u; gl.uniform2f(u.R, W, H); gl.uniform1f(u.T, v.t); bind(u.C, tex.c, 0); bind(u.N, tex.n, 1); gl.bindVertexArray(P.i); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, d, gl.DYNAMIC_DRAW); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, v.props.length);
    gl.bindVertexArray(P.q); const day = c.day ? 1 : 0;
    gl.bindFramebuffer(gl.FRAMEBUFFER, s.f[1]); gl.useProgram(P.l.p); u = P.l.u; gl.uniform2f(u.R, W, H); gl.uniform1f(u.T, v.t); gl.uniform1f(u.Fl, v.floor); gl.uniform1f(u.Day, day); gl.uniform3fv(u.sky, c.sky); gl.uniform3fv(u.halo, c.halo); gl.uniform3fv(u.cl, c.cloud); for (const k of ['fog', 'amb', 'ground', 'moonC']) gl.uniform3fv(u[k], c[k]); gl.uniform4f(u.moon, ...v.moon, c.rim); const L = v.lights.slice(0, MAXL); gl.uniform1i(u.Ln, L.length); if (L.length) { gl.uniform4fv(u.Lp, L.flatMap(l => l.slice(0, 4))); gl.uniform4fv(u.Lc, L.flatMap(l => [...l[4], l[5]])); } bind(u.C, s.a, 0); bind(u.N, s.b, 1); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, s.o); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, v.over);
    gl.useProgram(P.b.p); u = P.b.u; const blur = (f, src, m, x, y) => { gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.viewport(0, 0, s.gw, s.gh); gl.uniform1i(u.M, m); gl.uniform2f(u.R, m ? s.gw : W, m ? s.gh : H); gl.uniform2f(u.S, x, y); bind(u.C, src, 0); bind(u.O, s.o, 2); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }; blur(s.f[2], s.l, 0, 0, 0); blur(s.f[3], s.g1, 1, 1, 0); blur(s.f[2], s.g2, 1, 0, 1);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.useProgram(P.w.p); u = P.w.u; gl.uniform2f(u.R, W, H); gl.uniform2f(u.GR, s.gw, s.gh); gl.uniform1f(u.T, v.t); gl.uniform1f(u.Wl, v.water); gl.uniform1f(u.Day, day); gl.uniform4f(u.moon, ...v.moon, 0); for (const k of ['deep', 'shal', 'glint']) gl.uniform3fv(u[k], c[k]); gl.uniform4fv(u.Rg, v.rings); bind(u.C, s.l, 0); bind(u.O, s.o, 2); bind(u.G, s.g1, 3); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    ctx.drawImage(cv, 0, cv.height - H, W, H, 0, 0, W, H);
  }
  window.KTL = { init, render, get ready() { return ready; }, map: A.m };
})();
