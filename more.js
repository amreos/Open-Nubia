// SPDX-License-Identifier: GPL-3.0-only
// All course keys point to stable concept IDs. No generated Nubian forms.
const m = () => D.more[ui];
const dual = (a,b) => ui==="ar"?a:b;
const btn = (cmd,label,style="") => '<button type="button" class="'+style+'" onclick="'+cmd+'">'+e(label)+'</button>';
const panel = html => '<div class="folio">'+html+'</div>';
const hint = text => '<p class="small">'+e(text)+'</p>';
const put = (label,html)=> $("extra").innerHTML='<div class="newpage">'+section(label)+html+'</div>';
const researchIndex={};
function indexResearch(rows){
  for(const [dialect,book] of [["M","murray"],["K","murray"],["D","armbruster"]]){
    const index=new Map();
    for(const r of rows){
      if(r.book!==book || !r.en) continue;
      for(const f of r.forms){
        const word=f.romanization?.trim();
        if(!word || f.dialect!==dialect || (f.attestation_scope!=null && f.attestation_scope!=="direct")) continue;
        if (!index.has(word)) index.set(word,[]);
        index.get(word).push({...r,forms:[f],search:norm([word,r.ar,r.en,r.id].join(" "))});
      }
    }
    researchIndex[dialect]=Array.from(index,([word,entries])=>({...entries[0],word,entries,search:entries.map(x=>x.search).join(" ")}));
  }
}
function researchCard(r){
  return '<div>'+badge(m().pending)+' <bdi class="lex">'+e(r.word)+'</bdi>'+showRecord(r.entries[0])+
    (r.entries.length>1?'<details><summary>'+e(T.more)+' · '+ar(r.entries.length-1)+'</summary>'+r.entries.slice(1).map(showRecord).join("")+'</details>':"")+'</div>';
}
function researchPractice(rows){
  const parent=$("msg"),r=rows[Math.floor(Math.random()*rows.length)];
  parent.innerHTML=hint(m().heads)+panel(badge(D.books[r.book])+'<h2>'+bi(r.word)+'</h2>'+
    '<details><summary>'+e(m().reveal)+'</summary>'+bi(r.en)+' '+bi(r.ar)+' · '+bi(r.page)+'</details><div class="lineup"><button id="nextResearch">'+e(T.next)+'</button>'+btn("render()",T.close)+'</div>');
  $("nextResearch").onclick=()=>researchPractice(rows);
}
const unitIDs=[[19,75,77],[1,2,3],[39,40,41],[57,58,66],[72,74,92],[11,12,103],[104,105,106],[107,108,109],[110,111,112],[113,114,115],[116,117,118],[119,120,110],[21,82,86],[18,100,48]];
const unitIcons=["wave","user","eye","headset","moon","count","count","count","count","count","count","count","peak","hand"];
let currentTrack=0;
const cardsFor=i=> i===0 ? unitIDs.concat([[2001,2002,2007],[2003,2004,2010],[2011,2012,2013],[2018,2019,2020]]) : unitIDs;
const formFor=(code,id)=>{
  const all=vocab(id).forms.filter(f=>f.language===code);
  return (code==="fia"&&formOf(id)) || all.find(f=>f.source==="matt") || all.find(f=>!f.note && f.system!=="ASJP") || all.find(f=>!f.note) || all[0];
};
function clipFor(code,id) {
  const f=formFor(code,id);
  return updates.hasForm(f)?{id:-f.id}:code==="fia"?spoken(id):null;
}
const todayNumber=()=>{const t=new Date();return Date.UTC(t.getFullYear(),t.getMonth(),t.getDate())/86400000;};
const courseState={done:[],queue:{}};
try{
  const s=JSON.parse(localStorage.getItem("sankh:school:v1"));
  if(s && Array.isArray(s.done) && s.queue && typeof s.queue==="object"){
    courseState.done=s.done.filter(k=>/^(fia|xnz|dgl):[0-9]+$/.test(k));
    for(const [k,v] of Object.entries(s.queue)){
      if(/^(fia|xnz|dgl):[0-9]+$/.test(k) && Number.isInteger(v?.due)&&Number.isInteger(v.step)) courseState.queue[k]=v;
    }
  }
}catch{}
function saveCourse(){
  try{localStorage.setItem("sankh:school:v1",JSON.stringify(courseState));}catch{toast(m().error);}
}
function planReview(code,id,yes){
  const key=code+":"+id, prev=courseState.queue[key], today=todayNumber();
  if(yes && prev?.due>today) return;
  const step=yes?Math.min((prev?.step||0)+1,5):0;
  courseState.queue[key]={step,due:today+[0,1,3,7,14,30][step]};
  saveCourse();
}
const dueKeys=()=>Object.keys(courseState.queue).filter(k=>{
  const [code,id]=k.split(":");
  return courseState.queue[k].due<=todayNumber() && vocab(+id) && formFor(code,+id);
});
function moreLinks(){
  return [[16,"globe",m().club],[21,"headset",m().studio],[23,"game",m().kids]].map(([n,a,t])=>
    '<button onclick="go('+n+')">'+glyph(a)+e(t)+glyph("arrow")+'</button>').join("")+
    (adult?btn("familyMode()",m().lock):"");
}
function homePaths(){
  return '<section class="paths">'+section(m().paths,action("go(16)",m().club))+
    '<div class="trio">'+nile.map((k,i)=>'<button onclick="go(17,'+i+')">'+glyph(["wave","sun","peak"][i])+e(langs[k])+'</button>').join("")+'</div>'+
    '<div class="lineup">'+action("go(18)",m().due+" · "+ar(dueKeys().length))+action("go(21)",m().studio)+action("go(23)",m().kids)+'</div></section>';
}
function chooseTrack(n){
  return '<div class="trio">'+nile.map((k,i)=>btn("go("+n+","+i+")",langs[k],i===currentTrack?"primary":"")).join("")+'</div>';
}
function discover(){
  const a=m(), count=courseState.done.length;
  const goals=[1,5,10,20,35];
  put(a.club,homePaths()+panel('<div class="lineup"><b>'+e(a.level)+" "+ar(1+Math.floor(journey.stars/15))+
    '</b>'+badge("★ "+ar(journey.stars),true)+'</div>'+meter(journey.stars%15,15)+hint(a.awards+" · "+a.progress+" "+ar(count))+
    goals.map(n=>badge((count>=n?"★ ":"☆ ")+ar(n),count>=n)).join(" "))+
    [[19,"pair",a.talk,a.mixed],[20,"write",a.script,a.trace],[22,"globe",a.map,a.regions],[24,"book",a.culture,a.story],[23,"game",a.kids,a.challenge],[21,"headset",a.studio,a.practice],[3,"search",T.tabs[3],T.research]].map(([n,icon,label,note],i)=>rowItem("go("+n+")",icon,label,e(note),"",i%4)).join(""));
}
function trackPage(){
  const i=currentTrack,k=nile[i], units=cardsFor(i), a=m();
  const done=units.filter((_,j)=>courseState.done.includes(k+":"+j)).length;
  put(a.course,chooseTrack(17)+panel('<div class="lineup"><b>'+e(langs[k])+'</b>'+badge(a.progress+" "+ar(done)+" / "+ar(units.length),true)+'</div>'+meter(done,units.length)+
    '<div class="lineup">'+action("go(19)",a.talk)+action("go(18)",a.due+" · "+ar(dueKeys().length))+'</div>')+
    units.map((ids,j)=>{
      const won=courseState.done.includes(k+":"+j);
      return rowItem("studyUnit("+j+")",unitIcons[j]||"book",ar(j+1)+" · "+(a["lesson"+(j+1)]||ids.map(id=>gloss(vocab(id))).join(" · ")),ids.map(id=>bi(formFor(k,id).form)).join(" · "),won?"done":"",j%4);
    }).join(""));
}
function cardWord(k,id){
  const f=formFor(k,id), cue=clipFor(k,id), t=vocab(id);
  return panel('<div class="lineup"><b class="bigword">'+bi(f.form)+'</b>'+pin(id)+'</div><b>'+bi(gloss(t))+'</b> · '+bi(other(t))+
    '<div class="lineup">'+sampleBtn(cue)+action("lookup("+id+")",T.forms)+'</div>'+
    (cue?action("go(21,["+nile.indexOf(k)+","+id+"])",m().compare):""));
}
function studyUnit(j){
  haltSample();
  const k=nile[currentTrack],ids=cardsFor(currentTrack)[j];
  put(T.lesson+" "+ar(j+1)+" · "+langs[k],ids.map(id=>cardWord(k,id)).join("")+
    btn("quizUnit("+j+",0,0)",T.test,"primary wide")+action("go(17)",T.back));
  window.scrollTo(0,0);
}
function quizUnit(j,pos,score){
  haltSample();
  const k=nile[currentTrack], ids=cardsFor(currentTrack)[j],id=ids[pos];
  if(!id){
    if(score===ids.length){
      courseState.done=uniq(courseState.done.concat(k+":"+j));saveCourse();
    }
    return put(score===ids.length?T.well:T.again,panel(meter(score,ids.length)+hint(T.score+" · "+ar(score)+" / "+ar(ids.length))+btn("go(17)",m().course,"primary")+" "+btn("studyUnit("+j+")",T.again)));
  }
  put(langs[k],panel(hint(T.choose+" · "+ar(pos+1)+" / 3")+'<h1>'+bi(formFor(k,id).form)+'</h1>'+sampleBtn(clipFor(k,id))+
    shuffle(ids).map(x=>'<button class="wide choice" data-id="'+x+'">'+bi(gloss(vocab(x)))+'</button>').join("")+'<div id="result" role="status"></div>'));
  document.querySelectorAll(".choice").forEach(b=>b.onclick=()=>{
    const yes=+b.dataset.id===id;
    document.querySelectorAll(".choice").forEach(c=>{c.disabled=true;c.classList.toggle("right",+c.dataset.id===id);});
    recordAnswer(k,id,yes);
    $("result").innerHTML=hint(yes?T.correct:T.answer+" · "+gloss(vocab(id)))+btn("quizUnit("+j+","+(pos+1)+","+(score+Number(yes))+")",T.next,"primary wide");
  });
}
function duePage(queue=dueKeys()){
  haltSample();
  const a=m();
  if(!queue.length)return put(a.due,panel(hint(dueKeys().length?T.well:a.later)+hint(a.schedule)+btn("go(16)",a.paths,"primary")));
  const [code,v]=queue[0].split(":"),id=+v;
  put(a.due+" · "+ar(queue.length),panel(badge(langs[code])+"<h1>"+bi(formFor(code,id).form)+"</h1>"+sampleBtn(clipFor(code,id))+
    btn("this.hidden=true;$('answerDue').hidden=false",a.reveal,"wide")+'<div id="answerDue" hidden><h2>'+bi(gloss(vocab(id)))+'</h2><div class="lineup"><button id="repeat">'+e(a.learn)+'</button><button id="knew" class="primary">'+e(a.self)+'</button></div></div>')+hint(a.schedule));
  for(const key of ["repeat","knew"])$(key).onclick=()=>{recordAnswer(code,id,key==="knew");duePage(queue.slice(1));};
}
function pictures(){
  closeAdult();
  const k=nile[currentTrack],ids=shuffle([19,75,72,21,86,48,92,82]).slice(0,3), id=ids[0];
  put(m().kids,chooseTrack(23)+panel('<div class="center">'+badge(m().challenge,true)+'<h1>'+bi(formFor(k,id).form)+'</h1>'+sampleBtn(clipFor(k,id))+'</div><div class="trio pictures">'+
    shuffle(ids).map(x=>'<button aria-label="'+e(gloss(vocab(x)))+'" data-id="'+x+'">'+glyph(idArt[x])+'</button>').join("")+'</div><div id="result" aria-live="polite"></div>')+hint(m().gate));
  document.querySelectorAll(".pictures button").forEach(b=>b.onclick=()=>{
    const yes=+b.dataset.id===id;
    recordAnswer(k,id,yes);
    document.querySelectorAll(".pictures button").forEach(c=>{c.disabled=true;c.classList.toggle("right",+c.dataset.id===id);});
    $("result").innerHTML=hint((yes?T.correct:T.answer)+" · "+gloss(vocab(id)))+btn("go(23)",T.next,"primary wide");
  });
}
function newPage(n,param){
  originTab=n===16?7:16;
  if([17,19,23].includes(n)&&Number.isInteger(param)&&nile[param])currentTrack=param;
  return ({16:discover,17:trackPage,18:duePage,19:()=>scenes(),20:()=>scriptPage(param),21:studioPage,22:()=>riverMap(param),23:pictures,24:()=>stories(param)})[n](param);
}
const referencesMore={
  old:"https://mnamon.sns.it/index.php?id=70&lang=en&page=Scrittura",
  manuscripts:"https://dbmnt.uw.edu.pl/texts-advanced/",
  survey:"https://www.aucegypt.edu/research/social-research-center/publications/nubia-ethnographic-survey",
  unesco:"https://whc.unesco.org/en/list/88/",
  food:"https://www.sslh.info/en/posts/food-and-drink-of-the-nubian-people-of-batn-al-hajar-and-sokkot",
  names:"https://citeseerx.ist.psu.edu/document?doi=e9dc7b46b53569463c671773e5b4270ab64113d3&repid=rep1&type=pdf",
  october:"https://www.egypttoday.com/Article/1/26839/Sisi-rewards-Nubian-creator-of-October-War-Code"
};
const letters=[["ⲁ","a"],["ⲙ","m"],["ⲛ","n"],["ⲟ","o"],["ⲓ","i"],["ⲗ","l"],["ⲧ","t"],["ⲥ","s"],["ⲕ","k"],["ⲣ","r"],["ⲡ","p"],["ⲇ","d"]];
async function scriptPage(index=0){
  const a=m(),[letter,value]=letters[index];
  put(a.script,hint(a.scriptNote)+panel('<div class="letters">'+letters.map(([s],i)=>btn("go(20,"+i+")",s,i===index?"primary":"")).join("")+
    '</div><h2 class="center">'+e(a.trace)+' · '+value+'</h2><canvas id="trace" width="620" height="620" aria-label="'+e(a.trace+" "+letter)+'"></canvas>'+
    '<div class="lineup">'+btn("go(20,"+index+")",a.traceAgain)+btn("go(20,"+((index+1)%letters.length)+")",T.next,"primary")+'</div>')+
    panel('<b style="font:2rem Coptic" dir="ltr">ⲁⲙⲁⲛ-</b> · '+bi(gloss(vocab(75)))+'<div class="lineup">'+L(referencesMore.old,"Mnamon")+L(referencesMore.manuscripts,"DBMNT")+'</div>'));
  const canvas=$("trace"),ctx=canvas.getContext("2d");
  await document.fonts.load("410px Coptic");
  ctx.font="410px Coptic";ctx.textAlign="center";ctx.textBaseline="alphabetic";ctx.fillStyle="#c6dcd6";ctx.fillText(letter,310,423);
  ctx.lineCap="round";ctx.lineJoin="round";ctx.lineWidth=22;ctx.strokeStyle="#086e65";
  const point=ev=>{const r=canvas.getBoundingClientRect();return [(ev.clientX-r.left)*620/r.width,(ev.clientY-r.top)*620/r.height];};
  canvas.onpointerdown=ev=>{canvas.setPointerCapture(ev.pointerId);ctx.beginPath();ctx.moveTo(...point(ev));};
  canvas.onpointermove=ev=>{if(canvas.hasPointerCapture(ev.pointerId)){ctx.lineTo(...point(ev));ctx.stroke();}};
}
function scenes(){
  const a=m(),k=nile[currentTrack];
  const sets=[
    [a.greeting,100,dual("أهلًا، ما اسمك؟","Hello, what is your name?"),dual("سأكتب اسمي في الدفتر.","I will write my name in the notebook.")],
    [a.home,75,dual("هل عندنا ماء؟","Do we have water?"),dual("نعم، الإبريق على المائدة.","Yes, the jug is on the table.")],
    [a.shop,19,dual("ماذا نشتري للعشاء؟","What shall we buy for dinner?"),dual("نأخذ سمكتين من السوق.","Let's get two fish at the market.")],
    [a.travel,86,dual("كيف أعرف طريق العودة؟","How will I find the way back?"),dual("اتجه نحو الجبل قبل غروب الشمس.","Head towards the mountain before sunset.")]
  ];
  const talk=(x,y)=>'<div><div class="bubble">'+x+'</div><div class="bubble">'+y+'</div></div>';
  const pair=(x,y,v,w,p)=>panel(badge(langs.fia,true)+talk(bi(x)+e(y),bi(v)+e(w))+L(S.sai.url,"H. Satzinger · "+p));
  put(a.talk,chooseTrack(19)+(k==="fia"?section(a.pair)+
    pair("eli minné?",dual("ما اليوم؟","What day is it?"),"eli kilagée",dual("اليوم الأحد.","Today is Sunday."),"18")+
    pair("ir nóogàfii",dual("هل سترحل؟","Are you leaving?"),"ay issáaka nóogàfìil",dual("سأذهب الآن.","I am leaving now."),"7–8"):"")+
    section(a.mixed)+hint(a.trans)+" "+hint(a.prompt)+sets.map(([name,id,x,y])=>panel('<b>'+e(name)+'</b>'+talk(e(x),e(y))+'<div class="lineup"><strong class="bigword">'+bi(formFor(k,id).form)+'</strong>'+bi(gloss(vocab(id)))+sampleBtn(clipFor(k,id))+action("lookup("+id+")",T.forms)+'</div>')).join(""));
}
function riverMap(state=[0,0]){
  const [era,i]=state,a=m();
  const data=era?[
    ["كلابشة القديمة","Old Kalabsha",1,77,"unesco","نُقل معبد كلابشة إلى موقع جديد جنوب أسوان ضمن حملة إنقاذ آثار النوبة.","The temple of Kalabsha was moved to a new site south of Aswan during the Nubian rescue campaign."],
    ["بلانة القديمة","Old Ballana",0,75,"survey","كانت بلانة في جنوب النوبة المصرية. وثّق المسح الإثنوغرافي حياة القرى قبل التهجير.","Ballana lay in southern Egyptian Nubia. The ethnographic survey recorded village life before resettlement."],
    ["أبو سمبل","Abu Simbel",0,72,"unesco","فُكّك المعبدان ثم أعيد بناؤهما على أرض أعلى لحمايتهما من المياه.","The two temples were dismantled and rebuilt on higher ground to protect them from rising water."],
    ["دنقلا العجوز","Old Dongola",2,86,"manuscripts","مدينة تاريخية في السودان. استكشف سجلات النصوص النوبية القديمة في فهرس المخطوطات.","A historic town in Sudan. Explore written records of medieval Nubia in the linked catalogue."]
  ]:[
    ["كوم أمبو","Kom Ombo",1,48,"survey","استقرت أسر من قرى نوبية عديدة قرب كوم أمبو. لا تمثلها لغة واحدة.","Families from many Nubian villages resettled near Kom Ombo. Several languages are represented here."],
    ["غرب سهيل","Gharb Soheil",1,19,"survey","قرية على النيل قرب أسوان. استكشف مفردات الكنزية من شمال النوبة المصرية.","A riverside village near Aswan. Try a Kenzi word from northern Egyptian Nubia."],
    ["جزيرة صاي","Sai Island",0,2003,"sai","في شمال السودان، وثّق هلموت ساتسينغر مفردات من النوبيين في صاي.","In northern Sudan, Helmut Satzinger documented Nobiin vocabulary on Sai."],
    ["دنقلا","Dongola",2,75,"survey","جرّب مقارنة مفردات الدنقلاوية مع الكنزية والنوبيين في قاموس سانخ.","Compare Dongolawi vocabulary with Kenzi and Nobiin in the dictionary."]
  ];
  const r=data[i],k=nile[r[2]],id=r[3];
  put(a.map,'<div class="lineup">'+[a.present,a.past].map((s,x)=>btn("go(22,["+x+",0])",s,era===x?"primary":"")).join("")+'</div>'+
    '<div class="riverMap"><svg viewBox="0 0 320 315" preserveAspectRatio="none" aria-hidden="true"><defs><path id="bend" d="M165 -20 Q205 46 151 90 T156 175 Q210 207 150 260 L125 340"/></defs><use href="#bend" stroke="#abc999" stroke-width="58" fill="none"/><use href="#bend" stroke="#258e99" stroke-width="35" fill="none"/><use href="#bend" stroke="#6ec9c8" stroke-width="2" stroke-dasharray="6 9" fill="none"/><g fill="white" stroke="#1a6364" stroke-width="3"><circle cx="177" cy="42" r="6"/><circle cx="133" cy="115" r="6"/><circle cx="171" cy="193" r="6"/><circle cx="148" cy="265" r="6"/></g></svg>'+
    data.map((x,j)=>'<button style="--x:'+(j%2?75:25)+'%;--y:'+(13+j*24)+'%" class="'+(j===i?"primary":"")+'" onclick="go(22,['+era+','+j+'])">'+e(dual(...x))+'</button>').join("")+'</div>'+
    hint(a.schematic)+panel('<h2>'+e(dual(...r))+'</h2>'+hint(dual(r[5],r[6]))+'<div class="lineup">'+badge(langs[k],true)+L(r[4]==="sai"?S.sai.url:referencesMore[r[4]],a.source)+'</div>')+cardWord(k,id)+action("lookup("+id+")",a.regional));
}
function stories(){
  const a=m();
  const tales=[
    ["حتى النهر له مكيال","A measure for the river","Baharra goon santee okkafiina.",2,
      "ملأت مريم الإبريق حتى فاض. سألتها جدتها عن شجرة الليمون الصغيرة. حملتا الإبريق معًا وسقتاها، وفي الغد ملأت مريم قدر ما تحتاج. حتى النهر له مكيال.",
      "Maryam filled the jug until water spilled over. Her grandmother asked about the little lemon tree. Together they carried the jug outside and watered it. The next day Maryam poured only what she needed. Even a river has its measure."],
    ["دور الحوض","A turn for the basin","Marti jokkin faa la juumun.",4,
      "انتظر حسن عند حوض الزرع. مرّت لحظات ولم تصل قطرة. تبع مجرى الماء إلى أبيه فرأى القناة تمتلئ. حين عادا كان الماء قد وصل. لكل حوض دوره.",
      "Hassan waited beside the garden bed. Not a drop came. He followed the stream back to his father and saw the channel filling up. By the time they returned, water had reached the bed. Each basin has its turn."],
    ["فكرة صغيرة","A small idea","Guwwal goon uneeh tar kelli daarii.",7,
      "اعترض حجر طريق النمل. راقب الأطفال نملة صغيرة تستدير حوله وتجد فجوة. تبعتها الأخريات. قالت الأخت الصغيرة إنها تعرف طريقًا قصيرًا إلى البيت. هذه المرة أنصت لها الجميع.",
      "A stone blocked the ants’ path. A tiny ant went around it and found a gap. The others followed. The youngest sister said she knew a shortcut home. This time everyone listened."]
  ];
  const facts=[
    ["طعام المائدة","A meal together","في بطن الحجر وسكوت، تُذكر الكابِد ضمن أنواع الخبز المحلي. اسأل أهل كل منطقة كيف يقدمونه في بيتهم.","Accounts of cooking in Batn al-Hajar and Sokkot describe kabid, a local bread. Ask how different households serve it.","food"],
    ["اللقب والمهنة","Names and work","في دراسة لألقاب الدنقلاوية، يظهر لقب tabin-tod بمعنى ابن الحدّاد. قد يحمل اللقب أثر مهنة الأسرة.","A study of Dongolawi nicknames records tabin-tod, meaning son of the blacksmith. A nickname can preserve a family trade.","names"],
    ["النوبية القديمة","Old Nubian","يمكن قراءة آثار من النوبية القديمة في نصوص دينية ووثائق من الحياة اليومية. تدرّب على الحروف ثم ابحث في فهرس النصوص.","Religious texts and everyday records preserve Old Nubian. Trace a letter, then explore the written sources.","manuscripts"],
    ["أكتوبر ١٩٧٣","October 1973","اقترح أحمد إدريس استخدام النوبية في الاتصالات العسكرية المصرية. شارك متحدثون نوبيون في نقل الرسائل خلال الحرب.","Ahmed Edris proposed using Nubian in Egyptian military communications. Nubian speakers helped relay messages during the war.","october"],
    ["ذاكرة القرية","Village memory","تسجّل دراسات القرى النوبية عادات الزواج والقرابة والجيرة قبل التهجير. قارن ما يرويه الكبار اليوم بما دوّنه الباحثون.","Village surveys record marriage, kinship and neighbourhood customs before resettlement. Compare elders’ recollections with the written accounts.","survey"]
  ];
  put(a.culture,hint(a.storyNote)+hint(a.readAloud)+tales.map(([arTitle,enTitle,line,n,arText,enText],i)=>panel(badge(a.proverb+" "+ar(n),true)+'<h2>'+e(dual(arTitle,enTitle))+'</h2><bdi dir="ltr">'+e(line)+'</bdi><p>'+e(dual(arText,enText))+'</p><details><summary>'+e(dual("English","العربية"))+'</summary><p dir="auto">'+e(dual(enText,arText))+'</p></details>'+
    '<div class="lineup"><button class="primary" id="narrate'+i+'">'+glyph("audio")+e(a.listenStory)+'</button>'+btn("stopReading()",a.stopVoice)+'</div>'+hint(dual("قصة جديدة مستوحاة من مثل جمعه ماهر حبوب","New story inspired by a proverb collected by Maher Habbob"))+L(S.bookPDF.url+"#page="+D.proverbs[n-1].pdf_page,"Maher Habbob")+" · "+L(S.bookPDF.rights,"CC BY-NC-SA 4.0"))).join("")+
    action("go(2)",T.tabs[2]+" · "+ar(500))+facts.map(([x,y,t,u,src])=>panel('<h2>'+e(dual(x,y))+'</h2><p>'+e(dual(t,u))+'</p>'+L(referencesMore[src],a.source)+(src==="manuscripts"?" "+action("go(20)",a.trace):""))).join(""));
  tales.forEach((t,i)=>$("narrate"+i).onclick=()=>localNarration(dual(t[4],t[5])));
}
