const $=i=>document.getElementById(i),T=THREE,view=$('view'),msg=$('msg'),hud=$('hud');
const ren=new T.WebGLRenderer({antialias:true});ren.setPixelRatio(Math.min(devicePixelRatio,2));view.prepend(ren.domElement);
const scene=new T.Scene();scene.background=new T.Color('#8fc7ee');scene.fog=new T.Fog('#8fc7ee',200,700);
const cam=new T.PerspectiveCamera(65,1,.1,900);
const hemi=new T.HemisphereLight(0xffffff,0x3a6b35,.85);scene.add(hemi);
const sun=new T.DirectionalLight(0xffffff,.55);sun.position.set(100,200,50);scene.add(sun);
const mats={},mat=c=>mats[c]||(mats[c]=new T.MeshLambertMaterial({color:c,side:T.DoubleSide}));
function mesh(geo,c,x,y,z,parent=scene){const m=new T.Mesh(geo,mat(c));m.position.set(x,y,z);parent.add(m);return m}
const box=(w,h,d,c,x,y,z,p)=>mesh(new T.BoxGeometry(w,h,d),c,x,y,z,p);
const gtc=document.createElement('canvas');gtc.width=gtc.height=128;{const q=gtc.getContext('2d');q.fillStyle='#4f9a45';q.fillRect(0,0,128,128);for(let i=0;i<900;i++){q.fillStyle=Math.random()<.5?'rgba(40,90,30,.35)':'rgba(120,170,80,.3)';q.fillRect(Math.random()*128,Math.random()*128,2+Math.random()*4,1+Math.random()*2)}}
const gtex=new T.CanvasTexture(gtc);gtex.wrapS=gtex.wrapT=T.RepeatWrapping;gtex.repeat.set(90,90);gtex.anisotropy=4;
mat('#4f9a45').map=gtex;box(1600,1,1600,'#4f9a45',0,-.6,0).receiveShadow=true;
const curve=new T.CatmullRomCurve3([[0,0],[0,100],[0,200],[20,270],[90,310],[170,280],[180,220],[130,180],[120,130],[170,100],[260,130],[340,100],[350,20],[290,-20],[220,-10],[190,-70],[250,-130],[230,-200],[150,-210],[100,-160],[40,-140],[5,-80]].map(p=>new T.Vector3(p[0],0,p[1])),true);
const N=900,HW=8,pts=curve.getSpacedPoints(N).slice(0,N),step=curve.getLength()/N;
const wrap=i=>((Math.floor(i)%N)+N)%N;
const dirs=pts.map((p,i)=>pts[(i+1)%N].clone().sub(p).normalize());
const side=i=>new T.Vector3(dirs[i].z,0,-dirs[i].x);
const verts=[],idx=[],uvs=[];
for(let i=0;i<=N;i++){const j=i%N,s=side(j);for(const e of[-HW,HW]){const v=pts[j].clone().addScaledVector(s,e);verts.push(v.x,.02,v.z);uvs.push(e<0?0:1,i*step/12)}
 if(i<N){const a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}}
const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));const atc=document.createElement('canvas');atc.width=256;atc.height=256;{const q=atc.getContext('2d');q.fillStyle='#4a4d55';q.fillRect(0,0,256,256);for(let i=0;i<5000;i++){const b=Math.random()*40-20,w=b>0?255:0;q.fillStyle='rgba('+w+','+w+','+w+','+Math.abs(b)/160+')';q.fillRect(Math.random()*256,Math.random()*256,1+Math.random()*2,1+Math.random()*2)}
 const g2=q.createLinearGradient(60,0,196,0);g2.addColorStop(0,'rgba(0,0,0,0)');g2.addColorStop(.5,'rgba(0,0,0,.18)');g2.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=g2;q.fillRect(60,0,136,256);q.fillStyle='#f2f2f2';q.fillRect(9,0,6,256);q.fillRect(241,0,6,256)}
const asphaltTex=new T.CanvasTexture(atc);asphaltTex.wrapS=asphaltTex.wrapT=T.RepeatWrapping;asphaltTex.anisotropy=8;
geo.setIndex(idx);geo.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));geo.computeVertexNormals();const trackMesh=mesh(geo,'#4a4d55',0,0,0);trackMesh.receiveShadow=true;mats['#4a4d55'].map=asphaltTex;
const kerb=new T.BoxGeometry(1,.15,step*4);
for(let i=0;i<N;i+=4)for(const e of[-HW,HW]){const v=pts[i].clone().addScaledVector(side(i),e),m=mesh(kerb,i%8?'#ffffff':'#d9263a',v.x,.05,v.z);m.rotation.y=Math.atan2(dirs[i].x,dirs[i].z)}
for(let i=0;i<8;i++)for(let j=0;j<2;j++)box(2,.05,1.5,(i+j)%2?'#111111':'#ffffff',-7+i*2,.06,j*1.5);
for(const x of[-10,10])box(.8,9,.8,'#222a3a',x,4.5,0);box(21,2,.8,'#d9263a',0,9,0);
const treeP=[];function treeAt(x,z){treeP.push([x,z,Math.random()])}
function buildTrees(){const pines=treeP.filter(t=>t[2]<.6),leafs=treeP.filter(t=>t[2]>=.6),d=new T.Matrix4(),q=new T.Quaternion(),s=new T.Vector3(),c=new T.Color(),up=new T.Vector3(0,1,0),pv=new T.Vector3();
 const mk=(geo,list,y,col)=>{const m=new T.InstancedMesh(geo,new T.MeshLambertMaterial({color:'#ffffff'}),list.length);list.forEach((t,i)=>{const k2=.8+t[2]*.9;q.setFromAxisAngle(up,t[2]*50);s.set(k2,k2*(.9+t[2]*.3),k2);pv.set(t[0],y*k2,t[1]);d.compose(pv,q,s);m.setMatrixAt(i,d);m.setColorAt(i,c.set(col).offsetHSL((t[2]-.5)*.04,(t[2]-.5)*.1,(t[2]-.5)*.12))});m.frustumCulled=false;m.castShadow=true;scene.add(m)};
 const trunk=new T.CylinderGeometry(.28,.4,2.4,6),c1=new T.ConeGeometry(2.7,3.6,9),c2=new T.ConeGeometry(2.2,3.2,9),c3=new T.ConeGeometry(1.5,2.8,9),ico=new T.IcosahedronGeometry(2.6,1);
 mk(trunk,treeP,1.2,'#5b3f2a');mk(c1,pines,3.4,'#2c6b34');mk(c2,pines,5.4,'#2f7438');mk(c3,pines,7.3,'#388444');mk(ico,leafs,4.6,'#4f9a45')}
for(let n=0;n<700;){const x=Math.random()*620-160,z=Math.random()*720-310;if(!(x>-75&&x<35&&z>-20&&z<200)&&Math.hypot(x-80,z-20)>42&&pts.every(p=>Math.hypot(p.x-x,p.z-z)>25)){treeAt(x,z);n++}}
buildTrees();
const wtc=document.createElement('canvas');wtc.width=64;wtc.height=16;{const q=wtc.getContext('2d');q.fillStyle='#e8e8ee';q.fillRect(0,0,64,16);q.fillStyle='#d9263a';q.fillRect(32,0,32,16);q.fillStyle='rgba(0,0,0,.25)';q.fillRect(0,0,64,3)}
const wallTex=new T.CanvasTexture(wtc);wallTex.wrapS=wallTex.wrapT=T.RepeatWrapping;
function ribbon(sg,off,y0,y1,matp){const v=[],uv=[],ix=[],ok=[];for(let i=0;i<=N;i++){const j=i%N,p=pts[j].clone().addScaledVector(side(j),sg*off);ok.push(!(p.x>-90&&p.x<48&&p.z>-40&&p.z<222));v.push(p.x,y0,p.z,p.x,y1,p.z);uv.push(i*step/4,0,i*step/4,1);if(i>0&&ok[i]&&ok[i-1]){const a=(i-1)*2,b=i*2;ix.push(a,a+1,b,a+1,b+1,b)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();scene.add(new T.Mesh(g,matp))}
const wallM=new T.MeshLambertMaterial({map:wallTex,side:T.DoubleSide}),fenceM=new T.MeshBasicMaterial({color:'#cfd6e6',transparent:true,opacity:.16,side:T.DoubleSide,depthWrite:false});
for(const sg of[-1,1]){ribbon(sg,HW+14,0,1.25,wallM);ribbon(sg,HW+14,1.25,4.2,fenceM)}
for(let n=0;n<26;n++){const a=Math.random()*6.283,r=430+Math.random()*170,s=60+Math.random()*80,hh=new T.Mesh(new T.SphereGeometry(1,16,10),mat(n%3?'#3f8a3f':'#4a9a48'));hh.scale.set(s*1.6,s*.35,s*1.6);hh.position.set(120+Math.cos(a)*r,-s*.05,50+Math.sin(a)*r);scene.add(hh)}
const tyre=new T.CylinderGeometry(.55,.55,.6,14);tyre.rotateZ(Math.PI/2);
const rim=new T.CylinderGeometry(.32,.32,.64,12);rim.rotateZ(Math.PI/2);
const shadowGeo=new T.CircleGeometry(1,16);shadowGeo.rotateX(-Math.PI/2);const shadowMat=new T.MeshBasicMaterial({color:'#000000',transparent:true,opacity:.32,depthWrite:false}),rlGeo=new T.BoxGeometry(.5,.12,.05),rlMat=new T.MeshBasicMaterial({color:'#ff2a2a'});
function addShadow(g){const s=new T.Mesh(shadowGeo,shadowMat);s.position.set(0,.045,.3);s.scale.set(1.5,1,3.4);g.add(s);const rl=new T.Mesh(rlGeo,rlMat);rl.position.set(0,.8,-2.32);g.add(rl)}
function bar(a,b,t,col,p){const d=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),l=d.length(),m=mesh(new T.BoxGeometry(t,t,l),col,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,p);m.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),d.normalize());return m}
function halo(g,K,c){bar([0,.86,1.12],[0,1.24,.84],.07,K,g);for(const s of[-1,1]){bar([0,1.24,.84],[s*.25,1.27,.4],.06,K,g);bar([s*.25,1.27,.4],[s*.3,.93,-.1],.06,K,g)}
 for(const x of[-.78,.78]){box(.05,.22,.05,K,x*.88,.92,1.05,g);box(.22,.12,.04,c,x,1.03,1.05,g)}}
