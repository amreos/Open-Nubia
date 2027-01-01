// SPDX-License-Identifier: GPL-3.0-only
// A family archive is device-only. The export is a user-selected single record,
// never a trusted dictionary pack, update, script, or a publication request.
let adult=false, nativePort=null, visit=0, capture=null, captureTimer, draftAudio="", archiveDB;
const mediaUrls=[];
const types=["word","phrase","proverb","story"];
const typeTitle=k=>k==="word"?T.word:m()[k];
window.addEventListener("message",ev=>{
  if(location.origin==="https://appassets.androidplatform.net"&&ev.data==="sankh-local"&&ev.ports.length===1){
    nativePort=ev.ports[0];nativePort.onmessage=r=>toast(r.data==="saved"?"✓":r.data==="speech"?m().voicesMissing:m().error);
  }
});
function localNarration(text){
  const lang=dual("ar","en");
  if(nativePort){nativePort.postMessage(JSON.stringify({speak:text,lang}));return;}
  const engine=window.speechSynthesis;
  const voice=engine?.getVoices().find(v=>v.localService&&v.lang.toLowerCase().startsWith(lang));
  if(!voice)return toast(m().voicesMissing);
  engine.cancel();const speech=new SpeechSynthesisUtterance(text);speech.voice=voice;speech.lang=voice.lang;speech.onerror=()=>toast(m().voicesMissing);engine.speak(speech);
}
function stopReading(){
  window.speechSynthesis?.cancel();
  if(nativePort)nativePort.postMessage('{"stop":true}');
}
function stopMic(){
  clearTimeout(captureTimer);
  const recorder=capture;
  capture=null;
  if(!recorder)return;
  if(recorder.state!=="inactive")recorder.stop();
  recorder.stream.getTracks().forEach(t=>t.stop());
}
function pauseMedia(){
  stopMic();stopReading();haltSample();
  document.querySelectorAll("audio").forEach(a=>a.pause());
}
document.addEventListener("visibilitychange",()=>{if(document.hidden)pauseMedia();});
window.addEventListener("pagehide",()=>{pauseMedia();closeAdult();});
function leaveStudio(){
  ++visit;
  pauseMedia();
  draftAudio="";
  while(mediaUrls.length)URL.revokeObjectURL(mediaUrls.pop());
}
function closeAdult(){adult=false;}
function familyMode(){closeAdult();go(7);}
document.addEventListener("click",evt=>{
  if(!adult&&evt.target.closest('input[type="file"]')){
    evt.preventDefault();evt.stopImmediatePropagation();
    const previous=tab;
    go(21);agePage(()=>go(previous));return;
  }
  const link=evt.target.closest("a[href]");
  if(!adult&&link&&/^https?:/.test(link.href)){
    evt.preventDefault();evt.stopImmediatePropagation();
    if(tab===23)toast(m().locked);
    else {
      const previous=tab,url=link.href;
      go(21);
      agePage(()=>{
        put(m().adult,panel(hint(m().adultNote)+L(url,m().unlockSource)+"<br>"+btn("go("+previous+")",T.back)));
      });
    }
  }
},true);
function agePage(proceed){
  const a=m();closeMenu();
  if(tab!==21){go(21);return;}
  put(a.studio,panel('<div class="portrait">'+glyph("headset")+'</div><h2>'+e(a.age)+'</h2>'+hint(a.gate)+
    btn("familyMode()",a.family,"wide")+'<button id="grown" class="wide">'+e(a.grown)+'</button><div id="verifyAge"></div>'));
  $("grown").onclick=()=>{
    const p=Math.floor(Math.random()*7)+4,q=Math.floor(Math.random()*8)+3;
    $("verifyAge").innerHTML='<form id="parentCheck"><label>'+e(a.ask)+' <bdi dir="ltr">'+ar(p)+' × '+ar(q)+' = ?</bdi><input inputmode="numeric" id="checkValue" required autocomplete="off"></label><button class="primary wide">'+e(a.adult)+'</button></form>';
    $("parentCheck").onsubmit=ev=>{
      ev.preventDefault();
      if(Number(norm($("checkValue").value).replace(/[۰-۹]/g,c=>"۰۱۲۳۴۵۶۷۸۹".indexOf(c)))!==p*q)return toast(T.again);
      adult=true;chromeUI(21);proceed();
    };
  };
}
function archiveOpen(){
  if(!archiveDB)archiveDB=new Promise((resolve,reject)=>{
    const q=indexedDB.open("sankh-family-v1",1);
    q.onupgradeneeded=()=>q.result.createObjectStore("collection",{keyPath:"id"});
    q.onerror=()=>reject(q.error);
    q.onsuccess=()=>resolve(q.result);
  });
  return archiveDB;
}
async function localOp(op,arg){
  if(!adult)throw Error("locked");
  const db=await archiveOpen();
  if(!adult)throw Error("locked");
  return new Promise((resolve,reject)=>{
    const tx=db.transaction("collection",["get","getAllKeys"].includes(op)?"readonly":"readwrite");
    const store=tx.objectStore("collection"),req=arg===undefined?store[op]():store[op](arg);
    tx.oncomplete=()=>resolve(req.result);
    tx.onabort=()=>reject(tx.error||req.error);
  });
}
// WAV is restricted to one canonical mono 16 kHz PCM representation. Remove all
// metadata at import and check declared sizes before playing an exchanged file.
function waveHeader(length){
  const data=new Uint8Array(44),view=new DataView(data.buffer);
  for(const [i,s] of [[0,"RIFF"],[8,"WAVEfmt "],[36,"data"]])data.set(new TextEncoder().encode(s),i);
  for(const [i,v] of [[4,36+length],[16,16],[24,16000],[28,32000],[40,length]])view.setUint32(i,v,true);
  for(const [i,v] of [[20,1],[22,1],[32,2],[34,16]])view.setUint16(i,v,true);
  return data;
}
function audioBytes(b64){
  if(typeof b64!=="string" || b64.length>2560060 || b64.length%4 || !/^[a-zA-Z0-9+/]+={0,2}$/.test(b64))throw Error();
  const raw=atob(b64);
  if(raw.length<3244 || raw.length>1920044 || raw.length%2 || btoa(raw)!==b64 || waveHeader(raw.length-44).some((b,i)=>raw.charCodeAt(i)!==b))throw Error();
  return Uint8Array.from(raw,c=>c.charCodeAt(0));
}
function audioTag(b64){
  if(!b64)return "";
  const u=URL.createObjectURL(new Blob([audioBytes(b64)],{type:"audio/wav"}));mediaUrls.push(u);
  return '<audio controls preload="metadata" src="'+u+'"></audio>';
}
async function wavFromFile(blob,token){
  if(token!==visit||!adult)return;
  $("saveLocal").disabled=true;
  try{
    if(!blob.size||blob.size>12000000)throw Error();
    const ctx=new OfflineAudioContext(1,1,16000);
    const input=await ctx.decodeAudioData(await blob.arrayBuffer());
    if(input.duration<.1||input.duration>60.5)throw Error();
    const size=Math.min(input.length,960000), out=new Uint8Array(44+size*2),view=new DataView(out.buffer);
    const channels=Array.from({length:input.numberOfChannels},(_,i)=>input.getChannelData(i));
    out.set(waveHeader(size*2));
    for(let i=0;i<size;i++){
      let sum=0;for(const ch of channels)sum+=ch[i];
      view.setInt16(44+2*i,32767*Math.max(-1,Math.min(1,sum/channels.length)),true);
    }
    if(token!==visit||!adult||!$("consent").checked)return;
    let raw="";for(let i=0;i<out.length;i+=8192)raw+=String.fromCharCode(...out.subarray(i,i+8192));
    draftAudio=btoa(raw);
    $("myAudio").innerHTML=hint(m().listenMine)+audioTag(draftAudio)+btn("discardAudio()",m().remove);
  }catch{if(token===visit)toast(m().invalid);}
  finally{if(token===visit){$("saveLocal").disabled=false;$("rec").disabled=false;$("rec").textContent=m().record;$("voiceFile").disabled=false;}}
}
function discardAudio(){
  if(capture)stopMic();
  draftAudio="";$("myAudio").innerHTML="";$("voiceFile").value="";
}
async function toggleMic(){
  if(capture)return stopMic();
  if(!adult||!$("consent").checked)return toast(m().consent);
  const token=visit,button=$("rec");let stream;
  button.disabled=true;$("saveLocal").disabled=true;$("voiceFile").disabled=true;
  try{
    haltSample();discardAudio();
    stream=await navigator.mediaDevices.getUserMedia({audio:true,video:false});
    if(token!==visit||!adult||document.hidden||!$("consent").checked)throw Error();
    const rec=new MediaRecorder(stream),parts=[];
    rec.ondataavailable=ev=>parts.push(ev.data);
    rec.onstop=()=>{
      stream.getTracks().forEach(t=>t.stop());
      if(capture===rec)capture=null;
      if(visit===token)wavFromFile(new Blob(parts,{type:rec.mimeType}),token);
    };
    rec.start();capture=rec;
    button.textContent=m().stop;button.disabled=false;
    captureTimer=setTimeout(stopMic,59900);
  }catch{
    stream?.getTracks().forEach(t=>t.stop());
    if(token===visit){button.disabled=false;$("saveLocal").disabled=false;$("voiceFile").disabled=false;toast(m().mic);}
  }
}
const schema={lang:3,kind:12,form:4000,meaning:4000,origin:250,notes:500,credit:100};
const transferType="org.open-nubia.family/1";
async function parseContribution(obj,imported){
  const keys=[...Object.keys(schema),"audio"];
  if(!obj || typeof obj!=="object" || Object.keys(obj).length!==keys.length)throw Error();
  const item={};
  for(const [key,limit] of Object.entries(schema)){
    const s=obj[key]; if(typeof s!=="string" || s.length>limit || /[\x00-\x08\x0b-\x1f\u202a-\u202e\u2066-\u2069]/.test(s))throw Error();
    item[key]=s.trim().normalize("NFC");
  }
  if(!Object.hasOwn(D.languages,item.lang)||!types.includes(item.kind)||!item.form||!item.meaning)throw Error();
  if(obj.audio!=="")audioBytes(obj.audio);
  item.audio=obj.audio;
  const bytes=new TextEncoder().encode(JSON.stringify(item));
  const id=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",bytes)),v=>v.toString(16).padStart(2,"0")).join("");
  return {id,item,status:imported?"pending":"private",time:Date.now()};
}
async function receiveContribution(file){
  if(!adult || !file || file.size>2800000)throw Error();
  const obj=JSON.parse(await file.text());
  if(obj.format!==transferType||obj.license!=="CC-BY-4.0"||Object.keys(obj).length!==3)throw Error();
  const record=await parseContribution(obj.item,true);
  await localOp("add",record);
}
function failed(err){toast(err?.name==="ConstraintError"?m().duplicate:m().invalid);}
async function exportCopy(id){
  if(!adult||!$("rights"+id)?.checked)return toast(m().rights);
  const row=await localOp("get",id);
  if(!adult||!row||row.status==="pending")throw Error();
  const text=JSON.stringify({format:transferType,license:"CC-BY-4.0",item:row.item});
  if(nativePort){nativePort.postMessage(text);return;}
  if(location.hostname==="appassets.androidplatform.net")return toast(m().error);
  const link=document.createElement("a");
  link.href=URL.createObjectURL(new Blob([text],{type:"application/json"}));link.download="Sankh-"+id.slice(0,12)+".json";
  link.click();setTimeout(()=>URL.revokeObjectURL(link.href),12000);
}
const tick=(id,label)=>'<label class="tick"><input type="checkbox" id="'+id+'"><span>'+e(label)+'</span></label>';
async function showArchive(){
  const a=m(),token=visit;
  const q=norm($("myWords").value),area=$("shelf");
  const list=document.createElement("div");area.replaceChildren(list);
  const ids=await localOp("getAllKeys");
  if(!ids.length){list.innerHTML=hint(a.empty);return;}
  let shown=0;
  for(const id of ids){
    if(!adult||visit!==token||q!==norm($("myWords").value))return;
    const row=await localOp("get",id);if(!row)continue;
    const {item,status}=row;
    if(!match(q,item.form,item.meaning,item.origin,item.notes,langs[item.lang]))continue;
    const node=document.createElement("details");
    node.className="folio";
    node.innerHTML='<summary>'+badge(a[status],status==="reviewed")+' '+bi(item.form.slice(0,65))+" · "+bi(langs[item.lang])+'</summary><div></div>';
    node.ontoggle=async()=>{
      const box=node.querySelector("div");
      if(!node.open||token!==visit||!adult){box.innerHTML="";return;}
      const fresh=await localOp("get",id);
      if(!fresh||!adult||visit!==token||!node.open)return;
      const x=fresh.item, pending=status==="pending";
      box.innerHTML=hint(typeTitle(x.kind))+'<b>'+bi(x.form)+'</b><p>'+bi(x.meaning)+'</p>'+
        hint([x.origin,x.notes,x.credit].filter(Boolean).join(" · "))+audioTag(x.audio)+
        (pending?tick("verify"+id,a.verify):tick("rights"+id,a.rights)+hint(a.localOnly))+
        '<div class="lineup"><button class="primary">'+e(pending?a.approve:a.saveAs)+'</button><button>'+e(a.remove)+'</button></div>';
      const [use,del]=box.querySelectorAll("button");
      use.onclick=async()=>{
        try{
          if(pending){
            if(!$("verify"+id).checked)return toast(a.verify);
            await localOp("put",{...fresh,status:"reviewed"});go(21);
          }else await exportCopy(id);
        }catch(err){failed(err);}
      };
      del.onclick=()=>{
        if(del.dataset.confirm!=="1"){del.dataset.confirm="1";del.textContent=a.confirm;return;}
        localOp("delete",id).then(()=>go(21)).catch(failed);
      };
    };
    if(!list.isConnected)return;
    list.append(node);shown++;
    if(shown%25===0){
      const b=document.createElement("button");b.textContent=a.older;list.append(b);
      await new Promise(resolve=>{b.onclick=()=>{b.remove();resolve();};});
    }
  }
  if(!shown)list.innerHTML=hint(T.empty);
}
function studioPage(prefill){
  if(!adult)return agePage(()=>studioPage(prefill));
  const a=m(),code=Array.isArray(prefill)?nile[prefill[0]]:nile[currentTrack],id=Array.isArray(prefill)?prefill[1]:null;
  const basic=(key,label,large=false)=>'<label>'+e(label)+(large?'<textarea rows="2"':'<input type="text"')+' dir="auto" id="entry'+key+'" maxlength="'+schema[key]+'" autocomplete="off">'+(large?'</textarea>':'')+'</label>';
  put(a.studio,panel(hint(a.adultNote)+hint(a.helpReview)+action("familyMode()",a.lock))+
    (id?panel(section(a.compare)+hint(a.compareTip)+sampleBtn(clipFor(code,id))+sampleBtn(clipFor(code,id),true)):"")+
    '<form class="folio" id="writeEntry">'+section(a.new)+
    '<label>'+e(T.all)+'<select id="entrylang">'+opts(langs)+'</select></label><label>'+e(a.kind)+'<select id="entrykind">'+opts(Object.fromEntries(types.map(k=>[k,typeTitle(k)])))+'</select></label>'+
    basic("form",a.form,true)+basic("meaning",a.meaning,true)+basic("origin",a.origin)+
    '<details><summary>'+e(a.notes)+'</summary>'+basic("notes",a.notes,true)+basic("credit",a.credit)+'</details>'+
    '<div class="soundbox">'+hint(a.limit)+tick("consent",a.consent)+'<button type="button" id="rec" onclick="toggleMic()">'+e(a.record)+'</button><label>'+e(a.file)+'<input id="voiceFile" type="file" accept="audio/*"></label><div id="myAudio"></div></div>'+
    '<button class="primary wide" id="saveLocal" type="submit">'+e(a.saveLocal)+'</button>'+hint(a.privateOnly)+'</form>'+
    section(a.archive)+panel(hint(a.transfer)+hint(a.explain)+'<label>'+e(a.import)+'<input id="receive" type="file" accept=".json,application/json"></label><label>'+e(a.myWords)+'<input id="myWords" type="search" dir="auto"></label>')+'<div id="shelf"></div>');
  $("entrylang").value=code;
  if(id){$("entryform").value=formFor(code,id).form;$("entrymeaning").value=gloss(vocab(id));}
  $("consent").onchange=()=>{if(!$("consent").checked)discardAudio();};
  $("voiceFile").onchange=ev=>{
    const file=ev.target.files[0];if(!file)return;
    if(!$("consent").checked){ev.target.value="";return toast(a.consent);}
    $("rec").disabled=true;$("voiceFile").disabled=true;draftAudio="";$("myAudio").innerHTML="";wavFromFile(file,visit);
  };
  $("writeEntry").onsubmit=async ev=>{
    ev.preventDefault();
    if(!adult||capture||$("saveLocal").disabled||draftAudio&&!$("consent").checked)return;
    const item=Object.fromEntries(Object.keys(schema).map(k=>[k,$("entry"+k).value]));
    try{
      await localOp("add",await parseContribution({...item,audio:draftAudio},false));go(21);toast(a.private);$("shelf").scrollIntoView();
    }catch(err){failed(err);}
  };
  $("receive").onchange=async ev=>{
    try{await receiveContribution(ev.target.files[0]);go(21);toast(a.pending);$("shelf").scrollIntoView();}
    catch(err){ev.target.value="";failed(err);}
  };
  $("myWords").oninput=()=>showArchive().catch(failed);
  showArchive().catch(()=>toast(a.error));
}
