/* Pfotenbund – Formwerkstatt: aus Rezepten werden weiche, animierbare Anime-Figuren.
   Körper = verschmolzene Grundformen (SDF) → Netz (Surface Nets) → Skelett + Cel-Shading + Tuschekontur. */
(() => {
'use strict';
const T = THREE, PB = window.PB = globalThis.PB ||= {};
const uZeit = PB.uZeit = { value: 0 };
const sstep = PB.sstep = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const lerp = PB.lerp = (a, b, t) => a + (b - a) * t;

/* ---------- Material ---------- */
const stufen = (() => {
  const n = 128, d = new Uint8Array(n);
  for (let i = 0; i < n; i++) { const x = i / n; d[i] = 255 * (.12 + .4 * sstep(.44, .47, x) + .48 * sstep(.56, .59, x)); }
  const t = new T.DataTexture(d, n, 1, T.RedFormat); t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; return t;
})();
const SCHWARZ = PB.SCHWARZ = new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); SCHWARZ.needsUpdate = true;
const U = PB.U = { uLK: { value: SCHWARZ }, uLKs: { value: new T.Vector2(1, 0) }, uZeit, uRausch: { value: null }, uWolk: { value: 0 }, uWolkF: { value: new T.Color('#8f9fd8') }, uNacht: { value: 0 }, uLampe: { value: new T.Vector4(0, -99, 0, 0) }, uDurch: { value: 0 }, uStoer: { value: Array.from({ length: 8 }, () => new T.Vector4(0, -99, 0, .01)) },
  uDP: { value: Array.from({ length: 6 }, () => new T.Vector4(0, -99, 0, .01)) }, uDF: { value: Array.from({ length: 6 }, () => new T.Vector3()) }, uDn: { value: 0 }, uFi: { value: Array.from({ length: 6 }, () => new T.Vector4(0, 0, .01, -99)) }, uFn: { value: 0 },
  uRelief: { value: null }, uRel: { value: 1 }, uAuf: { value: new T.Vector4() }, uGlitz: { value: 0 },
  uNass: { value: 0 }, uSp: { value: SCHWARZ }, uSpM: { value: new T.Matrix4() }, uSpY: { value: new T.Vector4() }, uSoR: { value: new T.Vector3(0, 1, 0) }, uSoF: { value: new T.Vector3() } };
/* Bausteine für bewegtes Licht (glanz.js füllt die Werte): uDP = Ort + Reichweite, uDF = Farbe, uFi = Figuren, die Schatten werfen (x, z, Radius, Oberkante) */
const GL = PB.GL = {
  licht: 'uniform vec4 uDP[6];uniform vec3 uDF[6];uniform int uDn;float dAb(float q){q=max(0.,1.-q);return q*q*.86+.14*smoothstep(.34,.4,q)*q;}\n',
  /* Schatten einer Figur im Licht L auf dem Punkt p: Strahl gegen aufrechte Walzen, weicher mit dem Abstand */
  schatten: 'uniform vec4 uFi[6];uniform int uFn;float wurf(vec3 p,vec3 L){float o=1.;vec2 v=L.xz-p.xz;float vv=dot(v,v)+1e-4;for(int j=0;j<6;j++){if(j>=uFn)break;vec4 c=uFi[j];if(distance(c.xy,L.xz)<c.z+.16)continue;vec2 k=c.xy-p.xz;float t=clamp(dot(k,v)/vv,0.,1.),d=length(k-v*t),y=p.y+t*(L.y-p.y),w=.1+.055*length(k);o*=1.-smoothstep(c.z+w,c.z-w,d)*smoothstep(c.w+.12,c.w-.3,y)*smoothstep(9.,3.,length(k));}return o;}\n',
  /* Spiegelbild und Glanzpunkte: uSpY = Höhe der Spiegelfläche, Stärke, Regen, Art (0 Wasser, 1 Öl, 2 Eis) */
  spiegel: 'uniform sampler2D uSp;uniform mat4 uSpM;uniform vec4 uSpY;uniform vec3 uSoR,uSoF;vec3 spB(vec3 p,vec2 wo){vec4 q=uSpM*vec4(p,1.);return texture2D(uSp,clamp(q.xy/q.w+wo*clamp(12./q.w,.2,1.3),.003,.997)).rgb;}\nvec3 dGl(vec3 p,vec3 bl,vec3 n,float h){vec3 r=reflect(-bl,n),s=vec3(0.);for(int i=0;i<6;i++){if(i>=uDn)break;vec3 v=uDP[i].xyz-p;float d=length(v);s+=uDF[i]*pow(max(dot(r,v/d),0.),h)*smoothstep(1.7,.2,d/uDP[i].w);}return s;}\n',
  pfuetze: 'float pfuetze(vec2 p){float n=texture2D(uRausch,p*.043+.17).r+.3*(texture2D(uRausch,p*.19).r-.5),s=mix(.69,.565,uNass);return smoothstep(s,s+.022,n)*smoothstep(.02,.12,uNass);}\n',
  ringe: 'vec2 ringe(vec2 p){vec2 s=vec2(0.);for(int i=0;i<2;i++){vec2 q=p*(1.25+float(i)*.7)+float(i)*3.7,z=floor(q),f=fract(q)-.5;float h=fract(sin(dot(z,vec2(12.9898,78.233)))*43758.5453),t=fract(uZeit*.85+h*7.),e;f+=vec2(h-.5,fract(h*17.)-.5)*.5;e=length(f);s+=f/(e+.02)*sin((e-t*.46)*46.)*smoothstep(.1,0.,abs(e-t*.46))*(1.-t);}return s;}\n'
};
/* Anime-Schattierung mit gemalter Oberfläche, Sonnenkante und ziehenden Wolkenschatten.
   boden: Wiese/Wege bekommen feine Struktur · laub: Blätterkarten behalten runde Normalen · glanz: harter Lichtpunkt */
/* Was zwischen Kamera und Held steht, wird gerastert durchsichtig: Zylinder um die Blickachse */
const DURCH = `if(uDurch>.01){ vec3 ax=uLampe.xyz-cameraPosition; float al=length(ax); ax/=al; vec3 zu=vPW-cameraPosition; float tf=dot(zu,ax); if(tf<al-1.3){ float ab=length(zu-ax*tf),sicht=smoothstep(1.5,2.7,ab)+smoothstep(al-2.4,al-1.3,tf); sicht=mix(1.,sicht,uDurch); if(sicht<.98&&sicht<=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))+.01) discard; } }`;
PB.DURCH = DURCH;
/* Nasser Boden: alles dunkelt nach und glänzt, in Mulden stehen Pfützen mit Spiegelbild. Öl schillert, Eis bleibt hell und matt */
const NASS = `
      if(uNass>.01){ vec3 bl=normalize(cameraPosition-vPW); float fr=pow(1.-max(bl.y,0.),2.2),pf=pfuetze(vPW.xz)*smoothstep(.965,.99,nW.y)*smoothstep(2.6,1.7,vPW.y),eis=step(1.5,uSpY.w),oel=step(.5,uSpY.w)*(1.-eis);
        vec2 kr=vec2(texture2D(uRausch,vPW.xz*.19+uZeit*.004).r,texture2D(uRausch,vPW.zx*.17-uZeit*.003).r)-.5,wo=kr*.05*(1.-pf)+kr.yx*(.012+eis*.03)*pf; if(uSpY.z>.02) wo+=ringe(vPW.xz)*.013*uSpY.z*pf;
        vec3 sp=mix(uHim*.85,spB(vPW,wo),uSpY.y)*mix(1.,.86,oel); sp=mix(vec3(dot(sp,vec3(.33)))*vec3(1.06,1.,.9),sp,mix(1.,.62,oel)); vec3 na=normalize(vec3(kr.x*.5*(1.-pf)+wo.x*4.,1.,kr.y*.5*(1.-pf)+wo.y*4.)),un=outgoingLight*mix(1.,.8,uNass*(1.-eis));
        un+=(sp*.1*fr+dGl(vPW,bl,na,16.)*.3)*uNass; vec3 gr=mix(un*mix(.42,.2,oel),mix(un,vec3(dot(un,vec3(.33)))*vec3(.86,1.04,1.24),.75),eis);
        if(oel>.5){ vec3 ir=.5+.5*cos(6.283*(vec3(0.,.33,.67)+texture2D(uRausch,vPW.xz*.12+uZeit*.004).r*3.+fr*1.4)); gr+=ir*(.012+.07*dot(sp,vec3(.33))); }
        gr=mix(gr,sp,(.2+.7*fr)*mix(1.,.62,eis))+dGl(vPW,bl,na,300.)*1.1+uSoF*pow(max(dot(reflect(-bl,na),uSoR),0.),240.)*.8; outgoingLight=mix(un,gr,pf); }`,
/* Glatte Flächen wie Marmor und nasse Planken spiegeln schwach, aber nur nahe der Spiegelhöhe */
BLANK = `
      { float bk=max(uBlank,uNass*.3)*smoothstep(.93,.985,nW.y); if(bk>.01){ vec3 bl=normalize(cameraPosition-vPW); float fr=.25+.75*pow(1.-max(bl.y,0.),2.2); vec2 kr=(texture2D(uRausch,vPW.xz*.4).rg-.5)*.02; outgoingLight=mix(outgoingLight,spB(vPW,kr),bk*fr*uSpY.y*smoothstep(1.7,.9,abs(vPW.y-uSpY.x)))+dGl(vPW,bl,normalize(vec3(kr.x*3.,1.,kr.y*3.)),40.)*bk*.8; } }`;
PB.toon = (o = {}) => {
  const { rim = .22, wind = 0, malen = .16, boden = 0, laub = 0, glanz = 0, figur = 0, blank = 0, haar = 0, fell = 0, ...rest } = o, fest = !laub && !figur;
  const m = new T.MeshToonMaterial({ gradientMap: stufen, ...rest });
  m.onBeforeCompile = s => {
    s.uniforms.uRim = { value: rim }; s.uniforms.uWind = { value: wind }; s.uniforms.uMal = { value: malen }; s.uniforms.uGlanz = { value: glanz }; s.uniforms.uBlank = { value: blank }; Object.assign(s.uniforms, U); if (figur) s.uniforms.uSch = m.userData.sch ||= { value: 0 };
    s.vertexShader = 'uniform float uWind,uZeit;varying vec3 vPW,vPO;\n' + (laub ? GL.licht + 'uniform vec4 uAuf;varying vec3 vDL;\n' : '') + s.vertexShader.replace('#include <color_vertex>', '#include <color_vertex>\n' + (laub ? '#ifdef USE_COLOR\n if(color.r>1.9) vColor.rgb=uAuf.rgb*color.r*.36;\n#endif' : '')).replace('#include <begin_vertex>', `#include <begin_vertex>
      vPO=position;
      #ifdef USE_INSTANCING
        vec3 wp=instanceMatrix[3].xyz; float wk=uWind*max(0.,position.y);
        transformed.x+=sin(uZeit*1.7+wp.x*.35+wp.z*.22)*wk; transformed.z+=cos(uZeit*1.3+wp.z*.4)*wk*.6;
        ${laub ? 'float fl=sin(uZeit*3.1+position.x*5.+position.y*4.+wp.x)*.022; transformed+=vec3(fl,fl*.6,-fl);' : ''}
      #endif`).replace('#include <project_vertex>', `#include <project_vertex>
      vec4 wq=vec4(transformed,1.);
      #ifdef USE_INSTANCING
        wq=instanceMatrix*wq;
      #endif
      vPW=(modelMatrix*wq).xyz;${laub ? 'vDL=vec3(0.);for(int i=0;i<6;i++){if(i>=uDn)break;vDL+=uDF[i]*dAb(distance(vPW,uDP[i].xyz)/uDP[i].w)*.72;}' : ''}`);
    s.fragmentShader = (figur ? 'uniform float uSch;' : '') + 'uniform sampler2D uLK;uniform vec2 uLKs;uniform vec4 uLampe;uniform float uDurch;uniform float uRim,uMal,uZeit,uWolk,uGlanz;uniform sampler2D uRausch;uniform vec3 uWolkF;varying vec3 vPW,vPO;\n' + (laub ? 'varying vec3 vDL;\n' : GL.licht) + (boden ? GL.schatten + 'uniform sampler2D uRelief;uniform float uRel;\n' : '') + (figur ? '' : 'uniform vec4 uAuf;uniform float uGlitz;\n') + (fest ? 'uniform float uNass,uBlank;uniform vec3 uHim;\n' + GL.spiegel : '') + (boden ? GL.pfuetze + GL.ringe : '') + s.fragmentShader.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n' + (figur || boden ? '' : DURCH)).replace('#include <map_fragment>', '#include <map_fragment>\n' + (boden ? `
      { float g1=texture2D(uRausch,vPW.xz*.31).g,g2=texture2D(uRausch,vPW.zx*.083+.3).r,g3=texture2D(uRausch,vPW.xz*.021).r;
        vec3 gk=diffuseColor.rgb*(.86+.17*smoothstep(.42,.58,g1)+.12*smoothstep(.46,.56,g2)); gk=mix(gk,gk*vec3(1.12,1.08,.82),smoothstep(.45,.7,g3)*.6); diffuseColor.rgb=mix(diffuseColor.rgb,gk,float(${boden})); }
      /* Steinchen und Schollen: nah scharf, fern nur noch grobe Flecken */
      vec4 rl1=texture2D(uRelief,vPW.xz*.34),rl2=texture2D(uRelief,mat2(.8,.6,-.6,.8)*vPW.xz*.109+.3); float rlw=(1.-smoothstep(12.,38.,distance(cameraPosition,vPW)))*uRel;
      diffuseColor.rgb*=mix(1.,.5+rl1.a,.62*rlw)*mix(1.,.62+.76*rl2.a,.7*uRel); diffuseColor.rgb=mix(diffuseColor.rgb,mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.33))),.45)*(.86+.5*rl1.b),smoothstep(.02,.4,rl1.b)*rlw*.5);` : `
      { vec3 no=abs(cross(dFdx(vPO),dFdy(vPO))); no/=max(max(no.x,no.y),max(no.z,1e-9)); no*=no*no; no/=no.x+no.y+no.z; float st=texture2D(uRausch,vPO.xy*vec2(1.1,.8)+vPO.z*.13).g*no.z+texture2D(uRausch,vPO.zy*vec2(1.1,.8)+.37).g*no.x+texture2D(uRausch,vPO.xz*.62+.71).r*no.y; float mu=(smoothstep(.36,.64,st)-.5)*uMal;
        #ifdef USE_COLOR
        /* Graues ist Stein: Körnung, Flecken und feine Risse statt Maserung */
        float fg=max(vColor.r,max(vColor.g,vColor.b)),kuehl=step(vColor.r,vColor.b)*.3,stn=(1.-smoothstep(.3+kuehl,.46+kuehl,(fg-min(vColor.r,min(vColor.g,vColor.b)))/max(fg,.02)))*smoothstep(.02,.07,fg);
        if(stn>.01){ vec2 sa=vPO.zy*.37+.61,sb=vPO.xz*.37+.23,sc=vPO.xy*.37; float f1=texture2D(uRausch,sc).r*no.z+texture2D(uRausch,sa).r*no.x+texture2D(uRausch,sb).r*no.y,f2=texture2D(uRausch,sc*6.3).r*no.z+texture2D(uRausch,sa*6.3).r*no.x+texture2D(uRausch,sb*6.3).r*no.y,ri=1.-smoothstep(.004,.022,abs(f1-.5+(f2-.5)*.1)); mu=mix(mu,((f1-.5)*1.5+(f2-.5)*1.15)*(uMal*.8+.06)-ri*.2*smoothstep(.04,.2,uMal),stn); }
        #endif
        diffuseColor.rgb*=1.+mu; }`))
      .replace('#include <color_fragment>', '#include <color_fragment>' + (figur ? `
      if(uSch>.5){ vec3 ak=vec3(.57735),q=diffuseColor.rgb*cos(2.5)+cross(ak,diffuseColor.rgb)*sin(2.5)+ak*dot(ak,diffuseColor.rgb)*(1.-cos(2.5)); float gr=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b)),sa=gr-min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b)); diffuseColor.rgb=mix(gr*vec3(1.,.8,.42),max(q,0.)*1.12,smoothstep(.08,.3,sa)); }` : ''))
      .replace('#include <normal_fragment_begin>', laub ? 'vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;' : '#include <normal_fragment_begin>' + (boden ? '\n{ vec2 rs=(rl1.xy-.5)*1.25*rlw+(rl2.xy-.5)*.7*uRel; normal=normalize(normal-(viewMatrix*vec4(rs.x,0.,rs.y,0.)).xyz); }' : ''))
      /* Schnee, Asche oder Moos liegt auf allem, was nach oben zeigt */
      .replace('#include <lights_toon_fragment>', (figur || boden ? '' : `if(uAuf.w>.01){ float ar=texture2D(uRausch,vPW.xz*.23+vPW.y*.11).r,ah=(vec4(normal,0.)*viewMatrix).y,am=smoothstep(.46,.64,ah+(ar-.5)*1.1)*uAuf.w${laub ? '*.72*smoothstep(.35,.6,texture2D(uRausch,vPO.xz*.9+vPO.y*.7).r+ah*.3)' : ''}; diffuseColor.rgb=mix(diffuseColor.rgb,uAuf.rgb*(.82+.36*ar),am); }`) + '\n#include <lights_toon_fragment>')
      .replace('#include <opaque_fragment>', `
      float rimF=1.-abs(dot(normalize(normal),normalize(vViewPosition))),seite=.35;
      #if NUM_DIR_LIGHTS > 0
        seite=.3+.95*max(0.,dot(normalize(normal),directionalLights[0].direction)*.6+.4);
        ${glanz ? 'vec3 hv=normalize(directionalLights[0].direction+normalize(vViewPosition)); outgoingLight+=directionalLights[0].color*smoothstep(.93,.96,dot(normalize(normal),hv))*uGlanz;' : ''}
      #endif
      outgoingLight+=diffuseColor.rgb*vec3(1.,.96,.88)*smoothstep(.56,.72,rimF)*uRim*2.*seite;
      ${figur ? 'if(uSch>.5){ float fu=texture2D(uRausch,vPO.xy*2.3+vPO.z).b,tw=sin(uZeit*3.+fu*60.+vPO.y*9.); outgoingLight+=vec3(1.5,1.25,.6)*smoothstep(.86,.96,fu)*smoothstep(.2,1.,tw)+diffuseColor.rgb*smoothstep(.5,.8,rimF)*.7; }' : ''}
      float ws=texture2D(uRausch,vPW.xz*.0065+vec2(uZeit*.0042,uZeit*.0026)).r; outgoingLight*=mix(vec3(1.),uWolkF,smoothstep(.55,.64,ws)*uWolk*${figur ? '.3' : '1.'});
      { float ld=distance(vPW,uLampe.xyz),lf=uLampe.w*(.55*smoothstep(7.5,1.2,ld)+.3*smoothstep(4.6,4.2,ld)+.22*smoothstep(7.4,7.,ld)); outgoingLight+=diffuseColor.rgb*vec3(1.08,.68,.34)*lf; }
      ${laub ? `
      #if NUM_DIR_LIGHTS > 0
        { float gl=max(-dot(normalize(vViewPosition),directionalLights[0].direction),0.); outgoingLight+=diffuseColor.rgb*vec3(1.1,1.05,.6)*directionalLights[0].color*gl*gl*.13; }
      #endif
      outgoingLight+=diffuseColor.rgb*vDL;` : `vec3 nW=(vec4(normalize(normal),0.)*viewMatrix).xyz,dl=vec3(0.); float lSch=1.;
      for(int i=0;i<6;i++){ if(i>=uDn) break; vec3 v=uDP[i].xyz-vPW; float d=length(v),q=d/uDP[i].w; if(q<1.){ float a=dAb(q)*(smoothstep(-.3,.42,dot(nW,v/d))*.88+.12);
        ${boden ? 'if(i<3){ float o=wurf(vPW,uDP[i].xyz); lSch*=mix(1.,o,min(1.,a*2.)*.75); a*=mix(.16,1.,o); }' : ''} dl+=uDF[i]*a; } }
      outgoingLight+=(diffuseColor.rgb*.94+.015)*dl;${boden ? 'nW=(vec4(normalize(nonPerturbedNormal),0.)*viewMatrix).xyz; /* Pfützen stehen auf der glatten Fläche, nicht auf dem Relief */' : figur ? '' : `
      #if defined(USE_COLOR)||defined(USE_COLOR_ALPHA)
        outgoingLight=max(outgoingLight,diffuseColor.rgb*smoothstep(1.1,1.5,max(vColor.r,max(vColor.g,vColor.b)))); /* überhelle Farben leuchten selbst: Lava, Glut */
      #endif`}`}
      if(uLKs.y>.01){ vec2 lu=vec2(vPW.x,-vPW.z)*uLKs.x+.5; vec3 lk=texture2D(uLK,lu).rgb; float lh=smoothstep(8.5,2.6,vPW.y)*uLKs.y*${laub ? '.62' : boden ? '.9' : '1.05'};
        ${boden || laub ? '' : `const vec3 su=vec3(1.); float le=.7*uLKs.x,l0=dot(lk,su); vec2 lg=vec2(dot(texture2D(uLK,lu+vec2(le,0.)).rgb,su)-l0,l0-dot(texture2D(uLK,lu+vec2(0.,le)).rgb,su)); float ll=length(lg); lh*=mix(1.,smoothstep(-.35,.5,dot(nW.xz,lg/(ll+1e-4))+.35*nW.y)*1.25+.12,smoothstep(.004,.05,ll));`}
        outgoingLight+=(diffuseColor.rgb*.92+.035)*lk*lh${laub ? '' : '*lSch'}; }${boden ? NASS : fest ? BLANK : ''}${figur ? '' : `
      if(uGlitz>.01){ vec3 bv=normalize(cameraPosition-vPW); float gz=texture2D(uRausch,vPW.xz*1.3+bv.xz*.4+vPW.y).g*texture2D(uRausch,vPW.zx*1.1-bv.zx*.35).g; outgoingLight+=vec3(.9,1.,1.25)*smoothstep(.47,.55,gz)*uGlitz*${boden ? '1.' : 'smoothstep(.3,.7,dot(diffuseColor.rgb,vec3(.33)))'}*(1.-smoothstep(16.,34.,distance(cameraPosition,vPW)))*dot(outgoingLight,vec3(.6)); }`}
      #include <opaque_fragment>`);
    if (haar) { const h = PB.haare.glsl; s.vertexShader = h.v0 + s.vertexShader.replace('#include <skinnormal_vertex>', '#include <skinnormal_vertex>' + h.v1); s.fragmentShader = h.f0 + s.fragmentShader.replace('#include <opaque_fragment>', h.f1 + '#include <opaque_fragment>'); }
  };
  /* Fellbüschel: sechs Haare nebeneinander, jedes verschieden lang und hell; an der Wurzel dunkler. Weit weg reicht die glatte Form */
  if (fell) { const vor = m.onBeforeCompile; m.onBeforeCompile = s => { vor(s); s.vertexShader = 'attribute vec3 fe;varying vec3 vFe;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvFe=fe;'); s.fragmentShader = 'varying vec3 vFe;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      if(vFe.y>=0.){ float hx=(vFe.x*.5+.5)*6.+vFe.z*9.,lx=abs(fract(hx)-.5)*2.,nah=1.-smoothstep(.3,.85,fwidth(hx)),z1=fract(sin(floor(hx)*12.99+vFe.z*78.2)*43758.5),z2=fract(z1*57.3);
        if(vFe.y>mix(.97-.34*abs(vFe.x),(1.-.3*vFe.x*vFe.x)*(.64+.36*z1)*(1.-.24*lx*lx),nah)) discard;
        diffuseColor.rgb*=mix(.78,1.05,smoothstep(0.,.6,vFe.y))*mix(1.,(.9+.2*z2)*(1.-.22*lx*lx),nah); }`); }; }
  m.customProgramCacheKey = () => `pb-toon${fell ? 'F' : ''}${boden ? 'b' + boden : ''}${laub ? 'l' : ''}${glanz ? 'g' : ''}${figur ? 'f' : ''}${haar ? 'h' : ''}`;
  return m;
};
PB.kontur = (dicke = .012, farbe = '#2b1d2e', wind = 0, figur = 0) => {
  const m = new T.MeshBasicMaterial({ color: farbe, side: T.BackSide });
  m.onBeforeCompile = s => {
    s.uniforms.uDicke = { value: dicke }; s.uniforms.uWind = { value: wind }; Object.assign(s.uniforms, U);
    if (!figur) { s.vertexShader = 'varying vec3 vPW;\n' + s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
      vec4 wq=vec4(transformed,1.);
      #ifdef USE_INSTANCING
        wq=instanceMatrix*wq;
      #endif
      vPW=(modelMatrix*wq).xyz;`); s.fragmentShader = 'uniform vec4 uLampe;uniform float uDurch;varying vec3 vPW;\n' + s.fragmentShader.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif(uDurch>.5&&distance(vPW,cameraPosition)<4.4) discard;\n' + DURCH); }
    s.vertexShader = 'uniform float uDicke,uWind,uZeit;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vec4 kq=vec4(position,1.);
      #ifdef USE_INSTANCING
        kq=instanceMatrix*kq;
      #endif
      float kd=length((modelViewMatrix*kq).xyz); transformed+=normal*uDicke*clamp(kd*.125,${figur ? '.5' : '.26'},1.)*(1.-.75*smoothstep(38.,80.,kd));
      #ifdef USE_INSTANCING
        vec3 wp=instanceMatrix[3].xyz; float wk=uWind*max(0.,position.y);
        transformed.x+=sin(uZeit*1.7+wp.x*.35+wp.z*.22)*wk; transformed.z+=cos(uZeit*1.3+wp.z*.4)*wk*.6;
      #endif`);
  };
  m.userData.kontur = 1; m.customProgramCacheKey = () => 'pb-kontur' + (figur ? 'f' : '');
  return m;
};
/* Einfache Requisite mit Kontur */
PB.teil = (geo, farbe, dicke = .025, o = {}) => {
  const g = new T.Group(), m = new T.Mesh(geo, PB.toon({ color: farbe, ...o }));
  m.castShadow = m.receiveShadow = true; g.add(m);
  if (dicke) g.add(new T.Mesh(geo, PB.kontur(dicke)));
  return g;
};

