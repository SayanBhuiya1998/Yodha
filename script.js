/* ============ Standalone storage (used when NOT running inside Claude) ============
   Orders, members, plans and settings are saved in this browser's localStorage.
   For real multi-device use, replace this with Firebase / Supabase / your own backend.
   Owner panel (demo): open index.html?admin=1                                    */
if(typeof claude==="undefined"){
  const KEY="yodha_db",ls=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return{}}},
  save=o=>{try{localStorage.setItem(KEY,JSON.stringify(o))}catch(e){}},subs=[],
  fire=()=>subs.forEach(f=>f());
  const snapDoc=p=>{const d=ls()[p];return{exists:d!==undefined,data:()=>d}};
  const snapCol=p=>({docs:Object.entries(ls()).filter(([k])=>k.startsWith(p+"/")&&k.split("/").length===p.split("/").length+1).map(([k,v])=>({id:k.split("/").pop(),data:()=>v}))});
  const db={
    doc:p=>({
      set:async d=>{const o=ls();o[p]=d;save(o);fire()},
      update:async d=>{const o=ls();o[p]={...(o[p]||{}),...d};save(o);fire()},
      delete:async()=>{const o=ls();delete o[p];save(o);fire()},
      onSnapshot:cb=>{const f=()=>cb(snapDoc(p));subs.push(f);f()}
    }),
    collection:p=>({onSnapshot:cb=>{const f=()=>cb(snapCol(p));subs.push(f);f()}})
  };
  window.claude={use:async n=>n==="db"?db:{canEdit:async()=>/[?&]admin=1/.test(location.search)}};
}

const $=s=>document.querySelector(s);
let sndOn=true,ac=null;
function beep(f=520,d=.12,t="sine",v=.08){if(!sndOn)return;try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();const o=ac.createOscillator(),g=ac.createGain();o.type=t;o.frequency.value=f;g.gain.value=v;g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+d);o.connect(g);g.connect(ac.destination);o.start();o.stop(ac.currentTime+d)}catch(e){}}
function toast(m){const t=$("#toast");t.textContent=m;t.classList.add("s");setTimeout(()=>t.classList.remove("s"),2600)}
$("#snd").onclick=e=>{sndOn=!sndOn;e.target.textContent=sndOn?"🔊":"🔇";beep(700)};
document.addEventListener("pointerdown",e=>{const r=document.createElement("span");r.className="rip";r.style.left=e.clientX+"px";r.style.top=e.clientY+"px";document.body.appendChild(r);setTimeout(()=>r.remove(),650);if(e.target.closest("button,a,.card"))beep(640,.08,"triangle")});
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)e.target.classList.add("in")}),{threshold:.12});
document.querySelectorAll(".rev").forEach(el=>io.observe(el));
document.querySelectorAll(".tilt").forEach(c=>{c.addEventListener("pointermove",e=>{const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;c.style.transform=`perspective(600px) rotateY(${x*14}deg) rotateX(${-y*14}deg)`});c.addEventListener("pointerleave",()=>c.style.transform="")});