const pms={};const pm=(c,s)=>{const k3=c+'|'+(s||60);return pms[k3]||(pms[k3]=new T.MeshPhongMaterial({color:c,shininess:s||60,specular:0x666666,side:T.DoubleSide}))};
function pmesh(geo,c,x,y,z,p,s){const m=new T.Mesh(geo,pm(c,s));m.position.set(x,y,z);p.add(m);return m}
function taper(rf,rb,len,seg){const g=new T.CylinderGeometry(rf,rb,len,seg||18);g.rotateX(Math.PI/2);return g}
const ellip=new T.SphereGeometry(1,18,14);
const tyre2=(()=>{const p=[[.3,-.3],[.49,-.3],[.55,-.2],[.56,0],[.55,.2],[.49,.3],[.3,.3]].map(a=>new T.Vector2(a[0],a[1]));const g=new T.LatheGeometry(p,32);g.rotateZ(Math.PI/2);return g})();
function buildCar(g,c){const K='#15171c',num=Math.max(0,teams.indexOf(c)+1);
 box(1.75,.05,4,K,0,.22,.2,g);const dif=box(1.2,.05,.9,K,0,.34,-2,g);dif.rotation.x=-.28;
 pmesh(taper(.05,.36,2.4),c,0,.55,2.5,g).scale.y=.8;
 pmesh(taper(.36,.42,.9),c,0,.6,.85,g).scale.y=.85;
 for(const s of[-1,1]){const r=pmesh(new T.CylinderGeometry(.045,.045,1.1,8),c,s*.34,.86,.12,g);r.rotation.x=Math.PI/2}
 box(.5,.5,.35,K,0,.76,-.35,g);box(.4,.2,.2,'#2b2f3a',0,1,-.2,g);
 for(const s of[-1,1]){const sp=pmesh(ellip,c,s*.7,.6,-.35,g);sp.scale.set(.34,.3,1.25);box(.34,.22,.05,K,s*.7,.62,.9,g);const st=pmesh(ellip,'#ffffff',s*.7,.77,-.3,g);st.scale.set(.1,.04,.95)}
 pmesh(taper(.4,.1,2.3),c,0,.93,-1.3,g).scale.y=1.15;
 const ab=pmesh(ellip,c,0,1.28,-.4,g);ab.scale.set(.2,.32,.6);box(.26,.26,.05,'#05060a',0,1.26,.2,g);
 g.userData.hel=[pmesh(new T.SphereGeometry(.27,16,12),'#f4f4f4',0,.98,.35,g,100),box(.3,.1,.2,'#101820',0,1.01,.56,g)];
 pmesh(new T.BoxGeometry(.5,.2,.3),'#dddddd',0,.86,0,g);
 halo(g,K,c);addShadow(g);
 box(2.2,.04,.6,K,0,.24,3.3,g);const fl=pmesh(new T.BoxGeometry(2.2,.035,.3),c,0,.36,3.35,g);fl.rotation.x=-.12;
 for(const s of[-1,1]){box(.04,.3,.85,c,s*1.11,.36,3.3,g);bar([s*.1,.25,3.3],[s*.1,.45,2.7],.05,K,g)}
 box(1.8,.05,.55,c,0,1.42,-2.1,g);const rf=box(1.8,.04,.32,K,0,1.62,-2.22,g);rf.rotation.x=.2;
 for(const s of[-1,1])box(.04,.78,.95,c,s*.9,1.34,-2.12,g);
 box(.1,.55,.2,K,0,1.12,-2.05,g);
 pmesh(new T.CylinderGeometry(.06,.07,.4,10),'#555a66',0,.82,-2.35,g,120).rotation.x=Math.PI/2;
 for(const[x,z,r,w]of[[-1.12,1.9,.55,1],[1.12,1.9,.55,1],[-1.15,-1.5,.6,1.25],[1.15,-1.5,.6,1.25]]){const sg=new T.Group();sg.position.set(x,r,z);g.add(sg);const sp=new T.Group();sp.scale.set(w,r/.55,r/.55);sg.add(sp);
  mesh(tyre2,K,0,0,0,sp);mesh(rim,'#c8ccd6',0,0,0,sp);
  for(let q=0;q<3;q++){const s=box(.7,.06,.8,'#2b2f3a',0,0,0,sp);s.rotation.x=q*Math.PI/3}
  for(let q=0;q<4;q++){const a=q*Math.PI/2,m=box(.64,.12,.2,q%2?'#e8c53a':'#f2f2f2',0,0,0,sp);m.position.set(0,Math.cos(a)*.56,Math.sin(a)*.56);m.rotation.x=a}
  const sx2=x>0?1:-1;bar([sx2*.4,.5,z+.3],[x,r,z],.04,K,g);bar([sx2*.4,.38,z-.3],[x,r,z],.04,K,g);
  (g.userData.wheels=g.userData.wheels||[]).push({sp,sg,r,front:z>0})}
 if(num){const cn=document.createElement('canvas');cn.width=cn.height=64;const q=cn.getContext('2d');q.fillStyle='#ffffff';q.beginPath();q.arc(32,32,30,0,7);q.fill();q.fillStyle='#111111';q.font='bold 40px system-ui';q.textAlign='center';q.textBaseline='middle';q.fillText(num,32,35);const dd=new T.Mesh(new T.PlaneGeometry(.5,.5),new T.MeshBasicMaterial({map:new T.CanvasTexture(cn),transparent:true}));dd.rotation.x=-Math.PI/2;dd.position.set(0,.945,.95);g.add(dd)}}
function buildCarOld(g,c){const K='#15171c',nose=new T.ConeGeometry(.3,2.2,10);nose.rotateX(Math.PI/2);
 box(1.9,.08,3.9,K,0,.3,.3,g);box(.75,.5,2.6,c,0,.62,.1,g);mesh(nose,c,0,.58,2.5,g);
 for(const x of[-.62,.62]){box(.55,.5,1.7,c,x,.62,-.5,g);box(.5,.3,.12,K,x,.62,.4,g)}
 box(.45,.6,1.7,c,0,1.0,-.9,g);box(.3,.3,.35,K,0,1.45,-.35,g);box(.74,.02,.8,'#ffffff',0,.88,1.1,g);
 g.userData.hel=[mesh(new T.SphereGeometry(.28,12,10),'#f2f2f2',0,.98,.35,g),box(.3,.1,.2,'#101820',0,1.02,.58,g)];
 halo(g,K,c);addShadow(g);
 box(2.3,.07,.7,c,0,.28,3.2,g);box(2.1,.05,.35,K,0,.4,3.15,g);for(const x of[-1.15,1.15])box(.07,.3,.8,K,x,.38,3.2,g);
 box(1.9,.08,.6,K,0,1.5,-2,g);box(1.9,.06,.35,c,0,1.7,-2.05,g);for(const x of[-.95,.95])box(.06,.75,.9,c,x,1.4,-2,g);
 box(.12,.7,.25,K,0,1.1,-1.9,g);box(1.2,.05,.4,K,0,.55,-2.3,g);
 for(const[x,z,r,w]of[[-1.12,1.9,.55,1],[1.12,1.9,.55,1],[-1.15,-1.5,.6,1.25],[1.15,-1.5,.6,1.25]]){const sg=new T.Group();sg.position.set(x,r,z);g.add(sg);const sp=new T.Group();sp.scale.set(w,r/.55,r/.55);sg.add(sp);mesh(tyre,K,0,0,0,sp);mesh(rim,'#c8ccd6',0,0,0,sp);for(let q=0;q<3;q++){const s=box(.7,.09,.9,'#2b2f3a',0,0,0,sp);s.rotation.x=q*Math.PI/3}for(let q=0;q<4;q++){const a=q*Math.PI/2,m=box(.64,.12,.2,q%2?'#e8c53a':'#f2f2f2',0,0,0,sp);m.position.set(0,Math.cos(a)*.55,Math.sin(a)*.55);m.rotation.x=a}box(.75,.05,.05,'#333333',x>0?.75:-.75,.5,z,g);(g.userData.wheels=g.userData.wheels||[]).push({sp,sg,r,front:z>0})}}
function car(c){const g=new T.Group();buildCar(g,c);g.traverse(o=>{if(o.isMesh&&o.geometry!==shadowGeo&&o.geometry!==rlGeo)o.castShadow=true});scene.add(g);return g}
function carOld(c){const g=new T.Group();
 box(1,.5,3.2,c,0,.6,0,g);box(.5,.3,1.6,c,0,.5,2.2,g);box(2.4,.12,.6,c,0,.35,3,g);
 for(const x of[-.75,.75])box(.6,.45,1.6,c,x,.55,-.3,g);
 box(.45,.7,1,c,0,1.1,-.8,g);box(2,.15,.7,'#15171c',0,1.45,-1.85,g);
 for(const x of[-.9,.9])box(.1,.9,.7,c,x,1.05,-1.85,g);
 mesh(new T.SphereGeometry(.32,10,8),'#ffffff',0,1.05,.2,g);
 for(const x of[-1.25,1.25])for(const z of[-1.4,1.8])mesh(tyre,'#15171c',x,.55,z,g);
 scene.add(g);return g}
const crew=[],teams=['#e10600','#1e66ff','#ff8700','#00b39f','#f5d000','#8b3fd1'];
function person(c,x,z){const g=new T.Group();box(.5,.8,.35,'#22252d',0,.4,0,g);box(.7,.8,.45,c,0,1.2,0,g);mesh(new T.SphereGeometry(.28,8,6),c,0,1.9,0,g);g.position.set(x,0,z);scene.add(g);return g}
box(8,.06,190,'#62666f',-14,0,95);function seg(ax,az,bx,bz,w,c){const dx=bx-ax,dz=bz-az,m=box(w,.06,Math.hypot(dx,dz),c,(ax+bx)/2,0,(az+bz)/2);m.rotation.y=Math.atan2(dx,dz)}
box(.5,1.1,50,'#e8e8ee',-9.5,.55,30);box(.5,1.1,110,'#e8e8ee',-9.5,.55,130);seg(-3,-42,-14,3,7,'#62666f');seg(-14,50,-4,81,7,'#62666f');seg(-14,186,-2,216,7,'#62666f');
teams.forEach((c,n)=>{const z=22+n*29;
 box(10,6,24,'#d8dce6',-26,3,z);box(.3,4,18,'#23262e',-20.9,2,z);box(11,1,25,c,-26,6.5,z);
 for(let j=0;j<5;j++)crew.push(person(c,-18.5+(j%2),z-6+j*3));
 for(let j=0;j<3;j++)mesh(tyre,'#15171c',-19.5,.55+j*.65,z+10);
 box(4,4,14,'#ffffff',-46,2.6,z);box(4.1,.8,14.1,c,-46,2.6,z);box(4,3,3,c,-46,1.8,z+9);
 mesh(new T.ConeGeometry(4,2,4),c,-59,4,z);box(.3,3,.3,'#888888',-59,1.5,z)});
const crowdPts=[];let curLoc=[];for(let s=0;s<5;s++){box(3,1+s*1.2,150,'#8d93a5',18+s*3,(1+s*1.2)/2,95);for(let z=22;z<170;z+=1.5)for(const dx of[-.8,.8])crowdPts.push(new T.Vector3(18+s*3+dx,1+s*1.2,z+Math.random()*.4))}
box(16,.5,152,'#d9263a',25,10,95);for(let z=20;z<=170;z+=30)box(.4,10,.4,'#555a66',32,5,z);
const lake=new T.Mesh(new T.CylinderGeometry(36,36,.1,40),new T.MeshPhongMaterial({color:'#2f86c8',shininess:120,specular:0xaaccff,transparent:true,opacity:.88}));lake.position.set(80,.02,20);scene.add(lake);
for(let n=0;n<22;n++){const a=n/22*6.283,r=60+Math.random()*60;mesh(new T.ConeGeometry(r,r*(.8+Math.random()*.5),6),n%2?'#6d86a3':'#5d7a6a',120+Math.cos(a)*540,r*.4,50+Math.sin(a)*540)}
const softTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const q=c.getContext('2d'),gr=q.createRadialGradient(32,32,2,32,32,30);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.5,'rgba(255,255,255,.5)');gr.addColorStop(1,'rgba(255,255,255,0)');q.fillStyle=gr;q.fillRect(0,0,64,64);return new T.CanvasTexture(c)})();
const cloudMats=[];for(let n=0;n<26;n++){const m=new T.SpriteMaterial({map:softTex,color:'#ffffff',transparent:true,opacity:.8,depthWrite:false});cloudMats.push(m);const cx=Math.random()*900-330,cz=Math.random()*900-400,cy=100+Math.random()*40;for(let j=0;j<4;j++){const s=new T.Sprite(m);s.scale.set(90+Math.random()*60,40+Math.random()*20,1);s.position.set(cx+j*30+(Math.random()-.5)*30,cy+Math.random()*8,cz+Math.random()*30);scene.add(s)}}
const skyU={top:{value:new T.Color('#2f6fc4')},bot:{value:new T.Color('#79c4f7')}};
const skyDome=new T.Mesh(new T.SphereGeometry(800,24,12),new T.ShaderMaterial({uniforms:skyU,vertexShader:'varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',fragmentShader:'uniform vec3 top;uniform vec3 bot;varying float h;void main(){gl_FragColor=vec4(mix(bot,top,clamp(h*1.5,0.0,1.0)),1.0);}',side:T.BackSide,depthWrite:false,depthTest:false,fog:false}));skyDome.renderOrder=-10;scene.add(skyDome);
const starA=[];for(let i=0;i<500;i++){const a=Math.random()*6.283,e=Math.random()*1.4+.1,r=760;starA.push(Math.cos(a)*Math.cos(e)*r,Math.sin(e)*r,Math.sin(a)*Math.cos(e)*r)}
const starG=new T.BufferGeometry();starG.setAttribute('position',new T.Float32BufferAttribute(starA,3));const stars=new T.Points(starG,new T.PointsMaterial({color:'#ffffff',size:2,sizeAttenuation:false,fog:false}));stars.visible=false;scene.add(stars);
for(let i=0;i<N;i+=4){const a=dirs[i],b=dirs[wrap(i+12)];if(a.angleTo(b)/(12*step)<.011)continue;
 const out=a.z*b.x-a.x*b.z>0?-1:1,ry=Math.atan2(a.x,a.z);
 for(const [d,sand]of[[HW+4.5,1],[HW+10,0]]){const v=pts[i].clone().addScaledVector(side(i),out*d);if(pts.some(q=>q.distanceTo(v)<d-1))continue;
  if(sand)box(7,.06,step*5,'#d9c38a',v.x,0,v.z).rotation.y=ry;else for(let j=0;j<2;j++)mesh(tyre,j?'#d9263a':'#15171c',v.x,.5+j*.6,v.z).rotation.y=ry}}