/* ---------- SDF ---------- */
function primD(p, x, y, z) {
  if (p.t === 0) {
    let u = x - p.x, w = y - p.y; if (p.dc) { const q = u * p.dc + w * p.ds; w = w * p.dc - u * p.ds; u = q; } const a = u / p.sx, b = w / p.sy, c = (z - p.z) / p.sz;
    const k0 = Math.sqrt(a * a + b * b + c * c); if (k0 < 1e-5) return -Math.min(p.sx, p.sy, p.sz);
    const k1 = Math.sqrt((a / p.sx) ** 2 + (b / p.sy) ** 2 + (c / p.sz) ** 2);
    return k0 * (k0 - 1) / k1;
  }
  const f = p.f, dx = x - p.x, dy = y - p.y, dz = (z - p.z) / f, ex = p.x2 - p.x, ey = p.y2 - p.y, ez = (p.z2 - p.z) / f;
  let h = (dx * ex + dy * ey + dz * ez) / (ex * ex + ey * ey + ez * ez); h = h < 0 ? 0 : h > 1 ? 1 : h;
  const qx = dx - ex * h, qy = dy - ey * h, qz = dz - ez * h;
  return (Math.sqrt(qx * qx + qy * qy + qz * qz) - p.r - (p.r2 - p.r) * h) * Math.min(1, f);
}
function feld(prims, x, y, z) {
  let d = 1e9;
  for (let i = 0; i < prims.length; i++) {
    const p = prims[i], e = primD(p, x, y, z), k = p.k, m = d < e ? d : e, h = k - Math.abs(d - e);
    d = h > 0 ? m - h * h / k * .25 : m;
  }
  return d;
}
/* Dieselben Formen als flaches Zahlenfeld: Das Netz fragt sie millionenfach ab, so geht es rund doppelt so schnell */
const FL = 13;
function flach(L) {
  const A = new Float64Array(L.length * FL);
  for (let i = 0, o = 0; i < L.length; i++, o += FL) { const p = L[i]; A[o + 1] = p.x; A[o + 2] = p.y; A[o + 3] = p.z; A[o + 12] = p.k;
    if (p.t === 0) { A[o] = p.dc ? 2 : 0; A[o + 4] = 1 / p.sx; A[o + 5] = 1 / p.sy; A[o + 6] = 1 / p.sz; A[o + 7] = p.dc || 1; A[o + 8] = p.ds || 0; A[o + 9] = Math.min(p.sx, p.sy, p.sz); }
    else { const ex = p.x2 - p.x, ey = p.y2 - p.y, ez = (p.z2 - p.z) / p.f; A[o] = 1; A[o + 4] = ex; A[o + 5] = ey; A[o + 6] = ez; A[o + 7] = 1 / (ex * ex + ey * ey + ez * ez); A[o + 8] = p.r; A[o + 9] = p.r2 - p.r; A[o + 10] = 1 / p.f; A[o + 11] = Math.min(1, p.f); } }
  return A;
}
function primF(A, o, x, y, z) {
  const t = A[o]; let u = x - A[o + 1], w = y - A[o + 2]; const q = z - A[o + 3];
  if (t !== 1) {
    if (t === 2) { const v = u * A[o + 7] + w * A[o + 8]; w = w * A[o + 7] - u * A[o + 8]; u = v; } const a = u * A[o + 4], b = w * A[o + 5], c = q * A[o + 6], k0 = Math.sqrt(a * a + b * b + c * c); if (k0 < 1e-5) return -A[o + 9];
    const d = a * A[o + 4], e = b * A[o + 5], f = c * A[o + 6]; return k0 * (k0 - 1) / Math.sqrt(d * d + e * e + f * f);
  }
  const g = q * A[o + 10], ex = A[o + 4], ey = A[o + 5], ez = A[o + 6]; let h = (u * ex + w * ey + g * ez) * A[o + 7]; h = h < 0 ? 0 : h > 1 ? 1 : h; const a = u - ex * h, b = w - ey * h, c = g - ez * h;
  return (Math.sqrt(a * a + b * b + c * c) - A[o + 8] - A[o + 9] * h) * A[o + 11];
}
function feldF(A, x, y, z) { let d = 1e9; for (let o = 0; o < A.length; o += FL) { const e = primF(A, o, x, y, z), k = A[o + 12], h = k - Math.abs(d - e); d = d < e ? d : e; if (h > 0) d -= h * h / k * .25; } return d; }
PB.netz = (prims, h, farbeAn, knochen, tau = .009, fein = 0) => {
  if (!knochen) h *= PB.grobBaum || 1;
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  const inc = (x, y, z, a, b, c) => { [[x, a], [y, b], [z, c]].forEach(([v, r], i) => { lo[i] = Math.min(lo[i], v - r); hi[i] = Math.max(hi[i], v + r); }); };
  for (const p of prims) p.t === 0 ? inc(p.x, p.y, p.z, p.dc ? Math.max(p.sx, p.sy) : p.sx, p.dc ? Math.max(p.sx, p.sy) : p.sy, p.sz) : (inc(p.x, p.y, p.z, p.r, p.r, p.r * p.f), inc(p.x2, p.y2, p.z2, p.r2, p.r2, p.r2 * p.f));
  const m = .07 + 2 * h; for (let i = 0; i < 3; i++) { lo[i] -= m; hi[i] += m; }
  const nx = Math.ceil((hi[0] - lo[0]) / h) + 1, ny = Math.ceil((hi[1] - lo[1]) / h) + 1, nz = Math.ceil((hi[2] - lo[2]) / h) + 1;
  const v = new Float32Array(nx * ny * nz), I = (x, y, z) => x + nx * (y + ny * z), B = 4, rad = B * h * .87 * 1.5 + .05, bnx = Math.ceil(nx / B), bny = Math.ceil(ny / B), Lnah = new Map(), ALL = flach(prims), D = new Float64Array(prims.length), voll = { L: prims, A: ALL }, aktiv = []; let LP = voll;
  /* Nur Grundformen, die in diesem Würfel überhaupt mitreden können – Reihenfolge bleibt erhalten */
  const nahe = (i, j, l, x, y, z) => { let m = 1e9; for (let q = 0; q < D.length; q++) { D[q] = primF(ALL, q * FL, x, y, z); if (D[q] < m) m = D[q]; } const g = Math.max(m, 0) + B * h * 2.2 + .16, L = prims.filter((p, q) => D[q] < g + p.k); LP = { L, A: flach(L) }; Lnah.set(i + bnx * (j + bny * l), LP); aktiv.push(i * B, j * B, l * B); };
  for (let bz = 0; bz < nz; bz += B) for (let by = 0; by < ny; by += B) for (let bx = 0; bx < nx; bx += B) {
    const mx = lo[0] + (bx + 1.5) * h, my = lo[1] + (by + 1.5) * h, mz = lo[2] + (bz + 1.5) * h, c = feldF(ALL, mx, my, mz), weit = Math.abs(c) > rad;
    if (!weit) nahe(bx / B, by / B, bz / B, mx, my, mz);
    for (let z = bz; z < Math.min(nz, bz + B); z++) for (let y = by; y < Math.min(ny, by + B); y++) for (let x = bx; x < Math.min(nx, bx + B); x++)
      v[I(x, y, z)] = weit ? c : feldF(LP.A, lo[0] + x * h, lo[1] + y * h, lo[2] + z * h);
  }
  const idx = new Int32Array(v.length).fill(-1), pos = [], ind = [];
  const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], c = new Float32Array(8);
  /* Nur Blöcke, in deren Nähe die Oberfläche verläuft */
  const zellen = (u, f) => { for (let q = 0; q < aktiv.length; q += 3) { const X = aktiv[q], Y = aktiv[q + 1], Z = aktiv[q + 2], xe = Math.min(nx - 1, X + B), ye = Math.min(ny - 1, Y + B), ze = Math.min(nz - 1, Z + B); for (let z = Math.max(u, Z); z < ze; z++) for (let y = Math.max(u, Y); y < ye; y++) for (let x = Math.max(u, X), i = I(x, y, z); x < xe; x++, i++) f(x, y, z, i); } }, ECK = [0, 1, nx, nx + 1, nx * ny, nx * ny + 1, nx * ny + nx, nx * ny + nx + 1];
  zellen(0, (x, y, z, o) => {
    let mask = 0; for (let i = 0; i < 8; i++) if ((c[i] = v[o + ECK[i]]) < 0) mask |= 1 << i;
    if (mask === 0 || mask === 255) return;
    let sx = 0, sy = 0, sz = 0, n = 0;
    for (const [a, b] of E) if (c[a] < 0 !== c[b] < 0) {
      const t = c[a] / (c[a] - c[b]);
      sx += lerp(a & 1, b & 1, t); sy += lerp(a >> 1 & 1, b >> 1 & 1, t); sz += lerp(a >> 2, b >> 2, t); n++;
    }
    idx[o] = pos.length / 3; pos.push(lo[0] + (x + sx / n) * h, lo[1] + (y + sy / n) * h, lo[2] + (z + sz / n) * h);
  });
  const quad = (a, b, c, d, f) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; f ? ind.push(a, b, c, a, c, d) : ind.push(a, c, b, a, d, c); };
  const YY = nx, ZZ = nx * ny; zellen(1, (x, y, z, o) => {
    const s = v[o] < 0;
    if (s !== v[o + 1] < 0) quad(idx[o - YY - ZZ], idx[o - ZZ], idx[o], idx[o - YY], s);
    if (s !== v[o + YY] < 0) quad(idx[o - 1 - ZZ], idx[o - 1], idx[o], idx[o - ZZ], s);
    if (s !== v[o + ZZ] < 0) quad(idx[o - 1 - YY], idx[o - YY], idx[o], idx[o - 1], s);
  });
  const nor = [], col = [], si = [], sw = [], e = h * .6, ds = new Float32Array(prims.length), bw = new Float32Array(knochen || 1);
  /* Normale, Farbe und Knochen eines Punkts. ran: Der Punkt liegt noch neben der Oberfläche und rückt erst heran */
  /* satt: die Grundform, deren Farbe allein gilt (an Nähten) */
  const PR = [], fk = p => p.fk ??= (p.c.r * 255 + .5 | 0) << 16 | (p.c.g * 255 + .5 | 0) << 8 | (p.c.b * 255 + .5 | 0);
  const punkt = (i, ran, satt) => {
    let x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2]; const { L: PN, A: PA } = Lnah.get(((x - lo[0]) / h / B | 0) + bnx * (((y - lo[1]) / h / B | 0) + bny * ((z - lo[2]) / h / B | 0))) || voll;
    let a = feldF(PA, x + e, y, z) - feldF(PA, x - e, y, z), b = feldF(PA, x, y + e, z) - feldF(PA, x, y - e, z), g = feldF(PA, x, y, z + e) - feldF(PA, x, y, z - e);
    const l = Math.hypot(a, b, g) || 1; nor[i * 3] = a / l; nor[i * 3 + 1] = b / l; nor[i * 3 + 2] = g / l; if (ran) { const d = Math.max(-h * .3, Math.min(h * .3, feldF(PA, x, y, z))); x = pos[i * 3] -= d * a / l; y = pos[i * 3 + 1] -= d * b / l; z = pos[i * 3 + 2] -= d * g / l; }
    let dm = 1e9, nah = 0; const pn = PN.length; for (let j = 0; j < pn; j++) { ds[j] = primF(PA, j * FL, x, y, z); if (ds[j] < dm) { dm = ds[j]; nah = j; } }
    PR[i] = satt || PN[nah]; let r = 0, gg = 0, bb = 0, s = 0; bw.fill(0);
    for (let j = 0; j < pn; j++) {
      const q = ds[j] - dm, w = Math.exp(-q / tau), c = PN[j].c; r += c.r * w; gg += c.g * w; bb += c.b * w; s += w;
      if (knochen) bw[PN[j].b] += Math.exp(-q / .035);
    }
    let dom = 0;
    if (knochen) {
      let sum = 0; const best = [0, 1, 2, 3];
      const ord = Array.from(bw.keys()).sort((p, q) => bw[q] - bw[p]).slice(0, 4); while (ord.length < 4) ord.push(0);
      ord.forEach((o, k) => { best[k] = bw.length > k ? bw[o] : 0; sum += best[k]; });
      ord.forEach((o, k) => { si[i * 4 + k] = o; sw[i * 4 + k] = best[k] / sum; }); dom = ord[0];
    }
    const f = fein ? [PR[i].c.r, PR[i].c.g, PR[i].c.b] : [r / s, gg / s, bb / s]; farbeAn && farbeAn(f, x, y, z, dom, nor[i * 3 + 1], PR[i]); col[i * 3] = f[0]; col[i * 3 + 1] = f[1]; col[i * 3 + 2] = f[2];
  };
  for (let i = 0, N = pos.length / 3; i < N; i++) punkt(i, fein); /* feine Netze rücken an die wahre Oberfläche, sonst schrumpfen Nase und Finger */
  /* Schnittlinien von Stoff: kante(x, y, z) wechselt dort das Vorzeichen. Das Netz wird genau auf der Null geteilt,
     jede Seite bekommt eigene Punkte mit eigener Farbe. So entsteht eine messerscharfe Kante */
  for (const kante of farbeAn?.kanten || []) {
    const alt = ind.splice(0), M = new Map(), K = []; for (let i = 0, N = pos.length / 3; i < N; i++) K[i] = kante(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]);
    const neu = (a, b) => { const k = a < b ? a * 1e6 + b : b * 1e6 + a; let m = M.get(k); if (m) return m; const t = K[a] / (K[a] - K[b]), i = pos.length / 3, S = [a, b].map(q => [pos[q * 3], pos[q * 3 + 1], pos[q * 3 + 2]]); m = {};
      pos.push(...[0, 1, 2].map(q => S[0][q] + (S[1][q] - S[0][q]) * t)); punkt(i, 1); const P = pos.slice(i * 3, i * 3 + 3), n = nor.slice(i * 3, i * 3 + 3);
      [a, b].forEach((q, e) => { const j = i + e, o = j * 3; for (let w = 0; w < 3; w++) pos[o + w] = P[w] + (S[e][w] - P[w]) * .08; punkt(j); for (let w = 0; w < 3; w++) { pos[o + w] = P[w]; nor[o + w] = n[w]; } m[q] = j; }); M.set(k, m); return m; };
    for (let i = 0; i < alt.length; i += 3) {
      let a = alt[i], b = alt[i + 1], c = alt[i + 2]; const A = K[a], D = K[b], E = K[c], ab = A * D < 0, bc = D * E < 0, ca = E * A < 0;
      if (ab + bc + ca !== 2 || A !== A || D !== D || E !== E) { ind.push(a, b, c); continue; }
      if (ab && bc) [a, b, c] = [b, c, a]; else if (bc && ca) [a, b, c] = [c, a, b];   // a steht allein auf seiner Seite
      const p = neu(a, b), q = neu(a, c); ind.push(a, p[a], q[a], p[b], b, c, p[b], c, q[c]);
    }
  }
  /* Wo zwei verschiedenfarbige Grundformen aneinanderstoßen, wird das Netz genau auf der Naht geteilt: links die eine Farbe, rechts die andere, nichts verläuft */
  const saum = []; if (fein) {
    const alt = ind.splice(0), M = new Map(), ab = (p, i) => primD(p, pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]);
    const kopie = (i, p) => { const j = pos.length / 3; for (let q = 0; q < 3; q++) pos.push(pos[i * 3 + q]); punkt(j, 0, p); saum.push(j); return j; };
    const naht = (a, b) => { const k = a < b ? a * 1e6 + b : b * 1e6 + a; let m = M.get(k); if (m) return m; const A = PR[a], D = PR[b], x = ab(A, a) - ab(D, a), y = ab(A, b) - ab(D, b), t = Math.max(.04, Math.min(.96, x === y ? .5 : x / (x - y))), i = pos.length / 3; for (let q = 0; q < 3; q++) pos.push(pos[a * 3 + q] + (pos[b * 3 + q] - pos[a * 3 + q]) * t); punkt(i, 1, A); saum.push(i); m = { [a]: i, [b]: kopie(i, D) }; M.set(k, m); return m; };
    for (let i = 0; i < alt.length; i += 3) {
      let a = alt[i], b = alt[i + 1], c = alt[i + 2]; const A = fk(PR[a]), D = fk(PR[b]), E = fk(PR[c]), n = (A !== D) + (D !== E) + (E !== A); if (!n) { ind.push(a, b, c); continue; }
      if (n === 3) { const p = naht(a, b), q = naht(b, c), r = naht(c, a), m = pos.length / 3; for (let w = 0; w < 3; w++) pos.push((pos[a * 3 + w] + pos[b * 3 + w] + pos[c * 3 + w]) / 3); punkt(m, 1, PR[a]); saum.push(m); const v = kopie(m, PR[b]), u = kopie(m, PR[c]); ind.push(a, p[a], m, a, m, r[a], b, q[b], v, b, v, p[b], c, r[c], u, c, u, q[c]); continue; }
      if (A === E) [a, b, c] = [b, c, a]; else if (A === D) [a, b, c] = [c, a, b];   // a hat die andere Farbe
      const p = naht(a, b), q = naht(a, c); ind.push(a, p[a], q[a], p[b], b, c, p[b], c, q[c]);
    }
  }
  /* Wo ein aufgemaltes Muster die Farbe wechselt, wird das Netz feiner */
  for (let r = 0; r < fein; r++) {
    const M = new Map(), alt = ind.splice(0), W = Math.sqrt, naht = (a, b) => { a *= 3; b *= 3; return Math.abs(W(Math.max(0, col[a])) - W(Math.max(0, col[b]))) + Math.abs(W(Math.max(0, col[a + 1])) - W(Math.max(0, col[b + 1]))) + Math.abs(W(Math.max(0, col[a + 2])) - W(Math.max(0, col[b + 2]))) > .17; };
    const mitte = (a, b) => { if (a > b) [a, b] = [b, a]; const k = a * 1e6 + b; let m = M.get(k); if (m === undefined) { m = -1; if (naht(a, b)) { m = pos.length / 3; for (let q = 0; q < 3; q++) pos.push((pos[a * 3 + q] + pos[b * 3 + q]) / 2); punkt(m, 1); } M.set(k, m); } return m; };
    for (let i = 0; i < alt.length; i += 3) {
      const a = alt[i], b = alt[i + 1], c = alt[i + 2], p = mitte(a, b), q = mitte(b, c), s = mitte(c, a), n = (p >= 0) + (q >= 0) + (s >= 0);
      if (!n) ind.push(a, b, c); else if (n === 3) ind.push(a, p, s, p, b, q, s, q, c, p, q, s);
      else if (n === 1) p >= 0 ? ind.push(a, p, c, p, b, c) : q >= 0 ? ind.push(b, q, a, q, c, a) : ind.push(c, s, b, s, a, b);
      else p < 0 ? ind.push(c, s, q, s, a, q, a, b, q) : q < 0 ? ind.push(a, p, s, p, b, s, b, c, s) : ind.push(b, q, p, q, c, p, c, a, p);
    }
  }
  for (const i of saum) for (let q = 0; q < 3; q++) col[i * 3 + q] *= .8; /* ein Hauch Schatten in der Naht */
  const G = new T.BufferGeometry();
  G.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); G.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); G.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  if (knochen) { G.setAttribute('skinIndex', new T.Uint16BufferAttribute(si, 4)); G.setAttribute('skinWeight', new T.Float32BufferAttribute(sw, 4)); }
  G.setIndex(ind); return G;
};

