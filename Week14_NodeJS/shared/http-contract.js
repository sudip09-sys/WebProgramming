(function(root,factory){
  if(typeof module==='object'&&module.exports)module.exports=factory();
  else root.LabProtocol=factory();
})(typeof globalThis==='object'?globalThis:this,function(){
  'use strict';
  const text='text/plain; charset=utf-8',json='application/json; charset=utf-8';
  function result(status,body,type=text,extra={}){
    return {status,headers:{'content-type':type,'cache-control':'no-store','x-content-type-options':'nosniff',...extra},body};
  }
  function payload(status,value){return result(status,JSON.stringify(value,null,2),json);}
  function relativePath(value){
    if(typeof value!=='string'||!value.startsWith('/')||value.startsWith('//')||/[\\\r\n#]/.test(value)||value.length>250)
      throw new Error('Enter a local path beginning with /, such as /time.');
    const url=new URL(value,'http://workshop.local');
    if(url.origin!=='http://workshop.local')throw new Error('Only workshop paths are allowed.');
    return url;
  }
  async function dispatch(method,path,context){
    const url=relativePath(path);
    if(method!=='GET')return result(405,'Method Not Allowed',text,{allow:'GET'});
    if(url.pathname==='/')return result(200,'Welcome');
    if(url.pathname==='/time')return payload(200,{time:context.now().toISOString()});
    if(url.pathname==='/data')return payload(200,await context.loadData());
    if(url.pathname==='/health')return payload(200,{status:'ok',runtime:context.mode});
    if(url.pathname==='/delay'){
      const value=url.searchParams.get('ms')??'500';
      if(!/^\d{1,4}$/.test(value)||Number(value)>1500)return payload(400,{error:'ms must be an integer from 0 to 1500'});
      const ms=Number(value);await context.wait(ms);
      return payload(200,{message:'Async task completed',requestedDelayMs:ms});
    }
    return result(404,'Not Found');
  }
  function browserContext(data){
    return {mode:'browser-preview',now:()=>new Date(),loadData:async()=>data,wait:ms=>new Promise(resolve=>setTimeout(resolve,ms))};
  }
  const checks=[
    {method:'GET',path:'/',expected:200},{method:'GET',path:'/time',expected:200},
    {method:'GET',path:'/data',expected:200},{method:'GET',path:'/health',expected:200},
    {method:'GET',path:'/delay?ms=120',expected:200},{method:'GET',path:'/delay?ms=2000',expected:400},
    {method:'GET',path:'/not-found',expected:404},{method:'POST',path:'/time',expected:405}
  ];
  return {dispatch,relativePath,browserContext,checks};
});