/* 3D */
(function(){
if(!window.THREE)return;
const cv=$("#c"),R=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true});
R.setPixelRatio(Math.min(devicePixelRatio,2));
const S=new THREE.Scene(),C=new THREE.PerspectiveCamera(45,1,.1,100);C.position.set(0,.4,7);
S.add(new THREE.AmbientLight(0xffffff,.35));
const l1=new THREE.PointLight(0xff6a13,2.2,30);l1.position.set(4,3,5);S.add(l1);
const l2=new THREE.PointLight(0xffb27a,2,30);l2.position.set(-5,-2,4);S.add(l2);
const metal=new THREE.MeshStandardMaterial({color:0x2a2d33,metalness:.9,roughness:.25});
const lime=new THREE.MeshStandardMaterial({color:0xff6a13,metalness:.6,roughness:.3,emissive:0x7a2e00});
const G=new THREE.Group();
function cyl(r,h,m,x){const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,48),m);o.rotation.z=Math.PI/2;o.position.x=x;G.add(o)}
cyl(.13,5,new THREE.MeshStandardMaterial({color:0xaaaaaa,metalness:1,roughness:.2}),0);
[-1,1].forEach(s=>{cyl(1.05,.4,metal,s*1.5);cyl(.8,.3,metal,s*1.95);cyl(1.07,.06,lime,s*1.72);cyl(.3,.5,lime,s*2.3)});
S.add(G);G.scale.setScalar(.6);G.rotation.set(.3,0,.25);
const tx=new THREE.TextureLoader().load('images/figure.png');
function fp(col,sc,z){const m=new THREE.Mesh(new THREE.PlaneGeometry(5.2*sc,5.2*sc/1.208),new THREE.MeshBasicMaterial({map:tx,transparent:true,color:col,depthWrite:false}));m.position.z=z;return m}
const fig=new THREE.Group(),fb=fp(0xff6a13,1.07,-.15),ff=fp(0xffffff,1,0);fig.add(fb,ff);fig.position.set(0,1.3,-1.5);S.add(fig);let pulse=0;
const ring=new THREE.Mesh(new THREE.TorusGeometry(3.2,.02,16,120),new THREE.MeshBasicMaterial({color:0xff6a13}));S.add(ring);
let mx=0,my=0,vel=.006,drag=false,px=0;
addEventListener("pointermove",e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5;if(drag){vel=(e.clientX-px)*.004;px=e.clientX}});
cv.addEventListener("pointerdown",e=>{drag=true;px=e.clientX;vel=.15;pulse=.12;beep(180,.25,"sawtooth",.05)});
addEventListener("pointerup",()=>drag=false);
function rs(){const w=cv.clientWidth,h=cv.clientHeight;R.setSize(w,h,false);C.aspect=w/h;C.position.z=w<600?9.5:7;C.updateProjectionMatrix()}
addEventListener("resize",rs);rs();
(function a(){requestAnimationFrame(a);G.rotation.y+=vel;vel+=(.006-vel)*.03;G.position.y=Math.sin(Date.now()/700)*.1-1.35;pulse*=.92;fig.scale.setScalar(1+pulse);fig.rotation.y+=(mx*.5-fig.rotation.y)*.05;fig.rotation.x+=(-my*.25-fig.rotation.x)*.05;fig.position.y=1.3+Math.sin(Date.now()/900)*.08;fb.position.x=Math.sin(Date.now()/500)*.03;G.rotation.x+=(.3+my*.5-G.rotation.x)*.05;ring.rotation.x=1.2+mx;ring.rotation.z+=.004;R.render(S,C)})();
})();

/* Cafe */
const MENU=[["🥤","Protein Shake",180],["☕","Cold Coffee",120],["🥣","Oats Bowl",150],["🌯","Egg Wrap",140],["🍌","Banana Smoothie",130],["🍫","Energy Bar",90]];
const cart={};
function renderCart(){const ks=Object.keys(cart).filter(k=>cart[k]>0);let t=0;const L=$("#lines");L.textContent="";
if(!ks.length)L.textContent="Cart khali hai";
ks.forEach(k=>{const m=MENU[k];t+=m[2]*cart[k];const d=document.createElement("div");d.textContent=`${m[1]} × ${cart[k]} — ₹${m[2]*cart[k]}`;L.appendChild(d)});$("#tot").textContent=t}
MENU.forEach((m,i)=>{const c=document.createElement("div");c.className="card tilt";
c.innerHTML='<div class="ico"></div><div class="item"><div><h3></h3><span class="price"></span></div><div class="qty"><button>−</button><b>0</b><button>+</button></div></div>';
c.querySelector(".ico").textContent=m[0];c.querySelector("h3").textContent=m[1];c.querySelector(".price").textContent="₹"+m[2];
const [mi,pl]=c.querySelectorAll("button"),n=c.querySelector("b");
pl.onclick=()=>{cart[i]=(cart[i]||0)+1;n.textContent=cart[i];renderCart();beep(820,.1)};
mi.onclick=()=>{cart[i]=Math.max(0,(cart[i]||0)-1);n.textContent=cart[i];renderCart();beep(420,.1)};
$("#menu").appendChild(c)});

