'use strict';
// Same route contract in Node and browser modes; only workshop paths are permitted.
function downloadText(name,content,type='application/json'){
 const url=URL.createObjectURL(new Blob([content],{type})),link=document.createElement('a');
 link.href=url;link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
async function dispatchRequest(method,path){
 LabProtocol.relativePath(path);const start=performance.now();let response;
 if(live){const r=await fetch(path,{method,cache:'no-store'});response={status:r.status,headers:Object.fromEntries(r.headers.entries()),body:await r.text()};}
 else response=await LabProtocol.dispatch(method,path,LabProtocol.browserContext(evidence.data));
 return {...response,method,path,ms:+(performance.now()-start).toFixed(2),mode:live?'node-http':'browser-preview',time:new Date().toISOString()};
}
const statusName=n=>({200:'OK',400:'Bad Request',404:'Not Found',405:'Method Not Allowed',500:'Server Error'}[n]||'Response');
function renderFlightDeck(){
 const rev=revision,history=[];let latest=0,busy=false,report=null;
 root.innerHTML=heading('Request flight deck','Send real HTTP requests when Node is running, or execute the same routing logic locally in the browser.')+
 '<section class="mode-strip"><span class="pill '+(live?'':'warn')+'">'+(live?'Node http server':'Browser execution')+'</span><span>'+(live?'Connected to the local listening server.':'Local JavaScript preview — not a network request. Timestamp uses your browser clock.')+'</span></section>'+
 '<section class="panel command-deck"><h2>Request builder</h2><form id="request-form" class="request-form"><label>HTTP method<select id="method"><option>GET</option><option>POST</option><option>PUT</option><option>DELETE</option></select></label><label>Route<input id="request-path" value="/" maxlength="250" required placeholder="/time"></label><button type="submit" class="primary">Send request</button></form><div class="route-presets">'+[['/','Welcome'],['/time','Clock'],['/data','JSON file'],['/health','Health'],['/delay?ms=750','Async delay'],['/not-found','404']].map(([p,n])=>'<button data-route="'+p+'">GET '+p+' <small>'+n+'</small></button>').join('')+'</div><p id="error" class="error" role="alert"></p></section>'+
 '<div class="flight-grid"><section class="panel flight-response"><h2>Response inspector</h2><div id="status" class="statline"></div><p class="muted" id="content-type"></p>'+terminal('response body','Send a request to inspect the result.','body')+'<details><summary>Response headers</summary><pre id="headers" class="code"></pre></details></section><section class="panel"><h2>Request log</h2><p class="muted">Newest first. Select a request to inspect it again.</p><div id="history" class="history" role="list"><p>No requests yet.</p></div><button id="clear-log">Clear log</button></section></div>'+
 '<section class="panel"><div class="panel-title"><div><h2>Async traffic experiment</h2><p>One fast route between two delayed requests. Compare running them one by one against Promise.all.</p></div><span class="pill">Event loop</span></div><div class="actions"><button id="serial">Sequential</button><button id="parallel" class="primary">Concurrent</button></div><div id="race-pending" aria-live="polite" class="muted">Start either run to measure the elapsed time.</div><div id="waterfall" class="waterfall"></div><div id="race-stats" class="statline"></div><p class="inline-note">The delay uses an asynchronous timer in both modes; it does not simulate CPU-heavy synchronous work. A fast request can finish while another request waits.</p></section>'+
 '<section class="panel"><div class="panel-title"><div><h2>Route verification</h2><p>Run eight checks, including the mandatory routes, 400, 404, and 405. Export your actual results.</p></div><span id="check-summary" class="pill warn">Not run</span></div><div class="actions"><button id="verify" class="primary">Run all 8 checks</button><button id="export-checks" disabled>Download test report</button></div><div id="checks" class="table-wrap"></div></section>'+
 '<section class="panel"><h2>Run the real server</h2>'+code('npm ci\nnpm test\nnpm start\n# http://localhost:3000/lab/')+'<p>Node uses the native <code>http</code> module and <code>fs/promises</code> to serve the same routes.</p></section>';
 function active(){return rev===revision;}
 function resetResponse(body){$('#body').textContent=body;$('#status').innerHTML='';$('#content-type').textContent='';$('#headers').textContent='';}
 function paintResponse(row){
  $('#status').innerHTML=metric(row.status,statusName(row.status))+metric(row.ms+' ms',row.mode==='node-http'?'HTTP round trip':'Browser elapsed');
  $('#content-type').textContent=row.method+' '+row.path+' · '+(row.headers['content-type']||'');
  $('#body').textContent=row.body;$('#headers').textContent=pretty(row.headers);
 }
 function paintHistory(){
  const box=$('#history');if(!history.length){box.innerHTML='<p>No requests yet.</p>';return;}
  box.innerHTML=history.map((r,i)=>'<button class="history-row" data-log="'+i+'"><span class="status-code '+(r.status>=400?'bad':'')+'">'+r.status+'</span><span><b>'+e(r.method+' '+r.path)+'</b><small>'+e(r.mode)+' · '+r.ms+' ms</small></span></button>').join('');
  $$('[data-log]').forEach(b=>b.onclick=()=>{paintResponse(history[+b.dataset.log]);$('#error').textContent='';});
 }
 function log(row){history.unshift(row);history.splice(15);paintHistory();}
 async function send(method,path){
  const id=++latest;resetResponse('Executing '+method+' '+path+'…');$('#error').textContent='';
  try{const row=await dispatchRequest(method,path);if(!active())return;log(row);if(id===latest)paintResponse(row);}
  catch(error){if(active()&&id===latest){$('#error').textContent=error.message;resetResponse('Request not sent.');}}
 }
 $('#request-form').onsubmit=ev=>{ev.preventDefault();send($('#method').value,$('#request-path').value.trim());};
 $$('[data-route]').forEach(b=>b.onclick=()=>{$('#method').value='GET';$('#request-path').value=b.dataset.route;send('GET',b.dataset.route);});
 $('#clear-log').onclick=()=>{history.length=0;paintHistory();};
 const runs={};
 function setBusy(v){busy=v;['#serial','#parallel','#verify'].forEach(id=>$(id).disabled=v);}
 async function race(mode){
  if(busy)return;setBusy(true);$('#race-pending').textContent='Running '+mode+' requests…';$('#waterfall').innerHTML='';$('#race-stats').innerHTML='';
  const paths=['/delay?ms=800','/time','/delay?ms=350'],start=performance.now(),rows=[];
  async function one(path,index){const offset=performance.now()-start,row=await dispatchRequest('GET',path);rows.push({index,path,offset,duration:performance.now()-start-offset,status:row.status});if(active())log(row);}
  try{
   if(mode==='Concurrent')await Promise.all(paths.map(one));else for(let i=0;i<paths.length;i++)await one(paths[i],i);
   if(!active())return;const total=performance.now()-start;runs[mode]=total;
   rows.sort((a,b)=>a.index-b.index);const finishOrder=[...rows].sort((a,b)=>(a.offset+a.duration)-(b.offset+b.duration));
   $('#waterfall').innerHTML=rows.map(r=>'<div class="water-row"><label>'+e(r.path)+'</label><div class="water-track"><div class="water-fill '+(r.path==='/time'?'fast':'')+'" style="left:'+Math.min(99,100*r.offset/total)+'%;width:'+Math.max(.5,Math.min(100-100*r.offset/total,100*r.duration/total))+'%"></div></div><small>'+r.duration.toFixed(0)+' ms</small></div>').join('');
   $('#race-pending').textContent=mode+' completion order: '+finishOrder.map(r=>r.path).join(' → ');
   $('#race-stats').innerHTML=metric(total.toFixed(0)+' ms',mode+' total')+(runs.Sequential&&runs.Concurrent?metric((runs.Sequential/runs.Concurrent).toFixed(2)+'×','Sequential / concurrent'):'');
  }catch(error){if(active())$('#race-pending').textContent=error.message;}finally{if(active())setBusy(false);}
 }
 $('#serial').onclick=()=>race('Sequential');$('#parallel').onclick=()=>race('Concurrent');
 $('#verify').onclick=async()=>{
  if(busy)return;setBusy(true);$('#export-checks').disabled=true;report=null;$('#check-summary').textContent='Running…';const rows=[];
  try{
   for(const check of LabProtocol.checks){const row=await dispatchRequest(check.method,check.path);rows.push({...check,actual:row.status,passed:row.status===check.expected,ms:row.ms});if(!active())return;log(row);}
   report={mode:live?'node-http':'browser-preview',executedAt:new Date().toISOString(),checks:rows};
   const passed=rows.filter(r=>r.passed).length;$('#check-summary').textContent=passed+'/'+rows.length+' passed';$('#check-summary').className='pill '+(passed===rows.length?'':'bad');
   $('#checks').innerHTML='<table><thead><tr><th>Route</th><th>Expected</th><th>Actual</th><th>Result</th></tr></thead><tbody>'+rows.map(r=>'<tr><td>'+e(r.method+' '+r.path)+'</td><td>'+r.expected+'</td><td>'+r.actual+'</td><td><span class="pill '+(r.passed?'':'bad')+'">'+(r.passed?'Pass':'Fail')+'</span></td></tr>').join('')+'</tbody></table>';
   $('#export-checks').disabled=false;
  }catch(err){if(active())$('#check-summary').textContent=err.message;}finally{if(active())setBusy(false);}
 };
 $('#export-checks').onclick=()=>{if(report)downloadText('node-workshop-checks.json',pretty(report)+'\n');};
 send('GET','/');
}
function addGradeTools(){
 const section=$('#grade-form');if(!section)return;const rev=revision;
 section.insertAdjacentHTML('beforeend','<div class="grade-import"><label for="import-students">Load five records from a JSON file</label><input id="import-students" type="file" accept=".json,application/json"><p class="muted">Your file stays on this device. Upload is not required.</p></div>');
 $('#grade-results').closest('.panel').insertAdjacentHTML('beforeend','<div class="actions"><button id="download-csv">Download CSV</button></div><div class="insight-box"><h3>Next-grade planner</h3><p>How many points would a student need on a retake of their lowest score to reach the next grade?</p><div id="next-grade"></div></div>');
 function readRows(){const fields=$$('#student-inputs input');return Array.from({length:5},(_,i)=>({name:fields[i*4].value,scores:fields.slice(i*4+1,i*4+4).map(v=>v.value===''?NaN:Number(v.value))}));}
 function report(){
  try{
   const calculated=GradeTools.calculateGrades(readRows());
   $('#next-grade').innerHTML=calculated.map(s=>{const target={B:90,C:80,D:70,F:60}[s.grade],low=Math.min(...s.scores),sum=s.scores.reduce((a,b)=>a+b,0);const message=s.grade==='A'?'Already grade A':(target*3-sum+low)>100?'Not possible with one retake':'Retake lowest score '+low+' → at least '+Math.ceil(target*3-sum+low)+' / 100';return '<div class="planner-row"><b>'+e(s.name)+'</b><span>'+e(message)+'</span></div>';}).join('');
   $('#download-csv').disabled=false;
  }catch{$('#next-grade').textContent='Calculate valid student records first.';$('#download-csv').disabled=true;}
 }
 section.addEventListener('submit',report);$('#reset').addEventListener('click',report);
 $('#student-inputs').addEventListener('input',()=>{$('#next-grade').textContent='Calculate again to update the planner.';$('#download-csv').disabled=true;});
 $('#import-students').onchange=async ev=>{
  const f=ev.target.files[0];if(!f)return;
  try{if(f.size>100000)throw Error('Use a JSON file smaller than 100 KB.');const parsed=JSON.parse(await f.text());GradeTools.calculateGrades(parsed);if(revision!==rev)return;
   const fields=$$('#student-inputs input');parsed.forEach((s,i)=>{fields[i*4].value=s.name;s.scores.forEach((score,j)=>fields[i*4+j+1].value=score);});$('#grade-form').requestSubmit();
  }catch(error){if(revision===rev)$('#grade-error').textContent=error.message;}
 };
 $('#download-csv').onclick=()=>{const rows=GradeTools.calculateGrades(readRows());const cell=value=>'"'+String(value).replace(/^[=+\-@\t\r]/,"'$&").replace(/"/g,'""')+'"';downloadText('grades.csv','Name,Score 1,Score 2,Score 3,Average,Grade\r\n'+rows.map(r=>[r.name,...r.scores,r.average,r.grade].map(cell).join(',')).join('\r\n')+'\r\n','text/csv;charset=utf-8');};
 report();
}
function renderFileLab(){
 const rev=revision;let files=evidence.files,source=live?'Node fixture directory':'Recorded Node fixture directory';
 root.innerHTML=heading('File system explorer','Analyze a real directory with Node, or inspect selected files locally using the browser File API.')+
 '<section class="panel"><div class="panel-title"><div><h2>Directory scanner</h2><p>Inspect the module fixtures or select files from your own computer. No uploads.</p></div><span id="source" class="pill"></span></div><div class="actions"><button class="primary" id="scan">Scan fixture directory</button><label class="file-picker">Choose local files<input id="local-files" type="file" multiple></label></div><div class="file-controls"><label>Search<input id="file-search" placeholder="Filter by name or extension"></label><label>Sort<select id="sort" aria-label="Sort files"><option value="name">Name</option><option value="size">Largest first</option></select></label></div><div id="file-stats" class="statline"></div><div id="files"></div><div id="file-error" class="error" role="alert"></div><div class="actions"><button id="file-export">Export scan.json</button></div></section>'+
 '<section class="panel"><h2>File extensions</h2><div id="file-types" class="trace"></div></section><section class="panel"><h2>Node CLI</h2>'+terminal('list-files.js','$ node exercises/list-files.js\n$ node exercises/list-files.js exercises/modules')+code("const entries = await fs.readdir(directory, {withFileTypes: true});\nconst stat = await fs.stat(path.join(directory, entry.name));")+'<p>Node can read a real directory. The browser only sees files selected explicitly by the user.</p></section>';
 const format=b=>b<1024?b+' B':b<1048576?(b/1024).toFixed(1)+' KB':(b/1048576).toFixed(2)+' MB';
 function paint(){
  $('#source').textContent=source;const q=$('#file-search').value.toLowerCase(),subset=files.filter(f=>f.name.toLowerCase().includes(q)).sort($('#sort').value==='size'?(a,b)=>b.size-a.size:(a,b)=>a.name.localeCompare(b.name));
  const total=subset.reduce((s,f)=>s+f.size,0),largest=subset.reduce((a,f)=>Math.max(a,f.size),0);
  $('#file-stats').innerHTML=metric(subset.length,'Files matching')+metric(format(total),'Total size')+metric(format(largest),'Largest file');
  $('#files').innerHTML=subset.length?subset.slice(0,100).map(f=>'<div class="file-row"><span>'+e(f.name)+'</span><div class="diskbar"><div style="width:'+(largest?f.size/largest*100:0)+'%"></div></div><span>'+format(f.size)+'</span></div>').join('')+(subset.length>100?'<p>First 100 of '+subset.length+' matches shown. Export includes all.</p>':''):'<p>No matching files.</p>';
  const groups=new Map();subset.forEach(f=>{const i=f.name.lastIndexOf('.'),k=i>0?f.name.slice(i).toLowerCase():'No extension',v=groups.get(k)||{count:0,bytes:0};v.count++;v.bytes+=f.size;groups.set(k,v);});
  $('#file-types').innerHTML=[...groups].sort((a,b)=>b[1].bytes-a[1].bytes).slice(0,20).map(([k,v])=>'<div class="trace-step done"><b>'+e(k)+'</b><span>'+v.count+' files · '+format(v.bytes)+'</span></div>').join('')||'<p>No files selected.</p>';
 }
 $('#file-search').oninput=paint;$('#sort').onchange=paint;
 $('#scan').onclick=async()=>{try{const data=await nodeData('/api/files',evidence.files);if(rev!==revision)return;files=data;source=live?'Node fixture directory':'Recorded Node fixture directory';$('#file-error').textContent='';paint();}catch(err){if(rev===revision)$('#file-error').textContent=err.message;}};
 $('#local-files').onchange=ev=>{files=Array.from(ev.target.files).slice(0,1000).map(f=>({name:f.name,size:f.size}));source='Local browser files';$('#file-error').textContent=ev.target.files.length>1000?'First 1,000 selected files included.':'';paint();};
 $('#file-export').onclick=()=>downloadText('file-scan.json',pretty({source,files,totalBytes:files.reduce((n,f)=>n+f.size,0)})+'\n');paint();
}
function addModuleSandbox(){
 const panel=$('#variants').closest('.panel'),rev=revision;
 panel.insertAdjacentHTML('beforeend','<div class="insight-box"><h3>Try your own operands</h3><div class="file-controls"><label>A<input type="number" id="operand-a" value="3" min="-100000" max="100000"></label><label>B<input type="number" id="operand-b" value="4" min="-100000" max="100000"></label></div><button id="run-operands" class="primary">Run module call</button><pre class="code" id="operand-result" aria-live="polite">3 + 4 = 7</pre><p class="muted">'+(live?'Node calls the actual CommonJS fixtures.':'The browser executes an equivalent JavaScript alias model; Node require() itself is not available.')+'</p></div>');
 $('#run-operands').onclick=async()=>{
  const a=Number($('#operand-a').value),b=Number($('#operand-b').value);if(!$('#operand-a').value||!$('#operand-b').value||!Number.isFinite(a)||!Number.isFinite(b)||Math.abs(a)>100000||Math.abs(b)>100000){$('#operand-result').textContent='Use numbers within ±100000.';return;}
  try{
   let outputs;
   if(live){const r=await nodeData('/api/modules?a='+encodeURIComponent(a)+'&b='+encodeURIComponent(b),null);outputs=r.map(x=>x.output);}
   else{const good={exports:{}};let alias=good.exports;alias.add=(x,y)=>x+y;const bad={exports:{}};let reassigned=bad.exports;reassigned=(x,y)=>x+y;const direct={exports:(x,y)=>x+y};outputs=[good.exports.add(a,b),bad.exports.add?.(a,b)??null,direct.exports(a,b)];}
   if(revision!==rev)return;$('#operand-result').textContent='exports.add: '+outputs[0]+'\nexports reassigned: '+(outputs[1]===null?'No exported function':outputs[1])+'\nmodule.exports: '+outputs[2];
  }catch(err){if(revision===rev)$('#operand-result').textContent=err.message;}
 };
}
function addDependencyMeasurement(){
 const point=$('#dependency-stats').closest('.panel'),rev=revision;
 point.insertAdjacentHTML('beforeend','<div class="insight-box"><h3>Dependency footprint</h3><p>Node can measure the actual bytes and file count of the installed node_modules directory.</p><div id="footprint" class="statline"></div><button id="measure-deps">Refresh measurement</button><p class="muted" id="footprint-mode"></p></div>');
 function paint(f){
  if(!f){$('#footprint').innerHTML=metric('—','Generated files')+metric('—','Installed bytes');$('#footprint-mode').textContent='Run npm run record on your machine to capture installed dependency size, or start the Node server for a live measurement.';return;}
  $('#footprint').innerHTML=metric(f.files.toLocaleString(),'Generated files')+metric((f.bytes/1024).toFixed(1)+' KB','Installed bytes');$('#footprint-mode').textContent=live?'Live Node filesystem measurement':'Recorded Node filesystem measurement. A different computer may have a different footprint.';
 }
 paint(evidence.dependencyFootprint);
 async function refresh(){try{const next=await nodeData('/api/dependencies',evidence.dependencyFootprint);if(rev===revision)paint(next);}catch(err){if(rev===revision)$('#footprint-mode').textContent=err.message;}}
 $('#measure-deps').onclick=refresh;if(live)refresh();
}
