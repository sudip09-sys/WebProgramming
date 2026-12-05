import {useEffect,useRef,useState,useCallback} from 'react';
import {apiFetch} from '../utils/api.js';
// Cache only public GET responses, in memory. No keys or private user data.
const cache=new Map();
const TTL=60_000;
export default function useFetch(url,{cacheEnabled=true}={}){
  const [state,setState]=useState({data:null,loading:!!url,error:null,meta:null,source:'live',url:null});
  const [revision,setRevision]=useState(0);
  const bypass=useRef(false);
  const refetch=useCallback(()=>{bypass.current=true;setRevision(n=>n+1)},[]);
  useEffect(()=>{
    const controller=new AbortController(); let active=true;
    if(!url){setState({data:null,loading:false,error:null,meta:null,source:'live',url:null});return ()=>{active=false;controller.abort()};}
    const hit=cacheEnabled&&!bypass.current?cache.get(url):null; bypass.current=false;
    if(hit&&Date.now()-hit.time<TTL){setState({...hit.result,loading:false,error:null,source:'cache',url});return ()=>{active=false;controller.abort()};}
    setState({data:null,loading:true,error:null,meta:null,source:'live',url});
    async function load(){try{
      const result=await apiFetch(url,{signal:controller.signal});
      if(!active)return;
      if(cacheEnabled){if(cache.size>=60)cache.delete(cache.keys().next().value);cache.set(url,{time:Date.now(),result});}
      setState({...result,loading:false,error:null,source:'live',url});
    }catch(error){if(active&&error.name!=='AbortError')setState({data:null,loading:false,error:error.message||'Network request failed.',meta:error.meta||null,source:'live',url});}}
    load();return ()=>{active=false;controller.abort()};
  },[url,revision,cacheEnabled]);
  // Hide previous URL's response immediately, before the new effect runs.
  return {...(state.url===url?state:{data:null,loading:!!url,error:null,meta:null,source:'live',url}),refetch};
}
