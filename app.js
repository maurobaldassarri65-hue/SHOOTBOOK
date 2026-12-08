const TGT={
  p25:{n:"Pistola 25m / C10",defD:25,bk:200,t10:50,st:25,xm:25,gm:2,vw:360,cal:5.6,minR:4},
  c10:{n:"Carabina 10m ISSF",defD:10,bk:30.5,t10:0.5,st:2.5,xm:0.5,gm:1,vw:48,cal:4.5,minR:1},
  p10:{n:"Pistola 10m ISSF",defD:10,bk:59.5,t10:11.5,st:8,xm:5,gm:2,vw:165,cal:4.5,minR:1},
  c50:{n:"Carabina 50m ISSF",defD:50,bk:112.4,t10:10.4,st:8,xm:5,gm:1,vw:165,cal:5.6,minR:1}
};
let tKey="p25",dec=false,pan=false,zm=1,px=0,py=0,shots=new Array();
let arch=JSON.parse(localStorage.getItem("db_a")||"[]");
let prof=JSON.parse(localStorage.getItem("db_p")||"{}");
let dope=JSON.parse(localStorage.getItem("db_d")||"{}");
function getD(){return parseFloat(document.getElementById("tDist").value)||25;}
function moaMm(d){return d*0.290888;}
function tab(k){
  document.querySelectorAll(".pg").forEach(e=>e.classList.remove("act"));
  document.querySelectorAll(".nav button").forEach(e=>e.classList.remove("act"));
  document.getElementById("pg-"+k).classList.add("act");
  document.getElementById("n"+k).classList.add("act");
  if(k==="a")rArch();
}
function chgTgt(){
  tKey=document.getElementById("tType").value;
  document.getElementById("tDist").value=TGT[tKey].defD;
  zRst();upd();
}
function togDec(){
  dec=!dec;
  const b=document.getElementById("bDec");
  b.textContent=dec?"Decimali":"Interi";
  b.classList.toggle("act",dec);
  upd();
}
function togPan(){
  pan=!pan;
  const b=document.getElementById("bPan");
  b.textContent=pan?"Sposta":"Colpo";
  b.classList.toggle("wrn",pan);
}
function zChg(v){
  zm=Math.min(6,Math.max(1,+(zm+v).toFixed(1)));
  if(zm===1){px=0;py=0;}
  document.getElementById("zL").textContent=zm.toFixed(1)+"x";
  drw(document.getElementById("cv"),tKey,getD(),shots,zm,px,py);
}
function zRst(){
  zm=1;px=0;py=0;
  document.getElementById("zL").textContent="1.0x";
  drw(document.getElementById("cv"),tKey,getD(),shots,1,0,0);
}
function scr(s,tk,uDec){
  const sp=TGT[tk]||TGT.p25,rc=Math.hypot(s.x,s.y);
  const re=Math.max(0,rc-sp.cal/2),r10=sp.t10/2,sr=sp.st/2,ix=re<=sp.xm/2;
  if(!uDec){
    if(re<=r10)return{v:10,t:ix?"10X":"10",x:ix};
    const rg=Math.max(0,10-Math.ceil((re-r10)/sr));
    return{v:rg,t:""+rg,x:false};
  }
  if(re<=r10){
    const raw=10.9-Math.floor((re/r10)*9.99)*0.1;
    const v=Math.max(10,Math.min(10.9,+raw.toFixed(1)));
    return{v,t:v.toFixed(1)+(ix?"*":""),x:ix};
  }
  const rw=10-((re-r10)/sr);
  if(rw<1)return{v:0,t:"0.0",x:false};
  const v=+(Math.floor(rw*10)/10).toFixed(1);
  return{v,t:v.toFixed(1),x:false};
}
function drw(c,tk,d,sh,z=1,ox=0,oy=0){
  const ctx=c.getContext("2d"),W=c.width,sp=TGT[tk]||TGT.p25;
  ctx.fillStyle="#f8fafc";ctx.fillRect(0,0,W,W);
  ctx.save();ctx.translate(W/2+ox,W/2+oy);ctx.scale(z,z);
  const ppm=(W*0.92)/sp.vw,r10=sp.t10/2,sr=sp.st/2,rb=sp.bk/2;
  for(let r=sp.minR;r<=10;r++){
    const rm=r10+(10-r)*sr;
    ctx.beginPath();ctx.arc(0,0,rm*ppm,0,Math.PI*2);
    ctx.fillStyle=rm<=rb+0.05?"#111827":"#f8fafc";ctx.fill();
    ctx.strokeStyle=rm<=rb+0.05?"#f8fafc":"#1e293b";ctx.lineWidth=1.3/z;ctx.stroke();
    if(r<10 && sr*ppm>12){
      ctx.fillStyle=rm<=rb+0.05?"#f8fafc":"#1e293b";
      ctx.font="bold "+Math.max(8,10/z)+"px sans-serif";
      ctx.textAlign="center";ctx.textBaseline="middle";
      const pos=(rm-sr/2)*ppm;
      ctx.fillText(""+r,pos,0);ctx.fillText(""+r,-pos,0);
    }
  }
  if(sp.xm>0.6){
    ctx.beginPath();ctx.arc(0,0,(sp.xm/2)*ppm,0,Math.PI*2);
    ctx.strokeStyle="#38bdf8";ctx.lineWidth=1.2/z;ctx.stroke();
  }
  const gs=sp.gm*moaMm(d)*ppm;
  ctx.strokeStyle="rgba(56,189,248,0.35)";ctx.lineWidth=1/z;
  for(let g=-12;g<=12;g++){
    ctx.beginPath();ctx.moveTo(g*gs,-W);ctx.lineTo(g*gs,W);ctx.stroke();
    ctx.beginPath();ctx.moveTo(-W,g*gs);ctx.lineTo(W,g*gs);ctx.stroke();
  }
  const hr=(sp.cal/2)*ppm;
  sh.forEach((s,i)=>{
    const x=s.x*ppm,y=s.y*ppm;
    ctx.beginPath();ctx.arc(x,y,Math.max(hr,7/z),0,Math.PI*2);
    ctx.fillStyle=i===sh.length-1?"#ef4444":"#10b981";ctx.fill();
    ctx.strokeStyle="#fff";ctx.lineWidth=1.4/z;ctx.stroke();
    ctx.fillStyle="#fff";ctx.font="bold "+Math.max(9,10/z)+"px sans-serif";
    ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(""+(i+1),x,y);
  });
  ctx.restore();
}
function upd(){
  const d=getD();
  drw(document.getElementById("cv"),tKey,d,shots,zm,px,py);
  const st=parseFloat(document.getElementById("cVal").value);
  let tot=0,xc=0;
  const sb=document.getElementById("serBox");sb.innerHTML="";
  for(let s=0;s<10;s++){
    let ss=0,h="";
    for(let i=0;i<5;i++){
      const idx=s*5+i;
      if(idx<shots.length){
        const r=scr(shots.at(idx),tKey,dec);tot+=r.v;ss+=r.v;if(r.x)xc++;
        h+='<div style="display:flex;justify-content:space-between"><span>#'+(idx+1)+'</span><span style="color:'+(r.x?'#10b981':'#fff')+'">'+r.t+'</span></div>';
      }else{
        h+='<div style="display:flex;justify-content:space-between;color:#475569"><span>#'+(idx+1)+'</span><span>-</span></div>';
      }
    }
    sb.innerHTML+='<div class="scard"><div style="display:flex;justify-content:space-between;color:#38bdf8;font-weight:700;border-bottom:1px solid #334155;margin-bottom:3px"><span>S'+(s+1)+'</span><span>'+(dec?ss.toFixed(1):ss)+'</span></div>'+h+'</div>';
  }
  document.getElementById("sTot").textContent=(dec?tot.toFixed(1):tot)+"/"+(dec?"545.0":"500");
  document.getElementById("sCnt").textContent=shots.length;
  document.getElementById("sX").textContent=xc;
  let mm=0;
  for(let i=0;i<shots.length;i++)
    for(let j=i+1;j<shots.length;j++)
      mm=Math.max(mm,Math.hypot(shots.at(i).x-shots.at(j).x,shots.at(i).y-shots.at(j).y));
  const om=moaMm(d);
  document.getElementById("sGrp").textContent=(mm/om).toFixed(2);
  if(shots.length){
    const mx=shots.reduce((a,b)=>a+b.x,0)/shots.length;
    const my=shots.reduce((a,b)=>a+b.y,0)/shots.length;
    const up=Math.round((my/om)/st),rt=Math.round((-mx/om)/st);
    document.getElementById("sClk").textContent=(up>=0?"+"+up:up)+"/"+(rt>=0?"+"+rt:rt);
    document.getElementById("mpi").textContent="MPI ("+d+"m): "+Math.abs(up)+" "+(up>=0?"ALZO":"BASSO")+", "+Math.abs(rt)+" "+(rt>=0?"DX":"SX");
  }else document.getElementById("sClk").textContent="0 / 0";
}
(function(){
  const c=document.getElementById("cv");
  let dr=false,mv=false,sx=0,sy=0;
  c.addEventListener("pointerdown",e=>{dr=true;mv=false;sx=e.clientX;sy=e.clientY;});
  c.addEventListener("pointermove",e=>{
    if(!dr)return;
    const dx=e.clientX-sx,dy=e.clientY-sy;
    if(Math.hypot(dx,dy)>6)mv=true;
    if(mv&&(pan||zm>1)){px+=dx;py+=dy;sx=e.clientX;sy=e.clientY;drw(c,tKey,getD(),shots,zm,px,py);}
  });
  c.addEventListener("pointerup",e=>{
    if(!dr)return;dr=false;if(mv||pan)return;
    if(shots.length>=50){alert("Max 50 colpi");return;}
    const r=c.getBoundingClientRect();
    const cx=(e.clientX-r.left)*(c.width/r.width),cy=(e.clientY-r.top)*(c.height/r.height);
    const ppm=(c.width*0.92)/TGT[tKey].vw;
    shots.push({x:+(((cx-c.width/2-px)/zm)/ppm).toFixed(2),y:+(((cy-c.height/2-py)/zm)/ppm).toFixed(2)});
    upd();
  });
})();
function undo(){shots.pop();upd();}
function clr(){if(confirm("Azzerare?")){shots=new Array();upd();}}
function curS(){return{id:Date.now(),dt:new Date().toLocaleString("it-IT"),tk:tKey,d:getD(),dec,tot:document.getElementById("sTot").textContent,xc:document.getElementById("sX").textContent,grp:document.getElementById("sGrp").textContent,ammo:document.getElementById("sAmmo").value,note:document.getElementById("sNote").value,shots:Array.from(shots)};}
function saveS(){if(!shots.length)return;arch.unshift(curS());localStorage.setItem("db_a",JSON.stringify(arch));addR(shots.length,true);alert("Sessione salvata!");}
function dl(fn,cnt,b64=false){
  if(window.AndroidBridge){
    if(b64&&window.AndroidBridge.saveBase64File){window.AndroidBridge.saveBase64File(fn,cnt);return;}
    if(!b64&&window.AndroidBridge.saveFile){window.AndroidBridge.saveFile(fn,cnt);return;}
  }
  const a=document.createElement("a");
  a.href=b64?cnt:URL.createObjectURL(new Blob(new Array(cnt),{type:"text/plain"}));
  a.download=fn;a.click();
}
function expJ(s){dl("Sessione_"+s.d+"m_"+s.id+".json",JSON.stringify(s,null,2));}
function expC(s){
  let csv="Colpo;Serie;X_mm;Y_mm;Punti\n";
  s.shots.forEach((x,i)=>{const r=scr(x,s.tk||"p25",s.dec);csv+=(i+1)+";S"+(Math.floor(i/5)+1)+";"+x.x+";"+x.y+";"+r.v+"\n";});
  dl("Sessione_"+s.d+"m_"+s.id+".csv",csv);
}
function expP(s){
  const o=document.createElement("canvas");o.width=800;o.height=950;
  const ctx=o.getContext("2d");ctx.fillStyle="#fff";ctx.fillRect(0,0,800,950);
  const sp=TGT[s.tk||"p25"];
  ctx.fillStyle="#0f172a";ctx.font="bold 22px sans-serif";ctx.fillText("DATABOOK MOA - "+sp.n+" ("+s.d+"m)",24,38);
  ctx.font="15px sans-serif";ctx.fillText("Data: "+s.dt+" | Tot: "+s.tot+" | X: "+s.xc+" | Rosata: "+s.grp,24,66);
  const t=document.createElement("canvas");t.width=720;t.height=720;drw(t,s.tk||"p25",s.d,s.shots,1,0,0);ctx.drawImage(t,40,90);
  dl("Scheda_"+s.d+"m_"+s.id+".png",o.toDataURL("image/png"),true);
}
let pImg=null,pH=new Array();
function openCam(){document.getElementById("camMod").classList.add("open");}
function closeCam(){document.getElementById("camMod").classList.remove("open");}
function ldPic(e){
  const f=e.target.files.item(0);if(!f)return;
  const r=new FileReader();
  r.onload=ev=>{const im=new Image();im.onload=()=>{pImg=im;pH=new Array();document.getElementById("camCtl").style.display="block";drPic();};im.src=ev.target.result;};
  r.readAsDataURL(f);
}
function drPic(){
  const c=document.getElementById("pcv"),ctx=c.getContext("2d"),W=c.width;
  ctx.fillStyle="#000";ctx.fillRect(0,0,W,W);
  if(pImg){const sc=Math.min(W/pImg.width,W/pImg.height),w=pImg.width*sc,h=pImg.height*sc;ctx.drawImage(pImg,(W-w)/2,(W-h)/2,w,h);}
  const cx=document.getElementById("rx").value/100*W,cy=document.getElementById("ry").value/100*W,rr=document.getElementById("rr").value/100*W;
  ctx.strokeStyle="#facc15";ctx.lineWidth=3;ctx.beginPath();ctx.arc(cx,cy,rr,0,Math.PI*2);ctx.stroke();
  ctx.beginPath();ctx.moveTo(cx-15,cy);ctx.lineTo(cx+15,cy);ctx.moveTo(cx,cy-15);ctx.lineTo(cx,cy+15);ctx.stroke();
  pH.forEach((p,i)=>{
    const x=p.nx*W,y=p.ny*W;
    ctx.beginPath();ctx.arc(x,y,9,0,Math.PI*2);ctx.fillStyle="#10b981";ctx.fill();
    ctx.strokeStyle="#fff";ctx.lineWidth=1.5;ctx.stroke();
    ctx.fillStyle="#fff";ctx.font="bold 10px sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(""+(i+1),x,y);
  });
  document.getElementById("pCnt").textContent=pH.length;
}
document.getElementById("pcv").addEventListener("click",e=>{
  const c=e.target,r=c.getBoundingClientRect(),nx=(e.clientX-r.left)/r.width,ny=(e.clientY-r.top)/r.height;
  const ix=pH.findIndex(p=>Math.hypot(p.nx-nx,p.ny-ny)<0.03);
  if(ix>=0)pH.splice(ix,1);else if(pH.length<50)pH.push({nx,ny});
  drPic();
});
function detPic(){
  if(!pImg)return;
  const c=document.getElementById("pcv"),ctx=c.getContext("2d"),W=c.width;
  ctx.fillStyle="#000";ctx.fillRect(0,0,W,W);
  const sc=Math.min(W/pImg.width,W/pImg.height),w=pImg.width*sc,h=pImg.height*sc;
  ctx.drawImage(pImg,(W-w)/2,(W-h)/2,w,h);
  const id=ctx.getImageData(0,0,W,W).data;
  const cx=document.getElementById("rx").value/100*W,cy=document.getElementById("ry").value/100*W,rb=document.getElementById("rr").value/100*W;
  const th=+document.getElementById("rth").value;
  let sumB=0,cntB=0,sumW=0,cntW=0;
  for(let y=Math.max(4,Math.floor(cy-rb*1.4));y<Math.min(W-4,Math.ceil(cy+rb*1.4));y+=4)
    for(let x=Math.max(4,Math.floor(cx-rb*1.4));x<Math.min(W-4,Math.ceil(cx+rb*1.4));x+=4){
      const dc=Math.hypot(x-cx,y-cy),p=(y*W+x)*4,lum=0.3*id.at(p)+0.59*id.at(p+1)+0.11*id.at(p+2);
      if(dc<rb*0.85){sumB+=lum;cntB++;}else if(dc>rb*1.08&&dc<rb*1.4){sumW+=lum;cntW++;}
    }
  const avgB=cntB?sumB/cntB:45,avgW=cntW?sumW/cntW:210;
  const vis=new Uint8Array(W*W),fd=new Array(),mr=rb*1.45;
  const dirs=new Array(new Array(2,0),new Array(-2,0),new Array(0,2),new Array(0,-2));
  for(let y=Math.max(4,Math.floor(cy-mr));y<Math.min(W-4,Math.ceil(cy+mr));y+=2)
    for(let x=Math.max(4,Math.floor(cx-mr));x<Math.min(W-4,Math.ceil(cx+mr));x+=2){
      const i=y*W+x;if(vis.at(i))continue;
      const dc=Math.hypot(x-cx,y-cy);if(dc>mr||Math.abs(dc-rb)<3)continue;
      const p=i*4,lum=0.3*id.at(p)+0.59*id.at(p+1)+0.11*id.at(p+2);
      const inB=dc<rb*0.95;
      const hit=inB?(lum>avgB+th*0.65):(lum<avgW-th*0.85);
      if(hit){
        let sx=0,sy=0,cn=0,st=new Array(new Array(x,y));vis[i]=1;
        while(st.length&&cn<350){
          const pt=st.pop(),qx=pt.at(0),qy=pt.at(1);sx+=qx;sy+=qy;cn++;
          for(let k=0;k<4;k++){
            const nx=qx+dirs.at(k).at(0),ny=qy+dirs.at(k).at(1);
            if(nx<2||ny<2||nx>=W-2||ny>=W-2)continue;
            const ni=ny*W+nx;if(vis.at(ni))continue;
            const np=ni*4,nl=0.3*id.at(np)+0.59*id.at(np+1)+0.11*id.at(np+2);
            if(inB?(nl>avgB+th*0.65):(nl<avgW-th*0.85)){vis[ni]=1;st.push(new Array(nx,ny));}
          }
        }
        if(cn>=4&&cn<=250)fd.push({nx:(sx/cn)/W,ny:(sy/cn)/W});
      }
    }
  pH=fd.slice(0,50);drPic();
  if(!pH.length)alert("Nessun foro automatico trovato: regola Contrasto/Cerchio giallo oppure tocca direttamente i fori sulla foto.");
}
function appPic(){
  const cx=document.getElementById("rx").value/100,cy=document.getElementById("ry").value/100,rb=document.getElementById("rr").value/100,rm=TGT[tKey].bk/2;
  pH.forEach(p=>{if(shots.length<50)shots.push({x:+(((p.nx-cx)/rb)*rm).toFixed(2),y:+(((p.ny-cy)/rb)*rm).toFixed(2)});});
  closeCam();upd();
}
function cTool(){
  const d=+document.getElementById("cD").value||25,m=+document.getElementById("cM").value||0,s=+document.getElementById("cS").value||0.25,om=moaMm(d),moa=m/om;
  document.getElementById("cOut").textContent="1 MOA = "+om.toFixed(2)+" mm -> "+moa.toFixed(2)+" MOA ("+Math.round(moa/s)+" click)";
}
function rDope(){
  const tb=document.getElementById("dBody");tb.innerHTML="";
  new Array(10,15,20,25,30,35,40,45,50).forEach(d=>{
    const r=dope[d]||{m:"",c:"",w:"",n:""};
    const tr=document.createElement("tr");
    tr.innerHTML="<td><b>"+d+"m</b></td><td><input data-d='"+d+"' data-k='m' value='"+r.m+"'></td><td><input data-d='"+d+"' data-k='c' value='"+r.c+"'></td><td><input data-d='"+d+"' data-k='w' value='"+r.w+"'></td><td><input data-d='"+d+"' data-k='n' value='"+r.n+"'></td>";
    tb.appendChild(tr);
  });
}
function svDope(){
  const o={};
  document.querySelectorAll("#dBody input").forEach(i=>{if(!o[i.dataset.d])o[i.dataset.d]={};o[i.dataset.d][i.dataset.k]=i.value;});
  dope=o;localStorage.setItem("db_d",JSON.stringify(o));alert("DOPE salvato!");
}
function ldProf(){
  document.getElementById("pN").value=prof.n||"";document.getElementById("pC").value=prof.c||"";
  document.getElementById("pG").value=prof.g||"";document.getElementById("pO").value=prof.o||"";
  document.getElementById("rCnt").textContent=prof.r||0;
  document.getElementById("clnL").textContent="Pulizia: "+(prof.cln||"-");
  if(prof.n)document.getElementById("hSub").textContent=prof.n+(prof.c?" - "+prof.c:"");
}
function svProf(){
  prof={...prof,n:document.getElementById("pN").value,c:document.getElementById("pC").value,g:document.getElementById("pG").value,o:document.getElementById("pO").value};
  localStorage.setItem("db_p",JSON.stringify(prof));ldProf();alert("Salvato!");
}
function addR(n,sil=false){prof.r=(prof.r||0)+n;localStorage.setItem("db_p",JSON.stringify(prof));document.getElementById("rCnt").textContent=prof.r;if(!sil)alert("+"+n+" colpi");}
function rstCln(){prof.cln=new Date().toLocaleDateString("it-IT")+" ("+(prof.r||0)+" colpi)";localStorage.setItem("db_p",JSON.stringify(prof));ldProf();}
function rArch(){
  const l=document.getElementById("aList");
  if(!arch.length){l.textContent="Archivio vuoto.";return;}
  l.innerHTML="";
  arch.forEach((s,i)=>{
    const sp=TGT[s.tk||"p25"];
    const div=document.createElement("div");
    div.style.cssText="background:#0f172a;border:1px solid #334155;border-radius:8px;padding:8px;margin-bottom:8px";
    div.innerHTML="<div class='row' style='justify-content:space-between'><strong>"+sp.n+" ("+s.d+"m) - "+s.tot+"</strong><span style='font-size:11px;color:#94a3b8'>"+s.dt+"</span></div><div class='row' style='margin-top:6px'><button class='pri' onclick='vwS("+i+")'>Vedi</button><button onclick='expJ(arch.at("+i+"))'>JSON</button><button onclick='expC(arch.at("+i+"))'>CSV</button><button class='ok' onclick='expP(arch.at("+i+"))'>PNG</button><button class='dng' onclick='delA("+i+")'>Elimina</button></div>";
    l.appendChild(div);
  });
}
function vwS(i){const s=arch.at(i),sp=TGT[s.tk||"p25"];document.getElementById("vTit").textContent=sp.n+" ("+s.tot+")";document.getElementById("vInf").textContent="Data: "+s.dt+" | Colpi: "+s.shots.length;drw(document.getElementById("vcv"),s.tk||"p25",s.d,s.shots,1,0,0);document.getElementById("vMod").classList.add("open");}
function delA(i){if(confirm("Eliminare?")){arch.splice(i,1);localStorage.setItem("db_a",JSON.stringify(arch));rArch();}}
function expAll(){dl("DataBook_Backup_"+Date.now()+".json",JSON.stringify({prof,dope,arch},null,2));}
function impAll(e){
  const f=e.target.files.item(0);if(!f)return;
  const r=new FileReader();
  r.onload=function(ev){
    try{
      const obj=JSON.parse(ev.target.result);
      if(obj.shots){arch.unshift(obj);localStorage.setItem("db_a",JSON.stringify(arch));rArch();alert("Importata!");}
      else if(obj.arch){arch=obj.arch;prof=obj.prof||{};dope=obj.dope||{};localStorage.setItem("db_a",JSON.stringify(arch));localStorage.setItem("db_p",JSON.stringify(prof));localStorage.setItem("db_d",JSON.stringify(dope));ldProf();rDope();rArch();alert("Ripristinato!");}
    }catch(err){alert("Errore");}
  };
  r.readAsText(f);
}
ldProf();rDope();cTool();upd();
