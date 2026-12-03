const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
document.getElementById("year").textContent=new Date().getFullYear();
const menu=document.querySelector(".menu-toggle");
menu?.addEventListener("click",()=>{
 const open=menu.getAttribute("aria-expanded")==="true";
 menu.setAttribute("aria-expanded",String(!open));
 menu.setAttribute("aria-label",open?"Open navigation":"Close navigation");
 let nav=document.querySelector(".mobile-nav");
 if(!nav){nav=document.createElement("nav");nav.className="mobile-nav";nav.setAttribute("aria-label","Mobile navigation");nav.innerHTML='<a href="#chapter-0">Introduction</a><a href="#chapter-1">About</a><a href="#chapter-2">Work</a><a href="#chapter-3">Toolkit</a><a href="#chapter-4">Experience</a><a href="#chapter-5">Contact</a>';document.querySelector(".site-header").append(nav)}
 nav.hidden=open;
});
document.addEventListener("click",event=>{
 if(event.target.closest(".mobile-nav a")){
  const nav=document.querySelector(".mobile-nav");if(nav)nav.hidden=true;
  menu?.setAttribute("aria-expanded","false");menu?.setAttribute("aria-label","Open navigation");
 }
});
const revealObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("is-visible");revealObserver.unobserve(entry.target)}}),{threshold:.12});
document.querySelectorAll(".chapter h1,.chapter h2,.chapter-lead,.experience-block,.education-block,.project-flow,.toolkit-list>div").forEach(node=>{node.classList.add("reveal");if(!reduced)revealObserver.observe(node);else node.classList.add("is-visible")});

const canvas=document.getElementById("story-canvas");
const chapters=[...document.querySelectorAll(".chapter[data-chapter]")];
const chapterLabel=document.getElementById("world-chapter"),chapterSub=document.getElementById("world-subtitle"),counter=document.getElementById("world-counter");
const labels=[["THE BEGINNING","IDEAS TAKE FORM"],["THE FOUNDATION","A STRUCTURE OF KNOWLEDGE"],["THE BUILD","SYSTEMS CONNECT"],["THE TOOLKIT","TOOLS IN ORBIT"],["THE PEOPLE","KNOWLEDGE MOVES FORWARD"],["WHAT'S NEXT","A NEW CONNECTION"]];
let activeChapter=0,scrollPosition=0;
const chapterObserver=new IntersectionObserver(entries=>{
 entries.forEach(entry=>{if(entry.isIntersecting){activeChapter=Number(entry.target.dataset.chapter);chapterLabel.textContent=labels[activeChapter][0];chapterSub.textContent=labels[activeChapter][1];counter.textContent=String(activeChapter+1).padStart(2,"0")+" — 06"}});
},{rootMargin:"-38% 0px -38% 0px",threshold:0});
chapters.forEach(chapter=>chapterObserver.observe(chapter));
function readScroll(){const y=window.scrollY;let p=0;for(let i=0;i<chapters.length;i++){const el=chapters[i],start=el.offsetTop,end=start+el.offsetHeight;if(y>=start&&y<end){p=i+Math.max(0,Math.min(1,(y-start)/Math.max(1,el.offsetHeight)));break}if(y>=end)p=i+1}scrollPosition=Math.max(0,Math.min(5,p))}
window.addEventListener("scroll",readScroll,{passive:true});window.addEventListener("resize",readScroll);readScroll();