/* ---------- Rezept-Sprache ---------- */
const F = PB.F = h => new T.Color(h);
PB.Rezept = class {
  constructor(o = {}) { this.kn = [['wurzel', null, 0, 0, 0]]; this.prims = []; this.farben = []; this.bilder = []; this.haare = []; this.kugeln = []; this.gang = 'huepf'; this.h = .036; this.gr = 1; Object.assign(this, o); }
  K(n, p, x, y, z) { this.kn.push([n, p, x, y, z]); if (n.endsWith('L')) this.kn.push([n.slice(0, -1) + 'R', p.endsWith('L') ? p.slice(0, -1) + 'R' : p, -x, y, z]); return this; }
  _p(o) { if (this.extra) o.extra = true; if (o.t === 1) { if (o.f < 1) { o.f = Math.max(o.f, .55); o.r = Math.max(o.r, .03); o.r2 = Math.max(o.r2, .028); } o.r2 = Math.max(o.r2, this.h * .7); } this.prims.push(o); return this; }
  E(b, c, x, y, z, sx, sy, sz, k = .08) { return this._p({ t: 0, bn: b, c: F(c), x, y, z, sx, sy, sz: sz ?? sx, k }); }
  C(b, c, x, y, z, r, x2, y2, z2, r2, k = .06, f = 1) { return this._p({ t: 1, bn: b, c: F(c), x, y, z, r, x2, y2, z2, r2, k, f }); }
  E2(b, c, x, ...r) { const s = b.endsWith('L') ? b.slice(0, -1) + 'R' : b; return this.E(b, c, x, ...r).E(s, c, -x, ...r); }
  C2(b, c, x, y, z, r, x2, ...q) { const s = b.endsWith('L') ? b.slice(0, -1) + 'R' : b; return this.C(b, c, x, y, z, r, x2, ...q).C(s, c, -x, y, z, r, -x2, ...q); }
  /* Farbfleck: Ellipsoid, weicher Rand; nur = nur auf Knochen */
  P(c, x, y, z, rx, ry, rz, w = .15, nur = null) { this.farben.push({ c: F(c), x, y, z, rx, ry, rz, w, nur }); return this; }
  P2(c, x, ...r) { return this.P(c, x, ...r).P(c, -x, ...r); }
  M(fn) { this.farben.push({ fn, immer: this.extra }); return this; }
  B(b, art, x, y, w, h, o = {}) { this.bilder.push({ b, art, x, y, w, h, ...o }); return this; }
  /* Feste Zierteile an einem Knochen: fn(bau, auf) baut in Figurmaßen; auf.z(x, y) und auf.r(winkel, y) liefern die Oberfläche der Knochen in nur */
  T(b, fn, nur = [b]) { (this.teile ||= []).push({ b, fn, nur }); return this; }
  T2(b, fn) { const s = b.slice(0, -1) + 'R'; return this.T(b, (B, o) => fn(B, o, 1)).T(s, (B, o) => fn(B, o, -1)); }
  B2(b, art, x, y, w, h, o = {}) { return this.B(b, art, x, y, w, h, o).B(b, art, -x, y, w, h, { ...o, yaw: -(o.yaw || 0), dreh: -(o.dreh || 0), flip: true }); }
};

