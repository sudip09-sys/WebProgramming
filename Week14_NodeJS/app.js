'use strict';
const $ = (q,root=document)=>root.querySelector(q);
const $$ = (q,root=document)=>Array.from(root.querySelectorAll(q));
const root=$('#workspace'), nav=$('#navigation');
const e=value=>String(value??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const pretty=value=>JSON.stringify(value,null,2);
const tasks=[
 ['server','HTTP server','HTTP','Request a route and inspect the full response.'],
 ['grades','Grade calculator','A+','Five students, three scores, a terminal-ready grade report.'],
 ['reads','File reading','I/O','See exactly when synchronous and asynchronous reads return.'],
 ['modules','CommonJS exports','{}','Trace what require() actually receives.'],
 ['files','Directory scanner','FS','Inspect real file sizes and sort the results.'],
 ['dependencies','Dependency hygiene','npm','Compare a clean project with an oversized repository.']
];
let evidence,students,live=false,revision=0,reviewed=new Set();
try {reviewed=new Set(JSON.parse(localStorage.getItem('node-workshop-reviewed')||'[]'));}catch{}
const heading=(title,desc)=>'<header class="page-heading"><a class="eyebrow" href="#/">← Workshop</a><h1>'+e(title)+'</h1><p>'+e(desc)+'</p></header>';
const terminal=(title,text,id='')=>'<div class="terminal"><div class="term-head"><span class="lights" aria-hidden="true"><i></i><i></i><i></i></span>'+e(title)+'</div><pre'+(id?' id="'+id+'"':'')+'>'+e(text)+'</pre></div>';
const metric=(v,label)=>'<div class="metric"><strong>'+e(v)+'</strong><small>'+e(label)+'</small></div>';
const code=text=>'<pre class="code">'+e(text)+'</pre>';
const mark=()=>live?'Live Node.js server':'Recorded Node.js execution';
const portfolio='<div class="portfolio-callout"><h2>Node.js on my personal page</h2><p>Runtime details and real request results from this project, integrated with my portfolio.</p><a class="button" href="https://sudip09-sys.github.io/Portfolio/week14-nodejs/">Open personal page ↗</a></div>';
function updateNav(id){
 nav.innerHTML='<a href="#/"'+(!id?' aria-current="page"':'')+'><small>00</small>Overview</a>'+tasks.map((t,i)=>'<a href="#/'+t[0]+'"'+(id===t[0]?' aria-current="page"':'')+'><small>0'+(i+1)+'</small>'+e(t[1])+(reviewed.has(t[0])?'<span class="mark">✓</span>':'')+'</a>').join('');
 const count=tasks.filter(t=>reviewed.has(t[0])).length;
 $('#progress-label').textContent=count+' of 6 exercises reviewed';$('#progress').value=count;
}
function review(id){root.insertAdjacentHTML('beforeend','<div class="review"><span>Review the code and try the controls before marking this exercise.</span><button id="review">'+(reviewed.has(id)?'✓ Reviewed — undo':'Mark reviewed')+'</button></div>');
 $('#review').onclick=()=>{reviewed.has(id)?reviewed.delete(id):reviewed.add(id);try{localStorage.setItem('node-workshop-reviewed',JSON.stringify([...reviewed]));}catch{}$('#review').textContent=reviewed.has(id)?'✓ Reviewed — undo':'Mark reviewed';updateNav(id);};
}
async function nodeData(api,snapshot){if(!live)return snapshot;const res=await fetch(api,{cache:'no-store'});if(!res.ok)throw Error('Server returned '+res.status);return res.json();}
function errorText(error,id){const el=$(id);if(el)el.textContent=error.message;}
function showHome(){
 root.innerHTML='<section class="hero"><div><p class="eyebrow">Web Programming / Node.js</p><h1>Beyond the <span>browser.</span></h1><p>Six hands-on tools built with Node.js: explore HTTP, process student grades and investigate the file system.</p><div class="actions"><a class="button primary" href="#/server">Open HTTP lab</a><a class="button" href="#/grades">Calculate grades</a></div></div>'+terminal('node-workshop / runtime','$ node --version\n'+evidence.node+'\n$ npm test\nNode.js checks available\n$ npm start\nGET /       → '+evidence.routes['/'].status+'\nGET /data   → '+evidence.routes['/data'].status+'\nGET /other  → '+evidence.routes['/not-found'].status)+'</section><h2 class="section-label">Choose an exercise</h2><div class="tiles">'+tasks.map(t=>'<a class="tile" href="#/'+t[0]+'"><span class="glyph">'+e(t[2])+'</span><div><b>'+e(t[1])+'</b><p>'+e(t[3])+'</p></div><span class="arrow">↗</span></a>').join('')+'</div>'+portfolio+'<section class="panel" style="margin-top:1rem"><h2>Run on your computer</h2><p>Install Node.js, open the project folder, and use the commands below. On GitHub Pages, results are recorded from a real local run; the calculator is interactive in both modes.</p>'+code('npm ci\nnpm test\nnpm run record\nnpm start\n# Open http://localhost:3000/lab/')+'<p>Recorded: '+e(new Date(evidence.recordedAt).toLocaleString())+'</p></section>';
}
function showServer(){
 root.innerHTML=heading('HTTP request console','Native Node.js http module — send a request, inspect its status, headers and body.')+'<div class="two"><section class="panel"><h2>Choose a request</h2><div class="route-grid">'+[['/','Welcome'],['/time','Current time'],['/data','JSON file · bonus'],['/not-found','404 Not Found']].map(([p,n])=>'<button data-route="'+p+'">GET '+p+' <small>'+e(n)+'</small></button>').join('')+'</div><p class="muted">'+mark()+'. '+(live?'Requests go to the actual listening server.':'Select a route to inspect the real recorded response.')+'</p></section><section class="panel"><h2>Response</h2><div id="status" class="statline"></div><p class="muted" id="content-type"></p>'+terminal('response body','Select a route.','body')+'<p id="error" class="error" role="alert"></p></section></div><section class="panel"><h2>From request to response</h2><div class="trace"><div class="trace-step done"><span>01</span> Receive HTTP request</div><div class="trace-step done"><span>02</span> Match method and path</div><div class="trace-step done"><span>03</span> Set headers once, send response</div></div><h3 style="margin-top:1rem">Start the server</h3>'+code('npm ci\n# Copy .env.example to .env; configure PORT\nnpm start\n# GET http://localhost:3000/time')+'<p>Unknown routes return 404 without crashing the server. The bonus route reads data.json with fs/promises.</p></section>';
 let request=0;
 async function send(path){const seq=++request;$$('[data-route]').forEach(x=>x.classList.toggle('selected',x.dataset.route===path));$('#body').textContent='Waiting for response…';$('#error').textContent='';try{
 let result=evidence.routes[path];if(live){const start=performance.now(),r=await fetch(path,{cache:'no-store'});result={status:r.status,type:r.headers.get('content-type'),body:await r.text(),ms:+(performance.now()-start).toFixed(2)};}if(seq!==request||!$('#status'))return;
 $('#status').innerHTML=metric(result.status,result.status===404?'Not Found':'OK')+metric(result.ms+' ms',live?'Request time':'Recorded request time');
 $('#content-type').textContent=result.type;$('#body').textContent=result.body;
 }catch(error){if(seq===request)errorText(error,'#error');}}
 $$('[data-route]').forEach(b=>b.onclick=()=>send(b.dataset.route));send('/');
}
function showGrades(){
 root.innerHTML=heading('Student grade calculator','Edit five fictional student records, then calculate, inspect, and export the same JSON format as the Node CLI.')+'<div class="two"><section class="panel"><h2>Student records</h2><form id="grade-form"><div class="form-grid" id="student-inputs"></div><div class="actions"><button class="primary" type="submit">Calculate grades</button><button type="button" id="reset">Reset</button></div><p id="grade-error" class="error" role="alert"></p></form></section><section class="panel"><h2>Class distribution</h2><div id="class-stats" class="statline"></div><div id="distribution" class="grade-bars"></div><p>A ≥ 90 · B ≥ 80 · C ≥ 70 · D ≥ 60 · F &lt; 60</p><button id="download" disabled>Download grades.json</button></section></div><section class="panel"><h2>Calculated results</h2><div class="table-wrap"><table><thead><tr><th>Name</th><th>Scores</th><th>Average</th><th>Grade</th></tr></thead><tbody id="grade-results"></tbody></table></div><div class="actions"><button id="json-toggle">Show JSON</button></div><pre class="code" id="grade-json" hidden></pre></section><section class="panel"><h2>Terminal version</h2>'+terminal('grades.js','$ node grades.js\nReads students.json → calculates averages → writes grades.json\nPrints a formatted console table.')+'<p>The browser and CLI use the same calculation function. The CLI writes grades.json to disk; the browser downloads it.</p></section>';
 let results=null;
 function inputRows(){const labels=['Name','Score 1','Score 2','Score 3'];$('#student-inputs').innerHTML=labels.map(x=>'<label>'+x+'</label>').join('')+students.map((s,i)=>'<input required aria-label="Student '+(i+1)+' name" maxlength="60" value="'+e(s.name)+'">'+s.scores.map((v,k)=>'<input type="number" required min="0" max="100" step="any" aria-label="Student '+(i+1)+' score '+(k+1)+'" value="'+e(v)+'">').join('')).join('');}
 function calculate(){try{
 const values=$$('#student-inputs input');const data=Array.from({length:5},(_,i)=>({name:values[i*4].value,scores:values.slice(i*4+1,i*4+4).map(x=>x.value===''?NaN:Number(x.value))}));results=GradeTools.calculateGrades(data);
 $('#grade-error').textContent='';$('#grade-results').innerHTML=results.map(r=>'<tr><td>'+e(r.name)+'</td><td>'+e(r.scores.join(' / '))+'</td><td>'+r.average.toFixed(2)+'</td><td class="grade '+r.grade+'">'+r.grade+'</td></tr>').join('');
 $('#class-stats').innerHTML=metric((results.reduce((s,r)=>s+r.average,0)/5).toFixed(1),'Class average')+metric(results.filter(r=>r.grade!=='F').length+'/5','Passing');
 $('#distribution').innerHTML=['A','B','C','D','F'].map(g=>{const count=results.filter(r=>r.grade===g).length;return '<div class="grade-bar"><b>'+count+'</b><div class="bar-track"><div class="bar-fill" style="height:'+(count/5*100)+'%"></div></div>'+g+'</div>';}).join('');
 $('#grade-json').textContent=pretty(results);$('#download').disabled=false;
 }catch(error){results=null;$('#grade-error').textContent=error.message;$('#download').disabled=true;$('#grade-results').innerHTML='';$('#grade-json').textContent='';$('#class-stats').innerHTML='';$('#distribution').innerHTML='';}}
 inputRows();calculate();$('#grade-form').onsubmit=ev=>{ev.preventDefault();calculate();};
 $('#reset').onclick=()=>{inputRows();calculate();};
 $('#student-inputs').addEventListener('input',()=>{$('#download').disabled=true;$('#grade-error').textContent='Scores changed. Calculate again to update the report.';});
 $('#json-toggle').onclick=()=>{const p=$('#grade-json');p.hidden=!p.hidden;$('#json-toggle').textContent=p.hidden?'Show JSON':'Hide JSON';};
 $('#download').onclick=()=>{if(!results)return;const url=URL.createObjectURL(new Blob([pretty(results)+'\n'],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='grades.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
}
function showReads(){
 root.innerHTML=heading('Blocking vs non-blocking','Compare two actual Node file reads. The important difference is execution order, not which has a lower measured time.')+'<section class="panel"><div class="actions"><button class="primary" id="run-reads">Run comparison</button><button id="step">Next step</button></div><p class="muted">'+mark()+' · The stepper replays the captured event order.</p><div class="two"><div><h2>readFileSync</h2><div id="sync" class="trace"></div></div><div><h2>readFile / promises</h2><div id="async" class="trace"></div></div></div><div id="read-stats" class="statline"></div><p id="read-error" role="alert" class="error"></p></section><section class="panel"><h2>What changes?</h2><div class="two">'+code("const text = fs.readFileSync(file, 'utf8');\nconsole.log('Next statement');")+code("const task = fs.promises.readFile(file, 'utf8');\nconsole.log('Next statement');\nconst text = await task;")+'</div><p id="conclusion" class="inline-note">Sync blocks until the file is read. Async starts the operation and lets the next statement run while I/O is pending.</p></section>';
 let result=evidence.reads,step=0;
 function paint(){if(!$('#sync'))return;for(const [id,arr] of [['#sync',result.sync],['#async',result.asynchronous]])$(id).innerHTML=arr.map((s,i)=>'<div class="trace-step '+(i<step?'done':'')+'"><span>0'+(i+1)+'</span><b>'+e(s)+'</b></div>').join('');$('#step').disabled=step===3;$('#read-stats').innerHTML=metric(result.bytes,'Bytes read each way')+metric(result.syncMs+' ms','Sync elapsed')+metric(result.asyncMs+' ms','Async elapsed')+metric(result.identical?'Yes':'No','Identical contents');}
 function advance(){step=Math.min(3,step+1);paint();}
 $('#step').onclick=advance;$('#run-reads').onclick=async()=>{const rev=revision;try{result=await nodeData('/api/read-modes',evidence.reads);if(rev!==revision)return;step=1;paint();}catch(error){if(rev===revision)errorText(error,'#read-error');}};paint();
}
function showModules(){
 root.innerHTML=heading('CommonJS export inspector','Choose a real module example to see what Node returns from require().')+'<div class="two"><section class="panel"><h2>Module variants</h2><div class="route-grid" id="variants"><button data-mod="0">exports.add = …</button><button data-mod="1">exports = …</button><button data-mod="2">module.exports = …</button></div><p class="muted">'+mark()+'</p></section><section class="panel"><h2>Imported value</h2><div id="mod-stats" class="statline"></div>'+terminal('require() output','','mod-result')+'<p id="mod-note"></p><p id="mod-error" role="alert" class="error"></p></section></div><section class="panel"><h2>Source code</h2><div id="mod-code"></div><div class="inline-note">Initially exports is a reference to module.exports. Adding properties changes the same object; reassigning exports only changes the local variable.</div></section>';
 let rows=evidence.modules,selected=0;
 const examples=["exports.add = (a,b) => a+b;\nexports.multiply = (a,b) => a*b;","exports = (a,b) => a+b;","module.exports = (a,b) => a+b;"];
 const notes=['The exported object has two functions. require(...).add(3,4) returns 7.','The alias is reassigned. The original exported object stays empty.','The exported value itself becomes a function. require(...)(3,4) returns 7.'];
 function paint(){const r=rows[selected];$$('[data-mod]').forEach(b=>b.classList.toggle('selected',Number(b.dataset.mod)===selected));$('#mod-stats').innerHTML=metric(r.type,'Type of import')+metric(r.keys.length,'Enumerable keys');$('#mod-result').textContent=pretty({type:r.type,keys:r.keys,callResult:r.output});$('#mod-note').textContent=notes[selected];$('#mod-code').innerHTML=code(examples[selected]);}
 $$('[data-mod]').forEach(b=>b.onclick=()=>{selected=Number(b.dataset.mod);paint();});paint();
 const rev=revision;nodeData('/api/modules',rows).then(x=>{if(rev===revision){rows=x;paint();}}).catch(err=>{if(rev===revision)errorText(err,'#mod-error');});
}
function showFiles(){
 root.innerHTML=heading('Directory scanner','Node lists regular files using readdir, stat and path.join. Browse the actual module fixture directory, not your private files.')+'<section class="panel"><div class="actions"><button class="primary" id="scan">Scan files</button><label>Sort <select id="sort" aria-label="Sort files"><option value="name">Name</option><option value="size">Largest first</option></select></label></div><p class="muted">'+mark()+' · exercises/modules/</p><div id="file-stats" class="statline"></div><div id="files"></div><p id="scan-error" role="alert" class="error"></p></section><section class="panel"><h2>Run against your current directory</h2>'+terminal('list-files.js','$ node exercises/list-files.js\n$ node exercises/list-files.js exercises/modules')+code("const entries = await fs.readdir(directory, {withFileTypes: true});\n// Filter regular files, then get each file's size.\nconst stat = await fs.stat(path.join(directory, entry.name));")+'<p>Directories are excluded; path.join works across operating systems. Read-only scanning avoids modifying your files.</p></section>';
 let files=evidence.files;function paint(){const sorted=[...files].sort($('#sort').value==='size'?(a,b)=>b.size-a.size:(a,b)=>a.name.localeCompare(b.name));const total=files.reduce((s,f)=>s+f.size,0);$('#file-stats').innerHTML=metric(files.length,'Regular files')+metric(total+' B','Total size');$('#files').innerHTML=sorted.map(f=>'<div class="file-row"><span>'+e(f.name)+'</span><div class="diskbar"><div style="width:'+(total?f.size/total*100:0)+'%"></div></div><span>'+f.size+' B</span></div>').join('');}
 $('#sort').onchange=paint;$('#scan').onclick=async()=>{const rev=revision;try{files=await nodeData('/api/files',files);if(rev===revision)paint();}catch(err){if(rev===revision)errorText(err,'#scan-error');}};paint();
}
function showDependencies(){
 root.innerHTML=heading('Repository hygiene','Decide what belongs in Git and see how the repository remains portable and reproducible.')+'<section class="panel"><div class="actions"><button id="clean" class="selected">Clean repository</button><button id="bloated">Include node_modules</button></div><div class="two"><div class="result"><pre id="repo-tree" class="repo-tree"></pre></div><div><div id="dependency-stats" class="statline"></div><p id="repo-note" class="inline-note"></p></div></div><h2>Actual package.json</h2>'+code(pretty(evidence.manifest))+'</section><section class="panel"><h2>Files to ignore</h2>'+code('node_modules/\n.env\n*.log')+'<p>Installed dependencies are regenerated using npm ci and package-lock.json. Keep .env private and share only .env.example with placeholders.</p><h2>Recreate the environment</h2>'+terminal('npm','$ npm ci\nInstalls locked dependency versions\n$ npm start\nRuns node server.js')+'</section>';
 function paint(bloated){$('#clean').classList.toggle('selected',!bloated);$('#bloated').classList.toggle('selected',bloated);$('#repo-tree').textContent='node-workshop/\n├── package.json\n├── package-lock.json\n├── server.js\n├── exercises/\n├── .env.example\n└── .gitignore'+(bloated?'\n    + node_modules/ (installed packages)':'\n    node_modules/ excluded');$('#dependency-stats').innerHTML=metric(bloated?'Yes':'No','Tracked generated files')+metric(Object.keys(evidence.manifest.dependencies||{}).length,'Direct dependencies');$('#repo-note').textContent=bloated?'Unnecessary dependency copies grow the repo and may include platform-specific files.':'Commit source and lockfile; install dependencies on each machine.';}$('#clean').onclick=()=>paint(false);$('#bloated').onclick=()=>paint(true);paint(false);
}
function render(){
 ++revision;const id=location.hash.replace(/^#\/?/,'').split('/')[0];
 updateNav(id);const views={server:showServer,grades:showGrades,reads:showReads,modules:showModules,files:showFiles,dependencies:showDependencies};if(views[id]){views[id]();review(id);}else showHome();window.scrollTo(0,0);
}
async function boot(){
 try{
 const [ev,st]=await Promise.all([fetch('evidence.json'),fetch('students.json')]);if(!ev.ok||!st.ok)throw Error('Could not load project data');
 evidence=await ev.json();students=await st.json();
 if(location.pathname==='/lab/'||location.pathname==='/lab/index.html')try{const response=await fetch('/api/runtime');if(response.ok&&response.headers.get('content-type')?.includes('application/json'))live=(await response.json()).mode==='live';}catch{}
 $('#mode').textContent=live?'Live Node server':'Recorded Node run';$('#mode').classList.toggle('live',live);
 render();window.addEventListener('hashchange',render);
 }catch(error){root.textContent=error.message;}
}
boot();
