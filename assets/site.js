document.getElementById("year").textContent=new Date().getFullYear();

const menu=document.querySelector(".menu-toggle");
menu?.addEventListener("click",()=>{
  const open=menu.getAttribute("aria-expanded")==="true";
  menu.setAttribute("aria-expanded",String(!open));
  menu.setAttribute("aria-label",open?"Open navigation":"Close navigation");
  let nav=document.querySelector(".mobile-nav");
  if(!nav){
    nav=document.createElement("nav");
    nav.className="mobile-nav";
    nav.setAttribute("aria-label","Mobile navigation");
    nav.innerHTML='<a href="#home">Home</a><a href="#about">About</a><a href="#work">Work</a><a href="#skills">Skills</a><a href="#experience">Experience</a><a href="#contact">Contact</a>';
    document.querySelector(".site-header").append(nav);
  }
  nav.hidden=open;
});

document.addEventListener("click",event=>{
  if(event.target.closest(".mobile-nav a")){
    const nav=document.querySelector(".mobile-nav");
    if(nav)nav.hidden=true;
    menu?.setAttribute("aria-expanded","false");
    menu?.setAttribute("aria-label","Open navigation");
  }
});

const scene=document.querySelector(".scene");
const sceneChapter=document.getElementById("scene-chapter");
const sceneStatus=document.getElementById("scene-status");
const sections=[...document.querySelectorAll("[data-chapter]")];
const sceneLabels=[
  ["01 / INTRODUCTION","IDEAS TAKE FORM"],
  ["02 / ABOUT","CONNECTING THE PARTS"],
  ["03 / SELECTED WORK","SYSTEMS TAKE SHAPE"],
  ["04 / TOOLKIT","TOOLS IN ORBIT"],
  ["05 / EXPERIENCE","KNOWLEDGE IS SHARED"],
  ["06 / WHAT'S NEXT","A NEW CONNECTION"]
];

if("IntersectionObserver" in window && scene){
  const observer=new IntersectionObserver(entries=>{
    entries.forEach(entry=>{
      if(!entry.isIntersecting)return;
      const chapter=Number(entry.target.dataset.chapter);
      scene.dataset.chapter=String(chapter);
      sceneChapter.textContent=sceneLabels[chapter][0];
      sceneStatus.textContent=sceneLabels[chapter][1];
    });
  },{rootMargin:"-42% 0px -42% 0px",threshold:0});
  sections.forEach(section=>observer.observe(section));
}else if(scene){
  scene.dataset.chapter="0";
}
