const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
document.getElementById("year").textContent=new Date().getFullYear();
const menu=document.querySelector(".menu-toggle");
menu?.addEventListener("click",()=>{
 const open=menu.getAttribute("aria-expanded")==="true";
 menu.setAttribute("aria-expanded",String(!open));
 menu.setAttribute("aria-label",open?"Open navigation":"Close navigation");
 let nav=document.querySelector(".mobile-nav");
 if(!nav){nav=document.createElement("nav");nav.className="mobile-nav";nav.setAttribute("aria-label","Mobile navigation");nav.innerHTML='<a href="#about">About</a><a href="#work">Selected work</a><a href="#experience">Experience</a><a href="#contact">Contact</a>';document.querySelector(".site-header").append(nav)}
 nav.hidden=open;
});
document.querySelectorAll(".mobile-nav a").forEach(a=>a.addEventListener("click",()=>{menu.setAttribute("aria-expanded","false");document.querySelector(".mobile-nav").hidden=true}));
const revealNodes=document.querySelectorAll(".reveal");
if("IntersectionObserver"in window&&!reduced){
 const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("is-visible");observer.unobserve(entry.target)}}),{threshold:.12,rootMargin:"0px 0px -35px 0px"});
 revealNodes.forEach(node=>observer.observe(node));
}else revealNodes.forEach(node=>node.classList.add("is-visible"));
const progress=document.getElementById("progress");
let scrollTick=false;
function updateScroll(){
 const max=document.documentElement.scrollHeight-window.innerHeight;
 progress.style.width=(max>0?window.scrollY/max*100:0)+"%";
 scrollTick=false;
}
window.addEventListener("scroll",()=>{if(!scrollTick){requestAnimationFrame(updateScroll);scrollTick=true}},{passive:true});
updateScroll();

const canvas=document.getElementById("hero-canvas");
if(canvas&&!reduced&&canvas.getContext){
 const ctx=canvas.getContext("2d",{alpha:true});
 let width=0,height=0,dpr=1,mouseX=0,mouseY=0,targetX=0,targetY=0,scrollFactor=0,frame=0;
 const TAU=Math.PI*2;
 function resize(){
  const rect=canvas.getBoundingClientRect();dpr=Math.min(window.devicePixelRatio||1,1.8);
  width=rect.width;height=rect.height;canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);
 }
 const resizeObserver=new ResizeObserver(resize);resizeObserver.observe(canvas);resize();
 canvas.addEventListener("pointermove",e=>{const r=canvas.getBoundingClientRect();targetX=((e.clientX-r.left)/r.width-.5)*.75;targetY=((e.clientY-r.top)/r.height-.5)*.65});
 canvas.addEventListener("pointerleave",()=>{targetX=0;targetY=0});
 window.addEventListener("scroll",()=>{const r=canvas.getBoundingClientRect();scrollFactor=Math.max(-.7,Math.min(.7,(r.top+height*.5-window.innerHeight*.5)/window.innerHeight))},{passive:true});
 function rotate(p,ax,ay,az){
  let y=p.y*Math.cos(ax)-p.z*Math.sin(ax),z=p.y*Math.sin(ax)+p.z*Math.cos(ax),x=p.x;
  let x2=x*Math.cos(ay)+z*Math.sin(ay),z2=-x*Math.sin(ay)+z*Math.cos(ay);
  let x3=x2*Math.cos(az)-y*Math.sin(az),y3=x2*Math.sin(az)+y*Math.cos(az);
  return{x:x3,y:y3,z:z2};
 }
 function project(p,cx,cy,scale){
  const focal=4.2,depth=focal/(focal-p.z);
  return{x:cx+p.x*scale*depth,y:cy+p.y*scale*depth,z:p.z,depth};
 }
 const rings=24,segments=88;
 function draw(){
  frame+=1;mouseX+=(targetX-mouseX)*.035;mouseY+=(targetY-mouseY)*.035;
  ctx.clearRect(0,0,width,height);
  const cx=width*.5,cy=height*.49,scale=Math.min(width,height)*.34;
  const ax=.42+mouseY*.8+scrollFactor*.18,ay=frame*.003+mouseX*.75,az=-.22;
  const paths=[];
  for(let i=0;i<rings;i++){
   const u=i/rings*TAU,ring=[];
   for(let j=0;j<=segments;j++){
    const v=j/segments*TAU;
    const radius=1.02+.27*Math.cos(3*u+2*v);
    const p={x:(radius+.19*Math.cos(v))*Math.cos(2*u),y:(radius+.19*Math.cos(v))*Math.sin(2*u),z:.3*Math.sin(v)+.27*Math.sin(3*u+2*v)};
    ring.push(project(rotate(p,ax,ay,az),cx,cy,scale));
   }
   paths.push(ring);
  }
  // Draw the woven form as two intersecting families of fine curves.
  for(let i=0;i<rings;i++){
   const pts=paths[i];ctx.beginPath();
   pts.forEach((p,j)=>j?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));
   const depth=pts.reduce((sum,p)=>sum+p.z,0)/pts.length;
   ctx.strokeStyle=depth>.05?"rgba(200,213,155,.56)":"rgba(200,213,155,.20)";
   ctx.lineWidth=depth>.05?1.15:.7;ctx.stroke();
  }
  for(let j=0;j<segments;j+=2){
   ctx.beginPath();
   for(let i=0;i<rings;i++){const p=paths[i][j];i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y)}
   const p=paths[Math.floor(rings*.5)][j];
   ctx.strokeStyle="rgba(200,213,155,"+(.11+Math.max(0,p.z)*.12)+")";ctx.lineWidth=.55;ctx.stroke();
  }
  // Small orbit markers give the object a sense of scale and depth.
  for(let k=0;k<3;k++){
   const a=frame*.004+k*TAU/3,rad=scale*(1.35+k*.1),x=cx+Math.cos(a)*rad*.55,y=cy+Math.sin(a)*rad*.2;
   ctx.beginPath();ctx.arc(x,y,2.1,0,TAU);ctx.fillStyle="rgba(200,213,155,.72)";ctx.fill();
  }
  if(width>0)requestAnimationFrame(draw);
 }
 const motionQuery=window.matchMedia("(prefers-reduced-motion: reduce)");
 if(!motionQuery.matches)requestAnimationFrame(draw);
}

document.addEventListener("click",event=>{
 const link=event.target.closest(".mobile-nav a");
 if(link){
  const nav=document.querySelector(".mobile-nav");
  if(nav)nav.hidden=true;
  menu?.setAttribute("aria-expanded","false");
  menu?.setAttribute("aria-label","Open navigation");
 }
});