/* ---------- Gesichter (gemalt, auf den Körper projiziert) ---------- */
const texCache = new Map();
function bild(key, w, h, malen) {
  if (!texCache.has(key)) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; malen(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; texCache.set(key, t);
  }
  return texCache.get(key);
}
PB.bild = bild;
const misch = (a, b, t) => '#' + F(a).lerp(F(b), t).getHexString();
/* Augenformen: i/o = innerer und äußerer Winkel, t/u = Bogen oben und unten, r = Iris (breit, hoch, Mitte), b = Braue innen, Mitte, außen */
const BLICK = { klar: { i: 150, o: 132, t: [80, 66], u: [214, 236], r: [54, 74, 146], b: [38, 6, 40] }, sanft: { i: 144, o: 150, t: [70, 62], u: [226, 238], r: [58, 76, 146], b: [24, 2, 48] }, scharf: { i: 168, o: 108, t: [116, 70], u: [196, 230], r: [50, 66, 148], b: [62, 26, 18] }, muede: { i: 152, o: 144, t: [104, 100], u: [216, 234], r: [52, 70, 150], b: [36, 20, 44], lid: 10, ring: 1 }, gross: { i: 148, o: 134, t: [54, 44], u: [230, 250], r: [66, 88, 142], b: [22, -8, 30] }, schmal: { i: 158, o: 132, t: [106, 96], u: [198, 212], r: [48, 58, 150], b: [48, 24, 38] } };
/* Stimmung verschiebt Brauen, Lid und Iris der eigenen Augenform */
const MIENE = { wut: B => ({ b: [B.b[0] + 30, B.b[1] + 20, B.b[2] - 8], t: [B.t[0] + 16, B.t[1] + 2], r: [B.r[0] * .92, B.r[1] * .92, B.r[2]] }), trauer: B => ({ b: [Math.max(12, B.b[0] - 26), B.b[1] + 10, B.b[2] + 26], t: [B.t[0] + 4, B.t[1] + 18] }), staunen: B => ({ b: [Math.max(12, B.b[0] - 16), Math.max(-10, B.b[1] - 14), B.b[2] - 10], t: [B.t[0] - 16, B.t[1] - 14], u: [B.u[0] + 6, B.u[1] + 6], r: [B.r[0] * .84, B.r[1] * .86, B.r[2] - 2], lid: 0 }), freude: B => ({ b: [B.b[0] - 6, Math.max(-8, B.b[1] - 8), B.b[2]], u: [B.u[0] - 14, B.u[1] - 14] }) };
const auge = (f, zu, lid, stil) => bild('a' + f + zu + lid + stil, 256, 256, g => {
  g.lineCap = g.lineJoin = 'round';
  if (zu) {
    g.strokeStyle = lid; g.lineWidth = 17; g.beginPath();
    if (zu === 'froh' && (stil === 'finster' || stil === 'hohl')) { g.strokeStyle = '#120a0e'; g.lineWidth = 58; g.moveTo(44, 120); g.lineTo(212, 136); g.stroke(); g.strokeStyle = f; g.lineWidth = 17; g.beginPath(); g.moveTo(60, 124); g.lineTo(196, 134); g.stroke(); return; }
    if (stil.startsWith('ernst')) { /* Menschen: Lidbogen mit Wimpern, die Braue bleibt stehen */ const [, bl, bf = '#2a1a1c', dick] = stil.split(':'), b = (Object.hasOwn(BLICK, bl) ? BLICK[bl] : BLICK.klar).b, w = dick ? 11 : 7.5, h = zu === 'froh' ? -8 : 4; g.fillStyle = bf; g.beginPath(); g.moveTo(36, b[0] + h - w * .7); g.quadraticCurveTo(140, b[1] + h - w, 240, b[2] + h); g.quadraticCurveTo(140, b[1] + h + w * 1.3, 36, b[0] + h + w); g.closePath(); g.fill(); g.strokeStyle = '#160e14'; g.lineWidth = 14; g.beginPath(); if (zu === 'ko') { g.moveTo(60, 100); g.lineTo(196, 186); g.moveTo(196, 100); g.lineTo(60, 186); } else if (zu === 'froh') { g.moveTo(38, 166); g.quadraticCurveTo(128, 74, 222, 158); } else { g.moveTo(34, 158); g.quadraticCurveTo(128, 214, 224, 152); } g.stroke(); if (!dick && zu !== 'ko') { g.lineWidth = 7; g.beginPath(); g.moveTo(222, zu === 'froh' ? 158 : 152); g.lineTo(246, zu === 'froh' ? 150 : 164); g.stroke(); } return; }
    if (zu === 'froh') { g.moveTo(42, 160); g.quadraticCurveTo(128, 62, 214, 160); }
    else if (zu === 'ko') { g.moveTo(60, 80); g.lineTo(196, 176); g.moveTo(196, 80); g.lineTo(60, 176); }
    else { g.moveTo(40, 130); g.quadraticCurveTo(128, 196, 216, 130); }
    g.stroke(); return;
  }
  /* Leere Höhle mit einem Glutpunkt */
  if (stil === 'hohl') { const v = g.createRadialGradient(128, 128, 20, 128, 128, 126); v.addColorStop(0, '#050204'); v.addColorStop(.72, '#0c0608'); v.addColorStop(1, 'rgba(12,6,8,0)'); g.fillStyle = v; g.fillRect(0, 0, 256, 256); g.fillStyle = f; g.shadowColor = f; g.shadowBlur = 34; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(128, 134, 19, 0, 7); g.fill(); } g.shadowBlur = 0; g.fillStyle = '#fff'; g.globalAlpha = .8; g.beginPath(); g.arc(128, 134, 8, 0, 7); g.fill(); return; }
  /* Aufgenähter Knopf */
  if (stil === 'knopf') { g.fillStyle = '#120c10'; g.beginPath(); g.arc(128, 128, 108, 0, 7); g.fill(); g.fillStyle = f; g.beginPath(); g.arc(128, 128, 94, 0, 7); g.fill(); g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 12; g.beginPath(); g.arc(128, 128, 70, 0, 7); g.stroke(); g.fillStyle = '#120c10'; for (const [x, y] of [[104, 104], [152, 104], [104, 152], [152, 152]]) { g.beginPath(); g.arc(x, y, 13, 0, 7); g.fill(); } g.strokeStyle = '#c8b89a'; g.lineWidth = 9; g.beginPath(); g.moveTo(104, 104); g.lineTo(152, 152); g.moveTo(152, 104); g.lineTo(104, 152); g.stroke(); return; }
  /* Finster: tief in dunklen Höhlen, gelbes Weiß mit Adern, stecknadelkleine Pupille, kein Glanz */
  if (stil === 'finster') {
    const v = g.createRadialGradient(128, 134, 60, 128, 134, 127); v.addColorStop(0, 'rgba(18,8,12,1)'); v.addColorStop(.62, 'rgba(18,8,12,.92)'); v.addColorStop(1, 'rgba(18,8,12,0)'); g.fillStyle = v; g.fillRect(0, 0, 256, 256);
    const fo = () => { g.beginPath(); g.moveTo(40, 120); g.bezierCurveTo(80, 84, 176, 92, 222, 150); g.bezierCurveTo(196, 208, 90, 214, 40, 120); g.closePath(); }; fo(); g.save(); g.clip(); g.fillStyle = '#cdbf98'; g.fillRect(0, 0, 256, 256); g.strokeStyle = 'rgba(150,22,28,.7)'; g.lineWidth = 3; for (let i = 0; i < 11; i++) { const a = i * .57, x = 132 + Math.cos(a) * 100, y = 146 + Math.sin(a) * 70; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x - Math.cos(a) * 30 + 9, y - Math.sin(a) * 20 - 6, 132 + Math.cos(a) * 44, 146 + Math.sin(a) * 34); g.stroke(); }
    g.fillStyle = misch(f, '#0a0408', .5); g.beginPath(); g.arc(134, 146, 45, 0, 7); g.fill(); g.fillStyle = f; g.beginPath(); g.arc(134, 149, 35, 0, 7); g.fill(); g.fillStyle = '#080306'; g.beginPath(); g.ellipse(134, 148, 11, 31, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(10,4,8,.55)'; g.fillRect(0, 60, 256, 52); g.restore(); g.strokeStyle = '#0e060a'; g.lineWidth = 15; g.beginPath(); g.moveTo(30, 108); g.bezierCurveTo(80, 72, 180, 84, 232, 148); g.stroke(); g.lineWidth = 7; fo(); g.stroke(); return;
  }
  /* Katzenauge: die Iris füllt das ganze Auge, große weiche Pupille, ein Lichtpunkt, keine Wimpern. „tier“ ist dieselbe Art mit runder Pupille für Hund und Hase */
  if (stil === 'katze' || stil === 'tier') {
    const k = stil === 'katze', fo = () => { g.beginPath(); g.moveTo(22, 142); g.bezierCurveTo(40, 62, 168, 26, 232, 112); g.bezierCurveTo(240, 206, 92, 252, 22, 142); g.closePath(); }; fo(); g.save(); g.clip();
    const v = g.createRadialGradient(130, 142, 18, 130, 136, 118); v.addColorStop(0, misch(f, '#ffffff', .3)); v.addColorStop(.5, f); v.addColorStop(.82, misch(f, '#122238', .35)); v.addColorStop(1, misch(f, '#0a0e18', .75)); g.fillStyle = v; g.fillRect(0, 0, 256, 256);
    g.strokeStyle = 'rgba(255,255,255,.16)'; g.lineWidth = 2.5; for (let i = 0; i < 44; i++) { const a = i / 44 * 6.283; g.beginPath(); g.moveTo(130 + Math.cos(a) * 46, 136 + Math.sin(a) * 52); g.lineTo(130 + Math.cos(a) * (78 + i % 5 * 7), 136 + Math.sin(a) * (76 + i % 4 * 7)); g.stroke(); }
    const u = g.createLinearGradient(0, 120, 0, 226); u.addColorStop(0, 'rgba(255,255,255,0)'); u.addColorStop(1, 'rgba(255,255,255,.34)'); g.fillStyle = u; g.fillRect(0, 120, 256, 136);
    g.fillStyle = '#0b0a10'; g.shadowColor = '#0b0a10'; g.shadowBlur = 10; g.beginPath(); g.ellipse(130, 134, k ? 41 : 48, k ? 55 : 52, 0, 0, 7); g.fill(); g.shadowBlur = 0; const o = g.createLinearGradient(0, 40, 0, 122); o.addColorStop(0, 'rgba(10,6,12,.6)'); o.addColorStop(1, 'rgba(10,6,12,0)'); g.fillStyle = o; g.fillRect(0, 0, 256, 124);
    g.fillStyle = '#fff'; g.beginPath(); g.ellipse(106, 108, 16, 19, -.2, 0, 7); g.fill(); g.globalAlpha = .6; g.beginPath(); g.ellipse(156, 170, 9, 9, 0, 0, 7); g.fill(); g.restore(); g.strokeStyle = '#120b0e'; g.lineWidth = 13; fo(); g.stroke(); return;
  }
  /* Anime-Auge für Menschen: stil = ernst:Blick:Brauenfarbe:kräftig. Hohe Iris mit Strahlen, Wimpernbogen, Lidfalte, Braue in Haarfarbe */
  if (stil.startsWith('ernst')) {
    const [, blick = 'klar', braue = '#2a1a1c', dick = ''] = stil.split(':'), [bl, mi] = blick.split('+'), B0 = Object.hasOwn(BLICK, bl) ? BLICK[bl] : BLICK.klar, B = MIENE[mi] ? { ...B0, ...MIENE[mi](B0) } : B0, { i, o, t, u, r, b } = B, lid2 = B.lid || 0;
    const fo = () => { g.beginPath(); g.moveTo(34, i); g.bezierCurveTo(56, t[0], 170, t[1], 226, o); g.bezierCurveTo(214, u[0], 96, u[1], 34, i); g.closePath(); }, cy = r[2]; fo(); g.save(); g.clip(); g.fillStyle = '#f3eeea'; g.fillRect(0, 0, 256, 256); g.fillStyle = 'rgba(120,70,80,.2)'; g.beginPath(); g.ellipse(34, i, 26, 30, 0, 0, 7); g.fill();
    const v = g.createLinearGradient(0, cy - r[1], 0, cy + r[1]); v.addColorStop(0, misch(f, '#0a0618', .84)); v.addColorStop(.42, misch(f, '#0a0618', .18)); v.addColorStop(.7, f); v.addColorStop(1, misch(f, '#ffffff', .62)); g.fillStyle = v; g.beginPath(); g.ellipse(132, cy, r[0], r[1], 0, 0, 7); g.fill();
    /* Strahlen in der Iris und ein heller Halbmond unten */ g.save(); g.clip(); g.strokeStyle = misch(f, '#ffffff', .55); g.globalAlpha = .34; g.lineWidth = 4; for (let n = 0; n < 15; n++) { const a = .35 + n / 14 * 2.45; g.beginPath(); g.moveTo(132 + Math.cos(a) * r[0] * .45, cy + Math.sin(a) * r[1] * .5); g.lineTo(132 + Math.cos(a) * r[0] * .88, cy + Math.sin(a) * r[1] * .88); g.stroke(); } g.globalAlpha = .5; g.lineWidth = 11; g.beginPath(); g.ellipse(132, cy, r[0] * .74, r[1] * .78, 0, .55, 2.6); g.stroke(); g.restore();
    g.strokeStyle = misch(f, '#0a0618', .8); g.lineWidth = 8; g.beginPath(); g.ellipse(132, cy, r[0], r[1], 0, 0, 7); g.stroke(); g.fillStyle = '#0c0810'; g.beginPath(); g.ellipse(132, cy - 2, r[0] * .4, r[1] * .46, 0, 0, 7); g.fill();
    g.fillStyle = 'rgba(26,12,30,.38)'; g.beginPath(); g.ellipse(130, (t[0] + t[1]) / 2 + 12, 122, 36, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(107, cy - r[1] * .36, 16, 20, -.25, 0, 7); g.fill(); g.globalAlpha = .8; g.beginPath(); g.ellipse(158, cy + r[1] * .46, 9, 11, 0, 0, 7); g.fill(); g.globalAlpha = 1; g.restore();
    /* Lid: der kräftige Bogen läuft außen in Wimpern aus */ g.fillStyle = '#160e14'; g.beginPath(); g.moveTo(22, i + 8); g.bezierCurveTo(48, t[0] - 20, 176, t[1] - 22, 246, o - 6); g.lineTo(226, o + 6); g.bezierCurveTo(170, t[1] + 16 + lid2, 72, t[0] + 12 + lid2, 22, i + 8); g.closePath(); g.fill(); if (!dick) for (const [x, y, X, Y] of [[214, o - 18, 252, o - 40], [228, o - 8, 256, o - 20]]) { g.beginPath(); g.moveTo(x - 14, y - 4); g.quadraticCurveTo(x + 10, y - 4, X, Y); g.quadraticCurveTo(x + 14, y + 8, x, y + 10); g.fill(); }
    g.strokeStyle = 'rgba(70,34,36,.5)'; g.lineWidth = 5; g.beginPath(); g.moveTo(54, t[0] + 6 - 24); g.quadraticCurveTo(140, Math.min(...t) - 26, 222, o - 44); g.stroke();
    g.strokeStyle = '#3a2228'; g.lineWidth = 5; g.beginPath(); g.moveTo(218, o + 26); g.bezierCurveTo(196, u[0] + 6, 104, u[1] - 8, 62, i + 30); g.stroke(); if (B.ring) { g.strokeStyle = 'rgba(60,24,48,.42)'; g.lineWidth = 9; g.beginPath(); g.moveTo(58, 214); g.quadraticCurveTo(130, 250, 208, 206); g.stroke(); }
    /* Braue: innen breit, außen spitz */ const w = dick ? 11 : 7.5; g.fillStyle = braue; g.beginPath(); g.moveTo(36, b[0] - w * .7); g.quadraticCurveTo(140, b[1] - w, 240, b[2]); g.quadraticCurveTo(140, b[1] + w * 1.3, 36, b[0] + w); g.closePath(); g.fill(); return;
  }
  const form = () => { g.beginPath(); g.moveTo(24, 128); g.bezierCurveTo(40, 34, 190, 14, 228, 104); g.bezierCurveTo(238, 190, 178, 240, 124, 238); g.bezierCurveTo(64, 236, 26, 196, 24, 128); g.closePath(); };
  form(); g.fillStyle = '#fffaf4'; g.fill(); g.save(); form(); g.clip();
  const v = g.createLinearGradient(0, 40, 0, 235); v.addColorStop(0, misch(f, '#0a0820', .78)); v.addColorStop(.45, f); v.addColorStop(1, misch(f, '#ffffff', .55));
  g.fillStyle = v; g.beginPath(); g.ellipse(128, 136, 88, 104, 0, 0, 7); g.fill();
  g.strokeStyle = misch(f, '#0a0820', .72); g.lineWidth = 9; g.stroke();
  g.fillStyle = '#120d1c'; g.beginPath(); stil === 'schlitz' ? g.ellipse(128, 132, 30, 62, 0, 0, 7) : g.ellipse(128, 132, 44, 54, 0, 0, 7); g.fill();
  g.fillStyle = 'rgba(20,10,40,.32)'; g.beginPath(); g.ellipse(128, 26, 130, 52, 0, 0, 7); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.ellipse(88, 92, 29, 34, -.3, 0, 7); g.fill();
  g.beginPath(); g.ellipse(168, 186, 14, 16, 0, 0, 7); g.fill(); g.globalAlpha = .55; g.beginPath(); g.ellipse(100, 200, 26, 9, .2, 0, 7); g.fill();
  g.restore();
  g.strokeStyle = '#1a1020'; g.lineWidth = 20; g.beginPath(); g.moveTo(22, 122); g.bezierCurveTo(44, 34, 186, 14, 230, 100); g.stroke();
  g.lineWidth = 12; g.beginPath(); g.moveTo(214, 72); g.lineTo(248, 62); g.stroke();
  g.lineWidth = 5; g.beginPath(); g.moveTo(230, 100); g.bezierCurveTo(238, 190, 178, 240, 124, 238); g.bezierCurveTo(64, 236, 26, 196, 24, 122); g.stroke();
  if (stil === 'boese') { g.strokeStyle = '#1a1020'; g.lineWidth = 44; g.beginPath(); g.moveTo(10, 92); g.lineTo(240, 20); g.stroke(); }
});
const schnauze = (nase, strich, art) => bild('s' + nase + strich + art, 256, 200, g => {
  let mund = ''; [art, mund = ''] = art.split(':');
  g.lineCap = g.lineJoin = 'round'; g.strokeStyle = strich; g.lineWidth = 9;
  if (art === 'mund') { g.fillStyle = '#7c2b3c'; g.beginPath(); g.moveTo(70, 60); g.quadraticCurveTo(128, 82, 186, 60); g.quadraticCurveTo(170, 158, 128, 158); g.quadraticCurveTo(86, 158, 70, 60); g.fill(); g.stroke(); g.fillStyle = '#ff8c94'; g.beginPath(); g.ellipse(128, 138, 26, 14, 0, 0, 7); g.fill(); return; }
  /* Katze: Nase mit Lichtkante, darunter ein weiches W */
  if (art === 'katze') { g.lineWidth = 8; g.beginPath(); g.moveTo(128, 74); g.lineTo(128, 100); g.moveTo(72, 100); g.quadraticCurveTo(100, 136, 128, 100); g.quadraticCurveTo(156, 136, 184, 100); g.stroke(); g.fillStyle = misch(nase, '#5a4644', .35); g.strokeStyle = strich; g.lineWidth = 5; g.beginPath(); g.moveTo(92, 36); g.quadraticCurveTo(128, 20, 164, 36); g.quadraticCurveTo(164, 60, 128, 78); g.quadraticCurveTo(92, 60, 92, 36); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,240,236,.75)'; g.beginPath(); g.ellipse(120, 36, 20, 5.5, -.08, 0, 7); g.fill(); g.fillStyle = 'rgba(0,0,0,.5)'; for (const e of [-1, 1]) { g.beginPath(); g.ellipse(128 + e * 19, 55, 7, 4.5, e * .6, 0, 7); g.fill(); } return; }
  /* Mensch: feine Nase mit Schatten und Lichtpunkt, darunter der Mund. nase = Lippenfarbe, strich = Schattenton der Haut */
  if (art === 'mensch' || art === 'frau') {
    const w = art === 'frau'; g.fillStyle = strich; g.globalAlpha = .5; g.beginPath(); g.moveTo(134, 4); g.quadraticCurveTo(146, 34, 164, 56); g.quadraticCurveTo(150, 70, 130, 68); g.quadraticCurveTo(138, 38, 134, 4); g.fill(); g.globalAlpha = .9; g.strokeStyle = strich; g.lineWidth = 6; g.beginPath(); g.moveTo(104, 64); g.quadraticCurveTo(128, 78, 154, 64); g.stroke(); g.globalAlpha = .75; g.fillStyle = '#fff4ea'; g.beginPath(); g.ellipse(122, 46, 7, 10, .15, 0, 7); g.fill();
    const L = misch(nase, '#1c0c10', .62), li = (al, ...P) => { g.globalAlpha = al; g.beginPath(); g.moveTo(P[0], P[1]); for (let q = 2; q < P.length; q += 4) g.quadraticCurveTo(P[q], P[q + 1], P[q + 2], P[q + 3]); }, strichen = (d, ...P) => { li(1, ...P); g.strokeStyle = L; g.lineWidth = d; g.stroke(); }, lippe = P => { li(w ? .72 : .36, ...P); g.closePath(); g.fillStyle = nase; g.fill(); };
    /* Offene Formen zum Sprechen: b halbe Breite, h Höhe, y Oberlippe */
    const mundauf = (b, h, y, zahn, zunge) => { const um = () => li(1, 128 - b, y, 128, y - h * .28, 128 + b, y, 128 + b * .82, y + h, 128, y + h, 128 - b * .82, y + h, 128 - b, y); um(); g.closePath(); g.fillStyle = '#4a1420'; g.fill(); g.save(); g.clip(); if (zahn) { g.fillStyle = '#f6efe2'; g.fillRect(128 - b, y - h * .3, b * 2, h * zahn + h * .3); } if (zunge) { g.fillStyle = '#c8606c'; g.beginPath(); g.ellipse(128, y + h * 1.02, b * .62, h * .36, 0, 0, 7); g.fill(); } g.restore(); um(); g.closePath(); g.strokeStyle = L; g.lineWidth = 5.5; g.stroke(); };
    if (mund === 'auf') mundauf(34, 34, 144, .24, 1); else if (mund === 'breit') mundauf(40, 18, 148, .42, 0); else if (mund === 'gross') mundauf(32, 48, 138, .16, 1); else if (mund === 'lach') mundauf(52, 42, 140, .3, 1);
    else if (mund === 'rund') { g.globalAlpha = 1; g.fillStyle = '#4a1420'; g.strokeStyle = L; g.lineWidth = 6; g.beginPath(); g.ellipse(128, 156, 17, 16, 0, 0, 7); g.fill(); g.stroke(); }
    else if (mund === 'laecheln') { lippe([80, 142, 104, 140, 128, 146, 152, 140, 176, 142, 156, 184, 128, 184, 100, 184, 80, 142]); strichen(7, 72, 138, 98, 162, 128, 162, 158, 162, 184, 138); strichen(5, 66, 132, 70, 142, 78, 142); strichen(5, 190, 132, 186, 142, 178, 142); }
    else if (mund === 'schief') { lippe([86, 152, 112, 142, 130, 146, 150, 138, 176, 134, 160, 172, 128, 176, 100, 172, 86, 152]); strichen(7, 78, 154, 110, 160, 136, 152, 164, 144, 186, 128); strichen(5, 184, 118, 194, 126, 190, 138); }
    else if (mund === 'streng') { lippe([88, 154, 112, 138, 128, 144, 144, 138, 168, 154, 150, 174, 128, 174, 106, 174, 88, 154]); strichen(7, 78, 162, 104, 146, 128, 148, 152, 146, 178, 162); }
    else if (mund === 'zahn') { li(1, 76, 138, 128, 150, 180, 138, 172, 184, 128, 186, 84, 184, 76, 138); g.closePath(); g.fillStyle = '#4a1420'; g.fill(); g.save(); g.clip(); g.fillStyle = '#f6efe2'; g.beginPath(); g.rect(80, 130, 96, 28); g.fill(); g.fillStyle = '#2a0a12'; g.beginPath(); g.rect(130, 136, 15, 24); g.fill(); g.fillStyle = '#c8606c'; g.beginPath(); g.ellipse(126, 190, 32, 16, 0, 0, 7); g.fill(); g.restore(); strichen(6, 72, 136, 128, 150, 184, 136); li(1, 78, 142, 84, 184, 128, 186, 172, 184, 178, 142); g.lineWidth = 5; g.stroke(); }
    else { lippe([w ? 86 : 90, 150, 112, w ? 134 : 141, 128, w ? 142 : 146, 144, w ? 134 : 141, w ? 170 : 166, 150, 128, w ? 182 : 174, w ? 86 : 90, 150]); strichen(7, w ? 82 : 76, 149, 112, 154, 128, 151, 144, 154, w ? 174 : 180, 148); }
    if (w) { g.globalAlpha = .5; g.fillStyle = '#fff'; g.beginPath(); g.ellipse(136, 166, 11, 4, -.1, 0, 7); g.fill(); } g.globalAlpha = .35; g.strokeStyle = strich; g.lineWidth = 7; g.beginPath(); g.moveTo(108, 194); g.quadraticCurveTo(128, 199, 148, 194); g.stroke(); return;
  }
  /* Züge: liegen über dem ganzen Gesicht */
  if (art === 'zug') {
    const P = (x, y, r, al) => { g.globalAlpha = al; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }; g.fillStyle = g.strokeStyle = strich; let n = 7; const z = () => { const x = Math.sin(n++ * 127.1) * 43758.5; return x - Math.floor(x); };
    if (mund === 'sommer') for (let q = 0; q < 34; q++) { const e = q % 2 ? 1 : -1, x = 128 + e * (18 + z() * 66), y = 92 + z() * 36 - Math.abs(x - 128) * .12; P(x, y, 1.7 + z() * 1.7, .5 + z() * .3); }
    if (mund === 'stoppel') for (let q = 0; q < 420; q++) { const a = z() * Math.PI, k = .74 + z() * .3, x = 128 + Math.cos(a) * 92 * k, y = 112 + Math.sin(a) * 82 * k; if (y < 126 && Math.abs(x - 128) < 66) continue; P(x, y, 1.1 + z() * .7, .34); }
    if (mund === 'stoppel') for (let q = 0; q < 60; q++) P(100 + z() * 56, 121 + z() * 9, 1.1, .3);
    if (mund === 'falten') { g.lineWidth = 3; for (const e of [-1, 1]) { const l = (al, a, b, c, d, x, y) => { g.globalAlpha = al; g.beginPath(); g.moveTo(128 + e * a, b); g.quadraticCurveTo(128 + e * c, d, 128 + e * x, y); g.stroke(); }; l(.55, 26, 106, 42, 122, 40, 146); l(.45, 34, 88, 54, 100, 74, 90); l(.3, 38, 95, 54, 106, 70, 99); l(.45, 92, 66, 104, 64, 110, 56); l(.4, 92, 72, 106, 74, 114, 72); l(.3, 24, 164, 30, 172, 26, 180); } g.lineWidth = 2.6; for (const [y, b] of [[20, .4], [9, .3]]) { g.globalAlpha = b; g.beginPath(); g.moveTo(72, y + 4); g.quadraticCurveTo(128, y - 6, 184, y + 4); g.stroke(); } }
    if (mund === 'rouge') for (const e of [-1, 1]) { const x = 128 + e * 58, v = g.createRadialGradient(x, 104, 2, x, 104, 30); v.addColorStop(0, strich); v.addColorStop(1, strich + '00'); g.fillStyle = v; g.globalAlpha = .62; g.fillRect(x - 32, 70, 64, 68); }
    return;
  }
  if (art === 'ernst') { g.beginPath(); g.moveTo(84, 100); g.quadraticCurveTo(128, 94, 174, 102); g.stroke(); g.lineWidth = 5; g.globalAlpha = .4; g.beginPath(); g.moveTo(108, 124); g.lineTo(150, 125); g.stroke(); return; }
  /* Aufgerissenes Maul voller Zähne */
  if (art === 'zaehne') { const o = [[22, 62], [60, 84], [128, 92], [196, 84], [234, 62]], u = [[222, 122], [180, 164], [128, 176], [76, 164], [34, 122]]; g.fillStyle = '#1c0408'; g.strokeStyle = '#0e0206'; g.beginPath(); for (const [x, y] of [...o, ...u]) g.lineTo(x, y); g.closePath(); g.fill(); g.lineWidth = 8; g.stroke(); g.fillStyle = '#5a0e16'; g.beginPath(); g.ellipse(128, 160, 46, 14, 0, 0, 7); g.fill(); g.fillStyle = '#e4d8b4'; g.strokeStyle = '#6a5a3a'; g.lineWidth = 2.5; const z = (x, y, b, h) => { g.beginPath(); g.moveTo(x - b, y); g.lineTo(x + b, y); g.lineTo(x + b * .2, y + h); g.closePath(); g.fill(); g.stroke(); }; for (let i = 0; i < 9; i++) { const k = i / 8, x = 34 + k * 188; z(x, 64 + Math.sin(k * Math.PI) * 27, 10, 24 + (i * 7 % 4) * 6); } for (let i = 0; i < 8; i++) { const k = i / 7, x = 48 + k * 160; z(x, 128 + Math.sin(k * Math.PI) * 48, 9, -20 - (i * 5 % 4) * 6); } return; }
  /* Dauergrinsen: Zähne von Ohr zu Ohr, darüber kaum Nase */
  if (art === 'grins') { g.globalAlpha = .7; g.lineWidth = 6; g.beginPath(); g.moveTo(106, 58); g.quadraticCurveTo(128, 72, 152, 58); g.stroke(); g.globalAlpha = 1; const bogen = () => { g.beginPath(); g.moveTo(24, 78); g.quadraticCurveTo(128, 128, 232, 78); g.quadraticCurveTo(206, 188, 128, 190); g.quadraticCurveTo(50, 188, 24, 78); g.closePath(); }; g.fillStyle = '#f6f1e6'; bogen(); g.fill(); g.save(); bogen(); g.clip(); g.strokeStyle = 'rgba(70,40,50,.6)'; g.lineWidth = 3.5; for (let i = 0; i < 11; i++) { const x = 38 + i * 18; g.beginPath(); g.moveTo(x, 70); g.lineTo(128 + (x - 128) * .86, 196); g.stroke(); } g.lineWidth = 6; g.strokeStyle = 'rgba(60,20,30,.75)'; g.beginPath(); g.moveTo(24, 112); g.quadraticCurveTo(128, 164, 232, 112); g.stroke(); g.restore(); g.strokeStyle = misch(nase, '#1c0c10', .6); g.lineWidth = 9; bogen(); g.stroke(); g.lineWidth = 7; for (const e of [-1, 1]) { g.beginPath(); g.moveTo(128 + e * 104, 78); g.quadraticCurveTo(128 + e * 120, 66, 128 + e * 114, 50); g.stroke(); } return; }
  /* Zugenäht */
  if (art === 'naht') { g.lineWidth = 7; g.beginPath(); g.moveTo(28, 92); g.quadraticCurveTo(128, 122, 228, 88); g.stroke(); g.lineWidth = 6; for (let i = 0; i < 9; i++) { const x = 40 + i * 22, y = 96 + Math.sin(i / 8 * Math.PI) * 11; g.beginPath(); g.moveTo(x - 5, y - 17); g.lineTo(x + 5, y + 17); g.stroke(); } return; }
  if (art === 'strich') { g.beginPath(); g.moveTo(88, 84); g.quadraticCurveTo(128, 122, 168, 84); g.stroke(); return; }
  g.beginPath(); g.moveTo(128, 70); g.lineTo(128, 104); g.moveTo(66, 104); g.quadraticCurveTo(96, 146, 128, 104); g.quadraticCurveTo(160, 146, 190, 104); g.stroke();
  g.fillStyle = nase; g.beginPath(); g.moveTo(94, 38); g.quadraticCurveTo(128, 24, 162, 38); g.quadraticCurveTo(164, 62, 128, 80); g.quadraticCurveTo(92, 62, 94, 38); g.fill();
  g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(114, 42, 12, 5, -.2, 0, 7); g.fill();
});
const roete = bild('rot', 64, 64, g => { const r = g.createRadialGradient(32, 32, 2, 32, 32, 31); r.addColorStop(0, 'rgba(255,110,120,.6)'); r.addColorStop(1, 'rgba(255,110,120,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
const zeichen = f => bild('z' + f, 128, 128, g => { g.translate(64, 64); g.fillStyle = f; g.shadowColor = '#fff'; g.shadowBlur = 14; g.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 15 : 46; g.lineTo(Math.sin(i * Math.PI / 4) * r, -Math.cos(i * Math.PI / 4) * r); } g.closePath(); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, 9, 0, 7); g.fill(); });

/* Mantelfront: Hemd im Ausschnitt, Revers, Knopfleiste, Messingknöpfe, Schnalle */
const mantel = (ja, hemd, metall) => bild('m' + ja + hemd + metall, 384, 560, g => {
  const hell = misch(ja, '#ffffff', .13), dkl = misch(ja, '#0c080a', .6), linie = misch(ja, '#060405', .82); g.lineCap = g.lineJoin = 'round';
  g.fillStyle = hemd; g.beginPath(); g.moveTo(128, 0); g.lineTo(256, 0); g.lineTo(196, 214); g.closePath(); g.fill(); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 5; g.beginPath(); g.moveTo(192, 10); g.lineTo(194, 200); g.stroke();
  for (const e of [-1, 1]) { const X = x => 192 + e * x; g.fillStyle = hell; g.strokeStyle = linie; g.lineWidth = 6; g.beginPath(); g.moveTo(X(62), 0); g.lineTo(X(118), 0); g.lineTo(X(140), 84); g.lineTo(X(104), 92); g.lineTo(X(118), 116); g.lineTo(X(4), 226); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = 'rgba(255,240,220,.16)'; g.lineWidth = 3; g.beginPath(); g.moveTo(X(106), 10); g.lineTo(X(126), 78); g.stroke(); }
  g.strokeStyle = linie; g.lineWidth = 7; g.beginPath(); g.moveTo(196, 214); g.quadraticCurveTo(214, 330, 208, 470); g.stroke(); g.strokeStyle = dkl; g.lineWidth = 3; g.setLineDash([9, 8]); g.beginPath(); g.moveTo(182, 236); g.quadraticCurveTo(198, 340, 192, 466); g.stroke(); g.setLineDash([]);
  for (const y of [262, 336, 410]) for (const x of [150, 246]) { g.fillStyle = 'rgba(0,0,0,.45)'; g.beginPath(); g.arc(x + 3, y + 5, 14, 0, 7); g.fill(); const v = g.createRadialGradient(x - 4, y - 5, 1, x, y, 14); v.addColorStop(0, misch(metall, '#ffffff', .6)); v.addColorStop(.5, metall); v.addColorStop(1, misch(metall, '#1a0e06', .6)); g.fillStyle = v; g.beginPath(); g.arc(x, y, 13, 0, 7); g.fill(); g.strokeStyle = '#1c120c'; g.lineWidth = 3; g.stroke(); }
  g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(158, 484, 76, 58); g.strokeStyle = '#1c120c'; g.lineWidth = 18; g.strokeRect(162, 486, 62, 46); g.strokeStyle = metall; g.lineWidth = 11; g.strokeRect(162, 486, 62, 46); g.strokeStyle = misch(metall, '#ffffff', .5); g.lineWidth = 3; g.beginPath(); g.moveTo(160, 483); g.lineTo(224, 483); g.stroke(); g.strokeStyle = metall; g.lineWidth = 7; g.beginPath(); g.moveTo(162, 509); g.lineTo(206, 509); g.stroke();
});

/* Anzugfront: weißes Hemd, Krawatte, Revers mit Anstecker, Einstecktuch, auf Wunsch selbst verliehene Orden */
const anzug = (ja, schlips, nadel, orden) => bild('a' + ja + schlips + nadel + (orden || ''), 384, 560, g => {
  const hell = misch(ja, '#ffffff', .16), linie = misch(ja, '#000000', .7), tief = misch(schlips, '#0c0408', .5); g.lineCap = g.lineJoin = 'round'; g.fillStyle = '#ece9e4'; g.beginPath(); g.moveTo(118, 0); g.lineTo(266, 0); g.lineTo(196, 330); g.closePath(); g.fill(); g.fillStyle = 'rgba(40,40,60,.2)'; g.beginPath(); g.moveTo(206, 0); g.lineTo(266, 0); g.lineTo(200, 320); g.closePath(); g.fill();
  /* Krawatte: Knoten, Blatt, schräger Glanz */ const blatt = () => { g.beginPath(); g.moveTo(180, 48); g.lineTo(204, 48); g.lineTo(217, 262); g.lineTo(193, 306); g.lineTo(168, 262); g.closePath(); }; g.fillStyle = schlips; g.strokeStyle = tief; g.lineWidth = 5; blatt(); g.fill(); g.save(); blatt(); g.clip(); g.lineWidth = 9; g.strokeStyle = 'rgba(255,255,255,.2)'; for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(150, 80 + i * 36); g.lineTo(240, 40 + i * 36); g.stroke(); } g.restore(); g.lineWidth = 5; g.strokeStyle = tief; blatt(); g.stroke(); g.fillStyle = schlips; g.beginPath(); g.moveTo(166, 2); g.lineTo(219, 2); g.lineTo(207, 52); g.lineTo(178, 52); g.closePath(); g.fill(); g.stroke();
  for (const e of [-1, 1]) { const X = x => 192 + e * x; g.fillStyle = hell; g.strokeStyle = linie; g.lineWidth = 6; g.beginPath(); g.moveTo(X(70), 0); g.lineTo(X(122), 0); g.lineTo(X(136), 96); g.lineTo(X(98), 108); g.lineTo(X(114), 132); g.lineTo(X(2), 334); g.closePath(); g.fill(); g.stroke(); }
  g.strokeStyle = linie; g.lineWidth = 7; g.beginPath(); g.moveTo(194, 334); g.quadraticCurveTo(212, 440, 236, 560); g.stroke(); for (const y of [366, 436]) { g.fillStyle = linie; g.beginPath(); g.arc(206, y, 12, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.arc(202, y - 4, 4, 0, 7); g.fill(); }
  /* Anstecker und Tuch */ g.fillStyle = nadel; g.strokeStyle = linie; g.lineWidth = 4; g.beginPath(); g.arc(92, 72, 13, 0, 7); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.arc(88, 68, 4, 0, 7); g.fill(); if (!orden) { g.fillStyle = '#ece9e4'; g.beginPath(); g.moveTo(290, 196); g.lineTo(304, 172); g.lineTo(318, 192); g.lineTo(334, 176); g.lineTo(344, 198); g.closePath(); g.fill(); } g.strokeStyle = linie; g.lineWidth = 5; g.beginPath(); g.moveTo(284, 200); g.lineTo(350, 200); g.stroke();
  if (orden) for (let i = 0; i < 9; i++) { const x = 288 + i % 3 * 30, y = 150 + Math.floor(i / 3) * 58; g.fillStyle = ['#a8242f', '#3a6ab0', '#3a8a5a', '#8a4ab0'][i * 5 % 4]; g.fillRect(x - 9, y - 22, 18, 24); g.fillStyle = i % 2 ? '#e8b83a' : '#d8d8e0'; g.strokeStyle = '#3a2408'; g.lineWidth = 3; g.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 7 : 15, w = k * Math.PI / 5; g.lineTo(x + Math.sin(w) * r, y + 14 - Math.cos(w) * r); } g.closePath(); g.fill(); g.stroke(); }
});

