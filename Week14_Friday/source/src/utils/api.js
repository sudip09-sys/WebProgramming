export const GITHUB = 'https://api.github.com';
export const POSTS = 'https://jsonplaceholder.typicode.com/posts';
export const USER = 'sudip09-sys';
export const repoListUrl = (username, page=1) => `${GITHUB}/users/${encodeURIComponent(username)}/repos?per_page=10&sort=updated&page=${page}`;
export const repoUrl = (owner,name) => `${GITHUB}/repos/${encodeURIComponent(owner)}/${encodeURIComponent(name)}`;
export class ApiError extends Error {
  constructor(message,meta={}) { super(message); this.name='ApiError'; this.meta=meta; this.status=meta.status; }
}
export function responseMeta(res){
  return {status:res.status,statusText:res.statusText,ok:res.ok,contentType:res.headers.get('content-type')||'',remaining:res.headers.get('x-ratelimit-remaining'),limit:res.headers.get('x-ratelimit-limit'),reset:res.headers.get('x-ratelimit-reset')};
}
export function isJSON(type){return /(?:^|\/|\+)json(?:\s*;|$)/i.test(type||'');}
export async function apiFetch(url,options={}){
  const res=await fetch(url,{...options,headers:{Accept:'application/json',...options.headers}});
  const meta=responseMeta(res);
  if(!res.ok){
    const body=await res.text();
    let msg=''; try{msg=JSON.parse(body)?.message||'';}catch{}
    const until=meta.reset?new Date(Number(meta.reset)*1000).toLocaleTimeString():null;
    throw new ApiError(meta.status===404?'Not found (HTTP 404). Check the username or resource.':(meta.status===429||meta.status===403&&meta.remaining==='0')?`API rate limit reached (${meta.status}). ${until?`Try again after ${until}.`:'Try again later.'}`:`HTTP ${meta.status}${msg?`: ${msg}`:` ${meta.statusText}`}`,meta);
  }
  if(res.status===204) return {data:null,meta};
  if(!isJSON(meta.contentType)) throw new ApiError(`Expected JSON but received ${meta.contentType||'an unknown content type'}.`,meta);
  try {return {data:await res.json(),meta};}catch(error){if(error.name==='AbortError') throw error;throw new ApiError('The response is not valid JSON.',meta);}
}
export function validUsername(name){return /^[a-z\d](?:[a-z\d-]{0,37}[a-z\d])?$/i.test(name)&&!name.includes('--');}
export const mergeRepos=(old,added)=>[...new Map([...old,...added].map(r=>[r.id,r])).values()];
export const formatDate=(value)=>value?new Intl.DateTimeFormat('en',{month:'short',day:'numeric',year:'numeric'}).format(new Date(value)):'Unknown';
export const safeLink=(value)=>{try{const u=new URL(value);return ['https:','http:'].includes(u.protocol)?u.href:null;}catch{return null;}};