for(const i of[230,520,720]){const g=new T.Group();for(const x of[-10,10])box(.8,8,.8,'#222a3a',x,4,0,g);box(21,2,1,teams[i%6],0,8,0,g);g.position.copy(pts[i]);g.rotation.y=Math.atan2(dirs[i].x,dirs[i].z);scene.add(g)}
const cr=[];for(let i=0;i<N;i++){const a=dirs[i],b=dirs[wrap(i+8)];cr.push((a.z*b.x-a.x*b.z)/(8*step))}
const avg=(i,w)=>{let s=0;for(let o=-w;o<=w;o++)s+=cr[wrap(i+o)];return s/(2*w+1)};
const lo=[];for(let i=0;i<N;i++)lo.push(Math.max(-5.5,Math.min(5.5,avg(i,14)*170-avg(i,45)*90)));
{const v=[],col=[],ix=[];for(let i=0;i<=N;i++){const j=i%N;let m=0;for(let o=0;o<30;o++)m=Math.max(m,Math.abs(cr[wrap(j+o)]));
 const c=new T.Color(m>.028?'#ff3b3b':m>.014?'#ffd22e':'#38e06b');
 for(const e of[-.5,.5]){const p=pts[j].clone().addScaledVector(side(j),lo[j]+e);v.push(p.x,.12,p.z);col.push(c.r,c.g,c.b)}
 if(i<N){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}}
 const lg=new T.BufferGeometry();lg.setAttribute('position',new T.Float32BufferAttribute(v,3));lg.setAttribute('color',new T.Float32BufferAttribute(col,3));lg.setIndex(ix);
 var lineMesh=new T.Mesh(lg,new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.85,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));scene.add(lineMesh)}
function sign(t,bg,fg){const c=document.createElement('canvas');c.width=512;c.height=128;const q=c.getContext('2d');q.fillStyle=bg;q.fillRect(0,0,512,128);q.fillStyle=fg;q.font='italic 900 64px system-ui';q.textAlign='center';q.textBaseline='middle';q.fillText(t,256,68);q.fillRect(0,0,512,8);q.fillRect(0,120,512,8);return new T.MeshBasicMaterial({map:new T.CanvasTexture(c),side:T.DoubleSide})}
const ads=[sign('VELOCE','#d9263a','#ffffff'),sign('APEX OIL','#101b2d','#ffd22e'),sign('NORDLICHT','#ffffff','#1e66ff'),sign('TURBINE','#ff8700','#101b2d'),sign('HALCYON','#00b39f','#ffffff')];
const free=v=>!pts.some(q=>q.distanceTo(v)<HW+10)&&!(v.x>-85&&v.x<45&&v.z>-35&&v.z<215);
for(let i=15,n=0;i<N;i+=26,n++){const sg=n%2?1:-1,v=pts[i].clone().addScaledVector(side(i),sg*(HW+4));if(Math.abs(cr[i])>.006||pts.some(q=>q.distanceTo(v)<HW+2)||(v.x>-85&&v.x<45&&v.z>-35&&v.z<215))continue;
 const g=new T.Group();for(const z of[-4,4])box(.3,2.5,.3,'#555a66',0,1.25,z,g);const b=new T.Mesh(new T.PlaneGeometry(10,2.6),ads[n%5]);b.position.y=3.3;b.rotation.y=-sg*Math.PI/2;g.add(b);g.position.copy(v);g.rotation.y=Math.atan2(dirs[i].x,dirs[i].z);scene.add(g)}
function stand(i,sg){const a=pts[i].clone().addScaledVector(side(i),sg*(HW+16));if(!free(a))return;const g=new T.Group();curLoc=[];
 for(let s=0;s<4;s++){const h=1.2+s*1.1;box(3,h,16,'#8d93a5',sg*s*3,h/2,0,g);for(let q=-7.2;q<=7.2;q+=1.2)for(const dx of[-.7,.7])curLoc.push([sg*s*3+dx,h,q+Math.random()*.3])}
 {const bn=new T.Mesh(new T.PlaneGeometry(16,1.1),ads[i%5]);bn.position.set(-sg*1.7,.75,0);bn.rotation.y=-sg*Math.PI/2;g.add(bn);box(.4,6,16,'#6b7080',sg*13,4,0,g);for(const z of[-7,0,7]){box(.08,2.2,.08,'#cccccc',sg*10,8.6,z,g);box(.04,.7,1.1,teams[(i+z+7)%6|0],sg*10,9.5,z+.6,g)}}box(14,.4,17,teams[i%6],sg*4.5,7.5,0,g);for(const z of[-8,8])box(.4,7.5,.4,'#555a66',sg*10,3.75,z,g);g.position.copy(a);g.rotation.y=Math.atan2(dirs[i].x,dirs[i].z);scene.add(g);g.updateMatrixWorld(true);curLoc.forEach(l=>crowdPts.push(new T.Vector3(l[0],l[1],l[2]).applyMatrix4(g.matrixWorld)))}
for(let i=25;i<N;i+=55)for(const sg of[-1,1])stand(i,sg);
let cheer=0,crowdT=0,cB=null,cH=null,crowdPh=null;const cMtx=new T.Matrix4();
function crowdUpdate(t){const n=crowdPts.length;for(let i=0;i<n;i++){const p=crowdPts[i],b=Math.max(0,Math.sin(t*3+crowdPh[i]))*(.06+.16*cheer);cMtx.makeTranslation(p.x,p.y+.4+b,p.z);cB.setMatrixAt(i,cMtx);cMtx.makeTranslation(p.x,p.y+.95+b,p.z);cH.setMatrixAt(i,cMtx)}cB.instanceMatrix.needsUpdate=true;cH.instanceMatrix.needsUpdate=true}
function buildCrowd(){const n=crowdPts.length,col=new T.Color(),skin=['#f1c9a5','#d9a37c','#a97a55','#6f4a32'],cols=['#e10600','#1e66ff','#ff8700','#00b39f','#f5d000','#8b3fd1','#ffffff','#222222','#ffffff'];
 cB=new T.InstancedMesh(new T.CylinderGeometry(.2,.26,.75,6),new T.MeshLambertMaterial({color:'#ffffff'}),n);cH=new T.InstancedMesh(new T.SphereGeometry(.17,8,6),new T.MeshLambertMaterial({color:'#ffffff'}),n);crowdPh=new Float32Array(n);
 for(let i=0;i<n;i++){crowdPh[i]=Math.random()*6.28;cB.setColorAt(i,col.set(cols[Math.random()*cols.length|0]));cH.setColorAt(i,col.set(skin[Math.random()*4|0]))}
 cB.frustumCulled=false;cH.frustumCulled=false;scene.add(cB,cH);crowdUpdate(0)}
function crowdStep(dt,now){if(!cB||S.q===0)return;cheer=Math.max(0,cheer-dt*.25);crowdT-=dt;if(crowdT>0)return;crowdT=S.q===2?.07:.14;crowdUpdate(now/1000)}
buildCrowd();
for(let i=40;i<N;i+=50){const sg=i%100?1:-1,v=pts[i].clone().addScaledVector(side(i),sg*(HW+18));if(!free(v))continue;box(2,2.6,2,'#ff8700',v.x,1.3,v.z);box(2.4,.3,2.4,'#ffffff',v.x,2.8,v.z)}
box(12,15,14,'#cfd6e3',-26,7.5,-10);box(12.3,3,14.3,'#2a5a7a',-26,12.5,-10);box(13,.6,15,'#d9263a',-26,15.2,-10);
mesh(new T.CylinderGeometry(1.2,1.6,70,10),'#9aa0ad',-85,35,10);mesh(new T.CylinderGeometry(4,2,3,10),'#d8dce6',-85,70,10);
const slotD=k=>8+k*8,slotOff=k=>k%2?3:-3;
for(let n=0;n<6;n++){const q=-slotD(n)/step,gi=wrap(q),f=q-Math.floor(q),pp=pts[gi].clone().lerp(pts[(gi+1)%N],f),G=new T.Group();box(2.6,.03,.25,'#ffffff',0,.1,4.4,G);for(const q2 of[-1.3,1.3])box(.2,.03,7.6,'#ffffff',q2,.1,.6,G);G.position.copy(pp).addScaledVector(side(gi),slotOff(n));G.rotation.y=Math.atan2(dirs[gi].x,dirs[gi].z);scene.add(G)}
const lights=[];for(let n=0;n<5;n++){const m=new T.Mesh(new T.SphereGeometry(.45,10,8),new T.MeshBasicMaterial({color:'#330000'}));m.position.set(-4+n*2,8.5,-.6);scene.add(m);lights.push(m)}
let lastLit=0;function setLights(n){lights.forEach((m,i)=>m.material.color.set(i<n?'#ff2020':'#330000'));if(n!==lastLit){lastLit=n;if(n>0)beep(500+n*40,.14)}}
const TY=[
{n:'Soft',c:'#ff3b3b',g:1.1,o:0,k:.55,w:.0105,d:'Fastest in the dry but wears quickly. Expect to pit on a long race.'},
{n:'Medium',c:'#ffd22e',g:1,o:0,k:.55,w:.0072,d:'Balanced grip and life. A safe choice in the dry.'},
{n:'Hard',c:'#f2f2f2',g:.93,o:0,k:.55,w:.0051,d:'Slowest in the dry but lasts the longest.'},
{n:'Inter',c:'#3ec86a',g:.92,o:.6,k:.35,w:.008,d:'For a damp track or light rain. Wears fast if the track is dry.'},
{n:'Wet',c:'#3a8dff',g:.88,o:1,k:.45,w:.007,d:'For heavy rain. Slow and wears fast on a dry track.'}];
const WXN=[{k:'sunny',ic:'☀',n:'Sunny',d:'Hot dry track. Tyres wear about 20% faster, so Hard lasts best.'},{k:'dry',ic:'☁',n:'Overcast',d:'Dry and mild. Any slick tyre works and Medium is a safe pick.'},{k:'rain',ic:'🌧',n:'Rain',d:'Wet from the start. Begin on Wet or Inter tyres, because slicks will slide.'},{k:'mixed',ic:'⛅',n:'Changeable',d:'Dry at first, then a shower from lap 2 that clears before the last lap. Plan a stop.'}];
let wxIdx=0,wxMode='sunny',base='sunny',rainA=0,rainT=0,wet=0,startCmp=1,cmp=1,nextCmp=1,wear=0,stops=0,pitReq=false,pitMode=null,paused=false,warnW=false,sayT=0;
const tg=()=>{const t=TY[cmp];return t.g*(1-t.k*Math.abs(wet-t.o))*(1-.38*Math.pow(wear/100,1.6))};
function initWx(){base=nightOn?'night':wxMode==='sunny'?'sunny':'dry';rainT=rainA=wet=wxMode==='rain'?1:0}
const WXB={sunny:{sky:'#79c4f7',top:'#2f6fc4',hemi:1,sun:.95,fn:220,ff:800},dry:{sky:'#b3bfcb',top:'#8d9db0',hemi:.9,sun:.35,fn:160,ff:620},night:{sky:'#070b18',top:'#02040a',hemi:.35,sun:.14,fn:70,ff:380}};
const stormC=new T.Color('#4c5662'),cTmp=new T.Color(),dryT=new T.Color('#ffffff'),wetT=new T.Color('#575961');
const sunMesh=new T.Mesh(new T.SphereGeometry(22,16,12),new T.MeshBasicMaterial({color:'#fff4c2',fog:false}));sunMesh.position.set(-200,320,560);scene.add(sunMesh);
const trackMat=mats['#4a4d55'];
function applyWx(){const b=WXB[base];cTmp.set(b.sky).lerp(base==='night'?nightC:stormC,rainA);scene.background.copy(cTmp);scene.fog.color.copy(cTmp);scene.fog.near=b.fn*(1-.55*rainA);scene.fog.far=b.ff*(1-.4*rainA);hemi.intensity=b.hemi*(1-.35*rainA);sun.intensity=b.sun*(1-.7*rainA);sunMesh.visible=base==='sunny'&&rainA<.4;head.intensity=base==='night'?2:rainA>.6?.5:0;trackMat.color.copy(dryT).lerp(wetT,wet*.9)}
function wxStep(dt){rainA+=(rainT-rainA)*Math.min(1,dt*.3);wet+=(rainA-wet)*Math.min(1,dt*(rainA>wet?.22:.07))}
const RN=1400,rp=new Float32Array(RN*6),drops=[];for(let i=0;i<RN;i++)drops.push([Math.random()*90-45,Math.random()*32,Math.random()*90-45]);
const rg=new T.BufferGeometry();rg.setAttribute('position',new T.BufferAttribute(rp,3));
const rainMesh=new T.LineSegments(rg,new T.LineBasicMaterial({color:'#c3d8ee',transparent:true,opacity:0,fog:false}));rainMesh.frustumCulled=false;scene.add(rainMesh);
function rainUpdate(dt){rainMesh.visible=rainA>.03;if(!rainMesh.visible)return;rainMesh.material.opacity=.5*rainA;const cx=cam.position.x,cz=cam.position.z;
 for(let i=0;i<RN;i++){const d=drops[i];d[1]-=34*dt;if(d[1]<0)d[1]+=32;const o=i*6;rp[o]=cx+d[0];rp[o+1]=d[1];rp[o+2]=cz+d[2];rp[o+3]=cx+d[0]-.12;rp[o+4]=d[1]+1.3;rp[o+5]=cz+d[2]}
 rg.attributes.position.needsUpdate=true}