/* Zierteile: Brillen, Ketten, Nieten. Zu fein für das weiche Körpernetz, deshalb echte kleine Formen, die auf der Oberfläche aufliegen */
let zierMat, zierRand, zierGlut;
function zierGeo(R, q, kn) {
  const PR = R.prims.filter(p => q.nur.includes(p.bn)), strahl = (x, y, z, dx, dz, l) => { let t = 0; for (let i = 0; i < 60 && t < l; i++) { const f = feld(PR, x + dx * t, y, z + dz * t); if (f < .001) return t; t += Math.max(.001, f * .85); } return null; };
  const auf = { z: (x, y, sonst = 0) => { const t = strahl(x, y, .6, 0, -1, 1); return t === null ? sonst : .6 - t; }, r: (w, y, sonst = .08) => { const s = Math.sin(w), c = Math.cos(w), t = strahl(s * .5, y, c * .5, -s, -c, .5); return t === null ? sonst : .5 - t; } }, b = new PB.Bau(); b.still = 1; /* Zufallsfolge der Welt nicht verschieben */ q.fn(b, auf); const fertig = L => { if (!L.length) return null; const g = PB.fuege(L); g.translate(-kn[2], -kn[3], -kn[4]); return g; }; return { fest: fertig(b.L), glut: fertig(b.G) };
}
function decalGeo(R, d, kp) {
  const n = d.n || 9, yaw = d.yaw || 0, cs = Math.cos(yaw), sn = Math.sin(yaw), cd = Math.cos(d.dreh || 0), sd = Math.sin(d.dreh || 0), P = [], U = [], ind = [], PR = R.prims.filter(p => p.bn === d.b);
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) {
    const u = i / n - .5, w = j / n - .5, a = (u * cd - w * sd * d.h / d.w) * d.w, b = (u * sd * d.w / d.h + w * cd) * d.h;
    const rx = d.x + a, ry = d.y + b; let t = 1.6, hit = false, x, z;
    for (let s = 0; s < 70; s++) { x = kp[0] + rx * cs + t * sn; z = kp[2] - rx * sn + t * cs; const f = feld(PR, x, ry, z); if (f < .0015) { hit = true; break; } t -= f * .8; if (t < -.4) break; }
    if (!hit) { t = .05; x = kp[0] + rx * cs + t * sn; z = kp[2] - rx * sn + t * cs; }
    const o = d.off || .008; P.push(x + sn * o - kp[0], ry - kp[1], z + cs * o - kp[2]); U.push(d.flip ? 1 - i / n : i / n, j / n);
  }
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + 1, c = a + n + 1; ind.push(a, b, c + 1, a, c + 1, c); }
  const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); G.setIndex(ind); if (d.art === 'mantel' || d.haut) G.computeVertexNormals();
  /* Gemaltes auf der Haut übernimmt ihre geglätteten Normalen und liegt so immer im selben Licht */
  if (d.haut && R.nor) { const N = G.attributes.normal.array, v = new T.Vector3(), w = new T.Vector3(), h = F(d.haut); for (let i = 0; i < P.length; i += 3) { const e = R.nor(P[i] + kp[0], P[i + 1] + kp[1], P[i + 2] + kp[2], d.b, h.r, h.g, h.b); if (!e) continue; w.set(e[0], e[1], e[2]).normalize(); v.set(N[i], N[i + 1], N[i + 2]).lerp(w, e[3]).normalize(); N[i] = v.x; N[i + 1] = v.y; N[i + 2] = v.z; } }
  return G;
}
/* Anime-Trick: Gesichter bekommen Normalen einer glatten Kugel, damit Nase und Wangen keine Schattenflecken werfen */
function glaette(G, R) { const A = G.attributes, P = A.position.array, N = A.normal.array, C = A.color.array, I = A.skinIndex.array, v = new T.Vector3(), w = new T.Vector3(); for (let i = 0; i < P.length; i += 3) { const e = R.nor(P[i], P[i + 1], P[i + 2], R.kn[I[i / 3 * 4]][0], C[i], C[i + 1], C[i + 2]); if (!e) continue; w.set(e[0], e[1], e[2]).normalize(); v.set(N[i], N[i + 1], N[i + 2]).lerp(w, e[3]).normalize(); N[i] = v.x; N[i + 1] = v.y; N[i + 2] = v.z; } }

