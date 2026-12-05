(function(){
'use strict';
const {useEffect,useState,useRef,useCallback}=React;
const API='https://api.github.com', POSTS='https://jsonplaceholder.typicode.com/posts', USER='sudip09-sys';
const listUrl=(name,page=1)=>API+'/users/'+encodeURIComponent(name)+'/repos?per_page=10&sort=updated&page='+page;
const repoUrl=(name)=>API+'/repos/'+USER+'/'+encodeURIComponent(name);
function responseMeta(r){return {status:r.status,statusText:r.statusText,ok:r.ok,contentType:r.headers.get('content-type')||'',remaining:r.headers.get('x-ratelimit-remaining'),limit:r.headers.get('x-ratelimit-limit'),reset:r.headers.get('x-ratelimit-reset')};}
function isJSON(v){return /(?:^|\/|\+)json(?:\s*;|$)/i.test(v||'');}
class ApiError extends Error{constructor(message,meta={}){super(message);this.meta=meta;this.status=meta.status;}}
async function apiFetch(url,options={}){
 const r=await fetch(url,{...options,headers:{Accept:'application/json',...options.headers}}),meta=responseMeta(r);
 if(!r.ok){let detail='';try{detail=JSON.parse(await r.text()).message||'';}catch{}let msg=meta.status===404?'Not found (HTTP 404). Check the username or resource.':meta.status===429||meta.status===403&&meta.remaining==='0'?'Rate limit reached. '+(meta.reset?'Try again after '+new Date(Number(meta.reset)*1000).toLocaleTimeString():'Try again later.'):'HTTP '+meta.status+' '+(detail||meta.statusText);throw new ApiError(msg,meta);}
 if(r.status===204)return {data:null,meta};
 if(!isJSON(meta.contentType))throw new ApiError('Expected JSON, received '+(meta.contentType||'unknown content type'),meta);
 try{return {data:await r.json(),meta}}catch(e){if(e.name==='AbortError')throw e;throw new ApiError('Invalid JSON response',meta)}
}
const cache=new Map();
function useFetch(url,{cacheEnabled=true}={}){
 const [state,setState]=useState({url:null,data:null,loading:!!url,error:null,meta:null,source:'live'}),[rev,setRev]=useState(0);
 const bypass=useRef(false);
 const refetch=useCallback(()=>{bypass.current=true;setRev(n=>n+1)},[]);
 useEffect(()=>{
  let active=true;const controller=new AbortController();
  if(!url){setState({url:null,data:null,loading:false,error:null,meta:null,source:'live'});return()=>{active=false;controller.abort()}}
  const hit=cacheEnabled&&!bypass.current?cache.get(url):null;bypass.current=false;
  if(hit&&Date.now()-hit.time<60000){setState({...hit.value,url,loading:false,error:null,source:'cache'});return()=>{active=false;controller.abort()}}
  setState({url,data:null,loading:true,error:null,meta:null,source:'live'});
  async function load(){try{const value=await apiFetch(url,{signal:controller.signal});if(!active)return;if(cacheEnabled){if(cache.size>=60)cache.delete(cache.keys().next().value);cache.set(url,{time:Date.now(),value})}setState({...value,url,loading:false,error:null,source:'live'})}catch(e){if(active&&e.name!=='AbortError')setState({url,data:null,loading:false,error:e.message,meta:e.meta||null,source:'live'})}}
  load();return()=>{active=false;controller.abort()};
 },[url,rev,cacheEnabled]);
 return {...(state.url===url?state:{url,data:null,loading:!!url,error:null,meta:null,source:'live'}),refetch};
}
const mergeRepos=(old,next)=>[...new Map([...old,...next].map(x=>[x.id,x])).values()];
const validUsername=(s)=>/^[a-z\d](?:[a-z\d-]{0,37}[a-z\d])?$/i.test(s)&&!s.includes('--');
const date=(v)=>v?new Intl.DateTimeFormat('en',{month:'short',day:'numeric',year:'numeric'}).format(new Date(v)):'Unknown';
function safeLink(v){try{const u=new URL(v);return /^https?:$/.test(u.protocol)?u.href:null}catch{return null}}
window.W14={API,POSTS,USER,apiFetch,useFetch,responseMeta,isJSON,mergeRepos,validUsername,date,safeLink,listUrl,repoUrl};
})();