function say(t,ms=2000){const b=$('ban');b.textContent=t;b.style.opacity=1;clearTimeout(sayT);sayT=setTimeout(()=>b.style.opacity=0,ms)}
function setSL(n){[...$('sl').children].forEach((e,i)=>e.className=i<n?'on':'')}
const camNames=['Chase','High','Cockpit','Nose','TV','Heli','Rear'];let camMode=0,tvI=0;
const tvPts=[];for(let i=0;i<N;i+=45){const v=pts[i].clone().addScaledVector(side(i),(i%90?1:-1)*(HW+14));v.y=7;tvPts.push(v)}
function cycleCam(){camMode=(camMode+1)%camNames.length;$('cb').textContent=camNames[camMode];say(camNames[camMode]+' camera',1200)}
function camUpdate(now,f){
 const P=me.position,sh=((state==='play'&&speed>8&&Math.abs(P.distanceTo(pts[near])-HW)<1.5)||(off&&speed>8))?(Math.random()-.5)*.25*(S.shake?1:0):0;
 const intro=state==='count'&&count>5;me.visible=true;const ck=camMode===2&&state!=='menu'&&!intro;me.userData.hel.forEach(o=>o.visible=!ck);cockpit.visible=ck;if(ck)dash();
 let fov=(cam.aspect<1?80:65)+Math.min(8,speed*.07);ch+=ad(ch,h)*Math.min(1,camDt*6);const fs=new T.Vector3(Math.sin(ch),0,Math.cos(ch));
 if(state==='menu'){}
 else if(intro){const a=now/1800;cam.position.set(P.x+Math.cos(a)*13,3.5+Math.sin(a*.7),P.z+Math.sin(a)*13);cam.lookAt(P.x,1,P.z+2)}
 else if(camMode===0){cam.position.copy(P).addScaledVector(fs,-10);cam.position.y=4.5+sh;cam.lookAt(P.x+fs.x*8,0,P.z+fs.z*8)}
 else if(camMode===1){cam.position.copy(P).addScaledVector(fs,-17);cam.position.y=10;cam.lookAt(P.x+fs.x*12,0,P.z+fs.z*12);fov-=8}
 else if(camMode===2){me.updateMatrixWorld(true);cam.position.copy(me.localToWorld(new T.Vector3(0,1.07+sh*.3,.52)));cam.lookAt(me.localToWorld(new T.Vector3(0,.95,30)));cam.rotateZ(-sx*.05);fov+=8}
 else if(camMode===3){cam.position.copy(P).addScaledVector(f,2.8);cam.position.y=.75+sh*.3;cam.lookAt(P.x+f.x*30,.6,P.z+f.z*30);fov+=6}
 else if(camMode===5){cam.position.set(P.x-fs.x*6,34,P.z-fs.z*6);cam.lookAt(P.x+fs.x*10,0,P.z+fs.z*10);fov-=10}
 else if(camMode===6){cam.position.copy(P).addScaledVector(f,-2.4);cam.position.y=1.7+sh*.4;cam.lookAt(P.x-f.x*30,1,P.z-f.z*30)}
 else{let b=tvI,bd=1e9;tvPts.forEach((v,j)=>{const d=v.distanceTo(P);if(d<bd){bd=d;b=j}});if(tvPts[tvI].distanceTo(P)>bd*1.3)tvI=b;const v=tvPts[tvI],d=v.distanceTo(P);cam.position.copy(v);cam.lookAt(P.x,1,P.z);fov=Math.max(14,Math.min(55,1700/(d+1)))}
 if(Math.abs(cam.fov-fov)>.01){cam.fov=fov;cam.updateProjectionMatrix()}}
const V=(x,z)=>new T.Vector3(x,0,z),ad=(a,b)=>{let d=b-a;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;return d};
const crewHome=crew.map(c=>c.position.clone()),crewSpot=[[-16.2,23.9],[-11.8,23.9],[-16.2,20.5],[-11.8,20.5],[-14,27.4]];
function restoreCrew(){crew.forEach((c,i)=>{if(i<5){c.position.x=crewHome[i].x;c.position.z=crewHome[i].z}})}
let ie=0;{let bz=1e9;for(let i=0;i<N;i++){const d=Math.abs(pts[i].z+48)+Math.abs(pts[i].x)*.2;if(pts[i].z<0&&pts[i].x<40&&dirs[i].z>.6&&d<bz){bz=d;ie=i}}}
let pitPath=[],pitW=1,pitT=0,pitDur=3;
function paintRims(){rimMats.forEach(m=>m.color.set(TY[cmp].c))}
function updPit(){$('pb').textContent=pitReq||pitMode?'Pit ✓':'Pit'}
function startPit(p){lapPit=true;pitMode='in';pitReq=false;pitPath=[p.clone(),V(-11,-13),V(-14,3),V(-14,22)];pitW=1;updPit();say('Pit lane: speed limiter on',2500)}
function plen(){let s=0,q=me.position;for(let i=pitW;i<pitPath.length;i++){s+=q.distanceTo(pitPath[i]);q=pitPath[i]}return s}
function pitStep(dt){const p=me.position;
 if(pitMode==='stop'){pitT+=dt;speed=0;if(pitT>1.2&&dmg>0)dmg=0;
  crew.forEach((c,i)=>{if(i<5){c.position.x=crewSpot[i][0];c.position.z=crewSpot[i][1]}});
  if(pitT>1.2&&cmp!==nextCmp){cmp=nextCmp;wear=0;stops++;warnW=false;paintRims();say('Fresh '+TY[cmp].n+' tyres',2000)}
  if(pitT>=pitDur){pitMode='out';pitPath=[p.clone(),V(-14,50),V(-4,81)];pitW=1;restoreCrew()}
  return}
 const tgt=pitPath[pitW],d=tgt.clone().sub(p),dl=d.length(),rem=pitMode==='in'?plen():99;
 const lim=rem<16?Math.max(4,22*rem/16):22;
 speed+=(lim-speed)*Math.min(1,dt*(speed>lim?5:3));
 if(dl>.01)h+=ad(h,Math.atan2(d.x,d.z))*Math.min(1,dt*6);
 vh=h;sx=0;
 const st=speed*dt;
 if(dl<=st+.001){p.copy(tgt);pitW++;
  if(pitW>=pitPath.length){
   if(pitMode==='in'){pitMode='stop';pitT=0;pitDur=2.4+Math.random()*1.2+(dmg>5?2.5:0);speed=0}
   else{pitMode=null;speed=22;updPit();say('Pit exit: back on track',2000)}}}
 else p.addScaledVector(d,st/dl);
 me.rotation.y=h}
function chips(el,items,sel,fn){el.innerHTML='';items.forEach((t,i)=>{const b=document.createElement('button');b.className='chip'+(i===sel()?' on':'');b.innerHTML=t;b.onclick=()=>{fn(i);chips(el,items,sel,fn)};el.appendChild(b)})}
const tyItems=TY.map(t=>'<i style=background:'+t.c+'></i>'+t.n);
function initMenu(){chips($('wxc'),WXN.map(w=>w.ic+' '+w.n),()=>wxIdx,i=>{wxIdx=i;wxMode=WXN[i].k;initWx();applyWx();$('wxn').textContent=WXN[i].d});
 chips($('tyc'),tyItems,()=>startCmp,i=>{startCmp=cmp=i;paintRims();$('tyn').textContent=TY[i].d});
 $('wxn').textContent=WXN[wxIdx].d;$('tyn').textContent=TY[startCmp].d;
 chips($('tmc'),['🌞 Day','🌙 Night'],()=>nightOn?1:0,i=>{nightOn=i===1;initWx();applyWx()});
 chips($('suc'),SETUP.map(s=>s.n),()=>setupI,i=>{setupI=i;$('sun').textContent=SETUP[i].t});$('sun').textContent=SETUP[setupI].t;
 chips($('snc'),['Steering: Low','Normal','High'],()=>snI,i=>{snI=i;sens=[.6,1,1.5][i]})}
function renderPit(){chips($('pc'),tyItems,()=>nextCmp,i=>{nextCmp=i;$('pd').textContent=TY[i].d});$('pd').textContent=TY[nextCmp].d;
 $('pi').textContent='Now on '+TY[cmp].n+', '+Math.round(100-wear)+'% life left. Track is '+(wet<.15?'dry':wet<.6?'damp':'wet')+'.';
 $('pconf').textContent=pitReq?'Update pit call':'Box this lap';$('pcan').textContent=pitReq?'Cancel pit stop':'Keep racing'}
function openPit(){if(state!=='play'||pitMode||session==='quali')return;paused=true;$('pit').style.display='flex';renderPit()}
function closePit(){paused=false;$('pit').style.display='none'}
$('pconf').onclick=()=>{pitReq=true;closePit();updPit();say('Box, box: pitting for '+TY[nextCmp].n,3000)};
$('pcan').onclick=()=>{if(pitReq){pitReq=false;say('Pit stop cancelled',1500)}closePit();updPit()};
$('cb').onclick=cycleCam;$('pb').onclick=()=>session==='quali'?(state==='play'&&endQuali()):(paused?closePit():openPit());
function drawUI(dt,now){
 $('sl').style.display=(state==='count'&&count<=6&&session!=='quali')?'flex':'none';
 if(state==='menu')return;
 $('ppos').textContent='P'+pos();$('plap').textContent='Lap '+Math.min(lap,laps)+'/'+laps;$('ptime').textContent=fmt(clock-lapStart)+(bestLap?'  Best '+fmt(bestLap):'');
 {const ah=rivals.filter(r=>r.p>prog).sort((a,b)=>a.p-b.p)[0],bh=rivals.filter(r=>r.p<=prog).sort((a,b)=>b.p-a.p)[0],gs=Math.max(speed,20);$('pgap').textContent=session!=='race'?'':(ah?'+'+((ah.p-prog)*step/gs).toFixed(1)+'s ahead':'Leader')+(bh?'   -'+((prog-bh.p)*step/gs).toFixed(1)+'s':'')}
 if(scT>0)$('pgap').textContent='SAFETY CAR';
 $('pspd').textContent=Math.round(speed*SPU());$('pgear').textContent=pitMode?'PIT LIMITER':(S.mph?'mph':'km/h')+'  G'+Math.min(8,1+Math.floor(speed/11));
 const t=TY[cmp],lf=Math.round(100-wear);$('tname').innerHTML='<i style=background:'+t.c+'></i>'+t.n+(pitReq||pitMode?'  Box: '+TY[nextCmp].n:'');
 $('tbar').style.width=lf+'%';$('tbar').style.background=lf>50?'#38e06b':lf>25?'#ffd22e':'#ff3b3b';
 $('twx').textContent=(rainA>.5?'Rain':base==='sunny'?'Sunny':'Cloud')+', track '+(wet<.15?'dry':wet<.6?'damp':'wet')+', life '+lf+'%'+(dmg>2?', damage '+Math.round(dmg)+'%':'')+(pens?', +'+pens+'s':'');$('pdrs').textContent=drsOn?'DRS OPEN':drsAv?'DRS READY':'';$('pdrs').style.color=drsOn?'#38e06b':'#ffd22e';$('ebar').style.width=ers+'%'}
const me=car('#e10600'),rivals=['#1e66ff','#ff8700','#00b39f','#f5d000','#8b3fd1'].map(c=>({g:car(c)}));
const rimMats=[];me.traverse(o=>{if(o.isMesh&&o.geometry===rim){o.material=new T.MeshLambertMaterial({color:'#ffffff'});o.scale.y*=1.45;o.scale.z*=1.45;rimMats.push(o.material)}});
const cockpit=new T.Group();me.add(cockpit);cockpit.visible=false;
const wheelG=new T.Group();{const tilt=new T.Group();tilt.position.set(0,.9,.98);tilt.rotation.x=-.5;cockpit.add(tilt);tilt.add(wheelG);
 box(.28,.13,.04,'#1a1c22',0,0,0,wheelG);for(const s2 of[-1,1]){box(.06,.2,.06,'#26282f',s2*.16,-.02,0,wheelG);box(.075,.085,.1,'#0d0d0f',s2*.16,.06,-.01,wheelG);box(.04,.04,.01,s2>0?'#38e06b':'#ff3b3b',s2*.08,-.02,-.025,wheelG)}}
