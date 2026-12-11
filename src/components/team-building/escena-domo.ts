/*
 * Escena del domo para el timeline del viaje (ViajeTimeline): domo geodésico 4V, quincho con fuego,
 * camino de lajas, piscina, cerros con pinos y pasto, generados como SVG sin imágenes. Portado del
 * prototipo timeline-domo-concepcion.html. Las semillas (rng) son fijas: la escena sale siempre igual.
 * Se arma solo en el cliente (es decorativa y queda oculta hasta el final del recorrido).
 */

const f = (n: number) => +n.toFixed(4);

export function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Prefija todos los id y url(#…) para que cada instancia tenga IDs únicos en la página. */
const aislar = (html: string, prefijo: string) => html.replace(/id="/g, `id="${prefijo}`).replace(/url\(#/g, `url(#${prefijo}`);

/* eslint-disable */
export function construirDomo(prefijo: string, reduce: boolean) {
  const t=(1+Math.sqrt(5))/2;
  const norm=(v: number[])=>{const l=Math.hypot(v[0],v[1],v[2]);return[v[0]/l,v[1]/l,v[2]/l]};
  const dot=(a: number[],b: number[])=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  // --- Hemisferio geodésico 4V (unitario) ---
  let V=[[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]];
  const F=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
  const th=-Math.atan(1/t),c=Math.cos(th),s=Math.sin(th);
  V=V.map(([x,y,z])=>norm([x*c-y*s,x*s+y*c,z]));
  const N=4,tris=[];
  const P=(A,B,C,i,j)=>norm([0,1,2].map(k=>A[k]+(B[k]-A[k])*i/N+(C[k]-A[k])*j/N));
  F.forEach(([a,b,cc])=>{const A=V[a],B=V[b],C=V[cc];
    for(let i=0;i<N;i++)for(let j=0;j<N-i;j++){
      tris.push([P(A,B,C,i,j),P(A,B,C,i+1,j),P(A,B,C,i,j+1)]);
      if(i+j<N-1)tris.push([P(A,B,C,i+1,j),P(A,B,C,i+1,j+1),P(A,B,C,i,j+1)]);
    }});
  const HEMI=tris.filter(T=>T.every(p=>p[1]>-1e-6)).map(T=>({pts:T,c:norm([0,1,2].map(k=>(T[0][k]+T[1][k]+T[2][k])/3))}));

  // --- Cámara (centrada en el domo principal) ---
  const yaw=.32,pitch=.17,D=5.4;
  const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
  const view=([x,y,z]: number[])=>{const x1=x*cy+z*sy,z1=-x*sy+z*cy;return[x1,y*cp-z1*sp,y*sp+z1*cp]};
  const proj=([x,y,z]: number[])=>[x*D/(D-z),-y*D/(D-z)];
  const L=norm([.6,.62,.5]),cam=[0,0,D],GY=-.21;
  const all=[];
  const P2=(p: number[],bag?: number[][])=>{const q=proj(view(p));all.push(q);if(bag)bag.push(q);return q};
  const ps=a=>"M"+a.map(p=>f(p[0])+" "+f(p[1])).join("L")+"Z";
  const pl=a=>"M"+a.map(p=>f(p[0])+" "+f(p[1])).join("L");
  let defs="",ground="",glassClip="";const objs=[];
  const pats=new Map();
  function pat(deg,sc){const k=Math.round(deg/3)*3,key=k+"_"+sc;
    if(!pats.has(key)){const id="sh"+(k<0?"m"+(-k):k)+"_"+String(sc).replace(".","");pats.set(key,id);
      defs+=`<pattern id="${id}" width=".044" height=".024" patternUnits="userSpaceOnUse" patternTransform="rotate(${k}) scale(${sc})"><path d="M0 .0005H.044M0 .0125H.044" stroke="rgba(0,0,0,.55)" stroke-width=".0026"/><path d="M0 .0022H.044M0 .0142H.044" stroke="rgba(255,255,255,.07)" stroke-width=".0018"/><path d="M.011 0V.012M.033 .012V.024" stroke="rgba(0,0,0,.35)" stroke-width=".0018"/></pattern>`}
    return pats.get(key)}

  // --- Un domo cualquiera (se usa para el domo principal y para el quincho) ---
  function dome(o){
    const R=rng(o.seed),cyC=GY+o.wall,bag=[];
    const W=p=>[o.cx+p[0]*o.r,cyC+p[1]*o.r,o.cz+p[2]*o.r];
    const T=HEMI.map(d=>({...d,type:"sh"}));
    const pick=(dir,n,type)=>T.slice().sort((a,b)=>dot(b.c,dir)-dot(a.c,dir)).slice(0,n).forEach(d=>d.type=type);
    if(o.glassDir)pick(norm(o.glassDir),o.glassN,"glass");
    if(o.sky)pick(norm(o.sky),1,"glass");
    if(o.openDir)pick(norm(o.openDir),o.openN,"open");
    let out="";
    // sombra en el pasto
    const sh=[];for(let a=0;a<Math.PI*2;a+=Math.PI/36)sh.push(P2([o.cx-.35*o.r+1.5*o.r*Math.cos(a),GY,o.cz-.15*o.r+1.05*o.r*Math.sin(a)]));
    ground+=`<path d="${ps(sh)}" fill="rgba(12,30,8,${o.shadow||.5})" filter="url(#blur)"/>`;
    // muro perimetral de madera
    const rr=o.r*1.005,seg=90,band=Math.min(.06,o.wall*.3);
    for(let i=0;i<seg;i++){
      const a0=i/seg*Math.PI*2,a1=(i+1)/seg*Math.PI*2,am=(a0+a1)/2;
      const n=view([Math.cos(am),0,Math.sin(am)]),mid=view([o.cx+rr*Math.cos(am),GY+o.wall/2,o.cz+rr*Math.sin(am)]);
      if(dot(n,[cam[0]-mid[0],cam[1]-mid[1],cam[2]-mid[2]])<=0)continue;
      const q=[[a0,cyC],[a1,cyC],[a1,GY],[a0,GY]].map(([a,y])=>P2([o.cx+rr*Math.cos(a),y,o.cz+rr*Math.sin(a)],bag));
      const k=.32+.68*Math.max(0,dot(n,L));
      out+=`<path d="${ps(q)}" fill="rgb(${Math.round(88+92*k)},${Math.round(30+44*k)},${Math.round(22+28*k)})" stroke="rgba(45,12,6,.45)" stroke-width=".003"/>`;
      const e=[[a0,cyC],[a1,cyC],[a1,cyC-band],[a0,cyC-band]].map(([a,y])=>proj(view([o.cx+rr*1.001*Math.cos(a),y,o.cz+rr*1.001*Math.sin(a)])));
      out+=`<path d="${ps(e)}" fill="rgba(10,4,2,.32)"/>`;
    }
    // paneles
    const vis=T.map(d=>({...d,Wp:d.pts.map(p=>view(W(p))),cv:view(W(d.c)),n:view(d.c)}))
      .filter(d=>dot(d.n,[cam[0]-d.cv[0],cam[1]-d.cv[1],cam[2]-d.cv[2]])>0).sort((a,b)=>a.cv[2]-b.cv[2]);
    vis.forEach(d=>{
      const S=d.Wp.map(proj);S.forEach(p=>{all.push(p);bag.push(p)});
      const path=ps(S),lam=Math.max(0,dot(d.n,L)),ao=.78+.22*d.pts.reduce((m,p)=>m+p[1],0)/3;
      const m=[(S[0][0]+S[1][0]+S[2][0])/3,(S[0][1]+S[1][1]+S[2][1])/3];
      const inner=ps(S.map(p=>[m[0]+(p[0]-m[0])*.8,m[1]+(p[1]-m[1])*.8]));
      const sw=.008*Math.max(o.r,.55);
      if(d.type==="glass"||d.type==="open"){
        const fk=.45+.55*lam;
        out+=`<path d="${path}" fill="rgb(${Math.round(120*fk+40)},${Math.round(126*fk+40)},${Math.round(132*fk+42)})" stroke="rgba(30,34,38,.8)" stroke-width="${sw}" stroke-linejoin="round"/>`;
        if(d.type==="glass"){
          out+=`<path d="${inner}" fill="url(#${lam>.62?"gA":lam>.4?"gB":"gC"})"/><path d="${inner}" fill="none" stroke="rgba(255,255,255,.35)" stroke-width=".003"/>`;
          glassClip+=`<path d="${inner}"/>`;
        }else{ // abertura del quincho con fuego adentro
          out+=`<path d="${inner}" fill="url(#fire)"><animate attributeName="opacity" values=".8;1;.86;1;.78;.95" dur="1.6s" repeatCount="indefinite"/></path>`;
        }
      }else{
        let bi=0,by=-1e9;for(let e=0;e<3;e++){const a=S[e],b=S[(e+1)%3],my=(a[1]+b[1])/2;if(my>by){by=my;bi=e}}
        const a=S[bi],b=S[(bi+1)%3],deg=Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI;
        const k=(.2+.8*lam)*ao,v=(R()-.5)*8;
        out+=`<path d="${path}" fill="rgb(${Math.round(46+96*k+v)},${Math.round(49+97*k+v)},${Math.round(54+98*k+v)})"/><path d="${path}" fill="url(#${pat(deg,o.patScale||1)})"/><path d="${path}" fill="none" stroke="rgba(14,16,20,.85)" stroke-width="${sw}" stroke-linejoin="round"/>`;
      }
    });
    // remate superior o chimenea
    if(o.chimney){
      const b=norm([.32,.9,.12]),base=W(b),top=[base[0],base[1]+o.r*.75,base[2]];
      const B=P2(base,bag),Tp=P2(top,bag),w=o.r*.11;
      out+=`<path d="M${f(B[0])} ${f(B[1])}L${f(Tp[0])} ${f(Tp[1])}" stroke="#3a3d42" stroke-width="${f(w)}"/>
            <path d="M${f(B[0]-w*.25)} ${f(B[1])}L${f(Tp[0]-w*.25)} ${f(Tp[1])}" stroke="rgba(255,255,255,.18)" stroke-width="${f(w*.3)}"/>
            <rect x="${f(Tp[0]-w*.85)}" y="${f(Tp[1]-w*.45)}" width="${f(w*1.7)}" height="${f(w*.55)}" rx="${f(w*.12)}" fill="#2a2c30"/>`;
      const sx=Tp[0],sY=Tp[1]-w*.5;all.push([sx-.25,sY-.5]);
      for(let i=0;i<4;i++){
        out+=`<circle cx="${f(sx)}" cy="${f(sY)}" r=".02" fill="rgba(238,238,238,.7)" filter="url(#smoke)" opacity="0">
          <animate attributeName="cy" values="${f(sY)};${f(sY-.45)}" dur="5s" begin="${-i*1.25}s" repeatCount="indefinite"/>
          <animate attributeName="cx" values="${f(sx)};${f(sx-.22)}" dur="5s" begin="${-i*1.25}s" repeatCount="indefinite"/>
          <animate attributeName="r" values=".02;.11" dur="5s" begin="${-i*1.25}s" repeatCount="indefinite"/>
          <animate attributeName="opacity" values="0;.75;0" keyTimes="0;.2;1" dur="5s" begin="${-i*1.25}s" repeatCount="indefinite"/></circle>`;
      }
    }else{
      const tp=P2(W([0,1,0]),bag),u=o.r;
      out+=`<rect x="${f(tp[0]-.03*u)}" y="${f(tp[1]-.085*u)}" width="${f(.06*u)}" height="${f(.09*u)}" rx=".006" fill="#5d6166"/><rect x="${f(tp[0]-.03*u)}" y="${f(tp[1]-.085*u)}" width="${f(.022*u)}" height="${f(.09*u)}" fill="rgba(255,255,255,.18)"/><rect x="${f(tp[0]-.042*u)}" y="${f(tp[1]-.1*u)}" width="${f(.084*u)}" height="${f(.022*u)}" rx=".006" fill="#3c3f44"/>`;
      bag.push([tp[0],tp[1]-.11*u]);all.push([tp[0],tp[1]-.11*u]);
    }
    objs.push({z:view([o.cx,cyC,o.cz])[2],s:out});
    return bag;
  }

  // --- Camino de lajas (Catmull-Rom sobre el pasto) ---
  function spline(pts,n){const out=[];
    for(let i=0;i<pts.length-1;i++){const p0=pts[Math.max(0,i-1)],p1=pts[i],p2=pts[i+1],p3=pts[Math.min(pts.length-1,i+2)];
      for(let j=0;j<n;j++){const u=j/n,u2=u*u,u3=u2*u;
        out.push([0,1].map(k=>.5*((2*p1[k])+(-p0[k]+p2[k])*u+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*u2+(-p0[k]+3*p1[k]-3*p2[k]+p3[k])*u3)))}}
    out.push(pts[pts.length-1]);return out}
  const POOL={x0:-3.45,x1:-2.35,z0:-1.4,z1:-.62,deck:.12};
  const center=spline([[-.5,.9],[-1.05,.95],[-1.42,.45],[-1.58,-.12],[-1.95,-.42],[-2.3,-.58]],10);
  const pw=.11,Lp=[],Rp=[];
  center.forEach((p,i)=>{const a=center[Math.max(0,i-1)],b=center[Math.min(center.length-1,i+1)];
    let tx=b[0]-a[0],tz=b[1]-a[1];const l=Math.hypot(tx,tz)||1;tx/=l;tz/=l;
    Lp.push(P2([p[0]-tz*pw,GY,p[1]+tx*pw]));Rp.push(P2([p[0]+tz*pw,GY,p[1]-tx*pw]))});
  ground+=`<path d="${ps([...Lp,...Rp.reverse()])}" fill="url(#gravel)" stroke="rgba(92,70,40,.35)" stroke-width=".006"/>`;
  const R2=rng(11);
  center.forEach((p,i)=>{if(i%2)return;
    const a=center[Math.max(0,i-1)],b=center[Math.min(center.length-1,i+1)],ang=Math.atan2(b[1]-a[1],b[0]-a[0])+(R2()-.5)*.5;
    const rx=.075+R2()*.02,rz=.055+R2()*.015,poly=[];
    for(let k=0;k<10;k++){const q=k/10*Math.PI*2,lx=Math.cos(q)*rx,lz=Math.sin(q)*rz;
      poly.push(P2([p[0]+lx*Math.cos(ang)-lz*Math.sin(ang),GY+.003,p[1]+lx*Math.sin(ang)+lz*Math.cos(ang)]))}
    const g=200+Math.round(R2()*30);
    ground+=`<path d="${ps(poly)}" fill="rgb(${g},${g-6},${g-20})" stroke="rgba(60,50,30,.35)" stroke-width=".004"/>`;
  });

  // --- Piscina ---
  const rect=(x0,x1,z0,z1,y)=>[[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1]];
  const d=POOL.deck,WL=GY-.05;
  ground+=`<path d="${ps(rect(POOL.x0-d,POOL.x1+d,POOL.z0-d,POOL.z1+d,GY+.004).map(p=>P2(p)))}" fill="url(#deck)" stroke="rgba(0,0,0,.18)" stroke-width=".004"/>`;
  const rim=rect(POOL.x0,POOL.x1,POOL.z0,POOL.z1,GY+.004).map(p=>P2(p));
  const water=rect(POOL.x0,POOL.x1,POOL.z0,POOL.z1,WL).map(p=>proj(view(p)));
  defs+=`<clipPath id="poolClip"><path d="${ps(rim)}"/></clipPath>`;
  ground+=`<path d="${ps(rim)}" fill="url(#poolWall)"/>
    <g clip-path="url(#poolClip)">
      <path d="${ps(water)}" fill="url(#water)"/>
      <path d="${ps(water)}" fill="url(#caus1)" opacity=".8"/>
      <path d="${ps(water)}" fill="url(#caus2)" opacity=".55"/>
      <path d="${ps(water)}" fill="url(#poolSky)"/>
    </g>
    <path d="${ps(rim)}" fill="none" stroke="#f3efe6" stroke-width=".016" stroke-linejoin="round"/>`;
  // escalerilla
  [-2.5,-2.6].forEach(x=>{const a=P2([x,GY+.11,POOL.z1+.035]),b=P2([x,GY+.11,POOL.z1-.03]),c2=P2([x,WL-.04,POOL.z1-.03]);
    ground+=`<path d="${pl([a,b,c2])}" fill="none" stroke="#dfe5ea" stroke-width=".009" stroke-linecap="round" stroke-linejoin="round"/>`});

  // --- Reposeras y quitasol ---
  function lounger(x,z){
    const seat=rect(x-.065,x+.065,z-.08,z+.17,GY+.045).map(p=>P2(p));
    const back=[[x-.065,GY+.045,z-.08],[x+.065,GY+.045,z-.08],[x+.065,GY+.15,z-.15],[x-.065,GY+.15,z-.15]].map(p=>P2(p));
    const legs=[[x-.06,z+.16],[x+.06,z+.16],[x-.06,z-.07],[x+.06,z-.07]].map(([lx,lz])=>[P2([lx,GY+.045,lz]),P2([lx,GY,lz])]);
    let s=legs.map(([a,b])=>`<path d="${pl([a,b])}" stroke="#8a8f95" stroke-width=".006"/>`).join("");
    s+=`<path d="${ps(back)}" fill="#e9eef1" stroke="rgba(0,0,0,.2)" stroke-width=".003"/><path d="${ps(seat)}" fill="#fbfdfe" stroke="rgba(0,0,0,.2)" stroke-width=".003"/>`;
    objs.push({z:view([x,GY,z])[2],s});
  }
  lounger(-3.18,-.38);lounger(-2.92,-.38);
  (function umbrella(x,z){
    const base=P2([x,GY,z]),top=P2([x,GY+.46,z]);let s=`<path d="${pl([base,top])}" stroke="#7b5a3a" stroke-width=".008"/>`;
    const n=12,rU=.24,yE=GY+.36,apex=view([x,GY+.47,z]);const tri=[];
    for(let i=0;i<n;i++){const a0=i/n*Math.PI*2,a1=(i+1)/n*Math.PI*2;
      const p0=view([x+rU*Math.cos(a0),yE,z+rU*Math.sin(a0)]),p1=view([x+rU*Math.cos(a1),yE,z+rU*Math.sin(a1)]);
      tri.push({z:(p0[2]+p1[2]+apex[2])/3,pts:[apex,p0,p1].map(proj),i})}
    tri.sort((a,b)=>a.z-b.z).forEach(t2=>{t2.pts.forEach(p=>all.push(p));
      s+=`<path d="${ps(t2.pts)}" fill="${t2.i%2?"#f6f8fa":"#0e7a86"}" stroke="rgba(0,0,0,.12)" stroke-width=".002"/>`});
    const sh=[];for(let a=0;a<Math.PI*2;a+=Math.PI/12)sh.push(proj(view([x-.1+.26*Math.cos(a),GY,z-.05+.2*Math.sin(a)])));
    ground+=`<path d="${ps(sh)}" fill="rgba(12,30,8,.28)" filter="url(#blur)"/>`;
    objs.push({z:view([x,GY,z])[2],s});
  })(-3.55,-.42);

  // --- Faroles a lo largo del camino ---
  [[-1.0,1.08],[-1.6,.38],[-1.78,-.05],[-2.15,-.68]].forEach(([x,z])=>{
    const b=P2([x,GY,z]),tp=P2([x,GY+.085,z]);
    objs.push({z:view([x,GY,z])[2],s:`<path d="${pl([b,tp])}" stroke="#2d3034" stroke-width=".014" stroke-linecap="round"/>
      <circle cx="${f(tp[0])}" cy="${f(tp[1])}" r=".028" fill="#ffe7a8" filter="url(#smoke)"><animate attributeName="opacity" values=".5;.9;.5" dur="3s" repeatCount="indefinite"/></circle>
      <circle cx="${f(tp[0])}" cy="${f(tp[1])}" r=".009" fill="#fff6d8"/>`});
  });

  // --- Domos ---
  const main=dome({cx:0,cz:0,r:1,wall:.21,glassDir:[.42,.40,.82],glassN:14,sky:[-.32,.9,.3],seed:7,patScale:1});
  dome({cx:-1.62,cz:-.98,r:.34,wall:.07,glassDir:[.55,.6,.55],glassN:3,openDir:[-.05,.28,1],openN:3,chimney:true,seed:3,patScale:.55,shadow:.42});

  // --- Encuadre: el borde derecho queda fijo en el domo principal ---
  const pad=.06;
  const mx0=Math.min(...main.map(p=>p[0])),mx1=Math.max(...main.map(p=>p[0]));
  const ys=all.map(p=>p[1]);
  const minX=Math.min(...all.map(p=>p[0]))-pad,minY=Math.min(...ys)-pad,maxY=Math.max(...ys)+pad,maxX=mx1+pad;
  const w=maxX-minX,h=maxY-minY;
  const k=(w/(mx1-mx0+pad*2)).toFixed(4);
  objs.sort((a,b)=>a.z-b.z);
  const html=`<defs>${defs}
    <filter id="blur" x="-30%" y="-80%" width="160%" height="260%"><feGaussianBlur stdDeviation=".05"/></filter>
    <filter id="smoke" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation=".018"/></filter>
    <linearGradient id="gA" x1="0" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="#f4fbff"/><stop offset=".3" stop-color="#bcdcf0"/><stop offset=".62" stop-color="#6d8ea8"/><stop offset="1" stop-color="#2a3a49"/></linearGradient>
    <linearGradient id="gB" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="#cfe6f6"/><stop offset=".45" stop-color="#7f9fb8"/><stop offset="1" stop-color="#26323e"/></linearGradient>
    <linearGradient id="gC" x1="0" y1="0" x2=".5" y2="1"><stop offset="0" stop-color="#8fa9bd"/><stop offset=".5" stop-color="#4b5f71"/><stop offset="1" stop-color="#1a232c"/></linearGradient>
    <radialGradient id="fire" cx=".5" cy=".75" r=".75"><stop offset="0" stop-color="#ffe3a3"/><stop offset=".35" stop-color="#f39a3d"/><stop offset=".7" stop-color="#8a3414"/><stop offset="1" stop-color="#2b120a"/></radialGradient>
    <linearGradient id="sweep" x1="0" y1="0" x2="1" y2="0" gradientTransform="rotate(18 .5 .5)"><stop offset=".38" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".7"/><stop offset=".62" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <pattern id="gravel" width=".05" height=".05" patternUnits="userSpaceOnUse"><rect width=".05" height=".05" fill="#c9b386"/><circle cx=".01" cy=".012" r=".004" fill="rgba(110,85,50,.45)"/><circle cx=".034" cy=".03" r=".005" fill="rgba(255,250,235,.4)"/><circle cx=".022" cy=".044" r=".0035" fill="rgba(110,85,50,.35)"/><circle cx=".044" cy=".008" r=".003" fill="rgba(255,250,235,.35)"/></pattern>
    <pattern id="deck" width=".08" height=".08" patternUnits="userSpaceOnUse" patternTransform="skewX(-25)"><rect width=".08" height=".08" fill="#e7e0d0"/><path d="M0 0H.08M0 0V.08" stroke="rgba(120,105,80,.35)" stroke-width=".004"/></pattern>
    <linearGradient id="poolWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfeaf2"/><stop offset="1" stop-color="#5fb9cf"/></linearGradient>
    <linearGradient id="water" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="#7fe0ef"/><stop offset=".5" stop-color="#2fb3d1"/><stop offset="1" stop-color="#127fa6"/></linearGradient>
    <linearGradient id="poolSky" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".35" stop-color="#fff" stop-opacity=".05"/><stop offset=".7" stop-color="#fff" stop-opacity="0"/><stop offset=".85" stop-color="#fff" stop-opacity=".25"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <pattern id="caus1" width=".16" height=".07" patternUnits="userSpaceOnUse" patternTransform="skewX(-30)"><path d="M0 .035Q.04 .012 .08 .035T.16 .035" fill="none" stroke="rgba(255,255,255,.6)" stroke-width=".006"/>${reduce?"":`<animateTransform attributeName="patternTransform" type="translate" values="0 0;.16 .035" dur="5s" repeatCount="indefinite" additive="sum"/>`}</pattern>
    <pattern id="caus2" width=".11" height=".05" patternUnits="userSpaceOnUse" patternTransform="skewX(20)"><path d="M0 .025Q.0275 .008 .055 .025T.11 .025" fill="none" stroke="rgba(255,255,255,.5)" stroke-width=".004"/>${reduce?"":`<animateTransform attributeName="patternTransform" type="translate" values="0 0;-.11 .025" dur="3.6s" repeatCount="indefinite" additive="sum"/>`}</pattern>
    <clipPath id="glassClip">${glassClip}</clipPath></defs>
    ${ground}${objs.map(o=>o.s).join("")}
    <g clip-path="url(#glassClip)"><rect x="${f(minX)}" y="${f(minY)}" width="${f(w)}" height="${f(h)}" fill="url(#sweep)">${reduce?"":`<animateTransform attributeName="transform" type="translate" values="${f(-w)} 0;${f(-w)} 0;${f(w)} 0" keyTimes="0;.45;1" dur="7s" repeatCount="indefinite"/>`}</rect></g>`;
  return {html:aislar(html,prefijo),viewBox:`${f(minX)} ${f(minY)} ${f(w)} ${f(h)}`,k};
}

/* ============ 2) CERROS CON BOSQUE ============ */
export function construirCerros(prefijo: string) {
  const R=rng(21);
  const ridge=(x,base,amp,s)=>base-amp*(.5*Math.sin(x/260+s)+.3*Math.sin(x/120+s*2)+.2*Math.sin(x/57+s*3));
  const pathOf=(base,amp,s)=>{let d="M0 400";for(let x=0;x<=1600;x+=20)d+=`L${x} ${ridge(x,base,amp,s).toFixed(1)}`;return d+"L1600 400Z"};
  function pine(x,y,h){const w=h*.34,Lp=[],Rp=[];
    for(let k=1;k<=4;k++){const ty=y-h+h*(k/4)*.9,tw=w*(k/4)*(.85+R()*.3),iw=tw*.42;Lp.push([x-tw,ty],[x-iw,ty-h*.07]);Rp.push([x+iw,ty-h*.07],[x+tw,ty])}
    const tr=w*.08,pts=[[x,y-h],...Lp,[x-tr,y-h*.08],[x-tr,y],[x+tr,y],[x+tr,y-h*.08],...Rp.reverse()];
    return "M"+pts.map(p=>p[0].toFixed(1)+" "+p[1].toFixed(1)).join("L")+"Z"}
  function forest(base,amp,s,hMin,hMax,step,fill){let d="";for(let x=-10;x<1610;x+=step*(.6+R()*.8)){const y=ridge(x,base,amp,s)+4+R()*10;d+=pine(x,y,hMin+R()*(hMax-hMin))}return `<path d="${d}" fill="${fill}"/>`}
  return aislar(`<defs><linearGradient id="pF" x1="0" x2="1"><stop offset="0" stop-color="#6b8fa5"/><stop offset="1" stop-color="#86a9bb"/></linearGradient>
    <linearGradient id="pM" x1="0" x2="1"><stop offset="0" stop-color="#1c3a28"/><stop offset=".55" stop-color="#2a5034"/><stop offset="1" stop-color="#3d6b40"/></linearGradient>
    <linearGradient id="hz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dcecf4" stop-opacity="0"/><stop offset=".55" stop-color="#dcecf4" stop-opacity=".4"/><stop offset="1" stop-color="#dcecf4" stop-opacity=".2"/></linearGradient>
    <linearGradient id="hN" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7ea64c"/><stop offset="1" stop-color="#9cbf60"/></linearGradient></defs>
    <path d="${pathOf(170,60,1.3)}" fill="#9db8c8" opacity=".75"/>${forest(170,60,1.3,14,24,9,"url(#pF)")}
    <rect width="1600" height="400" fill="url(#hz)"/>
    <path d="${pathOf(255,45,4.1)}" fill="#355d3d"/>${forest(255,45,4.1,34,62,13,"url(#pM)")}
    <path d="${pathOf(345,22,2.2)}" fill="url(#hN)"/>`,prefijo);
}

/* ============ 3) PASTO ============ */
export function construirPasto() {
  const R=rng(5),groups=["","",""],cols=["#2f5a1b","#3d6d22","#4f8230","#6b9a3c","#88b04c"];
  for(let i=0;i<420;i++){const x=R()*1620-10,h=40+R()*110,lean=(R()-.5)*50,wd=3+R()*5;
    groups[i%3]+=`<path d="M${(x-wd).toFixed(1)} 162Q${(x+lean*.4).toFixed(1)} ${(160-h*.55).toFixed(1)} ${(x+lean).toFixed(1)} ${(160-h).toFixed(1)}Q${(x+lean*.3+wd*.3).toFixed(1)} ${(160-h*.5).toFixed(1)} ${(x+wd).toFixed(1)} 162Z" fill="${cols[Math.floor(R()*cols.length)]}"/>`}
  return `<rect y="140" width="1600" height="30" fill="#2f5a1b"/>`+groups.map((g,i)=>`<g class="sway s${i+1}">${g}</g>`).join("");
}