/* ---------- Langes Fell: kleine Büschel folgen der Wuchsrichtung und hängen an denselben Knochen wie die Haut ----------
   R.fell(x, y, z, knochen, nx, ny, nz) → null oder [Länge, Dichte 0–1, Richtung x, y, z, Abstehen] */
function buesche(G, R) {
  const A = G.attributes, P = A.position.array, N = A.normal.array, C = A.color.array, I = A.skinIndex.array, W = A.skinWeight.array, n = P.length / 3, p = [], no = [], c = [], si = [], sw = [], ind = [], fe = []; let s = 4711; const r = () => { s = s * 16807 % 2147483647; return s / 2147483647; }, dichte = ((R.h * (PB.grob || 1)) / .024) ** 2 * (PB.grob > 1 ? .7 : 1);
  const V = (x, y, z) => new T.Vector3(x, y, z), nn = V(), f = V(), q = V(), b = V();
  for (let i = 0; i < n; i++) {
    const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2]; nn.set(N[i * 3], N[i * 3 + 1], N[i * 3 + 2]); const e = R.fell(x, y, z, R.kn[I[i * 4]][0], nn.x, nn.y, nn.z), w = r(); if (!e || w > e[1] * dichte) continue;
    const L = e[0] * (.76 + r() * .6), B = L * (.3 + r() * .12), sa = r(); f.set(e[2] + (r() - .5) * .5, e[3] + (r() - .5) * .5, e[4] + (r() - .5) * .5); f.addScaledVector(nn, -f.dot(nn)); if (f.lengthSq() < 1e-4) continue; f.normalize().addScaledVector(nn, e[5]).normalize(); q.crossVectors(nn, f).normalize(); b.set(x, y, z).addScaledVector(nn, -.012);
    const o = n + p.length / 3, t = .92 + r() * .14, hell = Math.max(C[i * 3], C[i * 3 + 1]) > .3 ? .2 : .05, pu = (l, k, h, v, u, fu, fv) => { fe.push(fu, fv, sa); p.push(b.x + f.x * l + q.x * k + nn.x * h, b.y + f.y * l + q.y * k + nn.y * h, b.z + f.z * l + q.z * k + nn.z * h); const m = V(nn.x + f.x * v, nn.y + f.y * v, nn.z + f.z * v).normalize(); no.push(m.x, m.y, m.z); for (let j = 0; j < 3; j++) c.push(lerp(C[i * 3 + j] * t, 1, u)); for (let j = 0; j < 4; j++) { si.push(I[i * 4 + j]); sw.push(W[i * 4 + j]); } };
    pu(0, -B * .7, 0, 0, 0, -1, 0); pu(0, B * .7, 0, 0, 0, 1, 0); pu(L * .5, -B * .78, L * .07, .1, hell * .4, -1, .5); pu(L * .5, B * .78, L * .07, .1, hell * .4, 1, .5); pu(L * 1.04, -B * .44, -L * .05, .25, hell, -1, 1); pu(L * 1.04, B * .44, -L * .05, .25, hell, 1, 1); for (const [a, d, g] of [[0, 1, 2], [1, 3, 2], [2, 3, 4], [3, 5, 4]]) ind.push(o + a, o + d, o + g, o + a, o + g, o + d);
  }
  const Q = new T.BufferGeometry(), zus = (a, L, K) => { const u = new K(a.length + L.length); u.set(a); u.set(L, a.length); return u; };
  Q.setAttribute('position', new T.BufferAttribute(zus(P, p, Float32Array), 3)); Q.setAttribute('normal', new T.BufferAttribute(zus(N, no, Float32Array), 3)); Q.setAttribute('color', new T.BufferAttribute(zus(C, c, Float32Array), 3)); Q.setAttribute('skinIndex', new T.BufferAttribute(zus(I, si, Uint16Array), 4)); Q.setAttribute('skinWeight', new T.BufferAttribute(zus(W, sw, Float32Array), 4));
  /* fe: quer über das Büschel −1 bis 1, Wurzel bis Spitze 0 bis 1, Zufallszahl. Die Haut selbst hat −1 als Länge */
  const haut = new Float32Array(P.length); for (let i = 1; i < haut.length; i += 3) haut[i] = -1; Q.setAttribute('fe', new T.BufferAttribute(zus(haut, fe, Float32Array), 3));
  Q.setIndex([...Array.from(G.index.array), ...ind]); G.computeBoundingBox(); Q.boundingBox = G.boundingBox.clone(); return Q;
}