const dc=document.createElement('canvas');dc.width=128;dc.height=64;const dcx=dc.getContext('2d'),dtex=new T.CanvasTexture(dc);
const scr=new T.Mesh(new T.PlaneGeometry(.15,.075),new T.MeshBasicMaterial({map:dtex}));scr.position.set(0,.01,-.025);scr.rotation.y=Math.PI;wheelG.add(scr);
const leds=[];for(let i=0;i<5;i++){const m=new T.Mesh(new T.BoxGeometry(.03,.02,.01),new T.MeshBasicMaterial({color:'#222222'}));m.position.set(-.08+i*.04,.075,-.025);wheelG.add(m);leds.push(m)}
for(const s2 of[-1,1])box(.07,.16,1.15,'#15171c',s2*.3,.9,.62,cockpit);box(.62,.12,.1,'#15171c',0,.88,1.2,cockpit);
function dash(){dcx.fillStyle='#06121f';dcx.fillRect(0,0,128,64);dcx.fillStyle='#38e0ff';dcx.font='bold 36px system-ui';dcx.textAlign='center';dcx.fillText(Math.round(speed*SPU()),64,36);dcx.font='bold 18px system-ui';dcx.fillStyle='#ffffff';dcx.fillText('G'+Math.min(8,1+Math.floor(speed/11))+'  '+TY[cmp].n,64,58);dtex.needsUpdate=true;const lv=Math.min(5,Math.floor((speed%11)/11*6));leds.forEach((m,i)=>m.material.color.set(i<lv?(i<2?'#38e06b':i<4?'#ff3b3b':'#3a8dff'):'#222222'))}
let state='start',h=0,speed=0,prog=0,near=0,clock=0,lapStart=0,lap=1,bestLap=0,count=0,last=0;const k={};
try{bestLap=+localStorage.getItem('gp3d')||0}catch(e){}
function place(r){const i=wrap(r.p),f=r.p-Math.floor(r.p),v=pts[i].clone().lerp(pts[(i+1)%N],f).addScaledVector(side(i),r.off);r.g.position.copy(v);r.g.rotation.y=Math.atan2(dirs[i].x,dirs[i].z)}
function reset(){
 rivals.forEach((r,n)=>{if(session==='quali'){const gz=22+(n+1)*29;r.p=gz/step;r.off=0;r.pit={path:n===0?[V(-14,gz),V(-4,81)]:[V(-14,gz),V(-14,186),V(-2,216)],w:1};r.rel=1.5+n*3;r.g.position.set(-14,0,gz);r.g.rotation.y=0}else{const s2=grid.indexOf(n+1);r.p=-slotD(s2)/step;r.off=slotOff(s2);r.pit=null}r.g.visible=session!=='trial';r.top=(66+n*3.5)*diff;r.v=0;r.s0=r.p;r.pen=0;r.base=r.off;r.mist=0;r.wetSet=wxMode==='rain';r.pitAt=session==='quali'?1e9:r.p+N*laps*(.35+.3*Math.random());if(!r.pit)place(r)});
 if(session==='quali'){me.position.set(-14,0,22);h=0;ch=0;me.rotation.y=0;let bd=1e9;for(let i=0;i<N;i++){const d=me.position.distanceTo(pts[i]);if(d<bd){bd=d;near=i}}prog=near}else{const s0=grid.indexOf(0);prog=-slotD(s0)/step;near=wrap(prog);place({p:prog,off:slotOff(s0),g:me});h=Math.atan2(dirs[near].x,dirs[near].z);me.rotation.y=h;ch=h}
 speed=0;vh=h;sx=0;off=false;clock=0;lapStart=0;lap=1;count=12;pens=0;tlWarn=0;js=false;scT=0;scDone=false;scWill=Math.random()<.35;tlOn=false;lapBad=false;lapPit=false;dmg=0;hitCd=0;drsOn=false;drsAv=false;wasIn=false;ers=100;raceFL=0;ghostData=null;ghostBest=0;rec=[];recT=0;secI=0;secStart=0;secBest=[0,0,0];initWx();cmp=startCmp;wear=0;nextCmp=wxMode==='rain'||wxMode==='mixed'?4:1;pitReq=false;pitMode=null;stops=0;paused=false;warnW=false;paintRims();restoreCrew();updPit();state='count';msg.style.background='none';msg.style.fontSize='';msg.style.lineHeight='';me.visible=true;camMode=S.cam;$('cb').textContent=camNames[camMode];skids.forEach(m=>m.visible=false);secEstAll();$('sec').querySelectorAll('i').forEach((e,i)=>{e.textContent='S'+(i+1);e.style.color=''})}
let laps=3,diff=1,vh=0,sx=0,off=false,session='race',grid=[5,4,3,0,2,1],qBest=0,qLaps=3,ch=0,camDt=.016;
const RIVN=['Blue','Orange','Teal','Yellow','Purple'];
function rivalPit(r,dt){const P=r.g.position;if(clock<r.rel){r.v=0;return}
 const tgt=r.pit.path[r.pit.w],d=tgt.clone().sub(P),dl=d.length();
 r.v+=(22-r.v)*Math.min(1,dt*2);const st=r.v*dt;
 if(dl>.01)r.g.rotation.y+=ad(r.g.rotation.y,Math.atan2(d.x,d.z))*Math.min(1,dt*6);
 if(dl<=st+.001){P.copy(tgt);r.pit.w++;if(r.pit.w>=r.pit.path.length){let bd=1e9,bi=0;for(let i=0;i<N;i++){const q=P.distanceTo(pts[i]);if(q<bd){bd=q;bi=i}}r.p=bi;r.off=Math.max(-6,Math.min(6,P.clone().sub(pts[bi]).dot(side(bi))));r.s0=r.p;r.base=r.off;r.pit=null;r.v=Math.max(r.v,22)}}
 else P.addScaledVector(d,st/dl)}
function goQuali(){say('Pit exit is open. Out lap first, then push.',3500);pitMode='out';pitPath=[me.position.clone(),V(-14,50),V(-4,81)];pitW=1;speed=0}
let au=null,eng=null,nz=null,sndOn=true;
function initAudio(){if(au)return;try{au=new(window.AudioContext||window.webkitAudioContext)();const o1=au.createOscillator(),o2=au.createOscillator(),f=au.createBiquadFilter(),g=au.createGain();o1.type='sawtooth';o2.type='square';f.type='lowpass';f.frequency.value=900;g.gain.value=0;o1.connect(f);o2.connect(f);f.connect(g);g.connect(au.destination);o1.start();o2.start();eng={o1,o2,f,g};const nb=au.createBuffer(1,au.sampleRate*2,au.sampleRate),nd=nb.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;const mkN=(type,freq)=>{const s=au.createBufferSource();s.buffer=nb;s.loop=true;const fl=au.createBiquadFilter();fl.type=type;fl.frequency.value=freq;const gg=au.createGain();gg.gain.value=0;s.connect(fl);fl.connect(gg);gg.connect(au.destination);s.start();return gg};nz={wind:mkN('lowpass',700),skid:mkN('bandpass',1700),rain:mkN('highpass',2500)}}catch(e){au=null}}
function audioStep(){if(!au||!eng)return;const on=sndOn&&(state==='play'||state==='count')&&!paused&&!uPause,sp=state==='play'?speed:0,gr=Math.min(7,Math.floor(sp/12)),base=80+(sp-gr*12)/12*240+gr*20,t=au.currentTime;
 eng.o1.frequency.setTargetAtTime(base,t,.04);eng.o2.frequency.setTargetAtTime(base*.5,t,.04);eng.f.frequency.setTargetAtTime(450+sp*20,t,.08);eng.g.gain.setTargetAtTime(on?(.03+Math.min(.04,sp*.0006)+((k.ArrowUp||k.KeyW)?.012:0))*S.vol:0,t,.1);if(nz){const sl=on&&sp>30&&(((k.ArrowDown||k.KeyS)&&sp>45)||Math.abs(sx)>.8)?Math.min(1,sp/80):0;nz.wind.gain.setTargetAtTime(on?Math.min(.06,sp*.0007)*S.vol:0,t,.1);nz.skid.gain.setTargetAtTime(sl*.05*S.vol*(wet>.5?.5:1),t,.08);nz.rain.gain.setTargetAtTime(on?rainA*.03*S.vol:0,t,.3)}}
