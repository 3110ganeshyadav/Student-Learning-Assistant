(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,9);
  const modules={
    explain:['Concept Explainer','book','Understand a topic with simple examples.','Explain concept'],
    notes:['Notes Generator','file','Turn a topic or your text into revision notes.','Generate notes'],
    quiz:['Quiz Generator','review','Test your knowledge with practice MCQs.','Start quiz'],
    plan:['Study Planner','calendar','Build a study schedule around your week.','Create plan']
  };
  const names={home:['Dashboard','grid'],...modules,saved:['Saved items','save'],history:['History','history']};
  const initial={name:'Ganesh',history:[],plan:null,saveHistory:true,practice:{}};
  const key='sla.study.v1';
  let db=structuredClone(initial),storageOk=true;
  try{
    const data=JSON.parse(localStorage.getItem(key));
    if(data&&Array.isArray(data.history)&&typeof data.name==='string'&&data.name)db={...db,...data};
  }catch{storageOk=false}
  function persist(){
    try{localStorage.setItem(key,JSON.stringify(db));storageOk=true}
    catch{storageOk=false;toast('Storage unavailable. Download important work before closing.')}
  }
  let messageTimer;
  function toast(msg){
    clearTimeout(messageTimer);$('toast').textContent=msg;$('toast').className='show';
    messageTimer=setTimeout(()=>$('toast').className='',3500);
  }
  const dayNames=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  const fmt=(d,opts={day:'numeric',month:'short',year:'numeric'})=>new Intl.DateTimeFormat('en-IN',opts).format(d);
  const parse=s=>new Date(s+'T12:00:00');
  const today=()=>Study.dateKey(new Date());
  const i=(name,n)=>name?icon(name,n):'';
  const btn=(act,label,symbol='',cl='btn',value='',attrs='')=>`<button type="button" data-act="${act}" data-value="${esc(value)}" class="${cl}" ${attrs}>${i(symbol,18)}${esc(label)}</button>`;
  const mini=(act,label,symbol,value='')=>btn(act,'',symbol,'mini',value,`title="${esc(label)}" aria-label="${esc(label)}"`);
  const field=(label,id,body)=>`<div class="field"><label for="${id}">${label}</label>${body}</div>`;
  const select=(id,values,current)=>`<div class="select"><select id="${id}" name="${id}">${values.map(([v,l])=>`<option value="${esc(v)}" ${String(v)===String(current)?'selected':''}>${esc(l)}</option>`).join('')}</select>${i('chevron',17)}</div>`;
  const mark=(m,small=false)=>`<span class="tile ${m} ${small?'small':''}">${i(modules[m][1],small?21:30)}</span>`;
  function dialog(title,body){
    const el=$('modal');
    el.innerHTML=`<div class="line dialogHead"><h2 id="dialogTitle">${esc(title)}</h2>${mini('close','Close','close')}</div>${body}`;
    if(!el.open)el.showModal();
    el.scrollTop=0;
  }
  let page='home',job=null,editPlan=false,preferred=null,services={},browseTarget='',planDraft=null;
  const newDraft=()=>({topic:'',source:'',sourceAI:false,style:'standard',count:3,result:null,error:'',setup:false,view:'show',follow:''});
  let drafts={explain:newDraft(),notes:newDraft(),quiz:newDraft()};
  const draft=()=>drafts[page];
  const active=()=>page==='plan'?db.plan:draft()?.result;
  function record(item,save=false){
    const existing=db.history.find(x=>x.id===item.id);
    if(!db.saveHistory&&!save&&!existing&&!item.saved)return;
    item.saved=save||!!item.saved;
    const next=[item,...db.history.filter(r=>r.id!==item.id)];
    let recent=0;
    db.history=next.filter(r=>r.saved||++recent<=40);
    persist();
  }
  function updateShell(){
    const nav=k=>`<button class="nav" data-act="go" data-value="${k}" ${k===page?'aria-current="page"':''}>${i(names[k][1],21)}${names[k][0]}</button>`;
    $('sidebar').innerHTML=`<div class="brand"><img src="assets/mark.svg" width="43" height="43" alt=""><strong>Student Learning<br>Assistant</strong>${btn('closeNav','','close','mini mobile','','aria-label="Close menu"')}</div>
      <nav aria-label="Study tools">${nav('home')}<div class="navlabel">Study tools</div>${Object.keys(modules).map(nav).join('')}
      <div class="navlabel">My workspace</div>${nav('saved')}${nav('history')}</nav>
      <div class="bottomNav">${btn('settings','Settings','settings','nav')}${btn('help','Help & about','help','nav')}</div>`;
    $('top').innerHTML=`<div class="flex">${btn('menu','','menu','mini mobile','','aria-label="Open menu"')}<h1>${names[page][0]}</h1></div>
      <div class="flex"><div class="date">${i('calendar',18)}${fmt(new Date(),{weekday:'short',day:'numeric',month:'short',year:'numeric'})}</div>
      <button class="profile" data-act="settings" aria-label="Profile and settings"><span>${esc(Array.from(db.name)[0].toUpperCase())}</span><b>${esc(db.name)}</b>${i('chevron',16)}</button></div>`;
    document.title=names[page][0]+' · Student Learning Assistant';
  }
  function go(dest){
    if(!names[dest])return;
    stop();closeNav();$('modal').close();page=dest;
    editPlan=page==='plan'&&!db.plan;
    render();window.scrollTo(0,0);$('main').focus({preventScroll:true});
  }
  function render(){
    updateShell();
    $('main').innerHTML=(!storageOk?'<p class="notice">This session has limited storage. Download anything you want to keep.</p>':'')+
      (page==='home'?home():page==='plan'?planner():draft()?studio():library());
    planTotal();
  }
  function home(){
    return `<section class="hero">
      <div class="heroCopy">
       <h2>Hello, ${esc(db.name)}! <span class="wave" aria-hidden="true">👋</span></h2>
       <p>What would you like to learn today?</p>
       <form id="quick" class="quick">
        ${i('search',22)}<input id="quickTopic" name="topic" aria-label="Ask about a topic" placeholder="Ask about any topic..." required maxlength="320" autocomplete="off">
        <button class="btn primary">${i('spark',18)}Explain</button>
       </form>
      </div>
      <img class="desk" src="assets/desk.svg" alt="" width="496" height="256">
     </section>
     <div class="line sectionTitle"><h2>Study tools</h2>${btn('browse','Browse topics','grid','link')}</div>
     <div class="cards">${Object.entries(modules).map(([m,[title,,desc]])=>`<button type="button" data-act="tool" data-value="${m}" class="card ${m}">${mark(m)}<strong>${title}</strong><span class="desc">${desc}</span></button>`).join('')}</div>
     <div class="insights"><section class="box daily" id="daily">${daily()}</section><section class="box weekly">${week()}</section></div>
     ${db.history.length?`<div class="line sectionTitle"><h2>Recent activity</h2>${btn('go','View all','','link','history')}</div><section class="box history">${rows(db.history.slice(0,3))}</section>`:''}`;
  }
  function dailyData(){
    const n=Math.floor(Date.parse(today())/86400000);
    const lesson=Lessons[n%Lessons.length],index=Math.floor(n/Lessons.length)%3;
    const q=lesson.checks[index],pivot=(n*7)%4;
    return {...q,lesson:lesson.name,options:q.options.slice(pivot).concat(q.options.slice(0,pivot))};
  }
  function choices(q,pick,action){
    return `<div class="choices">${q.options.map((x,j)=>{
      const css=pick?(x===q.right?'correct':x===pick?'incorrect':'faded'):'';
      return `<button type="button" data-act="${action}" data-value="${j}" class="choice ${css}" ${pick?'disabled':''}><span>${css==='correct'?i('check',16):css==='incorrect'?i('close',16):'ABCD'[j]}</span>${esc(x)}</button>`;
    }).join('')}</div>${pick?`<div class="feedback ${q.right===pick?'yes':''}" role="status"><b>${q.right===pick?'Correct!':'Correct answer — '+esc(q.right)}</b><br> ${esc(q.why)}</div>`:''}`;
  }
  function daily(){
    const q=dailyData();
    return `<div class="line"><h2>${i('bulb',23)}Daily question</h2><span class="tag">${esc(q.lesson)}</span></div>
      <p class="ask">${esc(q.q)}</p>${choices(q,db.practice[today()],'daily')}`;
  }
  function week(){
    const p=db.plan?.data,start=p?.start||today();
    const dates=Array.from({length:7},(_,j)=>Study.addDays(start,j));
    return `<div class="line"><h2>${i('calendar',21)}${p?'Study week':'Next 7 days'}</h2>${p?`<b class="percent">${Study.progress(p)}%</b>`:''}</div>
      <div class="week">${dates.map(date=>{
        const d=parse(date),day=p?.agenda.find(x=>x.date===date);
        return `<div class="day ${day?.done?'done':date===today()?'now':day?'scheduled':''}"><span>${dayNames[d.getDay()].slice(0,2)}</span><b>${day?.done?i('check',16):d.getDate()}</b></div>`;
      }).join('')}</div>
      ${p?`<p class="muted">${p.agenda.filter(x=>x.done).length} of ${p.agenda.length} sessions complete</p>`:'<p class="muted">Set aside time for your next study session.</p>'}
      ${btn('go',p?'View study plan':'Create study plan',p?'calendar':'plus','btn soft wide','plan')}`;
  }
  function browse(target=''){
    browseTarget=target;
    dialog('Browse topics',`<p class="muted">${Lessons.length} offline lessons in 6 subject areas</p>
    <input id="findTopic" placeholder="Search topics or subjects" aria-label="Search topics" autocomplete="off">
    <div id="topicList">${topicList('')}</div>`);
    $('findTopic').focus();
  }
  function topicList(query){
    const items=Study.search(query),groups=[...new Set(items.map(t=>t.subject))];
    return groups.map(g=>`<h3>${g}</h3><div class="chips">${items.filter(t=>t.subject===g).map(t=>btn('selectTopic',t.name,'','chip',t.name)).join('')}</div>`).join('')||'<p class="muted">No built-in matches. Try a shorter name or paste your own text in a study tool.</p>';
  }
  function startTopic(m,topic,source='',run=false,sourceAI=false){
    drafts[m]={...newDraft(),topic,source,sourceAI};go(m);
    if(run)generate();
  }
  function settings(){
    dialog('Settings',`<form id="profileForm">
      ${field('Display name','displayName',`<input id="displayName" maxlength="24" required value="${esc(db.name)}">`)}
      <label class="tick"><input type="checkbox" id="remember" ${db.saveHistory?'checked':''}> Keep recent study activity on this device</label>
      <p class="muted">History includes the last 40 unsaved results. Your saved items and active plan stay here when history is off.</p>
      <div class="actions"><button class="btn primary">Save settings</button>${btn('clear','Clear history','trash')}</div>
      </form><hr><h3>Answer sources</h3>
      <p class="muted">Built-in lessons and text extracts work offline. For other topics, choose AI in a study tool. Downloads and online requests start only when you choose them.</p>
      ${btn('aiHelp','AI options','spark','link')}`);
  }
  function help(){
    dialog('Student Learning Assistant',`<p>Choose a topic to read an explanation, make revision notes or test yourself. The planner uses your dates, subjects and available time.</p>
      <h3>Try a full study session</h3><ol><li>Enter “Java lo inheritance ante enti?” on the dashboard.</li><li>Read the example and the Telugu recap. Make notes or take the quiz.</li><li>Review mistakes and add the topic to a weekly plan.</li></ol>
      <p>Answers are labelled by source. Check important details with your textbook or teacher. Avoid pasting private information.</p>
      <p class="muted">Your progress is stored in this browser. Download study material before changing devices or clearing site data.</p>
      <div class="actions">${btn('browse','Browse topics','book','btn primary')}${btn('aiHelp','AI options','spark')}</div>`);
  }
  function aiHelp(){
    dialog('AI options',`<p>Choose <b>Use AI</b> inside Concept Explainer, Notes Generator or Quiz Generator to see available models for your topic.</p>
      <h3>On your device</h3><p>Qwen needs about 550 MB per download, a supported browser and enough free memory. Use Wi-Fi. Browser AI may also be available. Short English questions work best.</p>
      <h3>OpenAI and Ollama</h3><p>The laptop edition can run an installed Ollama model or use a separately configured OpenAI API key. Online API calls may cost money. No keys are stored in the page.</p>
      <h3>Use ChatGPT</h3><p>Choose <b>View prompt</b> in a study tool. Copy it and paste it into ChatGPT yourself. This app does not read your chats.</p>`);
  }
  const examples={explain:['Machine Learning','OSI Model','Java'],notes:['Data Structures','Deadlock','BFS'],quiz:['DBMS','Stack','AI']};
  function studio(){
    const d=draft(),q=page==='quiz';
    const opts=q?field('Questions','count',select('count',[[3,'3 questions'],[5,'5 questions']],d.count)):
      field('Format','style',select('style',page==='notes'?[['standard','Structured notes'],['short','Quick revision'],['qa','Questions & answers']]:[['standard','Beginner friendly'],['short','Quick overview'],['exam','Exam preparation']],d.style));
    return `<div class="studio">
      <form id="studyForm" class="box inputBox">
       <div class="line"><h2>${mark(page,true)}Study material</h2>${mini('reset','Reset form','reset')}</div>
       <div class="line subjectLabel"><label for="topic">Topic or question</label>${btn('browse','Browse topics','','link',page)}</div>
       <textarea id="topic" placeholder="${page==='explain'?'What is machine learning?':page==='notes'?'e.g. Data structures':'e.g. DBMS'}" rows="2" maxlength="320">${esc(d.topic)}</textarea>
       <div class="chips suggestions">${examples[page].map(x=>btn('sample',x,'','chip',x)).join('')}</div>
       <details class="materials" ${d.source?'open':''}><summary>${i('file',18)}Paste study text ${i('chevron',16)}</summary>
        <textarea id="source" maxlength="14000" rows="6" aria-label="Study text" placeholder="Paste a textbook passage or class notes here.">${esc(d.source)}</textarea>
        <div class="hint">${q?'Build fill-in-the-blank questions from at least three sentences.':'Select key sentences from this material.'} This takes priority over the topic.</div>
       </details>
       ${opts}
       <button class="btn primary wide" id="generate">${i(modules[page][1],19)}${modules[page][3]}</button>
       <div class="line miniLinks">${btn('ai','Use AI','spark','link')}${btn('prompt','View prompt','code','link')}</div>
      </form>
      <section class="box output" id="result" tabindex="-1" aria-label="Study output">${output()}</section>
     </div>`;
  }
  const resultTools=item=>`<div class="tools">${btn('save','', 'save','mini '+(item.saved?'filled':''),'',`aria-pressed="${!!item.saved}" aria-label="${item.saved?'Remove from saved':'Save item'}" title="${item.saved?'Remove from saved':'Save item'}"`)}${mini('copy','Copy text','copy')}${mini('download','Download text','download')}</div>`;
  function markup(text){
    return text.split(/\n/).map(s=>!s.trim()?'':/^#{1,4} /.test(s)?'<h3>'+esc(s.replace(/^#+ /,''))+'</h3>':
      `<p class="${/^[•*-] /.test(s)?'bullet':''}">${esc(s.replace(/^[•*-] /,'')).replace(/\*\*([^*\n]+)\*\*/g,'<strong>$1</strong>')}</p>`).join('');
  }
  function output(){
    const d=draft(),r=d.result;
    if(job)return `<div class="line"><h2>${i('spark')}Preparing your answer</h2>${btn('stop','Stop','stop')}</div><p class="muted" id="status" role="status">${esc(job.status)}</p><div id="partial" class="partial"></div>`;
    let alert=d.error?`<p class="notice" role="alert">${esc(d.error)}</p>`:'';
    if(d.setup)return alert+modelOptions();
    if(!r)return alert+`<div class="empty">${mark(page)}<h2>${page==='quiz'?'Ready for practice?':page==='notes'?'Your revision notes':'Explore a concept'}</h2>
      <p>Choose a built-in topic or paste study text to start offline. For other questions, choose Use AI.</p>
      ${btn('example','Try '+examples[page][0],'play','btn soft',examples[page][0])}</div>`;
    const controls=page==='quiz'&&!r.complete?'':resultTools(r);
    return alert+`<div class="line"><span class="tag">${esc(r.origin)}</span>${controls}</div><h2 class="resultTitle">${esc(r.title)}</h2>`+
      (page==='quiz'?quizBody(r):`<article class="prose">${markup(r.text)}</article>
       ${r.ai?'<p class="notice">AI answers may contain errors. Verify key points with your textbook.</p>':''}
       <div class="actions related">${page==='explain'?btn('related','Make notes','file','btn soft','notes'):btn('editNote','Edit notes','pen')}
       ${btn('related','Take quiz','review','btn soft','quiz')}${btn('addPlan','Plan revision','calendar')}</div>
       ${r.turns.map(turn=>`<div class="turn"><b>${esc(turn.question)}</b><small>${esc(turn.origin)}</small><div class="prose">${markup(turn.answer)}</div></div>`).join('')}
       <form id="followForm"><label for="follow">Ask a follow-up</label>
       <div class="inline"><input id="follow" required maxlength="300" value="${esc(d.follow)}" placeholder="e.g. Give an example"><button class="btn primary">Ask</button></div>
       ${r.lesson?`<div class="chips">${btn('follow','Show example','','chip','Show example')}${btn('follow','Telugu recap','','chip','Telugu recap')}${btn('follow','Test my recall','','chip','Test my recall')}</div>`:''}
       </form>`);
  }
  function refresh(scroll=false){
    if(!$('result'))return;
    $('result').innerHTML=output();
    $('generate').disabled=!!job;
    if(scroll){$('result').focus({preventScroll:true});$('result').scrollIntoView({block:'start'})}
  }
  function sync(){
    const d=draft();
    if(!d||!$('topic'))return;
    Object.assign(d,{topic:$('topic').value,source:$('source').value,style:$('style')?.value||'standard',count:Number($('count')?.value||3)});
  }
  function makeArgs(follow=''){
    const d=draft();
    return {kind:page,topic:d.topic.trim()||'the supplied material',style:d.style,source:d.source.trim(),sourceAI:d.sourceAI,count:d.count,previous:follow?d.result?.text||'':'',follow};
  }
  function makeResult(args,origin,ai=false){
    const lesson=!args.source&&Study.lookup(args.topic);
    return {id:uid(),kind:page,created:Date.now(),title:lesson?.name||Study.tidy(draft().topic)||'My study text',origin,
      ai,args,turns:[],saved:false,lesson:ai?null:lesson?.name};
  }
  function finish(r,text,items){
    const d=draft();
    if(items)Object.assign(r,{items,picks:[],step:0,complete:false});
    else r.text=text;
    Object.assign(d,{result:r,setup:false,follow:'',error:''});
    if(!items)record(r);
    refresh(true);
  }
  function valid(){
    sync();
    if(!draft().topic.trim()&&!draft().source.trim()){
      draft().error='Enter a topic or paste study text first.';refresh();$('topic').focus();return false;
    }
    return true;
  }
  function generate(){
    if(job||!valid())return;
    const d=draft(),a=makeArgs(),t=Study.lookup(a.topic),q=page==='quiz';
    d.follow='';d.setup=false;d.error='';
    try{
      if(a.source){
        finish(makeResult(a,d.sourceAI?'From an AI answer':q?'From your text':'Extracted from your text',d.sourceAI),q?null:Study.extract(a.source,page,a.style),q?Study.sourceQuiz(a.source,a.count):null);
      }else if(t){
        finish(makeResult(a,'Built-in lesson'),q?null:Study.lesson(t,page,a.style),q?Study.questions(t,a.count):null);
      }else aiOptions();
    }catch(e){d.error=e.message;refresh(true)}
  }
  function followUp(value){
    if(job)return;
    const d=draft(),r=d.result,t=Study.lookup(r.lesson||''),question=value.trim();
    if(!question)return;
    let answer='';
    if(t){
      if(/^(give (me )?(an |one )?|show )?(example|examples|oka example)[?.! ]*$/i.test(question))answer=t.example;
      else if(/^(telugu( recap| lo)?|in telugu|telugu lo cheppu)[?.! ]*$/i.test(question))answer=t.telugu;
      else if(question==='Test my recall'){startTopic('quiz',t.name,'',true);return}
      else answer=t.checks.find(c=>c.q.toLowerCase()===question.toLowerCase())?.why||'';
    }
    d.follow=question;
    if(answer){addTurn(r,question,answer,'Built-in lesson');return}
    aiOptions(question);
  }
  function addTurn(r,question,answer,origin){
    r.turns.push({question,answer,origin});draft().follow='';draft().setup=false;draft().error='';record(r);refresh();
    $('followForm')?.scrollIntoView({block:'end'});
  }
  async function aiOptions(follow=''){
    if(job||!valid())return;
    const d=draft();
    d.follow=follow;d.setup=true;d.error='';
    services={checking:true};refresh(true);
    const equipment=await Answers.inspect();
    if(equipment.local){
      try{
        const response=await fetch('/api/config',{signal:AbortSignal.timeout(4000)});
        if(response.ok)equipment.openai=(await response.json()).model;
      }catch{}
    }
    if(d!==draft()||!d.setup||job)return;
    services=equipment;
    if(preferred?.kind==='mini'&&equipment.mini&&page!=='quiz')runAI(preferred);
    else refresh();
  }
  function modelOptions(){
    const d=draft(),s=services;
    const head=`<div class="line"><h2>${i('spark',22)}AI study help</h2>${mini('closeAI','Close AI options','close')}</div>
    <p class="ask">${esc(d.follow||d.topic||'Your study text')}</p>`;
    if(s.checking)return head+'<p role="status">Checking available models…</p>';
    return head+`<p class="muted">Choose a model to run your ${d.follow?'follow-up':'study prompt'} here. Check generated material before using it.</p>
      ${s.openai?`<div class="option"><h3>OpenAI · ${esc(s.openai)}</h3><p>Send this prompt, including any pasted text, to OpenAI. API charges may apply.</p>${btn('openai','Generate with OpenAI','spark','btn primary')}</div>`:''}
      ${s.models?.length?`<div class="option">${field('Local Ollama','ollama',select('ollama',s.models.map(x=>[x,x]),preferred?.model))}${btn('ollama','Run locally','play','btn primary')}</div>`:''}
      ${['available','downloadable','downloading'].includes(s.native)?`<div class="option"><h3>Browser AI</h3><p>${s.native==='available'?'Ready on this device.':'May require a separate download of several GB.'}</p>${btn('native','Use browser AI','spark')}</div>`:''}
      ${s.canDownload?`<div class="option"><h3>Qwen2.5 · 0.5B</h3><p>${s.mini?'Ready on this device.':s.cached?'Saved model detected. Missing files may need to download.':'About 550 MB over Wi-Fi. Loads from Hugging Face and jsDelivr, then runs on this device.'} Best for short English prompts. ${page==='quiz'?'The app turns a short AI passage into missing-word questions.':''}</p>
      ${btn('mini',s.cached||s.mini?'Generate with Qwen':'Download & generate',s.cached||s.mini?'spark':'download','btn primary')}</div>`:'<p>Use the laptop edition with Python for access to additional models.</p>'}
      <div class="actions">${btn('prompt','View prompt','code')}${btn('browse','Offline topics','book','btn',page)}${btn('aiHelp','AI options','help','link')}</div>`;
  }
  function stop(){
    if(job){const old=job;job=null;old.controller.abort();if(draft())draft().setup=false}
  }
  async function runAI(provider){
    if(job)return;
    const d=draft(),a=makeArgs(d.follow),controller=new AbortController();
    const passage=page==='quiz'&&provider.kind==='mini';
    const prompt=Study.makePrompt(passage?{...a,kind:'passage'}:a);
    const current=job={controller,status:'Preparing your answer…'};
    const update=s=>{if(job===current&&$('status'))$('status').textContent=s};
    const partial=s=>{if(job===current&&$('partial'))$('partial').textContent=s};
    d.error='';refresh(true);
    const timeout=setTimeout(()=>controller.abort(),15*60*1000);
    try{
      let result;
      if(provider.kind==='openai'){
        const response=await fetch('/api/openai',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({prompt}),signal:controller.signal});
        const x=await response.json();
        if(!response.ok||!x.response)throw Error(x.error||'OpenAI did not return text.');
        result={text:x.response,source:'OpenAI · '+x.model};
      }else result=await Answers.run(provider,prompt,controller.signal,update,partial);
      if(job!==current)return;
      const questions=passage?Study.sourceQuiz(result.text,a.count):page==='quiz'?Study.parseQuiz(result.text,a.count):null;
      job=null;preferred=provider;d.setup=false;
      if(a.follow)addTurn(d.result,a.follow,result.text,result.source);
      else finish(makeResult(a,result.source+(passage?' · Word practice':''),true),result.text,questions);
    }catch(e){
      if(job!==current)return;
      job=null;preferred=null;d.setup=true;d.error=controller.signal.aborted?'Timed out. Try a shorter question.':e.message;
      refresh(true);
    }finally{clearTimeout(timeout)}
  }
  function quizBody(r){
    if(r.complete){
      const score=Study.score(r);
      return `${r.ai?'<p class="notice">This quiz uses AI material. Verify the answer key with your textbook.</p>':''}<div class="score"><b>${score} / ${r.items.length}</b><h3>${score===r.items.length?'All correct!':'Quiz complete'}</h3></div>
        <div class="actions">${score!==r.items.length?btn('retry','Retry missed','reset','btn primary','missed'):''}${btn('retry','Retake quiz','play','btn soft','all')}${btn('related','Review topic','book','btn','explain')}</div>
        <h3>Answer review</h3>${r.items.map((q,n)=>`<div class="reviewRow"><b>${n+1}. ${esc(q.q)}</b>
        <p class="${q.right===r.picks[n]?'good':'bad'}">Your answer — ${esc(r.picks[n])}</p>
        ${r.picks[n]===q.right?'':`<p class="good">Correct answer — ${esc(q.right)}</p>`}<p class="muted">${esc(q.why)}</p></div>`).join('')}`;
    }
    const j=r.step,question=r.items[j],picked=r.picks[j];
    return `<div class="line"><strong>Question ${j+1} of ${r.items.length}</strong><span>${Study.score(r)} correct</span></div>
      <progress value="${r.picks.length}" max="${r.items.length}"></progress>
      <p class="ask">${esc(question.q)}</p>${choices(question,picked,'pick')}
      ${picked?`<div class="actions">${btn('next',j===r.items.length-1?'See results':'Next question','','btn primary')}</div>`:''}
      ${r.ai?'<p class="hint">AI quiz. Check answers with a reliable source.</p>':''}`;
  }
  function next(){
    const r=active();
    if(!r.picks[r.step])return;
    if(r.step===r.items.length-1){r.complete=true;record(r)}
    else r.step++;
    refresh(true);
  }
  function editFields(){
    return planDraft||{topics:'',minutes:60,days:[1,2,3,4,5,6,0],start:today(),goal:'learn'};
  }
  function planner(){
    const p=db.plan?.data;
    if(editPlan||!p){
      const f=editFields();
      return `<div class="studio planForm"><form id="planForm" class="box">
        <div class="line"><h2>${mark('plan',true)}Plan a week</h2>${btn('planExample','Try example','dice','link')}</div>
        <div class="line subjectLabel"><label for="topics">Subjects or topics</label>${btn('browse','Browse topics','','link','plan')}</div>
        <textarea id="topics" rows="4" required maxlength="1560" placeholder="Machine Learning, DBMS, Java, Data Structures">${esc(f.topics)}</textarea>
        <div class="hint">Separate topics with commas or new lines.</div>
        ${field('Study goal','goal',select('goal',[['learn','Learn new topics'],['exam','Prepare for an exam'],['practice','Practice problem solving']],f.goal))}
        <div class="split">${field('Start date','start',`<input type="date" required id="start" value="${esc(f.start)}">`)}
        ${field('Minutes per day','minutes',`<input type="number" id="minutes" required min="15" max="240" value="${esc(f.minutes)}">`)}</div>
        <fieldset><legend>Study days</legend><div class="days">${[1,2,3,4,5,6,0].map(j=>`<label><input type="checkbox" name="day" value="${j}" ${f.days.includes(j)?'checked':''}><span>${dayNames[j]}</span></label>`).join('')}</div></fieldset>
        <div id="planError" role="alert"></div>
        <div class="actions"><button class="btn primary">${i('calendar')}Create study plan</button>${p?btn('cancelPlan','Cancel'):''}</div>
       </form><div class="box empty"><img class="planArt" src="assets/desk.svg" width="260" height="135" alt=""><h2>Your weekly schedule</h2>
       <p>Study sessions include time for learning, practice and recall. Extra days go to revision. Building a new plan starts a fresh checklist.</p>
       <p class="muted" id="planTotal"></p></div></div>`;
    }
    const done=p.agenda.filter(x=>x.done).length;
    return `<section class="box planOutput"><div class="line"><h2>${mark('plan',true)}${esc(db.plan.title)}</h2>${resultTools(db.plan)}</div>
      <p class="muted">${p.minutes} minutes per study day · ${p.agenda.length*p.minutes} minutes total</p>
      <div class="line"><b>${done} of ${p.agenda.length} sessions complete</b><b class="percent">${Study.progress(p)}%</b></div>
      <progress value="${done}" max="${p.agenda.length}"></progress>
      <div class="actions">${btn('editPlan','Edit plan','pen')}${btn('newPlan','New plan','plus','btn soft')}</div>
      <div class="sessions">${p.agenda.map((d,j)=>`<div class="session ${d.done?'complete':''}">
        <label class="tick"><input type="checkbox" data-session="${j}" ${d.done?'checked':''}>${fmt(parse(d.date),{weekday:'short',day:'numeric',month:'short'})}</label>
        <div><div class="chips">${d.topics.map(x=>btn('learnPlan',x,'book','chip',x)).join('')}</div><p>${d.focus}</p>
        <div class="muted">${d.tasks.map(t=>t.name+' ('+t.minutes+' min)').join(' · ')}</div></div>
      </div>`).join('')}</div></section>`;
  }
  function readPlan(){
    return {topics:$('topics').value,start:$('start').value,goal:$('goal').value,minutes:Number($('minutes').value),days:[...document.querySelectorAll('[name=day]:checked')].map(e=>Number(e.value))};
  }
  function planTotal(){
    if(!$('planForm'))return;
    const f=readPlan();
    $('planTotal').textContent=f.days.length+' study days · '+f.minutes*f.days.length+' minutes';
  }
  function previousPlan(){
    const p=db.plan?.data;
    return p?{...p,topics:p.topics.join(', ')}:null;
  }
  function createPlan(){
    try{
      const p=Study.plan(readPlan());
      const title=fmt(parse(p.start),{day:'numeric',month:'short'})+' – '+fmt(parse(Study.addDays(p.start,6)));
      db.plan={kind:'plan',id:uid(),data:p,created:Date.now(),title,origin:'Weekly study plan',saved:false};
      record(db.plan);persist();planDraft=null;go('plan');
    }catch(e){$('planError').textContent=e.message}
  }
  function rows(list){
    return list.map(r=>`<div class="line historyRow">
      <button data-act="open" data-value="${esc(r.id)}">${mark(r.kind,true)}
       <span><b>${esc(r.title)}</b><small>${modules[r.kind][0]} · ${fmt(new Date(r.created))} ${r.kind==='quiz'?'· '+Study.score(r)+'/'+r.items.length:''}</small></span>
      </button><div class="tools">${mini('toggle',r.saved?'Remove from saved':'Save item','save',r.id).replace('class="mini"','class="mini '+(r.saved?'filled':'')+'"')}${mini('delete','Delete item','trash',r.id)}</div>
     </div>`).join('')||`<div class="empty">${i(page==='saved'?'save':'history',34)}<h2>${page==='saved'?'No saved items here':'No matching activity'}</h2>
       <p>${page==='saved'?'Bookmark a result to keep it here.':'Try a study tool or change your search.'}</p>${btn('go','Open dashboard','grid','btn soft','home')}</div>`;
  }
  function filterHistory(q=''){
    const term=q.toLowerCase().trim();
    return db.history.filter(r=>(page==='history'||r.saved)&&[r.title,modules[r.kind][0],r.data?.topics.join(' ')].join(' ').toLowerCase().includes(term));
  }
  function library(){
    return `<div class="box history"><div class="line searchline"><input id="filter" type="search" placeholder="Search by topic or tool" aria-label="Search activity">${page==='history'?btn('clear','Clear history','trash','link'):''}</div>
      <div id="records">${rows(filterHistory())}</div></div>`;
  }
  function openItem(r){
    if(!r)return;
    if(r.kind==='plan'){db.plan=r;persist()}
    else drafts[r.kind]={...newDraft(),...r.args,result:r,topic:r.args.topic==='the supplied material'?'':r.args.topic,follow:''};
    go(r.kind);if(draft())refresh(true);
  }
  function toggleSaved(r){
    const on=!r.saved;r.saved=on;
    if(db.plan?.id===r.id)db.plan.saved=on;
    for(const d of Object.values(drafts))if(d.result?.id===r.id)d.result.saved=on;
    record(r,on);
    if(!on&&!db.saveHistory)db.history=db.history.filter(a=>a.id!==r.id);
    persist();if(storageOk)toast(on?'Saved to this device':'Removed from saved');
    if(draft())refresh();else if($('records'))$('records').innerHTML=rows(filterHistory($('filter').value));else render();
  }
  function exportText(r){
    const text=r.kind==='plan'?Study.planText(r.data):r.kind==='quiz'?
      'Score '+Study.score(r)+' / '+r.items.length+'\n\n'+r.items.map((x,j)=>[j+1+'. '+x.q,...x.options.map((v,n)=>'ABCD'[n]+'. '+v),'You chose — '+r.picks[j],'Correct — '+x.right,x.why].join('\n')).join('\n\n'):
      [r.text,...r.turns.map(t=>t.question+'\n'+t.answer)].join('\n\n');
    return [r.title,r.origin,'',text.replace(/^#+ /gm,'')].join('\n');
  }
  async function copy(text){
    try{await navigator.clipboard.writeText(text);toast('Copied')}
    catch{
      dialog('Copy text',`<p>Select the text and use Copy on your device.</p><textarea id="manualCopy" readonly rows="10">${esc(text)}</textarea>`);
      $('manualCopy').select();
    }
  }
  function download(r){
    const url=URL.createObjectURL(new Blob([exportText(r)],{type:'text/plain;charset=utf-8'}));
    const a=document.createElement('a');a.href=url;
    a.download=(r.title.replace(/[^\p{L}\p{M}\d_-]+/gu,'_').slice(0,55)||'Study')+'_'+r.kind+'.txt';
    document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
  }
  function closeNav(){
    document.body.classList.remove('opened');$('main').inert=false;$('top').inert=false;
  }
  function planOpen(fields){
    go('plan');planDraft=fields;editPlan=true;render();planTotal();
  }
  function onClick(act,v){
    const d=draft(),r=active();
    switch(act){
      case 'go':case 'tool':go(v);break;
      case 'menu':document.body.classList.add('opened');$('main').inert=true;$('top').inert=true;$('sidebar').querySelector('.nav').focus();break;
      case 'closeNav':closeNav();break;
      case 'close':$('modal').close();break;
      case 'help':closeNav();help();break;
      case 'settings':closeNav();settings();break;
      case 'aiHelp':aiHelp();break;
      case 'browse':browse(v);break;
      case 'selectTopic':
        $('modal').close();
        if(browseTarget==='plan'&&$('topics')){
          $('topics').value=[$('topics').value.trim(),v].filter(Boolean).join(', ');planDraft=readPlan();
        }else if(browseTarget&&draft()){onClick('sample',v)}
        else startTopic('explain',v,'',true);
        break;
      case 'daily':if(!db.practice[today()]){db.practice={[today()]:dailyData().options[+v]};persist();$('daily').innerHTML=daily()}break;
      case 'sample':case 'example':
        stop();drafts[page]={...newDraft(),topic:v,style:d.style,count:d.count};render();
        if(act==='example')generate();else $('topic').focus();break;
      case 'reset':stop();drafts[page]=newDraft();render();$('topic').focus();break;
      case 'prompt':
        if(!valid())break;
        dialog('Study prompt',`<p>Review the text before sharing it with another service.</p>
          <textarea id="promptText" rows="10" aria-label="Study prompt">${esc(Study.makePrompt(makeArgs(d.setup?d.follow:'')))}</textarea>
          <div class="actions">${btn('copyPrompt','Copy prompt','copy','btn primary')}<a class="btn" href="https://chatgpt.com/" target="_blank" rel="noopener noreferrer">Open ChatGPT</a></div>
          <small id="copyStatus" role="status"></small>`);break;
      case 'copyPrompt':{
        const text=$('promptText');
        text.select();$('copyStatus').textContent='Use Copy on your device if prompted.';
        navigator.clipboard?.writeText(text.value).then(()=>{if($('copyStatus'))$('copyStatus').textContent='Copied. Paste the prompt into ChatGPT.'}).catch(()=>text.select());
        break;
      }
      case 'ai':aiOptions();break;
      case 'closeAI':d.setup=false;d.error='';refresh();break;
      case 'ollama':runAI({kind:act,model:$('ollama').value});break;
      case 'native':case 'openai':case 'mini':runAI({kind:act});break;
      case 'stop':stop();refresh();toast('Generation stopped');break;
      case 'pick':
        if(r.picks[r.step])break;
        r.picks[r.step]=r.items[r.step].options[+v];refresh();
        $('result').querySelector('[data-act="next"]').focus();break;
      case 'next':next();break;
      case 'retry':{
        const items=r.items.filter((x,j)=>v!=='missed'||x.right!==r.picks[j]).map(x=>({...x,options:Study.shuffle(x.options)}));
        finish({...r,id:uid(),saved:false,created:Date.now()},null,Study.shuffle(items));break;
      }
      case 'follow':followUp(v);break;
      case 'related':{
        const source=r.changed?r.text:r.args.source||(!r.lesson&&r.kind!=='quiz'?r.text:'');
        startTopic(v,r.title,source,true,!!source&&(r.ai||r.args.sourceAI));break;
      }
      case 'editNote':dialog('Edit notes',`<form id="noteForm"><textarea id="editText" aria-label="Your notes" rows="14" maxlength="30000" required>${esc(r.text)}</textarea><p class="hint">Start a heading with ## and a space. Your edit is saved as a new version.</p><button class="btn primary">Save changes</button></form>`);break;
      case 'addPlan':{
        let f=previousPlan()||editFields();
        f.topics=[...new Set([...f.topics.split(/,\s*/).filter(Boolean),r.title])].join(', ');
        planOpen(f);break;
      }
      case 'editPlan':planOpen(previousPlan());break;
      case 'newPlan':planOpen(null);break;
      case 'planExample':planDraft={...editFields(),topics:'Machine Learning, Data Structures, DBMS, Java, OSI Model',minutes:90,goal:'exam',days:[0,1,2,3,4,5,6]};render();planTotal();break;
      case 'cancelPlan':planDraft=null;go('plan');break;
      case 'learnPlan':startTopic('explain',v,'',true);break;
      case 'save':toggleSaved(r);break;
      case 'copy':copy(exportText(r));break;
      case 'download':download(r);break;
      case 'open':openItem(db.history.find(x=>x.id===v));break;
      case 'toggle':toggleSaved(db.history.find(x=>x.id===v));break;
      case 'clear':case 'delete':
        dialog(act==='clear'?'Clear recent history?':'Delete this item?',`<p>${act==='clear'?'Saved items and your current plan will stay. Unsaved activity will be removed.':'This removes the item from this browser, including any bookmark.'}</p><div class="actions">${btn('confirm','Remove','trash','btn danger',v)}${btn('close','Cancel')}</div>`);break;
      case 'confirm':
        if(v){
          db.history=db.history.filter(x=>x.id!==v);if(db.plan?.id===v)db.plan=null;
          for(const [k,f] of Object.entries(drafts))if(f.result?.id===v)drafts[k]=newDraft();
        }else db.history=db.history.filter(x=>x.saved);
        $('modal').close();persist();render();toast('History updated');break;
    }
  }
  document.addEventListener('click',e=>{
    const b=e.target.closest('[data-act]');if(b&&!b.disabled)onClick(b.dataset.act,b.dataset.value||'');
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!$('modal').open)closeNav();
  });
  document.addEventListener('input',e=>{
    const el=e.target;
    if(el.id==='findTopic')$('topicList').innerHTML=topicList(el.value);
    if(el.id==='filter')$('records').innerHTML=rows(filterHistory(el.value));
    if(el.closest('#studyForm')){
      if(el.id==='source')draft().sourceAI=false;
      stop();sync();Object.assign(draft(),{result:null,setup:false,error:'',follow:''});refresh();
    }
    if(el.closest('#planForm')){planDraft=readPlan();planTotal()}
  });
  document.addEventListener('change',e=>{
    if(e.target.dataset.session!==undefined){
      const p=db.plan;p.data.agenda[+e.target.dataset.session].done=e.target.checked;
      record(p);persist();render();
      document.querySelector('[data-session="'+e.target.dataset.session+'"]')?.focus({preventScroll:true});
    }
  });
  document.addEventListener('submit',e=>{
    e.preventDefault();
    switch(e.target.id){
      case 'quick':if($('quickTopic').value.trim())startTopic('explain',$('quickTopic').value.trim(),'',true);else $('quickTopic').focus();break;
      case 'studyForm':generate();break;
      case 'followForm':followUp($('follow').value);break;
      case 'planForm':createPlan();break;
      case 'profileForm':{
        const name=$('displayName').value.trim();if(!name)return $('displayName').focus();
        db.name=name;db.saveHistory=$('remember').checked;persist();$('modal').close();render();toast('Settings saved');break;
      }
      case 'noteForm':{
        const text=$('editText').value.trim();if(!text)return;
        const r={...active(),text,changed:true,lesson:null,origin:'Edited notes',turns:[],id:uid(),saved:true,created:Date.now()};
        draft().result=r;record(r,true);$('modal').close();refresh();toast('Edited notes saved');break;
      }
    }
  });
  render();
})();
