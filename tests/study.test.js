const test=require('node:test'),assert=require('node:assert/strict');
const Study=require(require('node:fs').existsSync(require('node:path').join(__dirname,'../study.js'))?'../study.js':'../dist/study.js');
const bank=Study.lessons;
test('30 unique topic titles in 6 subject areas',()=>{
  assert.equal(new Set(bank.map(t=>t.name)).size,30);
  assert.equal(new Set(bank.map(t=>t.subject)).size,6);
  for(const t of bank)assert.equal(Study.lookup(t.name),t);
});
test('all authored aliases resolve',()=>{
  for(const t of bank)for(const alias of t.aliases)assert.equal(Study.lookup(alias)?.name,t.name,alias);
});
test('recognizes natural language and Telugu in English letters',()=>{
  for(const [question,topic] of [['Java lo inheritance ante enti?','Inheritance in Java'],['Explain the OSI model in simple words','OSI Model'],['what is a queue?','Queue'],['DBMS gurinchi cheppu','Database Management Systems'],['What is machine learning?','Machine Learning']])
    assert.equal(Study.lookup(question)?.name,topic);
});
test('does not turn unfamiliar subjects or compound questions into unrelated lessons',()=>{
  for(const s of ['','Explain photosynthesis','DBMS vs OS','Java streams','graphical models'])assert.equal(Study.lookup(s),null);
});
test('search supports course names, fragments and abbreviations',()=>{
  assert.equal(Study.search('ml')[0].name,'Machine Learning');
  assert.equal(Study.search('Data Structures').length,5);
  assert.equal(Study.search('inherit')[0].name,'Inheritance in Java');
});
test('all 150 lesson checks have four unique options, one key and feedback',()=>{
  for(const t of bank){
    const list=Study.questions(t,5);
    assert.equal(list.length,5);assert.equal(new Set(list.map(x=>x.q)).size,5);
    for(const x of list){
      assert.equal(x.options.length,4);
      assert.equal(new Set(x.options).size,4);
      assert.equal(x.options.filter(k=>k===x.right).length,1);
      assert.ok(x.why.length>12);
    }
    assert.equal(Study.questions(t,3).length,3);
  }
});
test('short, structured and Q&A notes are different and contain the correct topic',()=>{
  for(const t of bank){
    const variants=['short','standard','qa'].map(style=>Study.lesson(t,'notes',style));
    assert.equal(new Set(variants).size,3);variants.forEach(x=>assert.ok(x.includes(t.definition)));
    assert.ok(variants[2].includes(t.checks[0].q));
  }
});
test('every explanation has a worked example and Telugu recap',()=>{
  for(const t of bank){
    const x=Study.lesson(t,'explain','exam');
    assert.ok(x.includes(t.telugu)&&x.includes(t.example)&&x.includes('Exam practice'));
  }
});
test('source extraction preserves the original sentences',()=>{
  const raw='Water moves through a cycle. Water evaporates into the air. Water condenses to form clouds. Precipitation returns water to the surface.';
  const text=Study.extract(raw,'notes','short');
  const lines=text.split('\n').filter(x=>x.startsWith('•'));
  assert.equal(lines.length,3);for(const s of lines)assert.ok(raw.includes(s.slice(2)));
});
test('paste-to-quiz always fills a real gap with an answer from the passage',()=>{
  const text='Plants use sunlight to make sugar. Chlorophyll absorbs light energy in leaves. Oxygen is released as a byproduct. Roots absorb water from the soil.';
  const quiz=Study.sourceQuiz(text,5);assert.equal(quiz.length,5);
  for(const x of quiz){
    assert.equal(x.q.split('\n')[1].replaceAll('_____',x.right).toLowerCase(),x.why.toLowerCase());
    assert.ok(text.includes(x.why));assert.equal(new Set(x.options).size,4);
  }
});
test('poor source text asks for more content',()=>{
  assert.throws(()=>Study.sourceQuiz('...'));
  assert.throws(()=>Study.extract('  ','notes'));
});
const config={topics:'AI, DBMS, OS',start:'2026-12-29',minutes:65,days:[1,2,3,4,5,6,0],goal:'exam'};
test('plan starts on selected date and crosses year boundary',()=>{
  const x=Study.plan(config);
  assert.equal(x.agenda[0].date,'2026-12-29');assert.equal(x.agenda[6].date,'2027-01-04');
  assert.equal(x.agenda.at(-1).focus,'Weekly review');
});
test('availability filters specific weekdays with no lost topics',()=>{
  const p=Study.plan({...config,days:[0,1]});
  assert.deepEqual(p.agenda.map(x=>x.date),['2027-01-03','2027-01-04']);
  assert.deepEqual(p.agenda[0].topics,['AI','OS']);
  p.agenda[0].done=true;assert.equal(Study.progress(p),50);
});
test('daily time split always adds up',()=>{
  for(const minutes of [15,31,45,60,121,240])for(const goal of ['exam','learning','practice']){
    for(const d of Study.plan({...config,goal,minutes}).agenda)assert.equal(d.tasks.reduce((s,a)=>s+a.minutes,0),minutes);
  }
});
test('invalid date, duration, day or topic cannot generate a plan',()=>{
  for(const override of [{days:[]},{topics:' ;\\n, '.replace('\\n','')},{minutes:12},{minutes:Infinity},{minutes:20.5},{start:'2026-02-30'}])
    assert.throws(()=>Study.plan({...config,...override}));
});
test('progress and export reflect completed days',()=>{
  const p=Study.plan(config);p.agenda[0].done=true;
  assert.equal(Study.progress(p),14);
  assert.match(Study.planText(p),/^\[x\] 2026-12-29/);
});
test('score counts only correct picks, not blanks',()=>{
  const items=Study.questions(bank[0],3);
  assert.equal(Study.score({items,picks:[items[0].right,'wrong']}),1);
});
test('AI quiz accepts structured text and preserves keys',()=>{
  const items=Study.questions(bank[0],3);
  const output=Study.parseQuiz('Quiz\n'+JSON.stringify(items)+'\n',3);
  assert.deepEqual(output.map(a=>a.right),items.map(a=>a.right));
});
test('incomplete or inconsistent AI responses are rejected',()=>{
  const item=Study.questions(bank[0],3)[0];
  for(const input of ['not json','[]',JSON.stringify([null]),JSON.stringify([{...item,right:'none'}]),JSON.stringify([{...item,options:['a','b','c','a']}])])assert.throws(()=>Study.parseQuiz(input,1));
  assert.throws(()=>Study.parseQuiz(JSON.stringify([item,item]),2));
});
test('follow-up includes the topic, source and answer',()=>{
  const p=Study.makePrompt({kind:'explain',topic:'Trees',source:'Branch',previous:'First explanation',follow:'Why?'});
  for(const term of ['Trees','Branch','First explanation','Why?'])assert.ok(p.includes(term));
});
test('a quiz based on formatted output ignores headings and conversational introductions',()=>{
  const body='Sure! Let’s look at Java.\n**Definition:**\nA Java program can declare several classes. Each object may have its own variables. A constructor initializes the instance.\n## Final example';
  for(let i=0;i<15;i++){
    const items=Study.sourceQuiz(body,3);
    for(const item of items){
      assert.ok(item.why.split(' ').length>=4);
      assert.doesNotMatch(item.why,/Sure|Definition|Final example|\*/);
    }
  }
});
test('zero-content and short extracts never report a fabricated question count',()=>{
  assert.throws(()=>Study.sourceQuiz('This is a sample. That is a sample.',5));
});
test('a Qwen passage prompt requests fresh factual material',()=>{
  const prompt=Study.makePrompt({kind:'passage',topic:'Java'});
  assert.match(prompt,/complete factual sentences/);assert.match(prompt,/Java/);
});
const AI=require(require('node:fs').existsSync(require('node:path').join(__dirname,'../answers.js'))?'../answers.js':'../dist/answers.js');
test('browser model gets the selected wording and releases its session',async()=>{
  let asked='',closed=false;
  globalThis.LanguageModel={create:async()=>({prompt:async p=>(asked=p,'Answer'),destroy:()=>{closed=true}})};
  try{
    const text=Study.makePrompt({kind:'notes',topic:'Java',style:'short'});
    const answer=await AI.run({kind:'native'},text,new AbortController().signal);
    assert.equal(asked,text);assert.equal(answer.text,'Answer');assert.equal(closed,true);
  }finally{delete globalThis.LanguageModel}
});
test('cancelled generations cannot start model requests',async()=>{
  const ctl=new AbortController();ctl.abort();
  await assert.rejects(AI.run({kind:'native'},'Explain',ctl.signal),{name:'AbortError'});
});
test('an unavailable model or empty prompt reports a useful error',async()=>{
  const ctl=new AbortController();
  await assert.rejects(AI.run({kind:'unknown'},'topic',ctl.signal),/Choose/);
  await assert.rejects(AI.run({kind:'native'},' ',ctl.signal),/prompt/);
});