function beep(f,d){if(!au||!sndOn)return;try{const o=au.createOscillator(),g=au.createGain();o.type='square';o.frequency.value=f;g.gain.value=.05*S.vol;o.connect(g);g.connect(au.destination);o.start();o.stop(au.currentTime+d)}catch(x){}}
$('sb').onclick=()=>{sndOn=!sndOn;$('sb').textContent=sndOn?'Snd':'Mute'};
let pens=0,tlWarn=0,tlOn=false,lapBad=false,lapPit=false,dmg=0,hitCd=0,drsOn=false,drsAv=false,wasIn=false,ers=100,boostOn=false,setupI=0,snI=1,sens=1,assist=false,nightOn=false,champOn=false,raceFL=0,ghostData=null,ghostBest=0,rec=[],recT=0,secI=0,secStart=0,secBest=[0,0,0],secAll=[1e9,1e9,1e9],fxT=0;
let champ={};try{champ=JSON.parse(localStorage.getItem('gp3dch')||'{}')}catch(x){}
const SETUP=[{n:'Balanced',g:1,d:1,t:'A good all-round car.'},{n:'Low drag',g:.93,d:.8,t:'Higher top speed on the straights but less grip in corners.'},{n:'High downforce',g:1.1,d:1.22,t:'More cornering grip but slower on the straights.'}];
$('rp').onclick=()=>{champ={};try{localStorage.removeItem('gp3dch')}catch(x){}$('note').textContent='Championship points cleared.'};
const defS={q:matchMedia('(pointer:coarse)').matches?1:2,vol:.8,fps:false,shake:true,mini:true,steer:'btn',sn:1,assist:false,haptic:true,scale:1,op:.9,mph:false,cam:0,lay:{},seen:0};
let S=Object.assign({},defS);try{Object.assign(S,JSON.parse(localStorage.getItem('gp3dset')||'{}'))}catch(x){}
if(!S.lay)S.lay={};
function saveSet(){try{localStorage.setItem('gp3dset',JSON.stringify(S))}catch(x){}}
snI=S.sn;sens=[.6,1,1.5][snI]||1;assist=!!S.assist;$('as').checked=assist;
const SPU=()=>S.mph?2.237:3.6;
function vib(ms){if(S.haptic&&navigator.vibrate){try{navigator.vibrate(ms)}catch(x){}}}
let anaOn=false,ana=0,editing=false,drag=null,fpsT=0,fpsC=0,lastB=false,skyKey='';
sun.shadow.camera.left=-70;sun.shadow.camera.right=70;sun.shadow.camera.top=70;sun.shadow.camera.bottom=-70;sun.shadow.camera.near=10;sun.shadow.camera.far=500;sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.0006;sun.shadow.normalBias=.3;scene.add(sun.target);ren.shadowMap.type=T.PCFSoftShadowMap;
function applyQuality(){const q=S.q;ren.setPixelRatio(q===0?1:q===1?Math.min(devicePixelRatio,1.5):Math.min(devicePixelRatio,2));ren.setSize(view.clientWidth,view.clientHeight);const sh=q>=1;ren.shadowMap.enabled=sh;sun.castShadow=sh;const ms=q===2?2048:1024;sun.shadow.mapSize.set(ms,ms);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}PL=q===0?40:q===1?90:140;shadowMat.opacity=sh?.12:.32;scene.traverse(o=>{if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{m.needsUpdate=true})})}
function shadowStep(){if(!ren.shadowMap.enabled)return;const P=me.position;sun.position.set(P.x+100,200,P.z+50);sun.target.position.copy(P)}
function skyStep(){const b=WXB[base];skyU.top.value.set(b.top).lerp(base==='night'?nightC:stormC,rainA);skyU.bot.value.copy(scene.fog.color);skyDome.position.copy(cam.position);stars.position.copy(cam.position);stars.visible=base==='night'&&rainA<.6;const key=base+(rainA>.5);if(key!==skyKey){skyKey=key;const col=base==='night'?'#2a3350':rainA>.5?'#8a929c':'#ffffff';cloudMats.forEach(m=>m.color.set(col))}}
function vigStep(dt){const v=$('vig');v.style.opacity=state==='menu'?0:Math.min(1,speed/85)*.8;if(boostOn!==lastB){lastB=boostOn;v.style.background=boostOn?'radial-gradient(ellipse at center,transparent 45%,rgba(40,120,255,.4) 100%)':'radial-gradient(ellipse at center,transparent 55%,rgba(0,0,0,.55) 100%)'}fpsC++;fpsT+=dt;if(fpsT>=.5){$('fps').textContent=Math.round(fpsC/fpsT)+' fps';fpsC=0;fpsT=0}$('fps').style.display=S.fps?'block':'none'}
function ori(){return innerWidth>=innerHeight?'l':'p'}
const CTL=['L','R','D','E','B','G','ST'];
function defLay(){const W=innerWidth,H=innerHeight,m=12,s=Math.min(.2*W,88),gh=Math.min(.28*W,124),px=(x,y)=>[x/W,y/H];return{L:px(m+s/2,H-m-s/2),R:px(m+s*1.5+10,H-m-s/2),B:px(W-m-s*1.5-10,H-m-s/2),G:px(W-m-s/2,H-m-gh/2),D:px(W/2,H-m-66),E:px(W/2,H-m-20),ST:px(Math.min(.3*W,190)+m,H-m-34)}}
function applyLayout(){const dl=defLay(),o=S.lay[ori()]||{};for(const id of CTL){const el=$(id),p=o[id]||dl[id];el.style.left=(p[0]*100)+'%';el.style.top=(p[1]*100)+'%';el.style.transform='translate(-50%,-50%) scale('+S.scale+')';el.style.opacity=S.op}const sl=S.steer==='slider';$('L').style.display=$('R').style.display=sl?'none':'';$('ST').style.display=sl?'flex':'none'}
function clampN(v,a,b){return Math.max(a,Math.min(b,v))}
function startDrag(e,id){drag={id};try{$(id).setPointerCapture(e.pointerId)}catch(x){}e.preventDefault()}
addEventListener('pointermove',e=>{if(!drag||!editing)return;const o=(S.lay[ori()]=S.lay[ori()]||{});o[drag.id]=[clampN(e.clientX/innerWidth,.04,.96),clampN(e.clientY/innerHeight,.06,.96)];applyLayout()});
addEventListener('pointerup',()=>{if(drag){drag=null;saveSet()}});
addEventListener('resize',applyLayout);
const stz=$('ST'),stk=$('STk');let stId=null;
function stSet(e){const r=stz.getBoundingClientRect(),half=r.width/2-24;ana=-clampN((e.clientX-(r.left+r.width/2))/half,-1,1);anaOn=true;stk.style.transform='translateX('+(-ana*half)+'px)'}
stz.addEventListener('pointerdown',e=>{if(editing){startDrag(e,'ST');return}stId=e.pointerId;try{stz.setPointerCapture(e.pointerId)}catch(x){}stSet(e)});
stz.addEventListener('pointermove',e=>{if(e.pointerId===stId)stSet(e)});
const stEnd=e=>{if(e.pointerId===stId){stId=null;anaOn=false;ana=0;stk.style.transform=''}};stz.addEventListener('pointerup',stEnd);stz.addEventListener('pointercancel',stEnd);
function presetLay(n){const d=defLay();if(n===0){S.lay[ori()]={};S.scale=1}else if(n===1){S.lay[ori()]={L:[1-d.R[0],d.R[1]],R:[1-d.L[0],d.L[1]],B:[1-d.B[0],d.B[1]],G:[1-d.G[0],d.G[1]],ST:[1-d.ST[0],d.ST[1]]}}else{S.scale=.85;const o={};for(const id of CTL){const p=d[id];o[id]=[p[0]<.45?p[0]*.8:p[0]>.55?1-(1-p[0])*.8:p[0],1-(1-p[1])*.85]}S.lay[ori()]=o}$('lsc').value=S.scale*100;saveSet();applyLayout()}
function renderEdit(){chips($('lpre'),['Classic','Mirrored','Compact'],()=>-1,i=>presetLay(i));chips($('lmode'),['Steering buttons','Steering slider'],()=>S.steer==='slider'?1:0,i=>{S.steer=i?'slider':'btn';saveSet();applyLayout()})}
function openEdit(){editing=true;$('menu').style.visibility='hidden';$('sset').style.display='none';$('pad').style.display='';$('ui').style.visibility='hidden';$('ledit').style.display='flex';$('lsc').value=S.scale*100;$('lop').value=S.op*100;applyLayout();renderEdit()}
function closeEdit(){editing=false;$('ledit').style.display='none';$('menu').style.visibility='';$('ui').style.visibility='';if(state==='menu')$('pad').style.display='none';$('sset').style.display='flex';saveSet();applyLayout()}
$('lsc').oninput=()=>{S.scale=$('lsc').value/100;applyLayout()};$('lop').oninput=()=>{S.op=$('lop').value/100;applyLayout()};$('ldone').onclick=closeEdit;$('lreset').onclick=()=>presetLay(0);
function secH(t){const h=document.createElement('h3');h.textContent=t;return h}
function tog(label,get,set){const l=document.createElement('label'),c=document.createElement('input');c.type='checkbox';c.checked=!!get();c.onchange=()=>{set(c.checked);saveSet()};l.append(c,' '+label);return l}
function rng(label,min,max,get,set){const l=document.createElement('label'),r=document.createElement('input');r.type='range';r.min=min;r.max=max;r.value=get();r.oninput=()=>{set(+r.value);saveSet()};l.append(label+' ',r);return l}
function chipsRow(items,get,set){const d=document.createElement('div');d.className='chips';chips(d,items,get,i=>{set(i);saveSet()});return d}
function btnEl(t,fn){const b=document.createElement('button');b.textContent=t;b.onclick=fn;return b}
function buildSettings(){const b=$('sbody');b.innerHTML='';
 b.append(secH('Graphics'),chipsRow(['Low','Medium','High'],()=>S.q,i=>{S.q=i;applyQuality()}),tog('Show FPS',()=>S.fps,v=>{S.fps=v}),tog('Camera shake',()=>S.shake,v=>{S.shake=v}),tog('Minimap',()=>S.mini,v=>{S.mini=v}),
 secH('Audio'),rng('Volume',0,100,()=>Math.round(S.vol*100),v=>{S.vol=v/100}),tog('Sound on',()=>sndOn,v=>{sndOn=v;$('sb').textContent=v?'Snd':'Mute'}),
 secH('Controls'),chipsRow(['Steering buttons','Steering slider'],()=>S.steer==='slider'?1:0,i=>{S.steer=i?'slider':'btn';applyLayout()}),chipsRow(['Steering: Low','Normal','High'],()=>snI,i=>{snI=i;sens=[.6,1,1.5][i];S.sn=i}),tog('Steering assist',()=>assist,v=>{assist=v;S.assist=v;$('as').checked=v}),tog('Vibration',()=>S.haptic,v=>{S.haptic=v}),rng('Control size',60,140,()=>Math.round(S.scale*100),v=>{S.scale=v/100;applyLayout()}),rng('Control opacity',25,100,()=>Math.round(S.op*100),v=>{S.op=v/100;applyLayout()}),btnEl('Edit control layout',openEdit),
 secH('Gameplay'),chipsRow(['km/h','mph'],()=>S.mph?1:0,i=>{S.mph=!!i}),chipsRow(camNames,()=>S.cam,i=>{S.cam=i}),tog('Racing line on',()=>lineMesh.visible,v=>{lineMesh.visible=v;$('rl').checked=v}),
 secH('Data'),btnEl('Reset settings',()=>{S=Object.assign({},defS,{lay:{}});snI=1;sens=1;assist=false;$('as').checked=false;applyQuality();applyLayout();buildSettings();saveSet()}),btnEl('Reset career stats',()=>{try{localStorage.removeItem('gp3dst');localStorage.removeItem('gp3d')}catch(x){}bestLap=0;refreshHome();say('Stats cleared',1200)}))}
function openSettings(){buildSettings();$('sset').style.display='flex'}
$('hset').onclick=openSettings;$('pzset').onclick=openSettings;$('sclose').onclick=()=>{$('sset').style.display='none';saveSet()};
const drsZ=[];{let s=-1;for(let i=0;i<N;i++){const lo=Math.abs(cr[i])<.006;if(lo&&s<0)s=i;if((!lo||i===N-1)&&s>=0){if(i-s>=55)drsZ.push([s+4,i-6]);s=-1}}}
if(!drsZ.length)drsZ.push([N-90,N-20]);
const inZone=i=>drsZ.some(z=>i>=z[0]&&i<=z[1]);
for(const z of drsZ){for(const[j,c,w]of[[z[0],'#38e06b',.7],[z[1],'#ff3b3b',.4]]){const i=wrap(j),G=new T.Group();box(15,.03,w,c,0,.11,0,G);G.position.copy(pts[i]);G.rotation.y=Math.atan2(dirs[i].x,dirs[i].z);scene.add(G)}}
const lampMat=new T.MeshBasicMaterial({color:'#fff0b8'}),nightC=new T.Color('#0e1420');
for(let i=0;i<N;i+=30){const sg=i%60?1:-1,v=pts[i].clone().addScaledVector(side(i),sg*(HW+7));if(!free(v))continue;box(.3,9,.3,'#555a66',v.x,4.5,v.z);const lh=new T.Mesh(new T.BoxGeometry(1.8,.4,.9),lampMat);lh.position.set(v.x,9.1,v.z);scene.add(lh)}
const head=new T.SpotLight(0xfff2d0,0,110,.55,.5,1);head.position.set(0,.9,1.8);me.add(head);head.target.position.set(0,0,40);me.add(head.target);
const PN=140,parts=[];let PL=90;for(let i=0;i<PN;i++){const m=new T.Sprite(new T.SpriteMaterial({map:softTex,color:'#dddddd',transparent:true,opacity:0,depthWrite:false}));m.visible=false;scene.add(m);parts.push({m,l:0,L:1,v:new T.Vector3()})}
const SK=160,skids=[];{const g=new T.PlaneGeometry(.35,3.2);g.rotateX(-Math.PI/2);const mt=new T.MeshBasicMaterial({color:'#000000',transparent:true,opacity:.32,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});for(let i=0;i<SK;i++){const m=new T.Mesh(g,mt);m.visible=false;m.position.y=.07;scene.add(m);skids.push(m)}}
let skI=0;function skid(x,z,yaw){const m=skids[skI++%SK];m.position.set(x,.07,z);m.rotation.y=yaw;m.visible=true}
let pj=0;
function puff(x,y,z,vx,vy,vz,col,life){const q=parts[pj++%PL];q.m.position.set(x,y,z);q.v.set(vx,vy,vz);q.l=q.L=life;q.gr=0;q.sz=1;q.op=.5;q.m.material.color.set(col);q.m.visible=true;q.m.scale.setScalar(.6);return q}
function sparks(P,n){for(let i=0;i<n;i++){const q=puff(P.x+(Math.random()-.5)*1.5,.5,P.z+(Math.random()-.5)*1.5,(Math.random()-.5)*9,2+Math.random()*4,(Math.random()-.5)*9,Math.random()<.5?'#ffb43a':'#fff2a0',.5);q.gr=14;q.sz=.18;q.op=1}}
function partStep(dt){for(const q of parts){if(q.l<=0){q.m.visible=false;continue}q.l-=dt;q.v.y-=(q.gr||0)*dt;q.m.position.addScaledVector(q.v,dt);const a=q.l/q.L;q.m.material.opacity=(q.op||.5)*a;q.m.scale.setScalar((.6+(1-a)*1.6)*(q.sz||1))}}
function doFx(dt,brk){fxT-=dt;if(fxT>0)return;fxT=.05;const ax=Math.sin(h),az=Math.cos(h),bx=az,bz=-ax,P=me.position;
 if(speed>25&&wet>.35)for(const s of[-1,1])puff(P.x-ax*1.5+bx*1.15*s,.4,P.z-az*1.5+bz*1.15*s,(Math.random()-.5)*2,1.2,(Math.random()-.5)*2,'#b9c7d6',.7);
 if(off&&speed>15){const s=Math.random()<.5?-1:1;puff(P.x-ax*1.5+bx*1.15*s,.3,P.z-az*1.5+bz*1.15*s,(Math.random()-.5)*3,1.5,(Math.random()-.5)*3,'#8a9a62',.9)}
 if(brk&&speed>55)for(const s of[-1,1])puff(P.x+ax*1.9+bx*1.12*s,.3,P.z+az*1.9+bz*1.12*s,0,.8,0,'#e8e8e8',.6);
 if(wet<.5&&speed>45&&(brk||Math.abs(sx)>.8)&&!off)for(const s of[-1,1])skid(P.x-ax*1.5+bx*1.15*s,P.z-az*1.5+bz*1.15*s,h);
 if((k.ArrowUp||k.KeyW)&&speed>1&&speed<16&&state==='play')for(const s of[-1,1])puff(P.x-ax*1.5+bx*1.15*s,.3,P.z-az*1.5+bz*1.15*s,(Math.random()-.5)*2,1,(Math.random()-.5)*2,'#e6e6e6',.8);
 if(boostOn){const q=puff(P.x-ax*2.4,.8,P.z-az*2.4,-ax*5,1,-az*5,'#ff9a2e',.22);q.sz=.5;q.op=.9}}