/* ---------- Arme abspreizen ----------
   Hängen die Arme beim Formen neben Hüfte und Rock, wachsen Hand und Stoff zusammen. Darum wird mit abgespreizten Armen geformt
   und die fertige Haut danach wieder angelegt. Rezept, Malerei und Knochen merken davon nichts: Sie rechnen weiter mit hängenden Armen */
function spreizen(R, map) {
  const w = R.spreiz, c = Math.cos(w), s = Math.sin(w), A = {}; for (const n of ['armL', 'armR']) if (map[n] !== undefined) { const k = R.kn[map[n]]; A[n] = { i: map[n], x: k[2], y: k[3], s: n === 'armL' ? s : -s }; }
  const raus = (a, x, y) => [a.x + (x - a.x) * c - (y - a.y) * a.s, a.y + (x - a.x) * a.s + (y - a.y) * c], rein = (a, x, y) => [a.x + (x - a.x) * c + (y - a.y) * a.s, a.y - (x - a.x) * a.s + (y - a.y) * c];
  const prims = R.prims.map(p => { const a = A[p.bn]; if (!a) return p; const q = { ...p }; [q.x, q.y] = raus(a, p.x, p.y); if (p.t === 0) { q.dc = c; q.ds = a.s; } else [q.x2, q.y2] = raus(a, p.x2, p.y2); return q; });
  const arm = Object.fromEntries(Object.keys(A).map(n => [n, prims.filter(p => p.bn === n)])), rest = prims.filter(p => !A[p.bn]), nah = (L, x, y, z) => { let d = 9; for (const p of L) d = Math.min(d, primD(p, x, y, z)); return d; };
  /* Zu welchem Arm gehört ein Punkt der abgespreizten Haut? */
  const wo = (x, y, z) => { const n = x > 0 ? 'armL' : 'armR', a = A[n]; if (!a || Math.abs(x) < Math.abs(a.x) * .6) return null; /* schnell verwerfen: liegt der Punkt überhaupt in der Nähe des Arms? */ const [u, v] = rein(a, x, y); if (v > a.y + .12 || Math.abs(u - a.x) > .17) return null; return nah(arm[n], x, y, z) < nah(rest, x, y, z) ? a : null; };
  return { prims,
    male: m => { const f = (F, x, y, z, dom, ny, pr) => { const a = A[R.kn[dom][0]]; if (a) [x, y] = rein(a, x, y); return m(F, x, y, z, dom, ny, pr); }; f.kanten = m.kanten?.map(k => (x, y, z) => { const a = wo(x, y, z); if (a) [x, y] = rein(a, x, y); return k(x, y, z); }); return f; },
    fertig: G => { const P = G.attributes.position.array, N = G.attributes.normal.array, I = G.attributes.skinIndex.array, W = G.attributes.skinWeight.array; for (let i = 0; i < P.length / 3; i++) for (const n in A) { const a = A[n]; let g = 0; for (let k = 0; k < 4; k++) if (I[i * 4 + k] === a.i) g += W[i * 4 + k]; if (g < .001) continue; const e = i * 3, [x, y] = rein(a, P[e], P[e + 1]), nx = N[e] * c + N[e + 1] * a.s, ny = -N[e] * a.s + N[e + 1] * c; P[e] = lerp(P[e], x, g); P[e + 1] = lerp(P[e + 1], y, g); N[e] = lerp(N[e], nx, g); N[e + 1] = lerp(N[e + 1], ny, g); const l = Math.hypot(N[e], N[e + 1], N[e + 2]) || 1; N[e] /= l; N[e + 1] /= l; N[e + 2] /= l; } G.boundingBox = G.boundingSphere = null; return G; }
  };
}