async function startWorld(){
 if(!canvas||reduced)return;
 try{
  const THREE=await import("https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js");
  const renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:"low-power"});
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.7));renderer.setSize(canvas.clientWidth,canvas.clientHeight,false);
  renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.18;
  const scene=new THREE.Scene();scene.fog=new THREE.FogExp2(0xe7e3da,.055);
  const camera=new THREE.PerspectiveCamera(35,canvas.clientWidth/canvas.clientHeight,.1,100);camera.position.set(0,0,8);
  scene.add(new THREE.HemisphereLight(0xffffff,0x8e897c,2.1));
  const key=new THREE.DirectionalLight(0xffffff,3.2);key.position.set(4,6,7);scene.add(key);
  const rim=new THREE.PointLight(0xef5b3f,18,14);rim.position.set(-4,1,3);scene.add(rim);
  const blue=new THREE.PointLight(0x3159c9,15,12);blue.position.set(4,-2,3);scene.add(blue);
  const mat=(color,roughness=.42,metalness=.12)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
  const cream=mat(0xf4f0e6,.34,.18),orange=mat(0xef5b3f,.36,.12),blueMat=mat(0x3159c9,.3,.2),ink=mat(0x30352e,.52,.08),gold=mat(0xd2a66d,.32,.55);
  const wire=(color=0x30352e)=>new THREE.MeshBasicMaterial({color,wireframe:true,transparent:true,opacity:.48});
  const worlds=[];
  function addWorld(){const g=new THREE.Group();scene.add(g);worlds.push(g);return g}
  // 00 — An idea: a solid core held by moving orbital lines.
  {
   const g=addWorld(),core=new THREE.Mesh(new THREE.IcosahedronGeometry(1.03,2),cream);g.add(core);
   const ring1=new THREE.Mesh(new THREE.TorusGeometry(1.52,.012,8,150),new THREE.MeshStandardMaterial({color:0xef5b3f,metalness:.45,roughness:.3}));ring1.rotation.set(.8,.35,.2);g.add(ring1);
   const ring2=new THREE.Mesh(new THREE.TorusGeometry(1.8,.008,8,150),new THREE.MeshStandardMaterial({color:0x3159c9,metalness:.35,roughness:.4}));ring2.rotation.set(1.3,-.4,.7);g.add(ring2);
   const points=new THREE.Points(new THREE.IcosahedronGeometry(1.35,2),new THREE.PointsMaterial({color:0x30352e,size:.025}));g.add(points);g.userData={kind:0,core,ring1,ring2,points};
  }
  // 01 — Knowledge branches into connected concepts.
  {
   const g=addWorld(),nodes=[],lines=[],positions=[[0,0,0],[-1.25,.8,.1],[1.2,.9,-.2],[-1.45,-.85,.1],[1.45,-.8,.2],[0,1.65,-.1],[0,-1.6,.1],[-2,.1,-.3],[2,.1,-.3]];
   positions.forEach((p,i)=>{const mesh=new THREE.Mesh(new THREE.SphereGeometry(i===0?.19:.105,24,18),i===0?orange:cream);mesh.position.set(...p);g.add(mesh);nodes.push(mesh)});
   [[0,1],[0,2],[0,3],[0,4],[1,5],[2,5],[3,6],[4,6],[1,7],[3,7],[2,8],[4,8],[5,8],[6,7]].forEach(([a,b])=>{const geo=new THREE.BufferGeometry().setFromPoints([nodes[a].position,nodes[b].position]);const line=new THREE.Line(geo,new THREE.LineBasicMaterial({color:0x687064,transparent:true,opacity:.5}));g.add(line);lines.push(line)});
   g.userData={kind:1,nodes};
  }
  // 02 — A layered application architecture assembles from its parts.
  {
   const g=addWorld(),levels=[];
   const specs=[[0,1.45,.08,cream],[0,.48,.03,orange],[0,-.49,-.02,blueMat],[0,-1.46,-.08,ink]];
   specs.forEach(([x,y,z,m],i)=>{const block=new THREE.Mesh(new THREE.BoxGeometry(1.75,.42,1.18),m);block.position.set(x,y-1.4,z);block.rotation.y=.12;g.add(block);levels.push(block)});
   const rails=new THREE.Group();for(let x of [-1.12,1.12]){const rail=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,3.6,10),gold);rail.position.set(x,0,0);rails.add(rail)}g.add(rails);
   g.userData={kind:2,levels,rails};
  }
  // 03 — Tools move around a shared centre.
  {
   const g=addWorld(),hub=new THREE.Mesh(new THREE.DodecahedronGeometry(.68,1),ink);g.add(hub);const satellites=[];
   const forms=[new THREE.BoxGeometry(.42,.42,.42),new THREE.SphereGeometry(.26,24,18),new THREE.ConeGeometry(.28,.55,5),new THREE.TorusGeometry(.25,.09,10,32),new THREE.OctahedronGeometry(.34)];
   const materials=[orange,cream,blueMat,gold,ink];
   forms.forEach((geo,i)=>{const m=new THREE.Mesh(geo,materials[i]);g.add(m);satellites.push(m)});
   g.userData={kind:3,hub,satellites};
  }
  // 04 — A human network: two sides connected by a shared bridge.
  {
   const g=addWorld(),people=[];
   for(let i=0;i<7;i++){const left=i<3,idx=left?i:i-3,x=left?-1.65:1.65,y=(idx-1)*1.12+(i===6?-.55:0);const node=new THREE.Mesh(new THREE.SphereGeometry(i===6?.22:.17,24,20),i===6?orange:cream);node.position.set(x,y,0);g.add(node);people.push(node)}
   const hub=new THREE.Mesh(new THREE.IcosahedronGeometry(.32,1),blueMat);g.add(hub);hub.position.set(0,0,.12);
   people.forEach((n,i)=>{const geo=new THREE.BufferGeometry().setFromPoints([n.position,hub.position]);g.add(new THREE.Line(geo,new THREE.LineBasicMaterial({color:0x73776c,transparent:true,opacity:.55})))});
   g.userData={kind:4,people,hub};
  }
  // 05 — The next chapter: a doorway built from the same pieces.
  {
   const g=addWorld(),portal=new THREE.Group();g.add(portal);
   const outer=new THREE.Mesh(new THREE.TorusGeometry(1.25,.09,18,100),orange);outer.scale.set(.78,1.35,1);portal.add(outer);
   const inner=new THREE.Mesh(new THREE.TorusGeometry(.9,.025,10,100),gold);inner.scale.set(.78,1.35,1);portal.add(inner);
   const floor=new THREE.Mesh(new THREE.CircleGeometry(1.45,80),new THREE.MeshBasicMaterial({color:0x3159c9,transparent:true,opacity:.09,side:THREE.DoubleSide}));floor.rotation.x=-Math.PI/2;floor.position.y=-1.82;portal.add(floor);
   const stars=new THREE.Points(new THREE.BufferGeometry().setFromPoints(Array.from({length:110},()=>new THREE.Vector3((Math.random()-.5)*5,(Math.random()-.5)*5,(Math.random()-.5)*2))),new THREE.PointsMaterial({color:0x555d68,size:.018}));g.add(stars);
   g.userData={kind:5,portal,outer,inner,stars};
  }
  let targetX=0,targetY=0,mouseX=0,mouseY=0,progress=0,smoothed=0,lastTime=0;
  canvas.addEventListener("pointermove",e=>{const r=canvas.getBoundingClientRect();targetX=((e.clientX-r.left)/r.width-.5)*.8;targetY=((e.clientY-r.top)/r.height-.5)*.65});
  canvas.addEventListener("pointerleave",()=>{targetX=0;targetY=0});
  const resize=()=>{const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()};
  const ro=new ResizeObserver(resize);ro.observe(canvas);resize();
  const camPositions=[new THREE.Vector3(0,0,7.6),new THREE.Vector3(.3,.1,7.8),new THREE.Vector3(0,.1,8.3),new THREE.Vector3(0,0,8.4),new THREE.Vector3(0,.1,8.1),new THREE.Vector3(0,0,8.6)];
  const camTargets=[new THREE.Vector3(0,0,0),new THREE.Vector3(0,0,0),new THREE.Vector3(0,0,0),new THREE.Vector3(0,0,0),new THREE.Vector3(0,0,0),new THREE.Vector3(0,0,0)];
  function animate(time){
   const dt=Math.min(.04,(time-lastTime)/1000||.016);lastTime=time;
   const p=scrollPosition;smoothed+=(p-smoothed)*Math.min(1,dt*4.2);
   const index=Math.min(5,Math.floor(smoothed)),blend=smoothed-index;
   const next=Math.min(5,index+1);
   mouseX+=(targetX-mouseX)*.035;mouseY+=(targetY-mouseY)*.035;
   const cp=camPositions[index].clone().lerp(camPositions[next],blend);camera.position.lerp(cp,Math.min(1,dt*2.8));camera.position.x+=mouseX*.22;camera.position.y+=mouseY*.18;camera.lookAt(0,0,0);
   worlds.forEach((g,i)=>{
    const distance=Math.abs(smoothed-i),opacity=THREE.MathUtils.clamp(1-distance/1.05,0,1);
    g.visible=opacity>.015;g.position.y+=((i-smoothed)*.08-g.position.y)*Math.min(1,dt*2.8);g.rotation.y+=(.05+mouseX*.18)*dt*(i%2?-.7:.7);
    g.traverse(o=>{if(o.material&&"opacity"in o.material){o.material.transparent=true;const base=o.material.userData.baseOpacity??o.material.opacity;o.material.userData.baseOpacity=base;o.material.opacity=base*opacity}});
    const u=g.userData;
    if(u.kind===0){u.core.rotation.x+=dt*.18;u.core.rotation.y+=dt*.24;u.ring1.rotation.z+=dt*.14;u.ring2.rotation.x-=dt*.1;u.points.rotation.y-=dt*.08}
    if(u.kind===1)u.nodes.forEach((n,j)=>{n.position.z=Math.sin(time*.0007+j)*.12});
    if(u.kind===2){u.levels.forEach((b,j)=>{const targetY=(1.45-j*.97);b.position.y+=(targetY-b.position.y)*.035;b.rotation.y=Math.sin(time*.0004+j)*.04});u.rails.rotation.y=Math.sin(time*.0003)*.08}
    if(u.kind===3){u.hub.rotation.x+=dt*.18;u.satellites.forEach((m,j)=>{const a=time*.00025+j*Math.PI*2/5;m.position.set(Math.cos(a)*1.65,Math.sin(a)*1.25,Math.sin(a*2)*.38);m.rotation.x+=dt*.3;m.rotation.y+=dt*.4})}
    if(u.kind===4){u.people.forEach((n,j)=>{n.position.z=Math.sin(time*.0006+j)*.12});u.hub.rotation.y+=dt*.28}
    if(u.kind===5){u.portal.rotation.y=Math.sin(time*.0004)*.13;u.outer.rotation.z=Math.sin(time*.0003)*.05;u.inner.rotation.z=-u.outer.rotation.z*.7;u.stars.rotation.z+=dt*.015}
   });
   rim.intensity=16+Math.sin(time*.001)*3;blue.intensity=14+Math.cos(time*.0008)*3;
   renderer.render(scene,camera);requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);
 }catch(error){console.warn("3D scene could not start:",error);document.getElementById("world-fallback").hidden=false}
}
startWorld();