let db=null,user=null;
$("#go").onclick=async()=>{
const ks=Object.keys(cart).filter(k=>cart[k]>0),name=$("#nm").value.trim();
if(!ks.length)return toast("Pehle kuch add karo");
if(!name)return toast("Apna naam likho");
const o={name,pickup:$("#pk").value,status:"new",ts:Date.now(),items:ks.map(k=>`${MENU[k][1]} × ${cart[k]}`),total:+$("#tot").textContent};
try{if(db){await db.doc("orders/"+Date.now()+Math.random().toString(36).slice(2,6)).set(o)}else throw 0}
catch(e){toast("Demo mode: order save nahi hua (sign-in chahiye)");return}
beep(880,.15,"triangle");setTimeout(()=>beep(1175,.2,"triangle"),130);
toast("Order confirmed! Gym aake collect karo 💪");
for(const k in cart)cart[k]=0;document.querySelectorAll(".qty b").forEach(b=>b.textContent=0);renderCart();$("#nm").value=""};

/* Config, plans, contact, members */
const DEF=[{name:"Day Pass",price:150,was:"",months:0,days:1,tag:"Try us for a day",perks:"Full AC access|Cardio & strength for the day"},{name:"Monthly",price:1500,was:"Regular ₹2,000 + ₹1,500 adm. = ₹3,500",months:1,days:0,tag:"Admission free · Save ₹2,000",perks:"No lock-in period|Unlimited Cardio & Strength|Full AC access|Personalised diet plan"},{name:"Quarterly",price:2499,was:"Reg. ₹6,000 + ₹1,499 adm.",months:3,days:0,tag:"Save ₹5,000",perks:"Unlimited Cardio & Strength|Full AC access|Personalised diet plan"},{name:"Annual",price:9999,was:"Reg. ₹26,000 + ₹1,499 adm.",months:13,days:0,tag:"Best deal · Save ₹17,500",perks:"12 + 1 month free|Free T-shirt & shaker|Unlimited Cardio & Strength|Full AC access|Customised diet plan"}];
const DEFCFG={wa:"918876657049",addr:"Silchar Park Road, Assam",notice:"🔥 Pre-booking launch offer · Zero admission & registration fee · Limited slots only"};
let cfg={...DEFCFG},plans=DEF.slice(),fillS=()=>{},fillP=()=>{},fillM=()=>{};
function el(t,a={},x){const e=document.createElement(t);Object.assign(e,a);if(x!=null)e.textContent=x;return e}
function bt(c){c.addEventListener("pointermove",e=>{const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;c.style.transform=`perspective(600px) rotateY(${x*14}deg) rotateX(${-y*14}deg)`});c.addEventListener("pointerleave",()=>c.style.transform="")}
const today=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
function addD(d,n){const t=new Date(d+"T00:00:00Z");t.setUTCDate(t.getUTCDate()+n);return t.toISOString().slice(0,10)}
const pexp=(st,pl)=>pl&&pl.days>0?addD(st,pl.days-1):addM(st,pl?(pl.months||1):1);
function addM(d,m){const t=new Date(d+"T00:00:00Z");t.setUTCMonth(t.getUTCMonth()+m);return t.toISOString().slice(0,10)}
const dLeft=d=>Math.round((new Date(d+"T00:00:00Z")-new Date(today()+"T00:00:00Z"))/864e5);
function waLink(t,num){const n=(num||cfg.wa||"").replace(/\D/g,"");return n?"https://wa.me/"+n+"?text="+encodeURIComponent(t):""}
function showNotice(t){const n=$("#notice");n.textContent=t||"";n.style.display=t?"block":"none"}
function showQR(t,txt,cap){const b=$("#qb");b.textContent="";try{const q=qrcode(0,"M");q.addData(txt);q.make();b.innerHTML=q.createSvgTag({cellSize:6,margin:2,scalable:true})}catch(e){b.textContent="QR load nahi hua"}$("#qt").textContent=t;$("#qc").textContent=cap||"";$("#qm").style.display="flex";beep(700,.1)}
function renderPublic(){
showNotice(cfg.notice);
const g=$("#pg");g.textContent="";
plans.forEach(p=>{const c=el("div",{className:"card"});bt(c);
if(p.tag)c.append(el("span",{className:"tag"},p.tag));
c.append(el("h3",{style:"margin-top:10px"},p.name),el("div",{className:"price",style:"font-size:30px;margin:6px 0"},"₹"+Number(p.price).toLocaleString("en-IN")));
if(p.was)c.append(el("p",{style:"text-decoration:line-through;font-size:13px"},p.was));
c.append(el("p",{},p.days>0?p.days+(p.days>1?" days":" day"):p.months+(p.months>1?" months · just ₹"+Math.round(p.price/p.months)+"/month":" month")));
const ul=el("div",{style:"margin:10px 0 14px;font-size:14px"});(p.perks||"").split("|").filter(Boolean).forEach(x=>ul.append(el("div",{},"✓ "+x.trim())));c.append(ul);
const l=waLink("Hi, I want to join Yodha Fitness - "+p.name+" plan (₹"+p.price+")");
c.append(l?el("a",{className:"btn",href:l,target:"_blank",rel:"noopener"},"Join on WhatsApp"):el("button",{className:"btn",onclick:()=>toast("Contact details jald aa rahe hain")},"Join now"));
if(cfg.upi)c.append(el("button",{className:"btn g",style:"margin:10px 0 0",onclick:()=>showQR(p.name+" · ₹"+p.price,"upi://pay?pa="+encodeURIComponent(cfg.upi)+"&pn="+encodeURIComponent("Yodha Fitness")+"&am="+(+p.price)+"&cu=INR","Scan with any UPI app")},"Pay via UPI QR"));
g.appendChild(c)});
const k=$("#lk");k.textContent="";
const w=waLink("Hi Yodha Fitness, I have an enquiry");
if(w)k.append(el("a",{className:"btn",href:w,target:"_blank",rel:"noopener"},"💬 WhatsApp"));
const ig=(cfg.ig||"").trim().replace(/^@/,"").replace(/^https?:\/\/(www\.)?instagram\.com\//,"").replace(/[\/?].*$/,"");
if(ig)k.append(el("a",{className:"btn g",href:"https://instagram.com/"+encodeURIComponent(ig),target:"_blank",rel:"noopener"},"📸 Instagram"));
const dg=(cfg.wa||"").replace(/\D/g,"");if(dg)k.append(el("a",{className:"btn g",href:"tel:+"+dg},"📞 Call"));
if(w)k.append(el("button",{className:"btn g",onclick:()=>showQR("Chat with us",w,"Scan to message on WhatsApp")},"▦ WhatsApp QR"));
if(cfg.site)k.append(el("button",{className:"btn g",onclick:()=>showQR("Yodha Fitness website",cfg.site,"Scan to open our website")},"▦ Website QR"));
if(cfg.addr)$("#ad").textContent="📍 "+cfg.addr;
const f=$("#wa");f.style.display=w?"flex":"none";f.href=w||"#";
}
$("#eqs").onclick=()=>{const l=waLink("Hi, I'm "+($("#eqn").value.trim()||"a visitor")+". "+$("#eqm").value.trim());if(!l)return toast("WhatsApp number abhi set nahi hai");const a=el("a",{href:l,target:"_blank",rel:"noopener"});document.body.appendChild(a);a.click();a.remove();beep(880,.12,"triangle")};
renderPublic();

function adminInit(){
$("#adm").style.display="block";
const tabs=$("#tabs"),tp=$("#tp"),names=["Members","Plans","Settings","Orders"],pn={};
names.forEach(n=>{const b=el("button",{className:"tb"},n);b.onclick=()=>show(n);tabs.appendChild(b);pn[n]=el("div");tp.appendChild(pn[n])});
function show(n){names.forEach(m=>pn[m].style.display=m===n?"block":"none");[...tabs.children].forEach(b=>b.classList.toggle("on",b.textContent===n))}
/* Settings */
const S=pn.Settings,ins={};
[["notice","Announcement banner (e.g. Grand opening 5 Jan, 50% off)"],["wa","WhatsApp number with country code, e.g. 919876543210"],["ig","Instagram username"],["addr","Gym address"],["upi","UPI ID for payment QR, e.g. yodha@upi"],["site","Website link for the QR code (after you share this page)"]].forEach(([k,p])=>{ins[k]=el("input",{placeholder:p,maxLength:140});S.append(ins[k])});
const sv=el("button",{className:"btn"},"Save settings");
sv.onclick=async()=>{const o={};for(const k in ins)o[k]=ins[k].value.trim();try{await db.doc("site/config").set(o);toast("Saved ✓")}catch(e){toast("Save failed")}};S.append(sv);
fillS=()=>{for(const k in ins)if(document.activeElement!==ins[k])ins[k].value=cfg[k]||""};fillS();
/* Plans */
const P=pn.Plans,rows=el("div");let draft=[],dirty=false;
const draw=()=>{rows.textContent="";draft.forEach((p,i)=>{const r=el("div",{className:"ord"});
[["name","Plan name"],["price","Price ₹","number"],["was","Regular price text (shown struck)"],["months","Months (0 for day pass)","number"],["days","Days (only for day pass)","number"],["tag","Badge, e.g. Save ₹5,000"],["perks","Benefits separated by |"]].forEach(([k,ph,ty])=>{const x=el("input",{placeholder:ph,type:ty||"text",value:p[k]??""});x.oninput=()=>{dirty=true;p[k]=ty?+x.value:x.value};r.append(x)});
const d=el("button",{},"Remove");d.onclick=()=>{dirty=true;draft.splice(i,1);draw()};r.append(d);rows.append(r)})};
const ad=el("button",{className:"btn g",style:"margin:10px 8px 0 0"},"+ Add plan");ad.onclick=()=>{dirty=true;draft.push({name:"New plan",price:0,was:"",months:1,days:0,tag:"",perks:""});draw()};
const ps=el("button",{className:"btn",style:"margin-top:10px"},"Save plans");
ps.onclick=async()=>{try{await db.doc("site/plans").set({list:draft.map(p=>{const d=Math.max(0,+p.days||0),m=d>0?0:Math.max(1,+p.months||1);return{name:String(p.name||""),price:+p.price||0,was:String(p.was||""),months:m,days:d,tag:String(p.tag||""),perks:String(p.perks||"")}})});dirty=false;toast("Plans saved ✓")}catch(e){toast("Save failed")}};
P.append(rows,ad,ps);
fillP=()=>{if(!dirty){draft=plans.map(p=>({...p}));draw()}};fillP();
/* Members */
const M=pn.Members,F={name:el("input",{placeholder:"Member name",maxLength:60}),phone:el("input",{placeholder:"Phone with country code, e.g. 919876543210",type:"tel",maxLength:15}),plan:el("select"),start:el("input",{type:"date"}),expiry:el("input",{type:"date"}),paid:el("input",{type:"number",placeholder:"Amount paid ₹"}),notes:el("input",{placeholder:"Notes (goal, injury, trainer...)",maxLength:150})};
const lab=(t,x)=>{M.append(el("div",{className:"lab"},t),x)};
M.append(F.name,F.phone);lab("Plan",F.plan);lab("Start date",F.start);lab("Expiry date (leave empty = auto from plan)",F.expiry);M.append(F.paid,F.notes);
let editId=null;const ok=el("button",{className:"btn",style:"margin:10px 8px 0 0"},"Add member"),cl=el("button",{className:"btn g",style:"margin-top:10px"},"Clear");
function clear(){editId=null;ok.textContent="Add member";Object.values(F).forEach(x=>{if(x.tagName!=="SELECT")x.value=""})}
cl.onclick=clear;
ok.onclick=async()=>{if(!F.name.value.trim())return toast("Name likho");const pl=plans.find(p=>p.name===F.plan.value)||plans[0],st=F.start.value||today();
const o={name:F.name.value.trim(),phone:F.phone.value.trim(),plan:pl?pl.name:"",start:st,expiry:F.expiry.value||pexp(st,pl),paid:+F.paid.value||0,notes:F.notes.value.trim(),ts:Date.now()};
try{await db.doc("members/"+(editId||"m"+Date.now()+Math.random().toString(36).slice(2,5))).set(o);toast(editId?"Member updated ✓":"Member added ✓");beep(880,.12,"triangle");clear()}catch(e){toast("Save failed")}};
const q=el("input",{placeholder:"🔍 Search name or phone",style:"margin-top:18px"}),sm=el("div",{style:"color:var(--mu);font-size:13px"}),list=el("div");q.oninput=()=>fillM();
M.append(ok,cl,q,sm,list);
fillM=()=>{const cur=F.plan.value;F.plan.textContent="";plans.forEach(p=>F.plan.append(el("option",{value:p.name},p.name+" · ₹"+p.price)));if(cur)F.plan.value=cur;
list.textContent="";const s=q.value.toLowerCase();let a=0,e=0,x=0;
members.forEach(m=>{const d=dLeft(m.expiry);if(d<0)x++;else if(d<=7)e++;else a++});
sm.textContent=`Total ${members.length} · Active ${a} · Expiring in 7 days ${e} · Expired ${x}`;
members.filter(m=>((m.name||"")+(m.phone||"")).toLowerCase().includes(s)).sort((p,r)=>p.expiry>r.expiry?1:-1).forEach(m=>{
const d=dLeft(m.expiry),st=d<0?"Expired":d<=7?"Expiring in "+d+"d":"Active";
const r=el("div",{className:"ord"});
r.append(el("div",{},m.name+" · "+(m.phone||"no phone")),el("div",{style:"color:"+(d<0?"#ff5c5c":d<=7?"var(--ac)":"var(--mu)")},`${m.plan} · till ${m.expiry} · ${st}${m.paid?" · paid ₹"+m.paid:""}`));
if(m.notes)r.append(el("div",{style:"color:var(--mu)"},m.notes));
const eb=el("button",{},"Edit");eb.onclick=()=>{editId=m.id;ok.textContent="Update member";F.name.value=m.name||"";F.phone.value=m.phone||"";F.plan.value=m.plan;F.start.value=m.start||"";F.expiry.value=m.expiry||"";F.paid.value=m.paid||"";F.notes.value=m.notes||"";F.name.scrollIntoView({behavior:"smooth",block:"center"})};
const rb=el("button",{},"Renew");rb.onclick=async()=>{const pl=plans.find(p=>p.name===m.plan)||plans[0],base=m.expiry>today()?m.expiry:today();try{await db.doc("members/"+m.id).update({expiry:pexp(base,pl)});toast("Renewed ✓")}catch(e){toast("Failed")}};
r.append(eb,rb);
const wl=waLink(`Hi ${m.name}, your Yodha Fitness ${m.plan} plan ${d<0?"expired on":"expires on"} ${m.expiry}. Renew karne ke liye reply karo 💪`,m.phone);
if(wl)r.append(el("a",{href:wl,target:"_blank",rel:"noopener"},"WhatsApp reminder"));
const db2=el("button",{},"Delete");db2.onclick=async()=>{if(!db2.dataset.s){db2.dataset.s=1;db2.textContent="Sure?";setTimeout(()=>{delete db2.dataset.s;db2.textContent="Delete"},3000);return}try{await db.doc("members/"+m.id).delete()}catch(e){toast("Failed")}};
r.append(db2);list.append(r)})};fillM();
show("Members");
db.collection("members").onSnapshot(snap=>{members=snap.docs.map(d=>({id:d.id,...d.data()}));fillM()},()=>{});
/* Orders */
const O=pn.Orders;
db.collection("orders").onSnapshot(snap=>{O.textContent="";
const rs=snap.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>b.ts-a.ts);
if(!rs.length)O.textContent="Abhi koi order nahi";
if(rs.some(r=>r.status==="new"))beep(988,.2,"triangle");
rs.forEach(r=>{const d=el("div",{className:"ord"});
d.append(el("div",{},`${r.name} · ${r.pickup} · ₹${r.total} · [${r.status}]`),el("div",{style:"color:var(--mu)"},(r.items||[]).join(", ")));
["preparing","ready","picked up"].forEach(s=>{const b=el("button",{},s);b.onclick=()=>db.doc("orders/"+r.id).update({status:s});d.append(b)});O.append(d)})},()=>{});
}

let members=[];
(async()=>{
try{user=await claude.use("user");db=await claude.use("db")}catch(e){}
if(!db)return;
try{
db.doc("site/config").onSnapshot(s=>{if(s.exists){cfg={...DEFCFG,...s.data()};renderPublic();fillS()}},()=>{});
db.doc("site/plans").onSnapshot(s=>{if(s.exists&&s.data().list&&s.data().list.length){plans=s.data().list;renderPublic();fillP();fillM()}},()=>{});
}catch(e){}
let admin=false;try{admin=user?await user.canEdit():false}catch(e){}
if(admin)adminInit();
})();