const ghostMat=new T.MeshBasicMaterial({color:'#8fd3ff',transparent:true,opacity:.33,depthWrite:false}),ghost=car('#9bd7ff');
ghost.traverse(o=>{if(o.isMesh){if(o.geometry===shadowGeo||o.geometry===rlGeo)o.visible=false;else o.material=ghostMat}});ghost.visible=false;
function ghostStep(){const D=ghostData;if(!D||pitMode||(state!=='play'&&state!=='over')){ghost.visible=false;return}const t=(clock-lapStart)/.1-1,i=Math.floor(t),n=D.length/3;if(t<0||i+1>=n){ghost.visible=false;return}const f=t-i,a=i*3,b=a+3;ghost.visible=true;ghost.position.set(D[a]+(D[b]-D[a])*f,0,D[a+1]+(D[b+1]-D[a+1])*f);ghost.rotation.y=D[a+2]+ad(D[a+2],D[b+2])*f}
function secEst(r){const s=[0,0,0],wf=1-.2*wet;for(let i=0;i<N;i++){const turn=dirs[i].angleTo(dirs[(i+14)%N])/(14*step);s[Math.min(2,Math.floor(i/(N/3)))]+=step/(Math.min(r.top,Math.sqrt(38/Math.max(turn,.001))*diff)*wf)}return s.map(x=>x*1.07)}
function secEstAll(){secAll=[1e9,1e9,1e9];rivals.forEach(r=>{const s=secEst(r);for(let i=0;i<3;i++)secAll[i]=Math.min(secAll[i],s[i])})}
function sectorDone(i){const t=clock-secStart;secStart=clock;if(lap<2||lapPit||pitMode)return;const col=t<=secAll[i]?'#b040ff':(!secBest[i]||t<=secBest[i])?'#38e06b':'#ffd22e';if(!secBest[i]||t<secBest[i])secBest[i]=t;const el=$('sec').children[i];el.textContent='S'+(i+1)+' '+t.toFixed(2);el.style.color=col}
let uPause=false,towT=0,towerOn=false,scT=0,scDone=false,scWill=false,js=false,meRl=null;
me.traverse(o=>{if(o.isMesh&&o.geometry===rlGeo){o.material=new T.MeshBasicMaterial({color:'#aa1616'});meRl=o.material}});
rivals.forEach((r,i)=>{const c=document.createElement('canvas');c.width=256;c.height=64;const q=c.getContext('2d');q.fillStyle='rgba(12,22,38,.75)';q.fillRect(0,8,256,48);q.fillStyle=teams[i+1];q.fillRect(0,8,10,48);q.fillStyle='#ffffff';q.font='bold 34px system-ui';q.textAlign='center';q.textBaseline='middle';q.fillText(RIVN[i],133,34);const s=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),transparent:true,depthTest:false}));s.scale.set(5,1.25,1);s.position.set(0,4,0);r.g.add(s)});
function tUI(){$('ppos').textContent='TT';$('plap').textContent='Lap '+lap;$('ptime').textContent=fmt(clock-lapStart)+(bestLap?'  Best '+fmt(bestLap):'')}
function confetti(){const cols=['#ff3b3b','#ffd22e','#38e06b','#3a8dff','#ff8700','#ffffff'];for(let i=0;i<PN;i++){const q=parts[i];q.m.position.set(me.position.x+(Math.random()-.5)*6,2+Math.random()*3,me.position.z+(Math.random()-.5)*6);q.v.set((Math.random()-.5)*6,2+Math.random()*5,(Math.random()-.5)*6);q.l=q.L=3;q.gr=9;q.sz=.3;q.op=1;q.m.material.color.set(cols[i%6]);q.m.visible=true}}
function setPause(v){if(state!=='play'&&state!=='count')return;uPause=v;$('pz').style.display=v?'flex':'none'}
$('pab').onclick=()=>setPause(!uPause);$('pzr').onclick=()=>setPause(false);$('pzm').onclick=()=>{setPause(false);showMenu()};$('pzs').onclick=()=>{setPause(false);if(session==='quali')beginQuali();else reset()};
document.addEventListener('visibilitychange',()=>{if(document.hidden)setPause(true)});
$('pob').onclick=()=>{towerOn=!towerOn;$('tower').style.display=towerOn?'block':'none'};
function towerStep(dt){towT-=dt;if(towT>0||!towerOn||state==='menu')return;towT=.25;let txt;
 if(session==='quali'){const rows=[{n:'You',t:qBest||999},...qRival.map(e=>({n:RIVN[e.id-1],t:e.t}))].sort((a,b)=>a.t-b.t);txt=rows.map((e,i)=>'P'+(i+1)+'  '+e.n+'  '+(e.t<900?e.t.toFixed(2):'--')).join('\n')}
 else if(session==='trial')txt='You  lap '+lap;
 else{const rows=[{n:'You',p:prog,me:1}];rivals.forEach((r,i)=>rows.push({n:RIVN[i],p:r.p}));rows.sort((a,b)=>b.p-a.p);txt=rows.map((e,i)=>'P'+(i+1)+(e.me?' > ':'   ')+e.n+(i?'  +'+((rows[0].p-e.p)*step/55).toFixed(1):'')).join('\n')}
 $('tower').textContent=txt}
function finishRace(){camMode=4;$('cb').textContent=camNames[4];cheer=1;const L=laps*N,rows=[{n:'You',rel:pens,me:1}];
 rivals.forEach((r,i)=>rows.push({n:RIVN[i],rel:(L-r.p)*step/Math.max(r.v,30)}));
 rows.sort((a,b)=>a.rel-b.rel);const w=rows[0].rel,pt=[25,18,15,12,10,8],mi=rows.findIndex(e=>e.me);
 let fl={n:'You',t:raceFL||0};rivals.forEach((r,i)=>{const t=lapEst(r);if(!fl.t||t<fl.t)fl={n:RIVN[i],t}});
 {let s={};try{s=JSON.parse(localStorage.getItem('gp3dst')||'{}')}catch(x){}s.races=(s.races||0)+1;if(mi===0)s.wins=(s.wins||0)+1;if(mi<3)s.pod=(s.pod||0)+1;try{localStorage.setItem('gp3dst',JSON.stringify(s))}catch(x){}if(mi===0)confetti()}
 if(champOn){rows.forEach((e,i)=>{champ[e.n]=(champ[e.n]||0)+pt[i]});try{localStorage.setItem('gp3dch',JSON.stringify(champ))}catch(x){}}
 msg.style.background='';msg.style.fontSize='15px';msg.style.lineHeight='1.4';msg.style.display='flex';
 msg.textContent=(mi<3?'Podium! ':'')+'Race result\n'+rows.map((e,i)=>'P'+(i+1)+'  '+e.n+'  '+(i?'+'+(e.rel-w).toFixed(1)+'s':'winner')).join('\n')+'\n\nFastest lap: '+fl.n+' '+fmt(fl.t)+'\nYour race: '+fmt(clock)+(pens?' plus '+pens+'s penalty':'')+', '+stops+(stops===1?' stop':' stops')+(dmg>5?', damage '+Math.round(dmg)+'%':'')+(champOn?'\n\nChampionship\n'+Object.entries(champ).sort((a,b)=>b[1]-a[1]).map(e=>e[0]+' '+e[1]).join('   '):'')+'\nTap or press Enter to race again'}
function spinCar(g,v,dt,st){const W=g.userData.wheels;if(!W)return;for(const w of W){w.sp.rotation.x+=v*dt/w.r;if(w.front)w.sg.rotation.y=st*.35}}
function spin(dt){if(paused||uPause)return;if(meRl)meRl.color.set((k.ArrowDown||k.KeyS)?'#ff5a5a':'#aa1616');wheelG.rotation.z=-sx*1.6;spinCar(me,speed,dt,sx);rivals.forEach(r=>spinCar(r.g,r.v||0,dt,0))}
function lapEst(r){const wf=1-.2*wet;let s=0;for(let i=0;i<N;i++){const turn=dirs[i].angleTo(dirs[(i+14)%N])/(14*step);s+=step/(Math.min(r.top,Math.sqrt(38/Math.max(turn,.001))*diff)*wf)}return s*1.07+Math.random()*.4}
let qRival=[];
function qUI(){const bp=qBest?1+qRival.filter(e=>e.t<qBest).length:0;$('ppos').textContent=qBest?'P'+bp:'Q';$('plap').textContent=lap===1?'Out lap':'Lap '+Math.min(lap,qLaps)+'/'+qLaps;$('ptime').textContent=fmt(clock-lapStart)+(qBest?'  Best '+fmt(qBest):'');$('pb').textContent='End Q'}
function beginQuali(){session='quali';qBest=0;grid=[0,5,4,3,2,1];reset();count=6;qRival=rivals.map((r,n)=>({id:n+1,t:lapEst(r)}))}
function endQuali(){state='qdone';speed=0;const res=[{id:0,t:qBest||999},...qRival];

 res.sort((a,b)=>a.t-b.t);grid=res.map(e=>e.id);
 msg.style.background='';msg.style.fontSize='16px';msg.style.lineHeight='1.45';msg.style.display='flex';
 msg.textContent='Qualifying results\n'+res.map((e,i)=>'P'+(i+1)+'  '+(e.id?RIVN[e.id-1]:'You')+'  '+(e.t<900?fmt(e.t):'no time')).join('\n')+'\n\nYou start P'+(grid.indexOf(0)+1)+'. Tap or press Enter for the race.';setLights(0)}
const mm=document.createElement('canvas');mm.width=420;mm.height=560;mm.style.cssText='left:8px;top:96px;right:auto;bottom:auto;width:84px;height:112px;background:#101b2d99;border-radius:8px;pointer-events:none';view.appendChild(mm);const mx=mm.getContext('2d');
function map(){mx.clearRect(0,0,420,560);const at=v=>[380-v.x,350-v.z];mx.strokeStyle='#fff';mx.lineWidth=14;mx.beginPath();pts.forEach(v=>mx.lineTo(...at(v)));mx.closePath();mx.stroke();
 for(const [g,c,r]of[...(session==='trial'?[]:rivals.map((r,i)=>[r.g,teams[i+1],13])),[me,teams[0],20]]){mx.fillStyle=c;mx.beginPath();mx.arc(...at(g.position),r,0,7);mx.fill()}}
function showMenu(){session='race';grid=[5,4,3,0,2,1];reset();state='menu';msg.style.display='none';$('menu').style.display='';$('ui').style.display=$('pad').style.display='none';closePit();uPause=false;$('pz').style.display='none';$('menu').classList.remove('setup');refreshHome();hud.textContent='Grand Prix 3D'}
$('go').onclick=()=>{laps=+$('laps').value;diff=+$('diff').value;initAudio();if(au&&au.state==='suspended')au.resume();champOn=$('ch').checked;assist=$('as').checked;lineMesh.visible=$('rl').checked;if($('sess').value==='q')beginQuali();else{session='race';grid=[5,4,3,0,2,1];reset()}$('menu').style.display='none';$('ui').style.display='block';$('pad').style.display=''};
$('mb').onclick=showMenu;$('ui').addEventListener('pointerdown',e=>e.stopPropagation());
function launch(m){laps=+$('laps').value;diff=+$('diff').value;initAudio();if(au&&au.state==='suspended')au.resume();champOn=$('ch').checked;assist=$('as').checked;lineMesh.visible=$('rl').checked;
 if(m==='q')beginQuali();else if(m==='t'){session='trial';laps=99;grid=[0,5,4,3,2,1];reset();count=8}else{session='race';grid=[5,4,3,0,2,1];reset()}
 $('menu').style.display='none';$('ui').style.display='block';$('pad').style.display=''}
$('go').onclick=()=>launch($('sess').value==='q'?'q':'r');
$('hq').onclick=()=>launch('r');$('hqr').onclick=()=>launch('q');$('ht').onclick=()=>launch('t');
$('hr').onclick=()=>$('menu').classList.add('setup');$('back').onclick=()=>$('menu').classList.remove('setup');
$('hfs').onclick=()=>$('fs').onclick();
const HOW='Steer with arrows or WASD. Up is gas, down is brake.\nHold Space for DRS in a green zone and Shift for ERS boost.\nC or keys 1 to 7 change camera, P calls a pit stop, T shows the order, Esc pauses.\nQualifying: leave the pits, do an out lap, then set your best lap.\nWatch tyre wear and the weather, and stay inside the white lines.';
$('hhow').onclick=()=>{const p=$('panel');p.style.display=p.style.display==='block'?'none':'block';p.textContent=HOW};
function refreshHome(){let s={};try{s=JSON.parse(localStorage.getItem('gp3dst')||'{}')}catch(x){}
 $('stats').innerHTML='<b>Circuit</b> Silverline GP, '+(N*step/1000).toFixed(2)+' km<br><b>Best lap</b> '+(bestLap?(+bestLap).toFixed(2)+'s':'none yet')+'<br><b>Career</b> '+(s.races||0)+' races, '+(s.wins||0)+' wins, '+(s.pod||0)+' podiums'+(Object.keys(champ).length?'<br><b>Championship</b> '+Object.entries(champ).sort((a,b)=>b[1]-a[1]).slice(0,3).map(e=>e[0]+' '+e[1]).join(', '):'')}
