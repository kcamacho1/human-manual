"use strict";
const $ = id => document.getElementById(id);
const guides = window.HUMAN_GUIDES;
const el = (tag, cls, content) => {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (content !== undefined) node.textContent = content;
  return node;
};
const append = (parent, ...children) => { parent.append(...children); return parent; };
const link = (label, href, cls) => {
  const a = el("a", cls, label); a.href = href; return a;
};
let category = "All guides";
const categories = ["All guides", ...new Set(guides.map(g => g.category))];
for (const name of categories) {
  const button = el("button","filter",name);
  button.type = "button"; button.setAttribute("aria-pressed", String(name === category));
  button.addEventListener("click", () => {
    category = name;
    for (const b of $("filters").children) b.setAttribute("aria-pressed",String(b.textContent===name));
    renderCards();
  });
  $("filters").append(button);
}
function renderCards() {
  const query = $("guide-search").value.trim().toLowerCase();
  const list = guides.filter(g => (category==="All guides" || category===g.category) && JSON.stringify(g).toLowerCase().includes(query));
  $("guide-grid").replaceChildren();
  if (!list.length) { $("guide-grid").append(el("p","empty","No guides match your search. Try another word or filter.")); return; }
  for (const g of list) {
    const art = append(el("div","guide-art "+g.tone),el("span","art-shape"),el("span","art-shape"),el("span","art-symbol",g.icon));
    art.setAttribute("aria-hidden","true");
    const meta = append(el("div","card-meta"),el("span","",g.category),el("span","",g.readTime));
    const read = link("Read guide →","#guide/"+g.id,"guide-link");
    read.setAttribute("aria-label","Read "+g.title);
    const body = append(el("div","guide-body"),meta,el("h3","",g.title),el("p","",g.description),read);
    $("guide-grid").append(append(el("article","guide-card"),art,body));
  }
}
$("guide-search").addEventListener("input",renderCards); renderCards();
function steps(items) {
  const box=el("div","steps");
  items.forEach(([name, desc], i)=>box.append(append(el("div","step"),el("b","",String(i+1).padStart(2,"0")),append(el("div"),el("strong","",name),el("p","",desc)))));
  return box;
}
function iceberg() {
  const chips=el("div","emotion-chips");
  ["Hurt","Fear","Grief","Exhaustion","Disappointment","Frustration","Helplessness","Feeling disrespected"].forEach(c=>chips.append(el("span","",c)));
  return append(el("div","diagram"),el("h3","","The anger iceberg"),el("div","ice-top","Anger"),el("div","waterline","Possible underlying emotions"),append(el("div","ice-bottom"),chips),el("p","fine","Anger may coexist with other feelings; what is underneath varies from person to person."));
}
function control() {
  const inner=append(el("div","control-box control-inner"),el("strong","","Within my control — take action"),el("p","","My choices, habits, boundaries and responses."));
  const mid=append(el("div","control-box control-mid"),el("strong","","Within my influence — communicate"),el("p","","Relationships, workplace conditions, and my environment."),inner);
  const outer=append(el("div","control-box control-outer"),el("strong","","Outside my control — acknowledge"),el("p","","The past, other people's choices, and uncertainty."),mid);
  return append(el("div","diagram"),el("h3","","Focus on what you can control"),outer);
}
function dataTable(data) {
  const t=el("table","data-table"),head=el("thead"),body=el("tbody");
  const row=el("tr");
  data.headers.forEach(h=>{const cell=el("th","",h);cell.scope="col";row.append(cell)});
  head.append(row);
  data.rows.forEach(values=>body.append(append(el("tr"),...values.map(v=>el("td","",v)))));
  return append(t,head,body);
}
function showGuide(g) {
  const view=$("article-view"); view.replaceChildren();
  view.append(link("← Back to the library","#library","back"));
  const title=el("h1","",g.title);title.id="article-title";title.tabIndex=-1;
  view.append(append(el("div","article-top"),el("p","eyebrow",g.category+" · "+g.readTime),title,el("p","article-lead",g.intro)));
  const toc=el("nav","article-nav");toc.setAttribute("aria-label","In this guide");
  g.sections.forEach((s,i)=>{
    const a=link(s.title,"#guide/"+g.id+"/"+(i+1));
    toc.append(a);
  });
  view.append(toc);
  g.sections.forEach((s,i)=>{
    const sec=el("section","article-section");sec.id="section-"+(i+1);
    sec.append(el("h2","",s.title));
    if(s.subtitle)sec.append(el("p","eyebrow",s.subtitle));
    (s.paragraphs||[]).forEach(p=>sec.append(el("p","",p)));
    if(s.steps)sec.append(steps(s.steps));
    if(s.stop)sec.append(el("h3","","The STOP technique"),steps([
      ["Stop","Don't immediately react."],["Take a step back","Pause and breathe."],["Observe","Notice your thoughts, emotions, body sensations and surroundings."],["Proceed mindfully","Choose a response that aligns with your values."]
    ]));
    if(s.iceberg)sec.append(iceberg());
    if(s.control)sec.append(control());
    if(s.questions){const list=el("ul","questions");s.questions.forEach(q=>list.append(el("li","",q)));sec.append(el("h3","","Questions to ask yourself"),list)}
    if(s.table)sec.append(dataTable(s.table));
    if(s.callout)sec.append(el("aside","callout",s.callout));
    view.append(sec);
  });
  view.append(append(el("div","article-cta"),append(el("div"),el("h3","","Ready to practice?"),el("p","","Try the breathing exercise, check-in, or daily routine.")),link("Open the toolkit →","#tools","button")));
  view.append(el("p","fine","Educational information only. This is not a substitute for professional care."));
}
let currentGuide=null;
function route(){
  const hash=location.hash.slice(1);
  const parts=hash.split("/");
  const g=parts[0]==="guide" ? guides.find(item=>item.id===parts[1]) : null;
  if(g){
    $("home-view").hidden=true;$("article-view").hidden=false;
    if(currentGuide!==g.id){showGuide(g);currentGuide=g.id;$("article-title").focus({preventScroll:true})}
    document.title=g.title+" — The Human Manual";
    requestAnimationFrame(()=>{
      const target=parts[2] && /^\d+$/.test(parts[2]) ? $("section-"+parts[2]):null;
      if(target)target.scrollIntoView();else window.scrollTo(0,0);
    });
  }else{
    const wasArticle=currentGuide!==null;currentGuide=null;
    $("article-view").hidden=true;$("home-view").hidden=false;
    document.title="The Human Manual — A guide to being human";
    const safeHash=["home","library","tools","reset","about","main"].includes(hash)?hash:"home";
    requestAnimationFrame(()=>{if(safeHash==="home")window.scrollTo(0,0);else if($(safeHash))$(safeHash).scrollIntoView();if(wasArticle&&safeHash==="library")$("guide-search").focus({preventScroll:true})});
  }
}
window.addEventListener("hashchange",route);route();
// Breathing timer uses elapsed time rather than counting intervals.
let timer=null,startTime=0,lastPhase="";
function resetBreathing(message="Ready?"){
  clearInterval(timer);timer=null;lastPhase="";
  $("breath-ring").className="breath-ring";
  $("breath-phase").textContent=message;$("breath-count").textContent="60s";
  $("breath-progress").value=0;$("elapsed").textContent="0 / 60s";
  $("breath-button").textContent="Start breathing";
}
function tick(){
  const sec=Math.min(60,(performance.now()-startTime)/1000);
  $("breath-progress").value=sec;$("elapsed").textContent=Math.floor(sec)+" / 60s";
  if(sec>=60){
    clearInterval(timer);timer=null;$("breath-ring").className="breath-ring";
    $("breath-phase").textContent="Well done";$("breath-count").textContent="Complete";
    $("breath-button").textContent="Breathe again";return;
  }
  const cycle=sec%10,phase=cycle<4?"inhale":"exhale";
  if(lastPhase!==phase){lastPhase=phase;$("breath-ring").className="breath-ring "+phase;$("breath-phase").textContent=phase==="inhale"?"Breathe in":"Breathe out"}
  $("breath-count").textContent=Math.ceil((phase==="inhale"?4:10)-cycle)+"s";
}
$("breath-button").addEventListener("click",()=>{
  if(timer!==null){resetBreathing("Paused");return}
  startTime=performance.now();lastPhase="";$("breath-button").textContent="Stop exercise";timer=setInterval(tick,100);tick();
});
const intensity=$("intensity");
function updateIntensity(){
  const level=Number(intensity.value);
  $("score").textContent=level;
  let name,title,items,style;
  if(level>=8){name="High intensity";style="high";title="Prioritize regulation.";items=["Step away from conflict if safe.","Avoid impulsive decisions.","Breathe gently, ground yourself, or seek support."]}
  else if(level>=5){name="Elevated";style="mid";title="Pause and process.";items=["Identify your trigger.","Take a short break or walk.","Consider what you need before responding."]}
  else{name="Manageable";style="low";title="Reflect and respond.";items=["Communicate your needs.","Set appropriate boundaries.","Choose one constructive next step."]}
  $("state").textContent=name;$("state").dataset.level=style;
  const list=el("ul");items.forEach(x=>list.append(el("li","",x)));
  $("advice").replaceChildren(el("strong","",title),list);
}
intensity.addEventListener("input",updateIntensity);updateIntensity();
// The checklist is the only user data stored, and stays on this browser.
const routine=[
  ["Morning","Identify what you can control today."],["During work","Pause and release physical tension."],
  ["After work","Walk, exercise or decompress."],["Evening","Reflect on your emotions and needs."],["Before bed","Practice gratitude or relaxation."]
];
const storageKey="human-manual-routine-v1";
const localDay=()=>{const d=new Date();return [d.getFullYear(),d.getMonth()+1,d.getDate()].join("-")};
let day=localDay(),checks=routine.map(()=>false),storageAvailable=true;
try{const saved=JSON.parse(localStorage.getItem(storageKey)||"null");if(saved&&saved.day===day&&Array.isArray(saved.checks)&&saved.checks.length===routine.length)checks=saved.checks.map(Boolean)}catch{storageAvailable=false}
function saveRoutine(){
  try{localStorage.setItem(storageKey,JSON.stringify({day,checks}))}catch{storageAvailable=false}
  if(!storageAvailable)$("storage-note").textContent="Checklist is available for this session only.";
}
const checkboxes=[];
routine.forEach(([title,desc],i)=>{
 const input=el("input");input.type="checkbox";input.checked=checks[i];
 input.addEventListener("change",()=>{if(day!==localDay()){day=localDay();checks.fill(false)}checks[i]=input.checked;renderRoutine();saveRoutine()});
 checkboxes.push(input);
 $("routine-list").append(append(el("label","routine-item"),input,append(el("span"),el("strong","",title),el("span","",desc))));
});
function renderRoutine(){const done=checks.filter(Boolean).length;$("routine-count").textContent=done+" / "+routine.length;$("routine-progress").value=done;checkboxes.forEach((c,i)=>c.checked=checks[i]);}
if(!storageAvailable)$("storage-note").textContent="Checklist is available for this session only.";
renderRoutine();
$("routine-reset").addEventListener("click",()=>{day=localDay();checks.fill(false);renderRoutine();saveRoutine()});
window.addEventListener("focus",()=>{if(day!==localDay()){day=localDay();checks.fill(false);renderRoutine();saveRoutine()}});
$("copy-journal").addEventListener("click",async()=>{
  const value=$("journal").value;
  if(!value.trim()){$("journal-status").textContent="Write a reflection first.";return}
  try{await navigator.clipboard.writeText(value);$("journal-status").textContent="Reflection copied."}
  catch{$("journal").focus();$("journal").select();$("journal-status").textContent="Select Copy in your browser or use Ctrl/Cmd+C."}
});
$("clear-journal").addEventListener("click",()=>{$("journal").value="";$("journal-status").textContent="Reflection cleared."; $("journal").focus()});
