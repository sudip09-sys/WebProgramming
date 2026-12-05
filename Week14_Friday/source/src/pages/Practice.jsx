import React from 'react';
import {Link,useParams} from 'react-router-dom';
import useFetch from '../hooks/useFetch.js';
import {POSTS,responseMeta,isJSON} from '../utils/api.js';
import {PageHeading,Status,Code} from '../components/ui.jsx';

function createPractice({React,Link,useParams,useFetch,POSTS,responseMeta,isJSON,PageHeading,Status,Code}){
  const {createElement:h,Fragment,useState,useEffect,useRef}=React;
  const div=(className,...children)=>h("div",{className},...children);
  const p=(text,className)=>h("p",{className},text);
  const btn=(text,onClick,className="",disabled=false)=>h("button",{type:"button",onClick,className,disabled},text);
  const panel=(...children)=>h("section",{className:"panel"},...children);
  const actions=(...children)=>div("actions",...children);
  const tag=(text,kind="")=>h("span",{className:"pill "+kind},text);
  const code=text=>h(Code,null,text);
  const link=(to,text,className="button")=>h(Link,{to,className},text);
  const metrics=(items)=>div("metric-grid",...items.map(([value,label])=>h("div",{key:label},h("strong",null,value),h("span",null,label))));
  const exercises=[
    {id:"effect",num:"01",title:"Request race",desc:"Two requests, one finish line. Watch cleanup cancel the older request.",concept:"useEffect · AbortController",symbol:"⇄"},
    {id:"post",num:"02",title:"Post reader",desc:"Turn a public API response into a tiny reading app.",concept:"fetch · loading/error/data",symbol:"Aa"},
    {id:"json",num:"03",title:"JSON workbench",desc:"Two decoders, one input. Compare their actual outputs.",concept:"JSON.parse · response.json",symbol:"{ }"},
    {id:"inspect",num:"04",title:"Response inspector",desc:"Trace an API response through three validation gates.",concept:"Headers · status · validation",symbol:"✓"}
  ];
  function ExerciseIndex(){return h(Fragment,null,h(PageHeading,{kicker:"Practice bench",title:"Choose an experiment",description:"Four small tools, each with its own controls and results."}),div("task-grid",exercises.map(x=>h(Link,{className:"task-card creative-task","data-module":x.id,key:x.id,to:"/practice/"+x.id},h("span",{className:"task-num"},x.symbol),div("",h("h2",null,x.title),p(x.desc),h("small",null,x.concept)),h("span",{className:"arrow"},"↗")))))}
  function waitFor(ms,signal){
    return new Promise((resolve,reject)=>{
      if(signal.aborted){reject(new DOMException("Request aborted","AbortError"));return;}
      const stop=()=>{clearTimeout(timer);reject(new DOMException("Request aborted","AbortError"));};
      const timer=setTimeout(()=>{signal.removeEventListener("abort",stop);resolve()},ms);
      signal.addEventListener("abort",stop,{once:true});
    });
  }
  const elapsed=(start)=>Math.max(0,Math.round(performance.now()-start));
  function EffectLab(){
    const [job,setJob]=useState(null),[lanes,setLanes]=useState([]),[events,setEvents]=useState([]),[winner,setWinner]=useState(null),[clock,setClock]=useState(0);
    const nextId=useRef(0),oldCancelled=useRef(null),auto=useRef(null),resetting=useRef(false);
    const report=(message)=>setEvents(prev=>[...prev.slice(-7),message]);
    useEffect(()=>()=>clearTimeout(auto.current),[]);
    useEffect(()=>{
      if(!lanes.some(row=>row.state==="running"))return;
      const timer=setInterval(()=>setClock(performance.now()),70);
      return()=>clearInterval(timer);
    },[lanes]);
    useEffect(()=>{
      if(!job)return;
      const ctrl=new AbortController(),started=performance.now();
      let active=true,finished=false;
      resetting.current=false;
      if(oldCancelled.current){const old=oldCancelled.current;
        setLanes(prev=>prev.map(row=>row.id===old.id?{...row,state:"cancelled",duration:old.duration}:row));
        report("Request "+old.id+" → cancelled in cleanup");
        oldCancelled.current=null;
      }
      setClock(started);
      setLanes(prev=>[...prev.slice(-3),{...job,started,state:"running",duration:0}]);
      report("Request "+job.id+" → started ("+job.ms+" ms)");
      async function load(){try{
        await waitFor(job.ms,ctrl.signal); finished=true;
        if(active){const duration=elapsed(started);setLanes(prev=>prev.map(row=>row.id===job.id?{...row,state:"displayed",duration}:row));setWinner({id:job.id,label:job.label,duration});report("Request "+job.id+" → displayed");}
      }catch(error){if(active&&error.name!=="AbortError")report(error.message);}}
      load();
      return ()=>{active=false;ctrl.abort();if(!finished&&!resetting.current)oldCancelled.current={id:job.id,duration:elapsed(started)}};
    },[job]);
    function launch(ms,label){setJob({id:++nextId.current,ms,label})}
    function manual(ms,label){clearTimeout(auto.current);launch(ms,label)}
    function race(){clearTimeout(auto.current);launch(2200,"Slow lane");auto.current=setTimeout(()=>launch(350,"Fast lane"),400)}
    function reset(){clearTimeout(auto.current);resetting.current=true;oldCancelled.current=null;setJob(null);setLanes([]);setWinner(null);setEvents([])}
    return h(Fragment,null,
      panel(div("section-top",div("",h("h2",null,"Request race track"),p("Start a race to see the faster request replace the earlier one.")),tag("Simulation")),
        div("race-score",div("",p("CURRENT RESULT","micro-label"),h("strong",null,winner?"Request "+winner.id+" · "+winner.label:"Waiting for a response"),p(winner?"Displayed after "+winner.duration+" ms":"No response displayed yet.")),div("race-signal",h("span",{"aria-hidden":"true"},winner?"✓":"…"),p(winner?"RECEIVED":"READY","micro-label"))),
        actions(btn("Run race ↗",race,"primary"),btn("Start slow · 2.2s",()=>manual(2200,"Slow lane")),btn("Start fast · 0.35s",()=>manual(350,"Fast lane")),btn("Reset",reset)),
        div("race-track",lanes.length?lanes.map(row=>{
          const ms=row.state==="running"?Math.max(0,Math.round(clock-row.started)):row.duration;
          const percent=Math.min(100,Math.max(0,ms/row.ms*100));
          return h("div",{className:"race-lane","data-state":row.state,key:row.id},div("race-lane-top",h("strong",null,"#"+row.id+" · "+row.label),tag(row.state,row.state==="displayed"?"green":row.state==="cancelled"?"red":"")),h("div",{className:"race-bar",role:"progressbar","aria-label":"Request "+row.id,"aria-valuemin":0,"aria-valuemax":100,"aria-valuenow":Math.round(percent)},h("span",{style:{width:percent+"%"}})),div("race-lane-top",h("small",null,ms+" ms elapsed"),h("small",null,row.ms+" ms target")));
        }):div("empty-track","The lanes will appear when you start a request.")),
        h("ol",{className:"event-log","aria-live":"polite"},events.map((e,i)=>h("li",{key:i},h("span",null,String(i+1).padStart(2,"0")),e)))),
      panel(h("h2",null,"Why not async useEffect?"),p("An async function returns a Promise. The effect must return nothing or a cleanup function, so the async function belongs inside the effect."),code("useEffect(() => {\n  const controller = new AbortController();\n  async function load() {\n    const res = await fetch(url, { signal: controller.signal });\n    // handle the response\n  }\n  load();\n  return () => controller.abort();\n}, [url]);"))
    );
  }
  function PostLab(){
    const [id,setId]=useState(1),[draft,setDraft]=useState("1"),[view,setView]=useState("reader"),[validation,setValidation]=useState("");
    const result=useFetch(POSTS+"/"+id,{cacheEnabled:false});
    const post=result.data;
    function choose(next){setId(next);setDraft(String(next));setValidation("");if(next===id)result.refetch()}
    function submit(e){e.preventDefault();const n=Number(draft);if(!Number.isInteger(n)||n<1||n>99999){setValidation("Use a whole post ID from 1 to 99999.");return}choose(n)}
    const current=result.loading?"loading":result.error?"error":post?"data":"idle";
    return h(Fragment,null,
      panel(div("section-top",div("",h("h2",null,"Post reading desk"),p("Post #1 loads automatically. Change its ID to explore another response.")),tag("Live API")),
        h("form",{className:"post-search",onSubmit:submit},h("label",{className:"field"},"Post ID",h("input",{type:"number",min:1,max:99999,required:true,value:draft,onChange:e=>setDraft(e.target.value)})),h("button",{type:"submit",className:"primary"},"Open post")),
        validation&&h("p",{className:"error-text",role:"alert"},validation),
        actions(btn("Post #1",()=>choose(1)),btn("Post #2",()=>choose(2)),btn("Try missing post",()=>choose(99999)),btn("Reload",result.refetch,"",result.loading)),
        div("request-line",tag("GET","green"),h("code",null,POSTS+"/"+id)),
        div("state-steps",["loading","error","data"].map(state=>h("div",{key:state,"data-active":current===state,"data-kind":state},h("span",null,state==="loading"?"◌":state==="error"?"!":"✓"),state[0].toUpperCase()+state.slice(1)))),
        h(Status,{...result},post&&h(Fragment,null,
          div("reader-tabs",btn("Reader",()=>setView("reader"),view==="reader"?"selected":""),btn("Raw JSON",()=>setView("raw"),view==="raw"?"selected":"")),
          view==="reader"?h("article",{className:"reader-paper"},div("reader-masthead",h("span",null,"PUBLIC POST"),h("strong",null,"#"+post.id)),h("h2",null,post.title),p("User "+post.userId,"reader-author"),p(post.body),metrics([[String(post.body||"").trim().split(/\s+/).filter(Boolean).length,"Body words"],[new TextEncoder().encode(JSON.stringify(post)).length,"JSON bytes"],[post.userId,"User ID"]])):code(JSON.stringify(post,null,2))
        ))),
      panel(h("h2",null,"The three states"),p("Loading is shown while waiting for the request. An error gets its own message. The post is only rendered once data is available."),code("const { data: post, loading, error } = useFetch(url);\nif (loading) return <Spinner />;\nif (error) return <ErrorMessage message={error} />;\nreturn <h2>{post.title}</h2>;"))
    );
  }
  const jsonPresets=[
    {label:"Project",text:'{\n  "project": "Memory Match",\n  "language": "JavaScript",\n  "published": true\n}'},
    {label:"Nested data",text:'{\n  "name": "Sudip",\n  "skills": ["React", "JavaScript"],\n  "active": true\n}'},
    {label:"Invalid",text:'{"project": "Fetch Studio",}'},
    {label:"Empty",text:""}
  ];
  function decodeString(text){const start=performance.now();try{const value=JSON.parse(text);return {state:"success",value,text:JSON.stringify(value,null,2),ms:performance.now()-start}}catch(error){return {state:"error",text:error.message,ms:performance.now()-start}}}
  async function decodeResponse(text){const start=performance.now();const res=new Response(text,{headers:{"content-type":"application/json"}});try{const value=await res.json();return {state:"success",value,text:JSON.stringify(value,null,2),ms:performance.now()-start}}catch(error){return {state:"error",text:error.message,ms:performance.now()-start}}}
  function DecoderLane({title,subtitle,result,run}){
    return h("section",{className:"decoder-lane"},div("section-top",div("",h("h3",null,title),p(subtitle)),tag(result?.state||"Ready",result?.state==="success"?"green":result?.state==="error"?"red":"")),result?.state==="pending"?div("state",h("span",{className:"spinner"}),"Reading the body…"):result?div("decoder-result",p(result.ms.toFixed(2)+" ms","micro-label"),code(result.text)):div("empty-track","Waiting for input."),btn(title==="JSON.parse()"?"Parse string":"Decode response",run,"",result?.state==="pending"));
  }
  function JsonLab(){
    const [text,setText]=useState(jsonPresets[0].text),[sync,setSync]=useState(null),[asyncResult,setAsyncResult]=useState(null),[trace,setTrace]=useState([]);
    const version=useRef(0);
    function edit(value){version.current++;setText(value);setSync(null);setAsyncResult(null);setTrace([])}
    function runSync(){const next=decodeString(text);setSync(next);setTrace(prev=>[...prev.slice(-5),"JSON.parse returned "+next.state]);}
    async function runAsync(){const v=version.current;setAsyncResult({state:"pending"});setTrace(prev=>[...prev.slice(-5),"response.json returned a Promise"]);const next=await decodeResponse(text);if(v===version.current){setAsyncResult(next);setTrace(prev=>[...prev.slice(-5),"Promise settled: "+next.state]);}}
    function compare(){setTrace([]);runSync();runAsync()}
    const same=sync?.state==="success"&&asyncResult?.state==="success"?JSON.stringify(sync.value)===JSON.stringify(asyncResult.value):null;
    return h(Fragment,null,
      panel(div("section-top",div("",h("h2",null,"Dual decoder workbench"),p("The exact same input goes down both lanes.")),tag(new TextEncoder().encode(text).length+" B")),
        div("preset-row",jsonPresets.map(x=>h("button",{key:x.label,type:"button",className:text===x.text?"selected":"",onClick:()=>edit(x.text)},x.label))),
        h("label",{className:"field"},"Input JSON",h("textarea",{value:text,onChange:e=>edit(e.target.value),rows:7,spellCheck:false})),
        actions(btn("Compare both decoders →",compare,"primary",asyncResult?.state==="pending"),btn("Clear results",()=>{version.current++;setSync(null);setAsyncResult(null);setTrace([])})),
        div("decoder-grid",h(DecoderLane,{title:"JSON.parse()",subtitle:"String → value, synchronously",result:sync,run:runSync}),h(DecoderLane,{title:"response.json()",subtitle:"Response stream → Promise",result:asyncResult,run:runAsync})),
        same!==null&&div("compare-verdict",tag(same?"Same value":"Different value",same?"green":"red"),p("Both methods decoded the same input. The difference is how the result is returned.")),
        trace.length>0&&h("ol",{className:"event-log","aria-live":"polite"},trace.map((event,i)=>h("li",{key:i},h("span",null,String(i+1).padStart(2,"0")),event)))),
      panel(h("h2",null,"What changes?"),div("two",div("",h("h3",null,"JSON.parse(text)"),p("Parses a string that already exists in memory and returns a value immediately.")),div("",h("h3",null,"response.json()"),p("Reads and parses a Response body asynchronously. The result arrives through a Promise."))))
    );
  }
  const scenarios=[
    {code:"200",label:"Valid JSON",url:POSTS+"/1"},
    {code:"404",label:"Missing post",url:POSTS+"/99999"},
    {code:"200",label:"HTML body",mode:"html"},
    {code:"204",label:"Empty body",mode:"empty"},
    {code:"200",label:"Broken JSON",mode:"invalid"}
  ];
  async function inspectResponse(selected,signal){
    const start=performance.now();
    const res=selected.url?await fetch(selected.url,{signal}):selected.mode==="empty"?new Response(null,{status:204}):new Response(selected.mode==="html"?"<h1>Not JSON</h1>":"{invalid}",{status:200,headers:{"content-type":selected.mode==="html"?"text/html":"application/json"}});
    const meta=responseMeta(res),raw=await res.clone().text();
    let parsed=null,note="",mime="skipped",parse="skipped";
    if(!res.ok)note="HTTP "+res.status+": stop before parsing.";
    else if(res.status===204)note="204 No Content: no body to parse.";
    else if(!isJSON(meta.contentType)){mime="failed";note="Content type is not JSON."}
    else{mime="passed";try{parsed=await res.json();parse="passed";note="Valid JSON: ready to use."}catch{parse="failed";note="HTTP success, but JSON decoding failed."}}
    return {meta,raw,parsed,note,simulated:!selected.url,gates:[res.ok?"passed":"failed",mime,parse],ms:elapsed(start)};
  }
  function Inspector(){
    const [choice,setChoice]=useState(0),[revision,setRevision]=useState(0),[state,setState]=useState({loading:true});
    const selected=scenarios[choice];
    useEffect(()=>{let active=true;const controller=new AbortController();setState({loading:true});
      inspectResponse(selected,controller.signal).then(result=>{if(active)setState({...result,loading:false})}).catch(error=>{if(active&&error.name!=="AbortError")setState({loading:false,error:error.message})});
      return()=>{active=false;controller.abort()};
    },[selected,revision]);
    const result=state.meta?state:null;
    const gateNames=[["01","HTTP status","res.ok"],["02","Content type","headers.get()"],["03","Decode body","response.json()"]];
    return h(Fragment,null,
      panel(div("section-top",div("",h("h2",null,"Response diagnostic panel"),p("Choose a scenario. Follow the three gates to see where the response is accepted or rejected.")),tag(selected.url?"Live response":"Simulation")),
        div("scenario-grid",scenarios.map((x,i)=>h("button",{key:i,className:"scenario "+(choice===i?"selected":""),type:"button","aria-pressed":choice===i,onClick:()=>setChoice(i)},h("strong",null,x.code),h("small",null,x.label),h("span",null,x.url?"LIVE":"SIM")))),
        actions(btn("Inspect again ↻",()=>setRevision(n=>n+1),"primary")),
        state.loading?h(Status,{loading:true}):state.error?h(Status,{error:state.error}):result&&h(Fragment,null,
          div("gate-grid",gateNames.map(([number,title,syntax],i)=>h("div",{className:"gate","data-state":result.gates[i],key:number},p(number+" / "+result.gates[i],"micro-label"),h("div",{className:"gate-icon"},result.gates[i]==="passed"?"✓":result.gates[i]==="failed"?"×":"—"),h("strong",null,title),h("code",null,syntax)))),
          div("state verdict",tag(result.meta.status,result.meta.ok?"green":"red"),h("strong",null,result.note)),
          metrics([[result.meta.contentType||"None","Content-Type"],[String(result.meta.ok),"res.ok"],[new TextEncoder().encode(result.raw).length,"Body bytes"],[result.ms+" ms","Elapsed"]]),
          div("two",div("",h("h3",null,"Raw response"),code(result.raw||"(empty body)")),div("",h("h3",null,"Parsed value"),code(result.gates[2]==="passed"?JSON.stringify(result.parsed,null,2):"Not parsed")))
        )),
      panel(h("h2",null,"Programmatic checks"),code("const res = await fetch(url);\nconsole.log(res.status);\nconsole.log(res.headers.get('content-type'));\nif (!res.ok) throw new Error('HTTP ' + res.status);\nif (res.status === 204) return null;\nreturn await res.json();"),p("A successful HTTP status does not guarantee that the body is usable JSON."))
    );
  }
  const components={effect:EffectLab,post:PostLab,json:JsonLab,inspect:Inspector};
  function Exercise(){const {id}=useParams();const x=exercises.find(e=>e.id===id),Component=components[id];
    if(!x||!Component)return h(Fragment,null,h(PageHeading,{kicker:"404",title:"Exercise not found",description:"Choose an exercise."}),link("/practice","All exercises"));
    return h("div",{className:"exercise-module","data-module":id},link("/practice","← All exercises","back"),h(PageHeading,{kicker:"Exercise "+x.num+" · "+x.concept,title:x.title,description:x.desc}),h(Component),actions(link("/practice","All exercises"),exercises[Number(x.num)]&&link("/practice/"+exercises[Number(x.num)].id,"Next exercise →","button primary")));
  }
  return {exercises,ExerciseIndex,Exercise,decodeString,decodeResponse,inspectResponse};
}
const practice=createPractice({React,Link,useParams,useFetch,POSTS,responseMeta,isJSON,PageHeading,Status,Code});
export const {exercises,ExerciseIndex,Exercise}=practice;