$('fs').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch(e){$('note').textContent='Full screen is blocked in this browser or viewer.'}};
applyQuality();applyLayout();initMenu();showMenu();if(!S.seen){S.seen=1;saveSet();$('panel').style.display='block';$('panel').textContent=HOW}
const fmt=t=>t.toFixed(2)+'s';
function update(dt){
 clock+=dt;if(session==='race'){if(scWill&&!scDone&&lap>=2&&lap<laps&&Math.random()<dt*.02){scT=18;scDone=true;say('Safety car deployed. Stay under 150 km/h and no overtaking.',4000)}if(scT>0){scT-=dt;if(scT<=0)say('Green flag. Racing resumes!',3000)}}if(wxMode==='mixed'&&session==='race'){const nr=(lap>=2&&lap<laps)?1:0;if(nr!==rainT){rainT=nr;say(nr?'Rain is starting. Inter or Wet tyres will help.':'The rain is easing.',4500)}}
 const gas=k.ArrowUp||k.KeyW,brake=k.ArrowDown||k.KeyS,steer=anaOn?ana:(k.ArrowLeft||k.KeyA?1:0)-(k.ArrowRight||k.KeyD?1:0);
 const tgm=tg(),p=me.position;
 if(pitMode)pitStep(dt);else{
 const dm0=0;const gapAhead=null;
 let slip=0;for(const r of (session==='trial'?[]:rivals)){const dx=r.g.position.x-p.x,dz=r.g.position.z-p.z,fa=dx*Math.sin(h)+dz*Math.cos(h),la=Math.abs(dx*Math.cos(h)-dz*Math.sin(h));if(fa>3&&fa<34&&la<3.2)slip=Math.max(slip,.3*(1-fa/34))}
 const inz=inZone(near);if(inz&&!wasIn)drsAv=session!=='race'||rivals.some(r=>{const gp=(r.p-prog)*step/Math.max(speed,20);return gp>0&&gp<1});if(!inz)drsAv=false;wasIn=inz;
 drsOn=drsAv&&!!k.Space&&!brake&&inz&&scT<=0;
 const wantB=!!(k.ShiftLeft||k.ShiftRight||k.KeyE)&&!!gas&&ers>1;boostOn=wantB;ers=Math.max(0,Math.min(100,ers+(wantB?-22:brake?12:gas?1.5:4)*dt));
 const dragM=(drsOn?.6:1)*(1-slip)*SETUP[setupI].d,engine=(gas?Math.min(28,1500/Math.max(speed,1)):0)*(.55+.45*Math.min(tgm,1.1))*(1-.004*dmg)+(boostOn?10:0),drag=.0022*speed*speed*dragM+(gas?1.5:6)+(off&&speed>22?38:0);
 speed=Math.max(0,speed+(engine-drag-(brake?(36+speed*.25)*Math.min(1.1,tgm):0))*dt);if(scT>0&&speed>42)speed-=20*dt;
 sx+=(steer-sx)*Math.min(1,dt*7*sens);
 const grip=(24+speed*speed*.003)*(off?.5:1)*tgm*SETUP[setupI].g*(1-.003*dmg),lim=grip/Math.max(speed,1);
 h+=Math.max(-lim,Math.min(lim,sx*2.2*Math.min(1,speed/12)/(1+speed/(assist?60:90))))*dt;
 vh+=(h-vh)*Math.min(1,dt*(off?3:9));
 p.x+=Math.sin(vh)*speed*dt;p.z+=Math.cos(vh)*speed*dt;me.rotation.y=h+sx*.04;
 if(p.z>0&&p.z<190&&p.x<-8.3&&p.x>-14){p.x=-8.3;speed*=1-2*dt}
 wear=Math.min(100,wear+speed*dt*TY[cmp].w*(1+1.6*Math.abs(sx)*Math.min(1,speed/40)+(brake?.6:0)+(off?1.5:0))*(wxMode==='sunny'?1.2:1)*(cmp===3?1+3*Math.max(0,.3-wet)/.3:cmp===4?1+4*Math.max(0,.7-wet)/.7:1+wet));
 if(wear>85&&!warnW){warnW=true;say('Tyres are worn. Call a pit stop with P.',3500)}
 }
 recT+=dt;if(recT>=.1){recT-=.1;rec.push(p.x,p.z,h)}doFx(dt,brake);
 let bi=near,bd=1e9;for(let o=-20;o<=20;o++){const i=wrap(near+o),d=p.distanceTo(pts[i]);if(d<bd){bd=d;bi=i}}
 let delta=bi-near;if(delta>N/2)delta-=N;if(delta<-N/2)delta+=N;prog+=delta;near=bi;const dn=((near-ie)%N+N)%N;if(pitReq&&!pitMode&&dn>=1&&dn<=14)startPit(p);{const lp=prog-(lap-1)*N;if(secI===0&&lp>=N/3){secI=1;sectorDone(0)}else if(secI===1&&lp>=2*N/3){secI=2;sectorDone(1)}}
 off=!pitMode&&bd>HW+1;hitCd=Math.max(0,hitCd-dt);
 if(!pitMode&&bd>HW+1.6&&speed>12){if(!tlOn){tlOn=true;if(session==='race'){tlWarn++;if(tlWarn%3===0){pens+=5;say('Track limits: 5 second penalty',3000)}else say('Track limits warning '+(tlWarn%3)+'/3',2200)}else{lapBad=true;say('Lap deleted: track limits',2500)}}}else if(bd<HW-.5)tlOn=false;
 if(!pitMode&&bd>24){if(speed>30&&hitCd<=0){dmg=Math.min(100,dmg+speed*.18);hitCd=1.5;sparks(p,16);vib(150);say('Crash! Damage '+Math.round(dmg)+'%',2500)}p.lerp(pts[bi],1-24/bd);speed=Math.min(speed,15)}
 for(const r of (session==='trial'?[]:rivals)){if(r.pit){rivalPit(r,dt);continue}
  const i=wrap(r.p),turn=dirs[i].angleTo(dirs[(i+14)%N])/(14*step);
  const wetP=r.wetSet?.08:.28;if(wet>.45&&!r.wetSet){r.wetSet=true;r.pen=Math.max(r.pen,9);r.s0=r.p}
  r.mist=Math.max(0,(r.mist||0)-dt);if(r.mist<=0&&Math.random()<dt*.02*(1+wet*4))r.mist=1.1;
  const tw=(1-wetP*wet-.08*Math.min(1,((r.p-r.s0)/N)/4))*(r.pen>0?.45:1)*(r.mist>0?.6:1);let target=Math.min(r.top,Math.sqrt(38/Math.max(turn,.001))*diff)*tw;
  let want=r.base,blk=false;{const dr=dirs[i],sd=side(i),chk=(q,v2)=>{const dx=q.x-r.g.position.x,dz=q.z-r.g.position.z,fa=dx*dr.x+dz*dr.z,la=dx*sd.x+dz*sd.z;if(fa>0&&fa<20&&Math.abs(la)<2.6&&(r.v>v2+1||fa<7)){blk=true;if(fa<11)target=Math.min(target,Math.max(v2,8)*1.01);want=r.off-(la>=0?1:-1)*3.6}};if(session!=='quali')chk(p,speed);for(const o of rivals)if(o!==r&&!o.pit)chk(o.g.position,o.v)}
  if(scT>0)target=Math.min(target,36);want=blk?Math.max(-6,Math.min(6,want)):r.base;r.off+=(want-r.off)*Math.min(1,dt*1.6);
  r.v+=Math.max(-40*dt,Math.min(18*dt,target-r.v));r.p+=r.v*dt/step;place(r);if(r.pen>0)r.pen-=dt;else if(r.p>=r.pitAt){r.pen=9;r.s0=r.p;r.pitAt=1e9}
  if(!pitMode&&session!=='quali'&&p.distanceTo(r.g.position)<2.8){if(hitCd<=0){const rel=Math.abs(speed-r.v);if(rel>6){dmg=Math.min(100,dmg+rel*.25);sparks(p,10);vib(100);say('Contact! Damage '+Math.round(dmg)+'%',2200)}hitCd=1.2}const away=p.clone().sub(r.g.position).setY(0).normalize();p.addScaledVector(away,.3);speed*=1-1.5*dt}
 }
 if(prog>=lap*N){const t=clock-lapStart;lapStart=clock;sectorDone(2);secI=0;const goodLap=!lapPit&&!lapBad&&(session!=='quali'||lap>=2);if(goodLap&&session==='race'&&(!raceFL||t<raceFL))raceFL=t;if(goodLap&&(!ghostBest||t<ghostBest)){ghostBest=t;ghostData=rec.slice()}rec=[];recT=0;cheer=1;const wasBad=lapBad;lapPit=false;lapBad=false;if((session!=='quali'||lap>=2)&&(!bestLap||t<bestLap)){bestLap=t;try{localStorage.setItem('gp3d',t)}catch(e){}}
  if(session==='quali'){if(lap>=2&&!wasBad&&(!qBest||t<qBest))qBest=t;if(++lap>qLaps)endQuali();else say(wasBad&&lap>2?'Lap deleted: track limits':lap===2?'Out lap done. Push for a fast lap!':'Lap '+fmt(t)+(t<=qBest?', best so far':''),2500)}else if(++lap>laps){state='over';msg.style.background='';msg.style.display='flex';finishRace()}}
}
const pos=()=>1+rivals.filter(r=>r.p>prog).length;
function loop(now){const dt=Math.min((now-last)/1000,.04);last=now;
 if(state==='count'){if(!uPause)count-=dt;const lit=session==='quali'||count>5?0:Math.min(5,Math.floor(5-count)+1);setLights(lit);setSL(lit);msg.style.display=count>5||session==='quali'?'flex':'none';msg.textContent=(session==='quali'?'Qualifying: best of '+qLaps+' laps\nEnd Q finishes early':session==='trial'?'Time trial: beat your best lap':'Race grid: you start P'+(grid.indexOf(0)+1))+(session==='quali'?'\nPit exit opens in '+Math.ceil(count):'\nLights in '+Math.ceil(count-5));if(session==='race'&&count<5&&(k.ArrowUp||k.KeyW))js=true;if(count<=0){if(js){pens+=5;js=false;setTimeout(()=>say('Jump start: 5 second penalty',3000),1300)}setLights(0);setSL(0);state='play';msg.style.display='none';session==='quali'?goQuali():(say('GO!',1200),beep(900,.35))}}
 else if(state==='play'&&!paused&&!uPause)update(dt);
 const w=view.clientWidth,ht=view.clientHeight,c=ren.domElement;
 if(c.clientWidth!==w||c.clientHeight!==ht){ren.setSize(w,ht);cam.aspect=w/ht;cam.fov=w<ht?80:65;cam.updateProjectionMatrix()}
 const f=new T.Vector3(Math.sin(h),0,Math.cos(h));
 camDt=dt;camUpdate(now,f);
 if(state==='menu'){const a=now/7000;cam.position.set(-10+Math.cos(a)*55,12+Math.sin(now/3000)*2,40+Math.sin(a)*55);cam.lookAt(-14,1,40)}
 crew.forEach((c,i)=>c.position.y=Math.max(0,Math.sin(now/200+i*1.7))*.25);drawUI(dt,now);if(session==='quali'&&state!=='menu')qUI();if(session==='trial'&&state!=='menu')tUI();spin(dt);audioStep();partStep(dt);ghostStep();towerStep(dt);vigStep(dt);shadowStep();crowdStep(dt,now);wxStep(dt);applyWx();rainUpdate(dt);skyStep();
 ren.render(scene,cam);mm.style.display=state==='menu'||!S.mini?'none':'';map();
 if(state!=='menu')hud.textContent=`P${pos()}/6   Lap ${Math.min(lap,laps)}/${laps}   ${Math.round(speed*3.6)} km/h G${Math.min(8,1+Math.floor(speed/11))}   ${fmt(clock-lapStart)}`+(bestLap?`   Best ${fmt(bestLap)}`:'');
 requestAnimationFrame(loop)}
const go=()=>{if(state==='over')reset();else if(state==='qdone'){session='race';reset()}};
addEventListener('keydown',e=>{if(e.code.startsWith('Arrow')||e.code==='Space')e.preventDefault();k[e.code]=1;if(e.code==='KeyL')lineMesh.visible=!lineMesh.visible;if(e.code==='KeyC'&&!e.repeat)cycleCam();if(e.code==='Escape'&&!e.repeat)setPause(!uPause);if(e.code==='KeyT'&&!e.repeat)$('pob').onclick();if(e.code.startsWith('Digit')&&!e.repeat){const n=+e.code.slice(5)-1;if(n>=0&&n<camNames.length){camMode=n;$('cb').textContent=camNames[n];say(camNames[n]+' camera',1200)}}if(e.code==='KeyP'&&!e.repeat)(paused?closePit():openPit());if(e.code==='Enter')go()});
addEventListener('keyup',e=>k[e.code]=0);
addEventListener('blur',()=>{for(const i in k)k[i]=0});
view.addEventListener('pointerdown',go);
for(const[id,key]of[['L','ArrowLeft'],['R','ArrowRight'],['G','ArrowUp'],['B','ArrowDown'],['D','Space'],['E','ShiftLeft']]){const b=$(id);
 b.onpointerdown=e=>{if(editing){startDrag(e,id);return}k[key]=1;vib(8)};b.onpointerup=b.onpointercancel=b.onpointerleave=()=>{k[key]=0};b.oncontextmenu=e=>e.preventDefault()}
requestAnimationFrame(loop);
