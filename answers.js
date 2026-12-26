/* Local inference only. The UI passes one immutable copy of the active prompt.
   The optional web model runs inside a worker so Stop can interrupt computation. */
const Answers = (() => {
  'use strict';
  const modelName='onnx-community/Qwen2.5-0.5B-Instruct';
  const sourceTitle = ({kind,model}) => ({
    native:'Browser AI',ollama:'Ollama · '+model,mini:'Qwen2.5 · 0.5B',example:'Offline example',extract:'Extractive summary'
  }[kind] || 'On device');
  const localServer = () => !!globalThis.LOCAL_STUDY_SERVER && globalThis.location?.hostname==='127.0.0.1';
  const interrupted = () => new DOMException('Stopped','AbortError');
  const validate = (value) => {
    if(typeof value!=='string'||!value.trim()) throw new Error('The model returned no text. Shorten the prompt or try another model.');
    return value.trim();
  };
  let worker=null, miniReady=false;
  function destroyMini(){
    if(worker)worker.terminate();
    worker=null;miniReady=false;
  }
  async function inspect(){
    const browser=async()=>{
      try {
        if(globalThis.LanguageModel?.availability) return await globalThis.LanguageModel.availability();
      } catch {}
      return 'unavailable';
    };
    const local=async()=>{
      if(!localServer())return [];
      try{
        const res=await fetch('/api/models',{cache:'no-store',signal:AbortSignal.timeout(5500)});
        if(!res.ok)return [];
        const body=await res.json();
        return Array.isArray(body.models)?body.models.filter(m=>typeof m==='string'&&m.trim()):[];
      }catch{return []}
    };
    const cachedModel=async()=>{
      if(miniReady||!globalThis.caches)return false;
      try{
        const url='https://huggingface.co/'+modelName+'/resolve/main/onnx/model_quantized.onnx';
        const found=await globalThis.caches.match(url);
        return !!found?.ok;
      }catch{return false}
    };
    const [native,models,cached]=await Promise.all([browser(),local(),cachedModel()]);
    return {native,models,cached,mini:miniReady,canDownload:typeof Worker!=='undefined'&&typeof WebAssembly!=='undefined',local:localServer()};
  }
  function autoProvider(available,chosen){
    const live=[];
    for(const model of available.models)live.push({kind:'ollama',model});
    if(available.native==='available')live.push({kind:'native'});
    if(available.mini||available.cached)live.push({kind:'mini'});
    const same=live.find(x=>x.kind===chosen?.kind && x.model===chosen?.model);
    return same||live[0]||null;
  }
  async function runNative(prompt,signal,update){
    let session;
    try{
      if(!globalThis.LanguageModel?.create) throw new Error('Browser AI is unavailable on this device.');
      session=await globalThis.LanguageModel.create({signal,monitor(m){
        m.addEventListener('downloadprogress',ev=>update('Downloading browser AI · '+Math.round(100*ev.loaded)+'%'));
      }});
      signal.throwIfAborted();
      update('Generating on this device…');
      return await session.prompt(prompt,{signal});
    }finally{
      try{session?.destroy()}catch{}
    }
  }
  async function runLocal(prompt,model,signal){
    if(!localServer()||!model)throw new Error('Open the Python launcher and choose a local Ollama model.');
    const res=await fetch('/api/generate',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({model,prompt}),signal});
    let result;
    try{result=await res.json()}catch{throw new Error('The local model server did not return valid JSON. Restart study_server.py.')}
    if(!res.ok)throw new Error(result.error||'Ollama did not return a response.');
    return result.response;
  }

  // This function becomes a separate module worker, including on file:// openings.
  // Fetch runtime files only after the user explicitly chooses the web model.
  function webModelWorker(){
    let pipe, streamerClass;
    self.onmessage=async ({data})=>{
      let stage='library';
      const send=(kind,value)=>self.postMessage({kind,value});
      try {
        if(!pipe){
          send('status','Loading the AI runtime…');
          const {pipeline,env,TextStreamer}=await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1');
          env.allowLocalModels=false;
          env.useBrowserCache=typeof caches!=='undefined';
          env.backends.onnx.wasm.numThreads=1;
          streamerClass=TextStreamer;
          stage='weights';
          send('status','Loading Qwen2.5 from disk or downloading it…');
          let last=0;
          pipe=await pipeline('text-generation',data.model,{
            dtype:'q8',device:'wasm',
            progress_callback(p){
              if(p.status==='progress'&&p.file?.endsWith('.onnx')&&Date.now()-last>250){
                last=Date.now();
                const amount=p.total?Math.min(100,Math.round(p.loaded*100/p.total))+'%':Math.round(p.loaded/1e6)+' MB';
                send('status','Loading model · '+amount);
              }
            }
          });
          send('ready',true);
        }
        stage='inference';
        const chat=[
          {role:'system',content:'Answer the request directly. Use the supplied task, context and constraints. Do not restate the prompt or discuss how you will answer. Avoid unrelated details.'},
          {role:'user',content:data.prompt}
        ];
        const ids=pipe.tokenizer.apply_chat_template(chat,{tokenize:true,add_generation_prompt:true,return_tensor:false});
        const tokens=ids.dims?.at(-1)||ids.length;
        if(tokens>3500){
          send('error','This small model needs a shorter prompt. Reduce the source material or use Ollama.');
          return;
        }
        send('status','Generating on this device…');
        let answer='';
        const streamer=new streamerClass(pipe.tokenizer,{skip_prompt:true,skip_special_tokens:true,
          callback_function(chunk){answer+=chunk;send('text',answer);}
        });
        const result=await pipe(chat,{max_new_tokens:720,do_sample:false,repetition_penalty:1.08,streamer,return_full_text:false});
        const output=result?.[0]?.generated_text;
        const lastMessage=Array.isArray(output)?output.at(-1):null;
        const text=lastMessage?.role==='assistant'?lastMessage.content:typeof output==='string'?output:answer;
        send('done',text||answer);
      }catch{
        const tips={
          library:'The browser could not load the AI runtime from jsDelivr. Check the connection or try the laptop edition.',
          weights:'The model could not load. Check access to Hugging Face and your device’s free memory, or use a laptop.',
          inference:'The small model could not finish. Try a shorter prompt or another model.'
        };
        send('error',tips[stage]);
      }
    };
  }
  function runMini(prompt,signal,update,partial){
    return new Promise((resolve,reject)=>{
      if(!worker){
        const code='('+webModelWorker.toString()+')();';
        const url=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));
        try{worker=new Worker(url,{type:'module',name:'prompt-assistant-inference'})}
        catch{reject(new Error('This browser cannot start an AI worker. Try the Python edition.'));return}
        finally{URL.revokeObjectURL(url)}
      }
      const current=worker;
      function finish(error,value){
        signal.removeEventListener('abort',stop);
        current.onmessage=null;
        current.onerror=null;
        if(error){destroyMini();reject(error)}else resolve(value);
      }
      function stop(){finish(interrupted())}
      signal.addEventListener('abort',stop,{once:true});
      current.onerror=()=>finish(new Error('The web model stopped unexpectedly. Check your connection and memory, or try Ollama.'));
      current.onmessage=({data:{kind,value}})=>{
        if(kind==='status')update(value);
        else if(kind==='text')partial(value);
        else if(kind==='ready')miniReady=true;
        else if(kind==='error')finish(new Error(value));
        else if(kind==='done')finish(null,value);
      };
      current.postMessage({prompt,model:modelName});
    });
  }
  async function run(provider,prompt,signal,update=()=>{},partial=()=>{}){
    if(typeof prompt!=='string'||!prompt.trim())throw new Error('Generate a prompt first.');
    signal.throwIfAborted();
    let value;
    if(provider.kind==='native')value=await runNative(prompt,signal,update);
    else if(provider.kind==='ollama')value=await runLocal(prompt,provider.model,signal);
    else if(provider.kind==='mini')value=await runMini(prompt,signal,update,partial);
    else throw new Error('Choose an AI model.');
    signal.throwIfAborted();
    return {text:validate(value),source:sourceTitle(provider),prompt,kind:provider.kind};
  }
  return {inspect,run,autoProvider,sourceTitle,destroyMini};
})();
if(typeof module!=='undefined')module.exports=Answers;
