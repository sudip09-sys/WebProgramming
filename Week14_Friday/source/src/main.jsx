import React from 'react';
import {createRoot} from 'react-dom/client';
import {HashRouter,Routes,Route,Link,NavLink,useLocation,Outlet,useParams} from 'react-router-dom';
import {PageHeading} from './components/ui.jsx';
import {Projects,Explorer,About,RepoDetail} from './pages/Portfolio.jsx';
import {Exercise,ExerciseIndex,exercises} from './pages/Practice.jsx';
import './style.css';

// Week 14 workbench — the active layout and personal notes.
const W14h = React.createElement;
const W14ReviewContext = React.createContext(null);
const W14StorageKey = "sudip-api-workbench-notes-v1";
const W14Prompts = {
 effect: "Start the slow request, then start the fast one. Look at which request arrives and what cleanup does.",
 post: "Read post #1, switch to another post, then try a missing post. Compare the three states.",
 json: "Run both decoders on valid JSON, then try the invalid sample. Compare when the result or error appears.",
 inspect: "Try a normal response, a missing resource and an empty body. Pay attention to status and content type."
};
function W14readNotes(){
 try {
  const raw=JSON.parse(localStorage.getItem(W14StorageKey)||"{}");
  return Object.fromEntries(exercises.map(x=>{
   const item=raw&&raw[x.id];
   return [x.id,{reviewed:item?.reviewed===true,note:typeof item?.note==="string"?item.note.slice(0,500):""}];
  }));
 } catch {return {}}
}
function W14Sidebar(){
 const {records}=React.useContext(W14ReviewContext);
 const checked=exercises.filter(x=>records[x.id]?.reviewed).length;
 return W14h("aside",{className:"lab-nav","aria-label":"Exercise navigation"},
  W14h("div",{className:"lab-nav-top"},W14h("div",{className:"lab-symbol"},"</>"),W14h("strong",null,"Fetch Studio"),W14h("small",null,"Week 14")),
  W14h("div",{className:"exercise-group"},W14h("h2",null,"WORKBENCH"),W14h("ul",null,W14h("li",null,W14h(NavLink,{to:"/",end:true},"Overview")),W14h("li",null,W14h(NavLink,{to:"/practice",end:true},"All exercises")))),
  W14h("div",{className:"exercise-group"},W14h("h2",null,"EXERCISES"),W14h("ul",null,exercises.map(x=>W14h("li",{key:x.id},W14h(NavLink,{to:"/practice/"+x.id},W14h("span",{className:"nav-number"},x.num),W14h("span",null,x.title),records[x.id]?.reviewed?W14h("span",{className:"nav-check","aria-label":"Reviewed"},"✓"):null))))),
  W14h("div",{className:"exercise-group"},W14h("h2",null,"GITHUB"),W14h("ul",null,W14h("li",null,W14h(NavLink,{to:"/explorer"},"Repository explorer")),W14h("li",null,W14h(NavLink,{to:"/projects"},"My projects")),W14h("li",null,W14h(NavLink,{to:"/about"},"About me")))),
  W14h("div",{className:"nav-progress"},W14h("span",null,checked+" / 4 reviewed"),W14h("progress",{value:checked,max:4,"aria-label":"Exercises reviewed"}))
 );
}
function W14Layout(){
 const {pathname}=useLocation();
 const [records,setRecords]=React.useState(W14readNotes);
 const [storageOk,setStorageOk]=React.useState(true);
 React.useEffect(()=>{window.scrollTo({top:0,behavior:"instant"})},[pathname]);
 React.useEffect(()=>{try{localStorage.setItem(W14StorageKey,JSON.stringify(records));setStorageOk(true)}catch{setStorageOk(false)}},[records]);
 const change=(id,changes)=>setRecords(prev=>({...prev,[id]:{reviewed:false,note:"",...prev[id],...changes}}));
 return W14h(W14ReviewContext.Provider,{value:{records,change,storageOk}},
  W14h("div",{className:"shell lab-shell"},
   W14h("header",{className:"lab-topline"},W14h("a",{href:"https://sudip09-sys.github.io/WebProgramming/"},"← Coursework homepage"),W14h("span",null,"Sudip Sah · Web Programming")),
   W14h("div",{className:"lab-layout"},W14h(W14Sidebar),W14h("main",{className:"exercise-workspace",id:"main"},W14h(Outlet))),
   W14h("footer",{className:"lab-footer"},W14h("span",null,"Sudip Sah · Gachon University"),W14h("span",null,"Week 14 · API Integration"))
  )
 );
}
function W14Home(){
 const {records}=React.useContext(W14ReviewContext);
 const checked=exercises.filter(x=>records[x.id]?.reviewed).length;
 const next=exercises.find(x=>!records[x.id]?.reviewed);
 return W14h(React.Fragment,null,
  W14h("section",{className:"workbench-hero"},W14h("div",null,W14h("p",{className:"eyebrow"},"WEEK 14 / API INTEGRATION"),W14h("h1",null,"Fetch",W14h("span",null,"Studio.")),W14h("p",null,"A small workspace for trying API requests, reading their responses and exploring real GitHub projects."),W14h("div",{className:"actions"},W14h(Link,{className:"button primary",to:next?"/practice/"+next.id:"/practice"},next?"Continue exercises →":"Review exercises →"),W14h(Link,{className:"button",to:"/explorer"},"Search repos"))),
   W14h("div",{className:"home-checklist"},W14h("p",{className:"eyebrow"},"MY SESSION"),W14h("strong",{className:"review-count"},checked,W14h("small",null," / 4")),W14h("progress",{max:4,value:checked,"aria-label":"Review progress"}),W14h("ul",null,exercises.map(x=>W14h("li",{key:x.id},W14h("span",null,x.title),W14h("span",{className:records[x.id]?.reviewed?"done-text":"pending-text"},records[x.id]?.reviewed?"Reviewed":"Try it")))))),
  W14h("section",{className:"home-section"},W14h("div",{className:"section-top"},W14h("h2",null,"Practice exercises"),W14h(Link,{className:"muted-link",to:"/practice"},"View all ↗")),W14h("div",{className:"task-grid"},exercises.map(x=>W14h(Link,{className:"task-card",key:x.id,to:"/practice/"+x.id},W14h("span",{className:"task-num"},x.num),W14h("div",null,W14h("h3",null,x.title),W14h("p",null,x.desc),W14h("small",null,records[x.id]?.reviewed?"✓ Reviewed":x.concept)),W14h("span",{className:"arrow"},"↗"))))),
  W14h("section",{className:"home-section"},W14h("h2",null,"Working with GitHub"),W14h("div",{className:"feature-grid"},W14h(Link,{className:"feature",to:"/explorer"},W14h("span",{className:"pill"},"SEARCH"),W14h("h3",null,"Repository explorer"),W14h("p",null,"Look up a user, filter projects and open a repository."),W14h("span",null,"Explore →")),W14h(Link,{className:"feature",to:"/projects"},W14h("span",{className:"pill"},"PORTFOLIO"),W14h("h3",null,"My live projects"),W14h("p",null,"Project details, recent commits and my GitHub profile."),W14h("span",null,"View projects →"))))
 );
}
function W14Notebook({id}){
 const {records,change,storageOk}=React.useContext(W14ReviewContext);
 const record=records[id]||{reviewed:false,note:""};
 const [draft,setDraft]=React.useState(record.note);
 const [saved,setSaved]=React.useState(false);
 return W14h("section",{className:"panel notebook"},
  W14h("div",{className:"section-top"},W14h("div",null,W14h("h2",null,"My lab notes"),W14h("p",null,W14Prompts[id])),W14h("span",{className:"pill "+(record.reviewed?"green":"")},record.reviewed?"Reviewed":"Not reviewed")),
  W14h("label",{className:"field"},"What did I notice?",W14h("textarea",{value:draft,onChange:e=>{setDraft(e.target.value);setSaved(false)},maxLength:500,rows:3,placeholder:"Write what happened when you tried the experiment."})),
  W14h("div",{className:"actions"},W14h("button",{type:"button",className:"primary",onClick:()=>{change(id,{note:draft.trim()});setSaved(true)}},saved?"Saved ✓":"Save note"),W14h("button",{type:"button",onClick:()=>change(id,{reviewed:!record.reviewed,note:draft.trim()})},record.reviewed?"Mark not reviewed":"Mark reviewed ✓"),W14h("span",{className:"note-count"},draft.length+"/500")),
  W14h("small",{className:"notebook-hint",role:"status"},storageOk?"Notes and review status stay in this browser.":"Browser storage unavailable; notes stay for this session.")
 );
}
function W14Exercise(){
 const {id}=useParams();
 return W14h(React.Fragment,null,W14h(Exercise,null),exercises.some(x=>x.id===id)&&W14h(W14Notebook,{id,key:id}));
}
function W14Missing(){
 return W14h(React.Fragment,null,W14h(PageHeading,{kicker:"404",title:"Page not found",description:"Choose an exercise from the workbench."}),W14h(Link,{className:"button",to:"/"},"Go home"));
}
createRoot(document.getElementById("root")).render(W14h(HashRouter,null,W14h(Routes,null,W14h(Route,{element:W14h(W14Layout)},
 W14h(Route,{index:true,element:W14h(W14Home)}),
 W14h(Route,{path:"practice",element:W14h(ExerciseIndex)}),
 W14h(Route,{path:"practice/:id",element:W14h(W14Exercise)}),
 W14h(Route,{path:"explorer",element:W14h(Explorer)}),
 W14h(Route,{path:"projects",element:W14h(Projects)}),
 W14h(Route,{path:"projects/:name",element:W14h(RepoDetail)}),
 W14h(Route,{path:"about",element:W14h(About)}),
 W14h(Route,{path:"*",element:W14h(W14Missing)})
))));