/* ---------- Figur ---------- */
const geoCache = new Map(), gemeinsam = m => { m.userData.alle = 1; return m; }; let haarMat, haarRand;
PB.Figur = class {
  constructor(R, key) {
    this.R = R; PB.gang?.gelenke(R); const map = this.map = {}; R.kn.forEach((k, i) => map[k[0]] = i);
    let c = key && geoCache.get(key);
    if (!c) {
      R.prims.forEach(p => { p.b = map[p.bn]; if (p.b === undefined) throw Error('Knochen fehlt: ' + p.bn); });
      const male = (f, x, y, z, dom, ny, pr) => {
        const kn = R.kn[dom][0];
        for (const q of R.farben) {
          if (pr.extra && !q.immer) continue;
          if (q.fn) { q.fn(f, x, y, z, kn, ny); continue; }
          if (q.nur && !kn.startsWith(q.nur)) continue;
          const d = Math.sqrt(((x - q.x) / q.rx) ** 2 + ((y - q.y) / q.ry) ** 2 + ((z - q.z) / q.rz) ** 2), w = 1 - sstep(1 - q.w, 1 + q.w, d);
          if (w > 0) { f[0] = lerp(f[0], q.c.r, w); f[1] = lerp(f[1], q.c.g, w); f[2] = lerp(f[2], q.c.b, w); }
        }
      };
      const SP = R.spreiz && spreizen(R, map); male.kanten = R.kanten; c = { geo: SP ? SP.fertig(PB.netz(SP.prims, R.h * (PB.grob || 1), SP.male(male), R.kn.length, R.tau, R.fein || 0)) : PB.netz(R.prims, R.h * (PB.grob || 1), male, R.kn.length, R.tau, R.fein || 0), dec: R.bilder.map(d => decalGeo(R, d, R.kn[map[d.b]].slice(2))) };
      if (R.straehnen?.length) c.haar = PB.haare.geo(R, map);
      c.teile = (R.teile || []).map(q => zierGeo(R, q, R.kn[map[q.b]])); if (R.nor) glaette(c.geo, R); c.fell = R.fell ? buesche(c.geo, R) : c.geo; if (PB.gang) { PB.gang.beuge(c.geo, R, map); if (c.fell !== c.geo) PB.gang.beuge(c.fell, R, map); c.teile.forEach((q, i) => { const g = q.fest || q.glut; if (g) q.an = PB.gang.halter(R, map, R.teile[i].b, g); }); } if (key) geoCache.set(key, c);
    }
    this.bones = R.kn.map(([n, p, x, y, z]) => { const b = new T.Bone(); b.name = n; const q = p ? R.kn[map[p]] : [0, 0, 0, 0, 0]; b.position.set(x - q[2], y - q[3], z - q[4]); b.userData.p0 = b.position.clone(); return b; });
    R.kn.forEach(([, p], i) => p && this.bones[map[p]].add(this.bones[i]));
    this.g = new T.Group(); this.k = n => this.bones[map[n]];
    this.innen = new T.Group(); this.g.add(this.innen); this.innen.add(this.bones[0]); this.innen.scale.setScalar(R.gr);
    this.innen.updateMatrixWorld(true);
    const sk = new T.Skeleton(this.bones); this.mat = PB.toon({ vertexColors: true, figur: 1, rim: .26, malen: .05, fell: c.fell === c.geo ? 0 : 1 });
    const m = new T.SkinnedMesh(c.fell, this.mat), k = new T.SkinnedMesh(c.geo, PB.kontur(R.dicke || .011, R.linie || '#2b1d2e', 0, 1));
    m.castShadow = m.receiveShadow = true;
    const HM = c.haar ? [new T.SkinnedMesh(c.haar, haarMat ||= gemeinsam(PB.toon({ vertexColors: true, figur: 1, haar: 1, malen: 0, rim: .3 }))), new T.SkinnedMesh(c.haar, haarRand ||= gemeinsam(PB.kontur(.0046, '#140e10', 0, 1)))] : []; if (HM.length) HM[0].castShadow = HM[0].receiveShadow = true;
    for (const q of [m, k, ...HM]) { q.frustumCulled = false; this.innen.add(q); q.bind(sk, new T.Matrix4()); q.bindMode = 'attached'; }
    // Netz liegt im selben Raum wie das Skelett → Bindung über die Gruppenmatrix
    m.updateMatrixWorld(true); k.updateMatrixWorld(true); sk.calculateInverses(); m.bind(sk, m.matrixWorld); k.bind(sk, k.matrixWorld); for (const q of HM) { q.updateMatrixWorld(true); q.bind(sk, q.matrixWorld); }
    this.augen = [];
    R.bilder.forEach((d, i) => {
      if (d.art === 'mantel') { const e = new T.Mesh(c.dec[i], PB.toon({ map: d.maler ? d.maler() : d.schlips ? anzug(d.f, d.schlips, d.nadel, d.orden) : mantel(d.f, d.hemd, d.metall), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, figur: 1, malen: 0, rim: .1 })); e.renderOrder = 2; this.k(d.b).add(e); return; }
      const map = d.art === 'auge' ? auge(d.f, '', d.lid || '#1a1020', d.stil || '') : d.art === 'rot' ? roete : d.art === 'zeichen' ? zeichen(d.f) : schnauze(d.f || '#d9848a', d.strich || '#2b1d2e', d.form || 'nase');
      const LAGE = { map, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }, e = new T.Mesh(c.dec[i], d.haut ? PB.toon({ ...LAGE, polygonOffsetUnits: -8, figur: 1, malen: 0, rim: 0, ...(d.art === 'auge' ? { color: '#a8a4a8', emissive: '#6e6a70', emissiveMap: map } : {}) }) /* Augen nehmen Licht und Schatten an, bleiben aber etwas heller als die Haut */ : new T.MeshBasicMaterial({ ...LAGE, side: T.DoubleSide }));
      e.renderOrder = 2; e.receiveShadow = !!d.haut; this.k(d.b).add(e); if (/^(mensch|frau):/.test(d.form || '')) this.mundbild = { e, d, m: '' };
      if (d.art === 'auge') this.augen.push({ e, d });
    });
    for (const h of R.haare) { // Schnurrhaare
      const a = new T.Vector3(...h.a), b = new T.Vector3(...h.b), q = R.kn[map[h.k]], z = new T.Mesh(new T.CylinderGeometry(.0015, .0045, 1, 4), new T.MeshBasicMaterial({ color: h.c || '#fff8ee' }));
      z.position.copy(a).add(b).multiplyScalar(.5).sub(new T.Vector3(q[2], q[3], q[4])); z.scale.y = a.distanceTo(b); z.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), b.clone().sub(a).normalize()); this.k(h.k).add(z);
    }
    for (const q of R.kugeln) { const p = R.kn[map[q.k]], o = PB.teil(new T.SphereGeometry(q.r, 16, 12), q.c, .007); o.position.set(q.p[0] - p[2], q.p[1] - p[3], q.p[2] - p[4]); this.k(q.k).add(o); const s = new T.Mesh(new T.SphereGeometry(q.r * .3, 8, 6), new T.MeshBasicMaterial({ color: '#4a2a2a' })); s.position.set(0, -q.r * .35, q.r * .85); o.add(s); }
    c.teile.forEach((q, i) => { let k = this.k(q.an ? q.an[0] : R.teile[i].b); if (q.an && q.an[0] !== R.teile[i].b) { const v = new T.Group(); v.position.set(q.an[1], q.an[2], q.an[3]); k.add(v); k = v; } if (q.fest) { const e = new T.Mesh(q.fest, zierMat ||= PB.toon({ vertexColors: true, figur: 1, malen: 0, rim: .3 })); e.castShadow = true; k.add(e, new T.Mesh(q.fest, zierRand ||= PB.kontur(.0035, '#140e10', 0, 1))); } if (q.glut) k.add(new T.Mesh(q.glut, zierGlut ||= new T.MeshBasicMaterial({ vertexColors: true }))); });
    this.t = Math.random() * 9; this.zust = 'ruhe'; this.zt = 0; this.tempo = 0; this.blinz = 1 + Math.random() * 3; this.blitz = 0; this.auge('');
  }
  auge(z, mi = '') { if (z) mi = ''; if (this.az === z + mi) return; this.az = z + mi; for (const { e, d } of this.augen) { const s = d.stil || '', M = e.material; M.map = auge(d.f, z, z ? (d.lid || '#1a1020') : '#1a1020', mi && s.startsWith('ernst') ? s.replace(/^(ernst:[^:]*)/, '$1+' + mi) : s); if (M.emissiveMap) M.emissiveMap = M.map; } }
  /* Mundform beim Sprechen; '' ist der eigene Ruhemund */
  mund(m) { const q = this.mundbild; if (!q || q.m === m) return; q.m = m; q.e.material.map = schnauze(q.d.f, q.d.strich, m ? q.d.form.split(':')[0] + ':' + m : q.d.form); }
  weg() { this.g.removeFromParent(); this.mat.dispose(); this.innen.children.forEach(m => m.material?.userData.alle || m.material?.dispose()); }
  schiller(v) { (this.mat.userData.sch ||= { value: 0 }).value = v ? 1 : 0; return this; }
  setze(z) { if (this.zust !== z || z === 'treffer' && this.zt > .09) { this.schnapp?.(); this.zust = z; this.zt = 0; } }
  dreh(n, x = 0, y = 0, z = 0) { const i = this.map[n]; if (i !== undefined) this.bones[i].rotation.set(x, y, z); }
  /* tick(dt) steht in gang.js */
};
})();
