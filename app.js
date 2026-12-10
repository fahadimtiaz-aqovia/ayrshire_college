/* Ayrshire College data platform demo · behaviour. Data is in data.js. */
let current='student',selectedRecord=0,selectedException=exceptions[0].id,exceptionFilter='All',exceptionTypeFilter='All';
/* Derive the per-column views the renderers use from the single samples list (keeps rows, labels and before/after aligned). */
Object.values(domains).forEach(d=>{d.records=d.samples.map(s=>s.label);d.rows=d.samples.map(s=>s.row);d.recordBefore=d.samples.map(s=>s.before);d.recordAfter=d.samples.map(s=>s.after)});
const $=s=>document.querySelector(s);const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const scrollBehavior=()=>matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth';
function keepFocus(render){
 const a=document.activeElement;
 let sel=null;
 if(a&&a!==document.body){
  for(const k of ['data-exception-id','data-filter','data-category','data-gate','data-evfilter','id']){
   const v=a.getAttribute&&a.getAttribute(k);
   if(v){
    sel=k==='id'?'#'+CSS.escape(v):`[${k}="${CSS.escape(v)}"]`;
    break}
   }
  }
 render();
 if(sel){
  const el=document.querySelector(sel);
  if(el)el.focus({preventScroll:true})}
 }
function cellHtml(v,bad){
 return bad?`<td class="bad"><span class="flag" aria-hidden="true">⚠</span>${esc(v)}<span class="sr-only"> (flagged)</span></td>`:`<td>${esc(v)}</td>`}
/* ---------- Rules catalogue (synthetic, illustrative) ---------- */
const DIMS=['Completeness','Validity','Accuracy','Consistency','Uniqueness','Timeliness'];
const TIER_THRESHOLD={1:99.5,2:98,3:95};
const lineage={student:{system:'Student Records',extract:'2026-12-10 02:00',batch:'LB-STU-20261210-01'},finance:{system:'Financial Systems',extract:'2026-12-10 02:05',batch:'LB-FIN-20261210-01'},hr:{system:'HR Systems',extract:'2026-12-10 02:10',batch:'LB-HR-20261210-01'}
 };
const refData={vleLearners:['L-2041','L-2042'],costCentres:['CC-110','CC-210','CC-310'],departments:['FIN','STUD-SERV','CURR','EST'],statuses:['Active','On leave','Leaver']};
const rules=[
{
 id:'R-L01',domain:'student',field:'Enrolment_Date',dim:'Completeness',tier:1,check:'required',desc:'Enrolment date is required',label:'Missing enrolment date',exception:'DQ-1001'},
{
 id:'R-L02',domain:'student',field:'Attendance_Pct',dim:'Validity',tier:1,check:'range',min:0,max:100,desc:'Attendance is a percentage from 0 to 100',label:'Invalid attendance > 100%',exception:'DQ-1004'},
{
 id:'R-L03',domain:'student',field:'Learner_ID',keyFields:['Learner_ID','Course_Code'],dim:'Uniqueness',tier:1,check:'unique',desc:'One current enrolment per learner and course (zero tolerance)',label:'Duplicate learner ID',exception:'DQ-1002'},
{
 id:'R-L04',domain:'student',field:'Scottish_Candidate_No',dim:'Validity',tier:1,check:'pattern',pattern:'^\\d{9}$',desc:'Scottish Candidate Number present and 9 digits',label:'Invalid SCN'},
{
 id:'R-L05',domain:'student',field:'Learner_ID',dim:'Consistency',tier:2,check:'ref',ref:'vleLearners',desc:'Learner key matches the VLE extract',label:'Unmatched VLE learner',exception:'DQ-1003'},
{
 id:'R-L06',domain:'student',field:'Course_Code',dim:'Validity',tier:3,check:'pattern',pattern:'^[A-Z]{3}-[A-Z]{2,4}$',desc:'Course code uses the catalogue format',label:'Non-standard course code',standardise:true},
{
 id:'R-F01',domain:'finance',field:'Budget_Amt',dim:'Completeness',tier:1,check:'required',desc:'Each active cost centre has a budget for the period',label:'Missing budget record',exception:'DQ-2001'},
{
 id:'R-F02',domain:'finance',field:'Cost_Centre',dim:'Validity',tier:2,check:'ref',ref:'costCentres',desc:'Cost centre exists in the reference catalogue',label:'Unmatched cost centre',exception:'DQ-2002'},
{
 id:'R-F03',domain:'finance',field:'Period',dim:'Validity',tier:2,check:'pattern',pattern:'^\\d{4}-P(0[1-9]|1[0-2])$',desc:'Period exists in the fiscal calendar (P01–P12)',label:'Invalid financial period',exception:'DQ-2004'},
{
 id:'R-F04',domain:'finance',field:'Txn_Ref',keyFields:['Txn_Ref'],dim:'Uniqueness',tier:2,check:'unique',desc:'Transaction reference is unique in the ledger',label:'Duplicate transaction ref.',exception:'DQ-2003'},
{
 id:'R-H01',domain:'hr',field:'Effective_Date',dim:'Completeness',tier:1,check:'required',desc:'Effective date is required',label:'Missing effective date',exception:'DQ-3001'},
{
 id:'R-H02',domain:'hr',field:'Dept_Code',dim:'Validity',tier:2,check:'ref',ref:'departments',desc:'Department code exists in the organisation catalogue',label:'Invalid department code',exception:'DQ-3004'},
{
 id:'R-H03',domain:'hr',field:'Staff_ID',keyFields:['Staff_ID','Effective_Date'],dim:'Uniqueness',tier:2,check:'unique',desc:'One record per staff ID and effective date',label:'Duplicate identifier',exception:'DQ-3002'},
{
 id:'R-H04',domain:'hr',field:'Emp_Status',dim:'Consistency',tier:3,check:'ref',ref:'statuses',desc:'Employment status uses the common definition list',label:'Inconsistent employment status',standardise:true}
];
const exMeta={'DQ-1001':'Source data entry','DQ-1002':'Business process','DQ-1003':'Business process','DQ-1004':'Source data entry','DQ-2001':'Business process','DQ-2002':'Source data entry','DQ-2003':'Source data entry','DQ-2004':'Source data entry','DQ-3001':'Source data entry','DQ-3002':'Business process','DQ-3003':'Business process','DQ-3004':'Source data entry'};
exceptions.forEach(x=>{x.detected='2026-12-10 '+x.history[0].slice(0,5);x.rootCause=exMeta[x.id]||'To be investigated'});
const domainKey=n=>({Student:'student',Finance:'finance',HR:'hr'})[n];
const fieldIndex=(d,f)=>d.fields.findIndex(x=>x[1]===f);
const isResolved=ex=>!!ex&&ex.status==='Resolved · reprocessed';
const blocks=x=>x.rule.tier===1&&!x.rule.standardise;
function evaluate(key){
 const d=domains[key];
 const results=rules.filter(r=>r.domain===key).map(r=>{const i=fieldIndex(d,r.field),seen=new Set(),fails=[];d.rows.forEach((row,ri)=>{const v=String(row[i]);let ok=true;if(r.check==='required')ok=v!=='—'&&v!=='';else if(r.check==='range'){const n=parseFloat(v);ok=!isNaN(n)&&n>=r.min&&n<=r.max}else if(r.check==='pattern')ok=new RegExp(r.pattern).test(v);else if(r.check==='ref')ok=refData[r.ref].includes(v);else if(r.check==='unique'){const k=r.keyFields.map(f=>String(row[fieldIndex(d,f)]).toUpperCase().replace(/[^A-Z0-9]/g,'')).join('|');ok=!seen.has(k);seen.add(k)}if(!ok)fails.push({row:ri,value:v})});const ex=r.exception?exceptions.find(x=>x.id===r.exception):null;return {rule:r,col:i,checked:d.rows.length,fails,ex,resolved:fails.length>0&&isResolved(ex)}});
 const rows=d.rows.map((_,ri)=>{const f=results.filter(x=>x.fails.some(y=>y.row===ri));return {ri,block:f.filter(x=>!x.resolved&&blocks(x)),flag:f.filter(x=>!x.resolved&&!blocks(x)&&!x.rule.standardise),std:f.filter(x=>x.rule.standardise),fixed:f.filter(x=>x.resolved)}});
 const dims=DIMS.map(dim=>{const rr=results.filter(x=>x.rule.dim===dim);if(!rr.length)return {dim,score:null};const checked=rr.reduce((a,x)=>a+x.checked,0),passed=checked-rr.reduce((a,x)=>a+x.fails.length,0),tier=Math.min(...rr.map(x=>x.rule.tier));return {dim,checked,passed,score:passed/checked*100,tier,threshold:TIER_THRESHOLD[tier]}});
 return {
  key,d,results,rows,dims,quarantined:rows.filter(r=>r.block.length).length,flagged:rows.filter(r=>!r.block.length&&r.flag.length).length,held:results.some(x=>blocks(x)&&x.fails.length&&!x.resolved)}
 }
function combineDims(){
 const evs=Object.keys(domains).map(evaluate);
 return DIMS.map(dim=>{const xs=evs.map(e=>e.dims.find(x=>x.dim===dim)).filter(x=>x.score!==null);if(!xs.length)return {dim,score:null};const checked=xs.reduce((a,x)=>a+x.checked,0),passed=xs.reduce((a,x)=>a+x.passed,0),tier=Math.min(...xs.map(x=>x.tier));return {dim,checked,passed,score:passed/checked*100,tier,threshold:TIER_THRESHOLD[tier]}})}
const dimNote={Accuracy:'Needs comparison with source evidence',Timeliness:'Refresh window to be agreed'};
function metricsHtml(dims){
 return dims.map(m=>m.score===null?`<div class="metric"><label>${m.dim.toUpperCase()}</label><strong class="warn">—</strong><small>${esc(dimNote[m.dim]||'No rule for this dimension in the sample')}</small></div>`:`<div class="metric"><label>${m.dim.toUpperCase()}</label><strong class="${m.score>=m.threshold?'':'warn'}">${Math.round(m.score)}%</strong><small>${m.passed}/${m.checked} checks · ${m.score>=m.threshold?'▲ meets':'▼ below'} ${m.threshold}% (Tier ${m.tier})</small></div>`).join('')}
function metricsNote(rows,ruleCount){
 return `Calculated live: ${ruleCount} rules on ${rows} sample rows. Targets are the proposed tiers (99.5%, 98%, 95%), to be agreed with data owners. Not College data.`}
function ruleStatus(x){
 if(x.resolved)return {
  short:'Fixed',cls:'medium',tag:'FIXED',text:'owner-approved fix reprocessed'};
 if(x.rule.standardise)return {
  short:'Std',cls:'medium',tag:'STANDARDISED',text:'standardised in silver; original kept'};
 if(x.rule.tier===1)return {
  short:'Tier 1',cls:'critical',tag:'HELD',text:'quarantined; outputs held'};
 return {
  short:'Tier '+x.rule.tier,cls:'high',tag:'FLAGGED',text:'loaded and flagged'}
 }
function refsOf(x,d){
 return [...new Set(x.fails.map(f=>['required','range'].includes(x.rule.check)?d.rows[f.row][0]:f.value))].join(', ')}
function rulesTable(ev){
 return `<table class="rule-table"><thead><tr><th scope="col">RULE</th><th scope="col">CHECK</th><th scope="col">DIMENSION</th><th scope="col">TIER</th><th scope="col">RESULT</th></tr></thead><tbody>${ev.results.map(x=>`<tr><td>${esc(x.rule.id)}</td><td>${esc(x.rule.desc)}</td><td>${esc(x.rule.dim)}</td><td>${x.rule.tier}</td>${x.fails.length?cellHtml(`${x.fails.length} fail · ${ruleStatus(x).text}`,!x.resolved&&!x.rule.standardise):`<td>${x.checked}/${x.checked} pass</td>`}</tr>`).join('')}</tbody></table>`}
function afterRecord(key,i,html){
 const ev=evaluate(key),src=domains[key].recordAfter[i];
 return (html?esc(src):src).replace(/\[(R-[A-Z]\d+)\|([^\]]+)\]/g,(m,id,txt)=>{const x=ev.results.find(y=>y.rule.id===id),fixed=!!(x&&x.resolved),t=fixed?'✓ owner-approved fix':'['+txt+']';return html?`<span class="${fixed?'fixedv':'changed'}">${t}</span>`:t})}
function outcomeText(r){
 const ids=x=>x.map(y=>y.rule.id).join(', ');
 if(r.block.length)return `Quarantined (Tier 1: ${ids(r.block)})${r.flag.length?' · also flagged: '+ids(r.flag):''}`;
 if(r.flag.length)return `Loaded and flagged (${ids(r.flag)})`;
 if(r.fixed.length)return `Loaded after owner-approved fix (${ids(r.fixed)})`;
 if(r.std.length)return `Loaded · standardised (${ids(r.std)})`;
 return 'Loaded · all rules passed'}
function stageNote(ev,i){
 const n=ev.d.rows.length,silver=n-ev.quarantined;
 return [`${n} rows in the synthetic source extract`,`${n} rows extracted read-only (simulated)`,`${n} rows landed unchanged · batch ${lineage[ev.key].batch}`,`${ev.results.length} rules run · ${ev.quarantined} quarantined (Tier 1) · ${ev.flagged} flagged (Tier 2/3)`,`${silver} rows cleansed and conformed · ${ev.rows.filter(r=>r.std.length).length} standardised`,`${silver} rows in the curated model`,ev.held?'dependent reporting held until Tier 1 issues are resolved':'reporting ready for owner reconciliation'][i]}
const controls={student:{label:'Credits awarded',field:'Credits_Awarded',fmt:v=>String(v)},finance:{label:'Actual (£)',field:'Actual_Amt',fmt:v=>'£'+v.toLocaleString('en-GB')},hr:{label:'Distinct staff',field:'Staff_ID',distinct:true,fmt:v=>String(v)}
 };
function reconcile(ev){
 const d=ev.d,c=controls[ev.key],i=fieldIndex(d,c.field);
 const total=idx=>c.distinct?new Set(idx.map(r=>d.rows[r][i])).size:idx.reduce((a,r)=>a+(parseFloat(String(d.rows[r][i]).replace(/[£,]/g,''))||0),0);
 const all=d.rows.map((_,r)=>r),silver=ev.rows.filter(r=>!r.block.length).map(r=>r.ri);
 const layers=[['Source extract',all],['Raw · bronze',all],['Cleansed · silver',silver],['Curated · gold',silver]];
 const out=layers.map(([name,idx],k)=>{const diff=(k?layers[k-1][1].length:idx.length)-idx.length;return {name,rows:idx.length,total:c.fmt(total(idx)),status:k===0?'Baseline':diff===0?'Match':diff===ev.quarantined?`Explained · ${diff} quarantined`:'Unexplained variance',ok:diff===0||diff===ev.quarantined}});
 out.push({name:'Report model',rows:ev.held?'—':silver.length,total:ev.held?'Held':c.fmt(total(silver)),status:ev.held?'Held (Tier 1)':'Match',ok:!ev.held});
 return {
  label:c.label,layers:out}
 }
function reconTable(rc){
 return `<table class="recon-table"><thead><tr><th scope="col">LAYER</th><th scope="col">ROWS</th><th scope="col">${esc(rc.label.toUpperCase())}</th><th scope="col">CHECK</th></tr></thead><tbody>${rc.layers.map(l=>`<tr><td>${esc(l.name)}</td><td>${esc(l.rows)}</td><td>${esc(l.total)}</td><td class="${l.ok?'ok':'warn'}">${l.ok?'✓':'⚠'} ${esc(l.status)}</td></tr>`).join('')}</tbody></table>`}
function trustStrip(ev){
 const m=ev.dims.filter(x=>x.score!==null),ok=m.filter(x=>x.score>=x.threshold).length;
 return `<div class="trust-strip" role="group" aria-label="Report trust indicators"><span class="trust ${ev.held?'warn':''}">${ev.held?'⛔ Not certified · output held':'◐ Certification pending owner sign-off'}</span><span class="trust">⟳ Refreshed ${esc(lineage[ev.key].extract)} (simulated)</span><span class="trust ${ok<m.length?'warn':''}">◆ Source quality: ${ok}/${m.length} measured dimensions meet threshold</span></div>`}
function holdBanner(){
 const evs=Object.keys(domains).map(evaluate),q=evs.reduce((a,e)=>a+e.quarantined,0),held=evs.filter(e=>e.held).map(e=>domains[e.key].label.split(/[ /]/)[0]);
 return held.length?`${q} Tier 1 record${q===1?'':'s'} quarantined · outputs held: ${held.join(', ')}`:'No Tier 1 holds · outputs ready for owner reconciliation'}
function addWorkingDays(d,n){
 const x=new Date(d);
 while(n>0){
  x.setDate(x.getDate()+1);
  if(x.getDay()%6)n--}
 return x}
function exDetailExtra(ex){
 const r=rules.find(y=>y.exception===ex.id);
 const det=new Date(ex.detected.replace(' ','T'));
 const due=ex.sev==='Critical'?addWorkingDays(det,2).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}):null;
 return `<div class="detail-field"><label>Rule & tier</label><span>${r?`${esc(r.id)} · Tier ${r.tier} (${r.tier===1?'block':'warn & flag'})`:'Aggregate reconciliation check'}</span></div><div class="detail-field"><label>Detected · triage due</label><span>${esc(ex.detected)} · ${due?`${esc(due)} (critical: 2 working days)`:'next weekly steward review'}</span></div><div class="detail-field"><label>Root-cause hypothesis</label><span>${esc(ex.rootCause)} · to confirm</span></div>`}
function chartSummary(d){
 return `Illustrative synthetic bar chart, current versus prior period: ${d.chartLabels.map((l,i)=>`${l} ${d.chart[i]} vs ${Math.max(10,d.chart[i]-14)}`).join('; ')}. Index values only.`}
function chartTable(d){
 return `<details class="chart-table"><summary>View chart as table</summary><table><caption class="sr-only">Reporting preview values (synthetic index)</caption><thead><tr><th scope="col">Period</th><th scope="col">Current</th><th scope="col">Prior</th></tr></thead><tbody>${d.chartLabels.map((l,i)=>`<tr><th scope="row">${esc(l)}</th><td>${d.chart[i]}</td><td>${Math.max(10,d.chart[i]-14)}</td></tr>`).join('')}</tbody></table></details>`}

/* Collapsible "show more" blocks that stay open across re-renders. */
const openKeys=new Set();
document.addEventListener('toggle',e=>{const k=e.target.dataset&&e.target.dataset.keep;if(k)e.target.open?openKeys.add(k):openKeys.delete(k)},true);
const more=(key,summary,body)=>`<details class="more" data-keep="${key}" ${openKeys.has(key)?'open':''}><summary>${summary}</summary><div class="more-body">${body}</div></details>`;
/* ---------- Phase C: role-based view, schema drift, Type 2 history (future view) ---------- */
let viewRole='steward',driftOn={};
const roleRules={student:{label:'Curriculum manager (Business)',field:'Course_Code',allow:v=>v.replace(/[^A-Z]/g,'')==='HNCBUS',mask:['Learner_ID','Scottish_Candidate_No']},finance:{label:'Budget holder (CC-110)',field:'Cost_Centre',allow:v=>v==='CC-110',mask:['Txn_Ref']},hr:{label:'Line manager (Student Services)',field:'Dept_Code',allow:v=>v==='STUD-SERV',mask:['Staff_ID']}
 };
const maskVal=v=>v==='—'?v:v.slice(0,2)+'•••'+v.slice(-1);
const drift={student:{col:'Campus_Code',values:['KIL','AYR','KIL','AYR']},finance:{col:'VAT_Code',values:['S','S','Z','S']},hr:{col:'Contract_Type',values:['Permanent','Fixed term','Fixed term','Permanent']}
 };
const scd={student:{title:'Learner programme history',cols:['learner_id','course_code','valid_from','valid_to','is_current'],rows:[['L-2041','NC-BUS','2025-08-20','2026-06-30','N'],['L-2041','HNC-BUS','2026-08-18','9999-12-31','Y']],note:'L-2041 progressed from NC to HNC. Both versions are kept, so 2025/26 reports still show the learner on the NC course.'},finance:{title:'Cost-centre budget holder history',cols:['cost_centre','budget_holder_role','valid_from','valid_to','is_current'],rows:[['CC-110','Head of Business','2024-08-01','2026-07-31','N'],['CC-110','Head of Business & Enterprise','2026-08-01','9999-12-31','Y']],note:'The budget holder changed in August 2026. Earlier periods still report against the role in place at the time.'},hr:{title:'Staff department history',cols:['staff_id','department','valid_from','valid_to','is_current'],rows:[['S-4102','Student Services','2023-01-09','2026-07-31','N'],['S-4102','Finance','2026-08-01','9999-12-31','Y']],note:'S-4102 moved to Finance in August 2026. July 2026 headcount still counts them in Student Services.'}
 };
function sourcePanel(d,ev){
 const key=current,rr=roleRules[key],dr=driftOn[key]?drift[key]:null;
 const tools=`<div class="source-tools"><label class="role-pick">View as <select id="view-role"><option value="steward" ${viewRole==='steward'?'selected':''}>Data steward (full access)</option><option value="manager" ${viewRole==='manager'?'selected':''}>${esc(rr.label)}</option><option value="board" ${viewRole==='board'?'selected':''}>Board member (aggregates)</option></select></label><button type="button" class="secondary-btn" id="drift-btn" aria-pressed="${!!dr}">${dr?'↺ Undo source change':'⚡ Simulate source schema change'}</button></div>`;
 const contract=`<div class="contract-line">Data contract v1.0 · ${d.fields.length} agreed columns · schema checked on every load</div>`;
 const alert=dr?`<div class="drift-alert" role="status"><b>⚠ Schema drift detected</b> · batch ${esc(lineage[key].batch.replace(/01$/,'02'))}: new column <code>${esc(dr.col)}</code> is not in data contract v1.0. Contracted columns load as normal. The new column stays in the raw layer and does not reach curated models until the system owner and steward approve contract v1.1.</div>`:'';
 if(viewRole==='board')return tools+`<div class="role-note">Board view · aggregates only: ${d.rows.length} source rows, ${ev.quarantined} quarantined, outputs ${ev.held?'held':'ready for reconciliation'}. Row-level data is not available to this role (least privilege).</div>`+alert+contract;
 const fi=f=>fieldIndex(d,f),masked=viewRole==='manager'?rr.mask.map(fi):[],keep=d.rows.map((_,i)=>i).filter(i=>viewRole!=='manager'||rr.allow(d.rows[i][fi(rr.field)]));
 const head=d.fields.map(f=>`<th scope="col">${esc(f[0].toUpperCase())}</th>`).join('')+(dr?`<th scope="col" class="drift-col">${esc(dr.col.toUpperCase())} · NEW</th>`:'');
 const body=keep.map(i=>`<tr>${d.rows[i].map((v,j)=>cellHtml(masked.includes(j)?maskVal(v):v,ev.results.some(x=>x.col===j&&x.fails.some(f=>f.row===i)))).join('')}${dr?`<td class="drift-col">${esc(dr.values[i])}</td>`:''}</tr>`).join('');
 const note=viewRole==='manager'?`<div class="role-note">${esc(rr.label)}: row-level security shows ${keep.length} of ${d.rows.length} rows (${esc(rr.field)} filter); ${rr.mask.map(esc).join(', ')} masked. In the platform this is enforced in the semantic model, with access approved by the data owner.</div>`:'';
 return tools+note+`<div class="table-wrap"><table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`+alert+contract}
function scdPanel(){
 const h=scd[current];
 return `<article class="panel scd-panel"><div class="panel-head"><div><h3 class="panel-title">Change history is kept</h3><div class="panel-sub">${esc(h.title)} · each change adds a new version (Type 2)</div></div><span class="tag">SYNTHETIC</span></div><div class="table-wrap"><table><thead><tr>${h.cols.map(c=>`<th scope="col">${esc(c.toUpperCase())}</th>`).join('')}</tr></thead><tbody>${h.rows.map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="source-note">${esc(h.note)} Effective dating and retention rules are agreed with data owners and the DPO.</p></article>`}
function renderJourney(d){
 $('#journey-title').textContent=d.title;
 $('#journey').innerHTML=d.stages.map((s,i)=>`<button class="journey-step ${i===0?'active':''}" data-stage="${i}"${i===0?' aria-current="step"':''}><span class="step-dot">${i===0?'●':String(i+1).padStart(2,'0')}</span>${esc(s)}</button>`).join('');
 $('#journey-detail').textContent=d.detail[0];
 document.querySelectorAll('.journey-step').forEach(b=>b.onclick=()=>activateStage(+b.dataset.stage,false));}
function activateStage(n,pulse){
 const flow=current==='quality'?qualityJourney:domains[current];
 document.querySelectorAll('.journey-step').forEach((x,i)=>{x.classList.toggle('active',i===n);x.classList.toggle('done',i<n);if(i===n)x.setAttribute('aria-current','step');else x.removeAttribute('aria-current');if(pulse&&i===n){x.classList.remove('pulse');void x.offsetWidth;x.classList.add('pulse')}});
 $('#journey-detail').textContent=flow.detail[n]+(current==='quality'?'':' Result: '+stageNote(evaluate(current),n)+'.')}
function renderDomain(){
 if(current==='quality'){
  renderQuality();
  return}
 const d=domains[current];
 const ev=evaluate(current);
 let mapping=d.fields.map(([a,b])=>`<div class="map-row"><div class="map-field">${esc(a)}</div><div class="map-arrow">→</div><div class="map-field"><strong>${esc(b)}</strong></div></div>`).join('');
 $('#domain-workspace').innerHTML=`<section class="workspace-content"><div class="domain-summary"><div><div class="eyebrow">${esc(d.label.toUpperCase())}</div><h2>${esc(d.title)}</h2><p>Source systems: ${esc(d.systems)}</p></div><div class="badges"><span class="badge">ILLUSTRATIVE SYNTHETIC SAMPLE</span></div></div><div class="metrics">${metricsHtml(ev.dims)}</div><div class="metrics-note">${esc(metricsNote(d.rows.length,ev.results.length))}</div>
<div class="main-grid"><article class="panel"><div class="panel-head"><div><h3 class="panel-title">Source data (unchanged)</h3><div class="panel-sub">${esc(d.systems)} · raw layer preserved</div></div><span class="tag">SYNTHETIC</span></div>${sourcePanel(d,ev)}<div class="panel-sub" style="margin-top:10px">Source values are never edited. Issues go to the exception register.</div></article>
<article class="panel"><div class="panel-head"><div><h3 class="panel-title">Mapping & standardisation</h3><div class="panel-sub">Original fields mapped to common definitions</div></div><span class="tag">${esc(d.fields.length)} MAPPINGS</span></div><div class="mapping-list">${mapping}</div>${more('rules',`Show the ${ev.results.length} quality rules applied (${ev.results.filter(x=>x.fails.length).length} failing)`,`<div class="table-wrap">${rulesTable(ev)}</div>`)}</article></div>
${scdPanel()}<article class="comparison"><div class="panel-head"><div><h3 class="panel-title">Follow one record</h3><div class="panel-sub">Pick a sample record to see it before and after processing</div></div><select class="record-select" id="record-select">${d.records.map((x,i)=>`<option value="${i}" ${i===selectedRecord?'selected':''}>${esc(x)}</option>`).join('')}</select></div><div class="compare-grid"><div class="compare-side"><div class="compare-head"><strong>01 · ORIGINAL DATA</strong><span>${esc(d.raw.slice(0,3).join(' · '))} …</span></div><div class="compare-body" id="before-value"></div></div><div class="process-mid"><div><b>⌘</b><br>Map</div><div><b>✓</b><br>Validate</div><div><b>⇄</b><br>Reconcile</div></div><div class="compare-side"><div class="compare-head"><strong>02 · CURATED MODEL</strong><span>${esc(d.model)}</span></div><div class="compare-body" id="after-value"></div></div></div><div class="run-row"><button class="primary-btn" id="run-btn">▷ &nbsp;Run simulated pipeline</button><span class="run-state" id="run-state">Ready to process · simulated only</span></div><div class="progress"><span id="progress-bar"></span></div><div id="pipeline-result" class="pipeline-result" hidden></div></article>
<div class="outputs"><article class="output-card"><h3>Reporting preview</h3><p>Illustrative reporting outputs · synthetic values</p>${trustStrip(ev)}<div class="chart" role="img" aria-label="${esc(chartSummary(d))}">${d.chart.map((h,i)=>`<div class="bar-group"><span class="bar" style="height:${h}%"></span><span class="bar alt" style="height:${Math.max(10,h-14)}%"></span><span class="bar-label">${esc(d.chartLabels[i])}</span></div>`).join('')}</div><div class="legend" aria-hidden="true"><span><i></i>Current period</span><span><i class="alt"></i>Prior period</span></div>${chartTable(d)}<div class="recon-row"><span>${esc(d.outputs[0])}</span><b class="status-good">PREVIEW</b></div><div class="recon-row"><span>${esc(d.outputs[1])}</span><b class="status-good">MODEL PREVIEW</b></div></article><article class="output-card"><h3>Quality & reconciliation</h3><p>Simulated checks and routing outcome · synthetic only</p>${ev.results.filter(x=>x.fails.length).map(x=>{const st=ruleStatus(x);return `<div class="recon-row"><span>${esc(x.rule.label)} · ${esc(refsOf(x,d))}</span><b class="${st.tag==='HELD'?'status-warn':'status-good'}">${st.tag}</b></div>`}).join('')}<div class="recon-row"><span>Source-to-target reconciliation</span><b class="${ev.held?'status-warn':'status-good'}">${ev.held?'HELD':'EXPLAINED'}</b></div><p style="margin-top:10px">Computed from the rules catalogue over synthetic rows. No certification, College baseline or achieved outcome is asserted.</p></article></div>
<section class="delivery"><div><div class="eyebrow">WHAT THE COLLEGE GETS</div><h3>${esc(d.model)}</h3></div><ul>${d.deliver.map(x=>`<li>✓ &nbsp;${esc(x)}</li>`).join('')}</ul></section></section>`;
 $('#view-role').onchange=e=>{
  viewRole=e.target.value;
  keepFocus(renderDomain)};
 $('#drift-btn').onclick=()=>{
  driftOn[current]=!driftOn[current];
  keepFocus(renderDomain)};
 updateRecord();
 $('#record-select').onchange=e=>{
  selectedRecord=+e.target.value;
  updateRecord();
  if(!$('#pipeline-result').hidden)renderPipelineResult(d)};
 $('#run-btn').onclick=()=>runPipeline();
}
function updateRecord(){
 const d=domains[current],ev=evaluate(current),r=ev.rows[selectedRecord],L=lineage[current];
 $('#before-value').innerHTML=esc(d.recordBefore[selectedRecord]).replace(/NULL|108|HNC BUS|DPT-XX|2026-13|CC-21O|On Leave/g,'<span class="changed">$&</span>');
 $('#after-value').innerHTML=afterRecord(current,selectedRecord,true)+`<div class="outcome-line"><b>Outcome:</b> ${esc(outcomeText(r))}</div><div class="lineage">source_system: ${esc(L.system)} · extract_ts: ${esc(L.extract)} · load_batch_id: ${esc(L.batch)} · raw_row: ${selectedRecord+1}</div>`}
function renderPipelineResult(d){
 const box=$('#pipeline-result');
 if(!box)return;
 box.hidden=false;
 const key=Object.keys(domains).find(k=>domains[k]===d),ev=evaluate(key),rc=reconcile(ev),L=lineage[key],r=ev.rows[selectedRecord],found=ev.results.filter(x=>x.fails.length);
 box.innerHTML=`<div class="result-heading"><div><span class="tag">SIMULATION OUTPUT</span><h3>Run complete · ${esc(d.label)}</h3><p>${d.rows.length} sample rows were checked in your browser. No real system or College data was touched.</p></div><span class="result-status ${ev.held?'held':'review'}">${ev.held?'OUTPUT HELD':'CHECKS COMPLETE'}</span></div><div class="result-stats"><div><b>${d.rows.length}</b><span>sample rows checked</span></div><div><b>${ev.results.length}</b><span>rules applied</span></div><div><b>${ev.quarantined}</b><span>rows quarantined (Tier 1)</span></div><div><b>${ev.flagged}</b><span>rows loaded and flagged</span></div></div><div class="result-columns"><div><h4>What the checks found</h4><div class="result-issues">${found.map(x=>{const st=ruleStatus(x);return `<div><span class="severity ${st.cls}">${esc(st.short)}</span><b>${esc(x.rule.id)} · ${esc(x.rule.label)}</b><small>${esc(refsOf(x,d))} · ${esc(st.text)}${x.ex?' · '+esc(x.ex.id)+' '+esc(x.ex.status):''}</small></div>`}).join('')||'<div><b>All rules passed</b></div>'}</div></div><div><h4>Curated output preview · selected record</h4><div class="record-block">${esc(afterRecord(key,selectedRecord,false))}\noutcome: ${esc(outcomeText(r))}\nsource_system: ${esc(L.system)}\nextract_ts: ${esc(L.extract)}\nload_batch_id: ${esc(L.batch)}\nraw_row: ${selectedRecord+1}</div><p class="result-disposition"><b>Dependent reporting:</b> ${ev.held?'HELD · a Tier 1 rule is failing and needs owner action':'Ready for owner reconciliation'}<br>Raw values are kept. Tier 1 failures block; Tier 2/3 failures load with a flag.</p></div></div><h4 class="recon-title">Source-to-target reconciliation · row counts and control totals</h4><div class="table-wrap">${reconTable(rc)}</div><div class="result-next"><b>What happened?</b> The rules ran, Tier 1 failures were set aside as exceptions, and row counts and totals were checked at every layer. The report preview is illustrative, not a certified College report.</div>`}
function runPipeline(onComplete){
 const b=$('#run-btn'),st=$('#run-state'),bar=$('#progress-bar'),d=domains[current],domainAtStart=current;
 if(!b||!st||!bar)return;
 b.disabled=true;
 $('#pipeline-result').hidden=true;
 let n=0;
 st.textContent='Processing synthetic records…';
 bar.style.width='0';
 const timer=pipeTimer=setInterval(()=>{n++;activateStage(Math.min(n-1,d.stages.length-1),true);bar.style.width=`${n/d.stages.length*100}%`;const ev=evaluate(domainAtStart);st.textContent=n<d.stages.length?`${d.stages[n-1]} · ${stageNote(ev,n-1)}`:`Checks complete · ${ev.results.length} rules · ${ev.quarantined} quarantined · ${ev.flagged} flagged`;if(n>=d.stages.length){clearInterval(timer);pipeTimer=null;b.disabled=false;completedPipelines.add(domainAtStart);renderPipelineResult(d);$('#pipeline-result').scrollIntoView({behavior:scrollBehavior(),block:'nearest'});toast('Simulation complete. See the run output below the pipeline.');onComplete?.()}} ,430)}
function renderQuality(){
 const filtered=exceptions.filter(x=>(exceptionFilter==='All'||x.domain===exceptionFilter)&&(exceptionTypeFilter==='All'||x.issue.toLowerCase().startsWith(exceptionTypeFilter.toLowerCase())));
 if(!filtered.some(x=>x.id===selectedException))selectedException=filtered[0]?.id||'';
 const ex=exceptions.find(x=>x.id===selectedException);
 const cats=[['Missing Fields','Required information is blank or null','Missing field'],['Missing Records','Expected source records are absent','Missing record'],['Duplicate Records','Business identifier appears more than once','Duplicate record'],['Unmatched Records','Records cannot be matched across systems','Unmatched record']];
 $('#domain-workspace').innerHTML=`<section class="workspace-content"><div class="domain-summary"><div><div class="eyebrow">CENTRAL EXCEPTION MANAGEMENT</div><h2>Missing records & data quality</h2><p>Detect, triage and resolve issues across domains — with lineage, ownership and downstream impact.</p></div><div class="badges"><span class="badge">${exceptions.length} SYNTHETIC EXCEPTIONS</span><span class="badge sim">NO SILENT DISCARDS</span></div></div><div class="category-grid">${cats.map(c=>`<button class="category-card ${exceptionTypeFilter===c[2]?'selected':''}" data-category="${esc(c[2])}" aria-pressed="${exceptionTypeFilter===c[2]}"><b>${esc(c[0])}</b><span>${esc(c[1])}</span></button>`).join('')}</div><div class="quality-distinction"><b>Missing</b> = required information is blank or an expected record is absent. <b>Invalid</b> = a value is present but fails an agreed rule, such as attendance above 100% or a period outside the fiscal calendar. <button class="filter-btn ${exceptionTypeFilter==='Invalid value'?'selected':''}" data-category="Invalid value" aria-pressed="${exceptionTypeFilter==='Invalid value'}">Show invalid values</button></div><div class="metrics">${metricsHtml(combineDims())}</div><div class="metrics-note">${esc(metricsNote(Object.values(domains).reduce((a,d)=>a+d.rows.length,0),rules.length))}</div><div class="quality-toolbar">${['All','Student','Finance','HR'].map(f=>`<button class="filter-btn ${f===exceptionFilter?'selected':''}" data-filter="${esc(f)}" aria-pressed="${f===exceptionFilter}">${esc(f)}</button>`).join('')}<button class="filter-btn ${exceptionTypeFilter==='All'?'selected':''}" data-category="All" aria-pressed="${exceptionTypeFilter==='All'}">All issue types</button><span class="panel-sub" style="margin-left:auto">${esc(holdBanner())}</span></div><div class="quality-layout"><article class="panel"><div class="panel-head"><div><h3 class="panel-title">Exception register</h3><div class="panel-sub">Select a row to see its source, rule and impact</div></div><span class="tag">${filtered.length} RESULTS</span></div><div class="table-wrap"><table class="exception-table"><thead><tr><th>ID</th><th>DOMAIN</th><th>RECORD REF</th><th>ISSUE TYPE</th><th>SEVERITY</th><th>STEWARD</th><th>STATUS</th></tr></thead><tbody>${filtered.length?filtered.map(x=>`<tr data-exception="${esc(x.id)}" class="${x.id===selectedException?'selected':''}"><td><button type="button" class="row-link" data-exception-id="${esc(x.id)}" aria-pressed="${x.id===selectedException}">${esc(x.id)}</button></td><td>${esc(x.domain)}</td><td>${esc(x.ref)}</td><td>${esc(x.issue)}</td><td><span class="severity ${esc(x.sev.toLowerCase())}">${esc(x.sev)}</span></td><td>${esc(x.steward)}</td><td><span class="status-pill">${esc(x.status)}</span></td></tr>`).join(''):'<tr><td colspan="7" class="no-results">No exceptions match both filters.</td></tr>'}</tbody></table></div><div class="panel-sub" style="margin-top:12px">Detect → Triage → Assign → Investigate → Fix → Reprocess → Reconcile → Close</div></article>${ex?`<aside class="panel detail-panel"><div class="eyebrow">SELECTED EXCEPTION</div><h3>${esc(ex.issue)}</h3><div class="detail-id">${esc(ex.id)} · ${esc(ex.domain)} · ${esc(ex.ref)}</div><div class="detail-fields"><div class="detail-field"><label>Source system</label><span>${esc(ex.sys)}</span></div><div class="detail-field"><label>Severity / status</label><span>${esc(ex.sev)} · ${esc(ex.status)}</span></div><div class="detail-field"><label>Validation rule</label><span>${esc(ex.rule)}</span></div><div class="detail-field"><label>Assigned data steward</label><span>${esc(ex.steward)}</span></div><div class="detail-field"><label>Error reason</label><span>${esc(ex.reason)}</span></div><div class="detail-field"><label>Downstream dataset</label><span>${esc(ex.dataset)}</span></div>${exDetailExtra(ex)}</div><div class="panel-sub">Original synthetic source record · preserved</div><div class="record-block">${esc(ex.record)}</div>${ex.correctedRecord?`<div class="fix-preview"><b>Corrected curated copy · rule passed</b>${esc(ex.correctedRecord)}<br>Original raw source remains preserved above.</div>`:''}<div class="detail-field" style="margin-top:8px"><label>Dependent output status</label><span>${evaluate(domainKey(ex.domain)).held?'HELD · a Tier 1 rule is still failing in this domain':exceptions.some(x=>x.domain===ex.domain&&x.status!=='Resolved · reprocessed')?'Review · other exceptions remain':'Ready for owner reconciliation and release'}</span></div><div class="detail-field" style="margin-top:8px"><label>Recommended action</label><span>${esc(ex.action)}</span></div><div class="action-row"><button class="secondary-btn" id="assign-btn">Assign to owner</button><button class="primary-btn" id="resolve-btn">Owner approves & reprocesses</button></div><div class="timeline">${ex.history.map(x=>`<div>${esc(x)}</div>`).join('')}</div></aside>`:'<aside class="panel detail-panel"><h3>Select a matching exception</h3><p class="panel-sub">Change the filters or select All issue types.</p></aside>'}</div><section class="delivery"><div><div class="eyebrow">WHAT THE COLLEGE GETS</div><h3>Governed data quality</h3></div><ul>${['Central issue register','Data-quality rules catalogue','Exception routing','Root-cause analysis','Remediation & reconciliation tracking','Named data ownership'].map(x=>`<li>✓ &nbsp;${esc(x)}</li>`).join('')}</ul></section></section>`;
 document.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{exceptionFilter=b.dataset.filter;keepFocus(renderQuality)});
 document.querySelectorAll('[data-category]').forEach(b=>b.onclick=()=>{exceptionTypeFilter=b.dataset.category;keepFocus(renderQuality)});
 document.querySelectorAll('[data-exception]').forEach(r=>r.onclick=()=>{selectedException=r.dataset.exception;keepFocus(renderQuality)});
 $('#assign-btn')?.addEventListener('click',()=>{ex.status='Assigned to owner';ex.history.push('Simulation · Assigned to '+ex.steward);toast(`Assigned to ${esc(ex.steward)}`);keepFocus(renderQuality)});
 $('#resolve-btn')?.addEventListener('click',()=>keepFocus(()=>resolveException(ex)));
}
function resolveException(ex){
 if(ex.status==='Resolved · reprocessed'){
  toast('This synthetic exception is already reprocessed.');
  return}
 const fixes={'DQ-1001':'Learner_ID: L-2042 · Enrol_Date: 2026-08-21 (owner-confirmed synthetic value)','DQ-1002':'Learner_ID: L-2042 · one authoritative row retained; duplicate trace recorded','DQ-1003':'VLE_ID: V-77104 · cross-system key mapped after owner confirmation','DQ-1004':'Learner_ID: L-2042 · Attendance: 86 (owner-confirmed synthetic value)','DQ-2001':'Cost_Centre: CC-210 · Budget_Amt: £42,100 (owner-approved synthetic entry)','DQ-2002':'Cost_Centre: CC-210 · code mapping approved by Finance owner','DQ-2003':'TX-88301 · source line references retained; duplicate disposition owner-approved','DQ-2004':'Period: 2026-P08 (owner-confirmed synthetic fiscal period)','DQ-3001':'Staff_ID: S-4105 · Dept_Code: FIN · Effective_Date: 2026-08-15 (synthetic owner confirmation)','DQ-3002':'Staff_ID: S-4103 · employment_status: On leave (common definition applied)','DQ-3003':'OU-21 · headcount reference reconciled after owner review','DQ-3004':'Staff_ID: S-4105 · Dept_Code: FIN (owner-confirmed synthetic code)'};
 ex.status='Resolved · reprocessed';
 ex.correctedRecord=fixes[ex.id]||`${ex.ref} · owner-approved synthetic correction applied to curated copy`;
 ex.history.push('Simulation · Data owner approved the synthetic correction','Simulation · Corrected curated copy reprocessed; raw source preserved','Simulation · Rule passed for this exception','Simulation · Exception closed by '+ex.steward);
 const criticalRemain=evaluate(domainKey(ex.domain)).held;
 toast(criticalRemain?'Exception reprocessed. Other critical issues remain, so dependent outputs stay held.':'Exception reprocessed and reconciled. Any remaining non-critical exceptions stay visible for steward review.');
 renderQuality();
 if(typeof renderDashboard==='function')renderDashboard()}
function toast(msg){
 document.querySelector('.toast')?.remove();
 const t=document.createElement('div');
 t.className='toast';
 t.setAttribute('role','status');
 t.textContent=msg;
 document.body.append(t);
 setTimeout(()=>t.remove(),4600)}
let tourIndex=-1,tourActionDone=false,tourBusy=false,tourOpener=null,tourFocusPending=false;const completedPipelines=new Set();
function selectDomain(key){
 current=key;
 selectedRecord=0;
 document.querySelectorAll('.domain-tab').forEach(t=>{const on=t.dataset.domain===key;t.classList.toggle('active',on);t.setAttribute('aria-selected',on?'true':'false');t.tabIndex=on?0:-1});
 $('#domain-workspace').setAttribute('aria-labelledby','dtab-'+key);
 renderJourney(key==='quality'?qualityJourney:domains[key]);
 renderDomain()}
function tablistKeys(listSel,tabSel,activate){
 const list=$(listSel);
 list.addEventListener('keydown',e=>{const tabs=[...list.querySelectorAll(tabSel)];const i=tabs.indexOf(document.activeElement);if(i<0)return;let n=null;if(e.key==='ArrowRight'||e.key==='ArrowDown')n=(i+1)%tabs.length;else if(e.key==='ArrowLeft'||e.key==='ArrowUp')n=(i-1+tabs.length)%tabs.length;else if(e.key==='Home')n=0;else if(e.key==='End')n=tabs.length-1;if(n===null)return;e.preventDefault();e.stopPropagation();activate(tabs[n]);tabs[n].focus()})}
function clearTourTarget(){
 document.querySelectorAll('.tour-highlight').forEach(x=>x.classList.remove('tour-highlight'))}
function startWalkthrough(){
 tourOpener=document.activeElement;
 tourFocusPending=true;
 tourIndex=0;
 tourActionDone=false;
 showWalkthroughStep()}
function showWalkthroughStep(){
 if(tourIndex<0||tourIndex>=walkthrough.length){
  closeWalkthrough();
  return}
 const s=walkthrough[tourIndex];
 dash.persona=s.persona||'management';dash.campus=s.campus||'All';dash.year=CUR_YEAR;dash.alertFilter='All';
 setPage(s.page);
 if(s.domain){
  selectDomain(s.domain)}
 if(s.approve&&approvalState(s.approve)!=='Pending')tourActionDone=true;
 if(s.reveal&&dash.reveal)tourActionDone=true;
 if(s.run&&completedPipelines.has(s.run))tourActionDone=true;
 if(s.resolve&&!tourTarget(s))tourActionDone=true;
 clearTourTarget();
 const card=document.querySelector('#presenter-guide');
 if(!card){
  const guide=document.createElement('aside');
  guide.id='presenter-guide';
  guide.className='presenter-guide';
  guide.setAttribute('role','dialog');
  guide.setAttribute('aria-label','Presenter walkthrough');
  guide.setAttribute('aria-live','polite');
  document.body.append(guide)}
 renderWalkthroughCard();
 document.querySelector(s.target)?.classList.add('tour-highlight');requestAnimationFrame(()=>{if(walkthrough[tourIndex]!==s)return;const target=document.querySelector(s.target);if(target){target.classList.add('tour-highlight');target.scrollIntoView({behavior:scrollBehavior(),block:'center',inline:'nearest'})}})}
function renderWalkthroughCard(message=''){
 const s=walkthrough[tourIndex],card=document.querySelector('#presenter-guide');
 if(!s||!card)return;
 const hadFocus=tourFocusPending||card.contains(document.activeElement);
 card.setAttribute('aria-labelledby','guide-title');
 const actionDone=tourActionDone;
 card.innerHTML=`<div class="guide-top"><div><span class="guide-kicker">STEP ${tourIndex+1} OF ${walkthrough.length}</span><h2 id="guide-title" tabindex="-1">${esc(s.title)}</h2></div><button class="guide-close" id="guide-close" aria-label="Close walkthrough">×</button></div><div class="guide-progress"><span style="width:${(tourIndex+1)/walkthrough.length*100}%"></span></div><div class="guide-states"><section><b>BEFORE</b><p>${esc(s.previous)}</p></section><section class="now"><b>NOW</b><p>${esc(s.current)}</p></section><section><b>WHAT HAPPENS</b><p>${esc(s.process)}</p></section><section><b>NEXT</b><p>${esc(s.next)}</p></section></div><details class="guide-glossary"><summary>Plain-language glossary</summary><p><b>Source</b> = where information starts. <b>Validation</b> = agreed checks. <b>Curated</b> = prepared into a consistent form for reporting. <b>Reconciliation</b> = comparing records or totals between sources and outputs.</p></details><details class="guide-say"><summary>Presenter tip · what to say</summary><blockquote>${esc(s.say)}</blockquote></details>${message?`<div class="guide-message">${esc(message)}</div>`:''}<div class="guide-controls">${s.action?`<button class="guide-action" id="guide-action" ${actionDone||tourBusy?'disabled':''}>${tourBusy?'Running…':actionDone?'✓ Completed':esc(s.action)}</button>`:''}<div class="guide-nav"><button id="guide-prev" ${tourIndex===0||tourBusy?'disabled':''}>← Previous</button><button class="guide-next" id="guide-next" ${tourBusy?'disabled':''}>${tourIndex===walkthrough.length-1?'Finish':'Next →'}</button></div></div>`;
 $('#guide-close').onclick=closeWalkthrough;
 $('#guide-prev').onclick=()=>{
  if(tourIndex>0&&!tourBusy){
   tourIndex--;
   tourActionDone=false;
   showWalkthroughStep()}
  };
 $('#guide-next').onclick=()=>{
  if(s.run&&!completedPipelines.has(s.run)){
   tourBusy=true;
   renderWalkthroughCard('Running the synthetic journey now. Watch the highlighted stages; Next will unlock when the animation finishes.');
   runPipeline(()=>{completedPipelines.add(s.run);tourBusy=false;tourActionDone=true;renderWalkthroughCard('Simulation complete. Only predefined synthetic values were processed in the browser.');});
   return}
  if(tourIndex<walkthrough.length-1){
   tourIndex++;
   tourActionDone=false;
   tourBusy=false;
   showWalkthroughStep()}
  else closeWalkthrough()};
 $('#guide-action')?.addEventListener('click',()=>{if(s.run){tourBusy=true;renderWalkthroughCard('Running the synthetic journey. Watch the process stages on the page.');runPipeline(()=>{completedPipelines.add(s.run);tourBusy=false;tourActionDone=true;renderWalkthroughCard('Simulation complete. The source values remain examples; no College data was accessed.');})}else if(s.refresh){tourBusy=true;renderWalkthroughCard('Running the overnight refresh. Watch the steps in the refresh panel.');runRefresh(()=>{tourBusy=false;tourActionDone=true;renderWalkthroughCard(dash.published.size?'Refresh complete. The corrected learner figures are certified and published.':'Refresh complete. Areas with critical failures are held and still show their last certified figures.')});return}else if(s.reveal){dash.reveal=true;tourActionDone=true;renderDashboard();renderWalkthroughCard('Each answer is wrong for a different reason. The platform publishes one checked figure.')}else if(s.approve){approve(s.approve,true);tourActionDone=true;renderDashboard();renderWalkthroughCard('Approved. The allocation is updated and the budget alert drops from Action required to Monitor.')}else if(s.resolve){const list=[].concat(s.resolve).map(id=>exceptions.find(x=>x.id===id)).filter(x=>x&&!isResolved(x));if(!list.length)return;tourBusy=true;list.forEach(ex=>{selectedException=ex.id;resolveException(ex)});renderDashboard();tourBusy=false;tourActionDone=true;setTimeout(()=>{clearTourTarget();renderWalkthroughCard('Owner approval and reprocessing are simulated. The raw example remains visible; dependent outputs stay held if critical exceptions remain.');document.querySelector(walkthrough[tourIndex].target)?.classList.add('tour-highlight')},30)}});
 if(hadFocus){
  tourFocusPending=false;
  const f=card.querySelector('#guide-next:not(:disabled)')||card.querySelector('#guide-title');
  f&&f.focus({preventScroll:true})}
 }
/* The first exception a tour step resolves that is still open. */
function tourTarget(s){return [].concat(s.resolve).map(id=>exceptions.find(x=>x.id===id)).find(x=>x&&!isResolved(x))||null}
function closeWalkthrough(){
 clearTourTarget();
 document.querySelector('#presenter-guide')?.remove();
 tourIndex=-1;
 tourFocusPending=false;
 if(tourOpener&&document.contains(tourOpener))tourOpener.focus({preventScroll:true});
 tourOpener=null}
document.querySelectorAll('.domain-tab').forEach(b=>b.onclick=()=>{selectDomain(b.dataset.domain);window.scrollTo({top:document.querySelector('.workspace').offsetTop,behavior:scrollBehavior()})});
let traceTimer=null;$('#trace-btn').onclick=()=>{
 if(traceTimer)return;
 let n=0;
 const flow=current==='quality'?qualityJourney:domains[current];
 const buttons=document.querySelectorAll('.journey-step');
 const timer=traceTimer=setInterval(()=>{activateStage(n,true);buttons[n]?.scrollIntoView({block:'nearest',behavior:scrollBehavior()});n++;if(n>=flow.stages.length){clearInterval(timer);traceTimer=null;if(current==='quality')toast('Exception lifecycle traced. Select an issue to inspect or resolve its simulation.');else setTimeout(()=>runPipeline(),350)}},600)};
$('#walkthrough-start').onclick=startWalkthrough;
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&tourIndex>=0){closeWalkthrough();return}if(e.target.closest&&e.target.closest('input,select,textarea,[role=tab]'))return;if(e.key==='ArrowRight'&&tourIndex>=0)$('#guide-next')?.click();if(e.key==='ArrowLeft'&&tourIndex>0)$('#guide-prev')?.click()});
/* ==========================================================================
   College Intelligence Platform: what College leaders, lecturers and staff see.
   All figures are synthetic (data.js → college). Charts are plain SVG/CSS.
   Categorical colours follow a validated palette, always in the same order:
   blue, orange, aqua, yellow, magenta, green. Grey = prior year / context.
   Status colours (normal, monitor, action, sign-off, held) always carry an
   icon and a label, never colour alone.
   ========================================================================== */
const VIZ={s1:'#257de0',s2:'#f47230',s3:'#00b894',s4:'#f2a600',s5:'#ee7fac',s6:'#008a17',muted:'#a3acb6',grid:'#e7e7e7',ink:'#191919',ink2:'#5f6b76',surface:'#ffffff',good:'#1f8f3a',held:'#8a96a3'};
const CAT=[VIZ.s1,VIZ.s2,VIZ.s3,VIZ.s4,VIZ.s5,VIZ.s6];
const C=college,CUR_YEAR=C.currentYear,CAMPUSES=C.campuses;
const CAMPUS_COLOR={Ayr:VIZ.s1,Kilmarnock:VIZ.s2,Kilwinning:VIZ.s3};
const DOMAIN_NAMES={student:'Learner',finance:'Finance',hr:'Staff'};
const ROOMS={Ayr:71,Kilmarnock:68,Kilwinning:59};
const PERSONAS={
 management:{label:'Senior leadership',who:'Principal and senior team'},
 lecturer:{label:'Lecturer',who:'Lecturer, Business and Computing'},
 staff:{label:'Member of staff',who:'Workforce and operations staff'}};
const ALL_P=['management','lecturer','staff'];
const PAGES=[
 {id:'problem',label:'The challenge',icon:'?',personas:ALL_P,group:'The story'},
 {id:'systems',label:'Connected systems',icon:'⇶',personas:ALL_P},
 {id:'insights',label:'College Insights',icon:'◧',personas:ALL_P,group:'Dashboards'},
 {id:'student',label:'Student Intelligence',icon:'↗',personas:['management','lecturer']},
 {id:'finance',label:'Finance',icon:'£',personas:['management','staff']},
 {id:'hr',label:'HR & Workforce',icon:'◉',personas:['management','staff']},
 {id:'teaching',label:'Teaching & Learning',icon:'✎',personas:['management','lecturer']},
 {id:'actions',label:'Actions & Approvals',icon:'✓',personas:ALL_P,group:'Governance'},
 {id:'quality',label:'Data Quality',icon:'⌁',personas:ALL_P},
 {id:'lineage',label:'Behind the Numbers',icon:'⇄',personas:ALL_P},
 {id:'findings',label:'Findings & improvements',icon:'↑',personas:ALL_P,group:'Results'}];
const PAGE_HEAD={
 problem:['The challenge today','The same question gets different answers, and nobody can say which one is right'],
 systems:['Connected systems','Every College system feeds one central data lake, checked every night'],
 findings:['Findings & improvements','Progress so far, what we found and what improves for the College'],
 insights:{management:['College insights','Overall performance across Ayr, Kilmarnock and Kilwinning'],lecturer:['My classes','Attendance, progress and the learners who need support'],staff:['My workplace','Workforce, workload, tasks and requests']},
 student:['Student intelligence','Enrolment, attendance, retention and funded credits'],
 finance:['Finance','Budgets, spending and budget-line utilisation'],
 hr:['HR & workforce','Headcount, availability and workload'],
 teaching:['Teaching & learning','VLE engagement, assignments and learners at risk'],
 actions:['Actions & approvals','Threshold alerts, interventions and business sign-offs'],
 quality:['Data quality','Overnight refresh, quality checks and the data-owner approval register'],
 lineage:['Behind the numbers','How each figure travels from a College system to the dashboard']};
const ST={normal:{label:'Normal',icon:'●'},monitor:{label:'Monitor',icon:'▲'},action:{label:'Action required',icon:'!'},signoff:{label:'Sign-off required',icon:'✎'},held:{label:'Held',icon:'⏸'}};
const ST_ORDER={action:0,signoff:1,monitor:2,normal:3};
const stPill=(s,extra='')=>`<span class="st st-${s}"><span aria-hidden="true">${ST[s].icon}</span> ${ST[s].label}${extra}</span>`;
const dash={};
const baseRefresh=`${C.refreshDay} Dec 2026, 02:00`;
function dashReset(){clearTimeout(dash.timer);Object.assign(dash,{page:'problem',reveal:false,sys:'Student Records',persona:'management',year:CUR_YEAR,campus:'All',refreshing:false,step:-1,runs:0,lastRun:null,timer:null,tips:[],draws:[],alertFilter:'All',open:new Set(),trace:'learners',published:new Set(),
 biz:{alerts:{},approvals:{},tasks:{}},
 state:{student:{published:baseRefresh,version:0,held:false,reason:''},finance:{published:baseRefresh,version:0,held:false,reason:''},hr:{published:baseRefresh,version:0,held:false,reason:''}}})}
dashReset();
const sum=a=>a.reduce((x,y)=>x+y,0),mean=a=>sum(a)/a.length,addArr=(a,b)=>a.map((x,i)=>x+b[i]);
const andList=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a[a.length-1];
const fmtInt=v=>Math.round(v).toLocaleString('en-GB');
const fmtPct=v=>v.toFixed(1)+'%';
const fmtK=v=>v>=1000?'£'+(v/1000).toFixed(1)+'m':'£'+Math.round(v)+'k';
const fmtMoney=v=>'£'+(v/1000).toFixed(2)+'m';
const slug=s=>String(s).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const prevYear=y=>C.years[C.years.indexOf(y)+1];
const inCampus=c=>dash.campus==='All'||c===dash.campus;
const scopeName=()=>dash.campus==='All'?'All campuses':dash.campus;
/* ---------- figures: built per campus, then summed, so campus and College totals reconcile ---------- */
let figCache=new Map();
function F(y,cs=dash.campus,n){
 const key=y+'|'+cs+'|'+n;if(figCache.has(key))return figCache.get(key);
 const list=cs==='All'?CAMPUSES:[cs],cur=y===CUR_YEAR,v=k=>cur?dash.state[k].version:0,cut=a=>n?a.slice(0,n):a;
 const per={};
 list.forEach(c=>{
  const ci=CAMPUSES.indexOf(c),sh=C.campusShare[y][c],adj=C.campusRateAdj[c],ov=a=>C.overrides[c+'|'+C.areas[a]]||{};
  const learners=cut(C.learnerTotals[y]).map((x,i)=>Math.round(x*sh)+(c==='Ayr'&&i>=2?2*v('student'):0));
  const ret=C.areas.map((_,a)=>C.retentionBase[y][a]+adj+(ov(a).ret||0)+.1*v('student'));
  const attM=cut(C.attendanceBase[y]).map(x=>x+adj+.1*v('student')),attLatest=attM[attM.length-1];
  const attArea=C.areas.map((_,a)=>attLatest+C.areaAttAdj[a]+(ov(a).att||0));
  const target=C.creditsTarget[y]*sh,cpct=C.creditsPct[y][c]+.2*v('student');
  const frac=cur?C.monthsToDate[y]/12:1,budget=C.budgetAnnual[y].map(b=>b*sh*frac);
  const actual=budget.map((b,d)=>b*C.spendRate[y][c][d]+(c==='Ayr'&&d===1?12*v('finance'):0));
  const staff=C.functions.map((_,f)=>Math.round(C.staffTotals[y][f]*C.staffSplit[f][ci])+(c==='Ayr'&&f===0?v('hr'):0));
  const subs=C.submissions.map(([o,,m])=>{const a=C.subAdj[c],on=o+a,mi=Math.max(1,m-a);return [on,100-on-mi,mi]});
  per[c]={learners,census:learners[2],ret,attM,attArea,attLatest,target,cpct,credits:target*cpct/100,budget,actual,spend:sum(actual)/sum(budget)*100,staff,staffTotal:sum(staff),avail:C.availability[c],vac:C.vacancies[c],work:C.workload.map(w=>w[ci]),vle:C.vle[c],subs,atRisk:Math.round(learners[2]*C.riskRate[c]),rooms:ROOMS[c]};
  per[c].retAll=sum(ret.map((x,a)=>x*C.areaMix[a]));per[c].att=mean(attM)});
 const P=list.map(c=>per[c]),W=P.map(p=>p.census),wsum=sum(W),wav=fn=>sum(P.map((p,i)=>fn(p)*W[i]))/wsum;
 const r={per,list,learners:P.map(p=>p.learners).reduce(addArr),census:wsum,
  ret:C.areas.map((_,a)=>wav(p=>p.ret[a])),attM:P[0].attM.map((_,m)=>wav(p=>p.attM[m])),attArea:C.areas.map((_,a)=>wav(p=>p.attArea[a])),
  credits:sum(P.map(p=>p.credits)),target:sum(P.map(p=>p.target)),budget:P.map(p=>p.budget).reduce(addArr),actual:P.map(p=>p.actual).reduce(addArr),
  staff:P.map(p=>p.staff).reduce(addArr),vac:sum(P.map(p=>p.vac)),vle:C.vleWeeks.map((_,w)=>wav(p=>p.vle[w])),
  subs:C.areas.map((_,a)=>[0,1,2].map(k=>wav(p=>p.subs[a][k]))),atRisk:sum(P.map(p=>p.atRisk)),rooms:wav(p=>p.rooms)};
 r.retAll=sum(r.ret.map((x,a)=>x*C.areaMix[a]));r.att=mean(r.attM);r.creditsPct=r.credits/r.target*100;r.spend=sum(r.actual)/sum(r.budget)*100;r.staffTotal=sum(r.staff);
 const SW=P.map(p=>p.staffTotal);r.avail=sum(P.map((p,i)=>p.avail*SW[i]))/sum(SW);
 r.work=C.functions.map((_,f)=>sum(P.map(p=>p.work[f]*p.staff[f]))/sum(P.map(p=>p.staff[f])));
 r.hours=sum(r.work.map((w,f)=>w*r.staff[f]))/r.staffTotal;
 figCache.set(key,r);return r}
/* ---------- threshold rules (business alerts; separate from data-quality checks) ---------- */
const T=C.thresholds;
const attStatus=v=>v<T.attendance.action?'action':v<T.attendance.monitor?'monitor':'normal';
const retStatus=(v,t)=>t-v>T.retentionActionGap?'action':v<t?'monitor':'normal';
const creditStatus=v=>v<T.credits.action?'action':v<T.credits.monitor?'monitor':'normal';
const spendStatus=v=>v>103?'action':v>100?'monitor':'normal';
const availStatus=v=>v<T.availability.action?'action':v<T.availability.monitor?'monitor':'normal';
const workStatus=v=>v>=T.workload.action?'action':v>=T.workload.monitor?'monitor':'normal';
const vleStatus=v=>v<55?'action':v<65?'monitor':'normal';
const lineStatus=u=>u>T.budgetLine.action?'action':u>=T.budgetLine.monitor?'monitor':'normal';
const vatt=v=>`${v.toFixed(1)}% `;
function lineAlloc(l,c){return l.alloc[c]+((approvalState('APR-303')==='Approved'&&l.line==='Reactive maintenance'&&c==='Kilwinning')?15:0)}
function learnerRow(l){const [id,name,cls,att,attPrev,grade,gradePrev,on,late,miss,vle]=l;const k=C.classes.find(x=>x.id===cls);
 const drop=gradePrev-grade,status=att<C.thresholds.learnerAttendance?'action':(drop>=5||miss>=2)?'monitor':'normal';
 const why=[att<75?`attendance ${att}%`:'',drop>=5?`grade down ${drop} points`:'',miss>=2?`${miss} assignments missing`:''].filter(Boolean);
 return {id,name,cls:k,att,attPrev,grade,gradePrev,drop,on,late,miss,vle,status,why,
  rec:status==='action'?'Meet the learner this week and agree an attendance plan with Student Services.':drop>=5?'Check in after class and offer study-skills support.':miss>=2?'Agree a catch-up plan for the missing work.':'No action needed.'}}
const myLearners=()=>C.learners.map(learnerRow).filter(l=>inCampus(l.cls.campus));
function checks(){
 const out=[],t=C.retentionTarget[CUR_YEAR];
 CAMPUSES.forEach(c=>{const p=F(CUR_YEAR,c).per[c];
  C.areas.forEach((a,i)=>{const lect=['Business','Computing'].includes(a)?['management','lecturer']:['management'];
   const v=p.attArea[i],s=attStatus(v);out.push({id:`att-${slug(c)}-${slug(a)}`,metric:`Attendance · ${a}`,value:fmtPct(v),threshold:'Monitor below 80% · action below 75%',campus:c,dept:a,status:s,rec:s==='action'?'Contact learners with low attendance this week and agree support plans with Student Services.':'Review attendance patterns at the next curriculum team meeting.',owner:'Curriculum Manager',personas:lect,domain:'student',source:'Student Records'});
   const r=p.ret[i],rs=retStatus(r,t);out.push({id:`ret-${slug(c)}-${slug(a)}`,metric:`Retention · ${a}`,value:fmtPct(r),threshold:`Target ${t}% · action if more than ${T.retentionActionGap} points below`,campus:c,dept:a,status:rs,rec:rs==='action'?'Hold a retention review and contact learners who are at risk of leaving.':'Check early-warning flags and offer support before the February census.',owner:'Head of Curriculum',personas:lect,domain:'student',source:'Student Records'})});
  const cs=creditStatus(p.cpct);out.push({id:`cr-${slug(c)}`,metric:'Funded credits vs target',value:fmtPct(p.cpct),threshold:'Monitor below 95% · action below 92%',campus:c,dept:'Funding',status:cs,rec:'Review enrolments against funded places with the funding team and target January starts.',owner:'Head of Funding & MIS',personas:['management'],domain:'student',source:'SFC'});
  const ss=spendStatus(p.spend);out.push({id:`sp-${slug(c)}`,metric:'Spend vs profiled budget',value:fmtPct(p.spend),threshold:'Monitor above 100% · action above 103%',campus:c,dept:'All directorates',status:ss,rec:'Review the overspending directorates with their budget holders.',owner:'Director of Finance',personas:['management'],domain:'finance',source:'Financial Systems'});
  const as=availStatus(p.avail);out.push({id:`av-${slug(c)}`,metric:'Staff availability today',value:fmtPct(p.avail),threshold:'Monitor below 90% · action below 85%',campus:c,dept:'All functions',status:as,rec:'Confirm cover for teaching absences and approve supply staff where classes are affected.',owner:'Head of HR',personas:['management','staff'],domain:'hr',source:'Workforce Management'});
  C.functions.forEach((fn,f)=>{const w=p.work[f],s=workStatus(w);out.push({id:`wk-${slug(c)}-${slug(fn)}`,metric:`Workload · ${fn}`,value:`${w.toFixed(1)} hrs/week`,threshold:'Monitor from 38.5 · action from 40 hours a week',campus:c,dept:fn,status:s,rec:s==='action'?'Rebalance timetables and use agreed cover before workload rises further.':'Track weekly hours and plan cover for the next month.',owner:'Head of HR',personas:['management','staff'],domain:'hr',source:'Workforce Management'})});
  const vl=p.vle[p.vle.length-1],vs=vleStatus(vl);out.push({id:`vle-${slug(c)}`,metric:'VLE weekly active learners',value:`${vl}% (was ${p.vle[3]}% a month ago)`,threshold:'Monitor below 65% · action below 55%',campus:c,dept:'All areas',status:vs,rec:'Ask course teams to check learners who have stopped logging in and remind them of deadlines.',owner:'Curriculum Manager',personas:['management','lecturer'],domain:'student',source:'VLE'});
  C.budgetLines.forEach(l=>{const al=lineAlloc(l,c),u=l.spent[c]/al*100,s=lineStatus(u);out.push({id:`bl-${slug(c)}-${slug(l.line)}`,metric:`Budget · ${l.line}`,value:`${fmtPct(u)} used (£${l.spent[c]}k of £${al}k)`,threshold:'Monitor from 90% · action above the allocation',campus:c,dept:'Finance',status:s,rec:s==='action'?'Stop new commitments and request a budget virement or a recovery plan.':'Review commitments for the rest of the year with the budget holder.',owner:l.owner,personas:l.persona,domain:'finance',source:'Financial Systems'})})});
 C.learners.map(learnerRow).forEach(l=>out.push({id:`lrn-${slug(l.id)}`,metric:`${l.name} · ${l.cls.name}`,value:l.why.join(', ')||'On track',threshold:'Attendance below 75% · grade down 5+ points · 2+ missing',campus:l.cls.campus,dept:l.cls.name,status:l.status,rec:l.rec,owner:'Lecturer',personas:['lecturer'],domain:'student',source:'Student Records · VLE'}));
 return out}
const bizA=id=>dash.biz.alerts[id]||(dash.biz.alerts[id]={});
const ownerOf=a=>bizA(a.id).owner||a.owner;
const visibleChecks=()=>checks().filter(a=>a.personas.includes(dash.persona)&&inCampus(a.campus));
const openAlerts=()=>visibleChecks().filter(a=>a.status!=='normal').sort((a,b)=>ST_ORDER[a.status]-ST_ORDER[b.status]||(bizA(a.id).reviewed?1:0)-(bizA(b.id).reviewed?1:0));
const approvalState=id=>(dash.biz.approvals[id]||{}).status||'Pending';
const myApprovals=()=>C.approvals.filter(a=>a.persona.includes(dash.persona)&&inCampus(a.campus));
const pendingApprovals=()=>myApprovals().filter(a=>approvalState(a.id)==='Pending');
const myTasks=()=>C.tasks.filter(t=>t.persona.includes(dash.persona)&&inCampus(t.campus));
const myRequests=()=>C.requests.filter(r=>inCampus(r.campus));
const openDq=()=>exceptions.filter(x=>!isResolved(x));
/* ---------- trust (data-quality status, separate from business alerts) ---------- */
const heldKeys=()=>Object.keys(dash.state).filter(k=>dash.state[k].held);
function trustPill(key,short){
 if(key==='other')return `<span class="trust-pill ok" title="Certified · ${esc(dash.lastRun||baseRefresh)}"><span aria-hidden="true">✓</span> Certified</span>`;
 const live=dash.year===CUR_YEAR,st=dash.state[key],held=st.held&&live,when=live?st.published:'final '+dash.year;
 const full=held?`Held · showing ${when}`:`Certified · ${when}`;
 return `<span class="trust-pill ${held?'held':'ok'}" title="${esc(full)}"><span aria-hidden="true">${held?'⏸':'✓'}</span> ${esc(short?(held?'Held':'Certified'):full)}</span>`}
/* ---------- KPI tiles ---------- */
function deltaHtml(k,now,before,py){if(before===undefined||before===null)return '';const d=k.kind==='count'?(now-before)/before*100:now-before;const unit=k.kind==='count'?'%':' pts';const up=d>=0;const tone=k.good===0||Math.abs(d)<.05?'flat':(up===(k.good>0)?'good':'bad');return `<span class="kpi-delta ${tone}">${up?'▲':'▼'} ${Math.abs(d).toFixed(1)}${unit} <span>vs ${esc(py)}</span></span>`}
function sparkline(vals){if(vals.length<2)return '';const w=120,h=30,mx=Math.max(...vals),mn=Math.min(...vals);const pts=vals.map((v,i)=>`${(i/(vals.length-1)*w).toFixed(1)},${(h-3-(v-mn)/(mx-mn||1)*(h-6)).toFixed(1)}`);const l=pts[pts.length-1].split(',');return `<svg class="spark" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true"><polyline points="${pts.join(' ')}" fill="none" stroke="${VIZ.muted}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${l[0]}" cy="${l[1]}" r="3.5" fill="${VIZ.s1}"/></svg>`}
function tile({id,label,value,delta='',sub='',status,domain,source,spark=''}){
 return `<div class="kpi${status&&status!=='normal'?' kpi-'+status:''}" id="kpi-${id}"><div class="kpi-top"><span class="kpi-label">${esc(label)}</span>${status?stPill(status):''}</div><div class="kpi-value">${value}</div>${delta}${sub?`<span class="kpi-sub">${sub}</span>`:''}${spark}<div class="kpi-trust">${domain?trustPill(domain,true):''}<span class="kpi-src">${esc(source)}</span></div></div>`}
const kpiGrid=(tiles,label='Headline figures')=>`<section class="kpi-grid kpi-${tiles.length}" id="kpis" aria-label="${esc(label)}">${tiles.map(tile).join('')}</section>`;
function stdTiles(f,p,py,which){
 const cur=dash.year===CUR_YEAR,t=C.retentionTarget[dash.year];
 const all={
  learners:{id:'learners',label:'Learners at October census',value:fmtInt(f.census),delta:p?deltaHtml({kind:'count',good:1},f.census,p.census,py):'',spark:sparkline(f.learners),domain:'student',source:'Student Records'},
  retention:{id:'retention',label:cur?'Retention (in-year)':'Retention',value:fmtPct(f.retAll),delta:!cur&&p?deltaHtml({kind:'rate',good:1},f.retAll,p.retAll,py):'',sub:`Target ${t}%`,status:retStatus(f.retAll,t),domain:'student',source:'Student Records'},
  attendance:{id:'attendance',label:'Average attendance',value:fmtPct(f.att),delta:p?deltaHtml({kind:'rate',good:1},f.att,F(py,dash.campus,f.attM.length).att,py+' same months'):'',status:attStatus(f.att),domain:'student',source:'Student Records'},
  credits:{id:'credits',label:'Funded credits vs target',value:fmtPct(f.creditsPct),sub:`${fmtInt(f.credits)} of ${fmtInt(f.target)} credits`,status:creditStatus(f.creditsPct),domain:'student',source:'SFC'},
  spend:{id:'spend',label:'Spend vs budget',value:fmtPct(f.spend),sub:`${fmtMoney(sum(f.actual))} of ${fmtMoney(sum(f.budget))}${cur?' to date':''}`,status:spendStatus(f.spend),domain:'finance',source:'Financial Systems'},
  staff:{id:'staff',label:'Staff headcount',value:fmtInt(f.staffTotal),delta:p?deltaHtml({kind:'count',good:0},f.staffTotal,p.staffTotal,py):'',domain:'hr',source:'HR Systems'},
  atrisk:{id:'atrisk',label:'Learners at risk',value:fmtInt(f.atRisk),sub:`${(f.atRisk/f.census*100).toFixed(1)}% of learners`,domain:'student',source:'Student Records · VLE'},
  avail:{id:'avail',label:'Staff availability today',value:fmtPct(f.avail),status:availStatus(f.avail),sub:'Live position',domain:'hr',source:'Workforce Management'},
  vac:{id:'vac',label:'Open vacancies',value:fmtInt(f.vac),sub:'Live position',domain:'hr',source:'HR Systems'},
  hours:{id:'hours',label:'Average weekly hours',value:f.hours.toFixed(1),sub:'Contracted 35 hours',status:workStatus(f.hours),domain:'hr',source:'Workforce Management'},
  budget:{id:'budget',label:cur?'Budget to date':'Budget',value:fmtMoney(sum(f.budget)),sub:cur?`${C.monthsToDate[CUR_YEAR]} of 12 months`:'Full year',domain:'finance',source:'Financial Systems'},
  actual:{id:'actual',label:cur?'Spend to date':'Spend',value:fmtMoney(sum(f.actual)),sub:`${(sum(f.actual)>sum(f.budget)?'+':'−')+fmtK(Math.abs(sum(f.actual)-sum(f.budget)))} vs budget`,domain:'finance',source:'Financial Systems'},
  vle:{id:'vle',label:'VLE weekly active',value:fmtPct(f.vle[f.vle.length-1]),sub:`Was ${fmtPct(f.vle[3])} a month ago`,status:vleStatus(f.vle[f.vle.length-1]),domain:'student',source:'VLE'},
  ontime:{id:'ontime',label:'Assignments on time',value:fmtPct(sum(f.subs.map((s,a)=>s[0]*C.areaMix[a]))),domain:'student',source:'VLE'},
  missing:{id:'missing',label:'Assignments missing',value:fmtPct(sum(f.subs.map((s,a)=>s[2]*C.areaMix[a]))),domain:'student',source:'VLE'},
  rooms:{id:'rooms',label:'Room utilisation',value:fmtPct(f.rooms),sub:'Teaching rooms in use',domain:'other',source:'Other College Systems'}};
 return which.map(k=>all[k])}
/* ---------- refresh: status strip, panel and the eight-step governance story ---------- */
const REFRESH_STEPS=['Receive new data from 7 source systems',`Validate records against ${rules.length} quality rules`,'Process passed records into certified models','Publish certified figures · hold critical failures'];
const nightOf=n=>`${C.refreshDay+n} Dec 2026, 02:00`;
function statusHtml(){
 if(dash.refreshing)return `<div class="dash-status running" role="status"><b>Overnight refresh running…</b><ol class="refresh-steps">${REFRESH_STEPS.map((s,i)=>`<li class="${i<dash.step?'done':i===dash.step?'now':''}">${i<dash.step?'✓':i===dash.step?'◌':'·'} ${esc(s)}</li>`).join('')}</ol></div>`;
 const held=heldKeys(),last=dash.lastRun||baseRefresh;
 if(!held.length)return `<div class="dash-status good" role="status"><span><b>✓ Certified data.</b> Last refreshed <b>${esc(last)}</b>. Every figure passed its quality checks. Next refresh ${esc(nightOf(dash.runs+1))}.</span></div>`;
 const pub=Object.keys(dash.state).filter(k=>!dash.state[k].held);
 return `<div class="dash-status held" role="status"><div><b>⏸ Refresh ${esc(last)}:</b> ${pub.length?`${andList(pub.map(k=>DOMAIN_NAMES[k]))} figures published. `:''}${andList(held.map(k=>DOMAIN_NAMES[k]))} figures held because new records failed a critical check. The last certified figures are shown, labelled Held.</div>${dash.page==='quality'?'':`<button type="button" class="secondary-btn" data-act="page" data-id="quality" id="status-fix">Review in Data Quality →</button>`}</div>`}
function refreshNumbers(){
 const grow=1+.004*dash.runs,src=C.sources.map(s=>({...s,now:Math.round(s.records*grow)}));
 const processed=sum(src.map(s=>s.now));
 const failing=dash.lastRun?sum(['student','finance','hr'].map(k=>evaluate(k).quarantined).filter((_,i)=>dash.state[['student','finance','hr'][i]].held)):0;
 return {src,processed,held:failing,passed:processed-failing}}
const PROCESS=['New data arrives from source systems','Quality rules validate the records','Critical failures hold that data area','Dashboards keep the last certified figures','Held figures are clearly labelled','The data owner reviews and approves fixes','The next refresh publishes corrected figures','Dashboards update with certified data'];
function processStage(){
 if(dash.refreshing)return dash.step<1?0:dash.step<3?1:2;
 const held=heldKeys();
 if(!held.length)return dash.published.size?8:dash.lastRun?8:0;
 return held.some(k=>!evaluate(k).held)?6:5}
function refreshBody(){
 const n=refreshNumbers(),held=heldKeys(),stage=processStage(),dq=openDq().length;
 const status=dash.refreshing?`Running: ${REFRESH_STEPS[Math.max(0,dash.step)]}`:held.length?`Completed · ${held.length} data area${held.length>1?'s':''} held`:'Completed · all figures certified';
 const facts=[['Last successful refresh',dash.lastRun||baseRefresh],['Current status',status],['Records processed',fmtInt(n.processed)],['Records passed',fmtInt(n.passed)],['Records held',fmtInt(n.held)],['Pending data-owner approvals',String(dq)],['Next scheduled refresh',nightOf(dash.runs+1)]];
 return `<dl class="refresh-facts">${facts.map(([k,v],i)=>`<div class="${i===1?(dash.refreshing?'run':held.length?'held':'ok'):''}"><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
 <ol class="gov-steps" aria-label="How the overnight refresh protects the dashboard">${PROCESS.map((s,i)=>{const st=i<stage?'done':i===stage?'now':'';return `<li class="${st}"${i===stage?' aria-current="step"':''}><span class="gov-n">${i<stage?'✓':i+1}</span><span>${esc(s)}</span></li>`}).join('')}</ol>
 <p class="gov-note">${dash.refreshing?'The refresh is running.':stage===0?'Run the overnight refresh to see the process.':stage===5?`${dash.published.size?`✓ Corrected ${andList([...dash.published].map(k=>DOMAIN_NAMES[k].toLowerCase()))} figures were published at the last refresh. `:''}Waiting for data owners: ${dq} open issue${dq===1?'':'s'} in the register below. The critical ones must be approved before ${andList(held.map(k=>DOMAIN_NAMES[k].toLowerCase()))} figures can be published.`:stage===6?'Fixes approved. Run the next refresh to publish the corrected figures.':'All figures are certified.'}</p>`}
function runRefresh(onDone){
 if(dash.refreshing)return;dash.refreshing=true;dash.step=0;paintStatus();
 const tick=()=>{dash.step++;if(dash.step<REFRESH_STEPS.length){paintStatus();dash.timer=setTimeout(tick,560);return}
  dash.runs++;const when=nightOf(dash.runs);
  Object.keys(dash.state).forEach(k=>{const ev=evaluate(k),st=dash.state[k];if(ev.held){st.held=true;st.reason=`${ev.quarantined} ${DOMAIN_NAMES[k].toLowerCase()} record${ev.quarantined===1?'':'s'} failed a critical check`}else{if(st.held)dash.published.add(k);st.held=false;st.reason='';st.version++;st.published=when}});
  dash.refreshing=false;dash.step=-1;dash.lastRun=when;dash.timer=null;
  const held=heldKeys();toast(held.length?`Refresh complete. ${andList(held.map(k=>DOMAIN_NAMES[k]))} figures held; the last certified figures are still shown.`:'Refresh complete. All figures certified and published.');
  renderDashboard();onDone&&onDone()};
 dash.timer=setTimeout(tick,560)}
function paintStatus(){const el=$('#dash-status');if(el)el.innerHTML=dash.page==='problem'?'':statusHtml();const rb=$('#refresh-body');if(rb)rb.innerHTML=refreshBody();['#refresh-btn','#refresh-btn-2'].forEach(id=>{const b=$(id);if(b){b.disabled=dash.refreshing;b.textContent=dash.refreshing?'Refreshing…':'⟳ Run overnight refresh'}})}
/* ---------- tooltip (one shared element; text set with textContent) ---------- */
function tipEl(){let t=$('#viz-tip');if(!t){t=document.createElement('div');t.id='viz-tip';t.className='viz-tip';t.setAttribute('role','tooltip');t.hidden=true;document.body.append(t)}return t}
function addTip(title,rows){dash.tips.push({title,rows});return dash.tips.length-1}
function showTip(el,x,y){const d=dash.tips[+el.dataset.tip];if(!d)return;const t=tipEl();t.replaceChildren();const h=document.createElement('div');h.className='tip-title';h.textContent=d.title;t.append(h);d.rows.forEach(([name,val,color])=>{const r=document.createElement('div');r.className='tip-row';const k=document.createElement('i');k.style.background=color||'transparent';const v=document.createElement('b');v.textContent=val;const n=document.createElement('span');n.textContent=name;r.append(k,v,n);t.append(r)});t.hidden=false;const r=el.getBoundingClientRect();const px=x??(r.left+r.width/2),py=y??r.top;const tw=t.offsetWidth,th=t.offsetHeight;t.style.left=Math.max(8,Math.min(innerWidth-tw-8,px+14))+'px';t.style.top=Math.max(8,py-th-12)+'px';
 const svg=el.ownerSVGElement,ch=svg&&svg.querySelector('.crosshair');if(ch&&el.dataset.x){ch.setAttribute('x1',el.dataset.x);ch.setAttribute('x2',el.dataset.x);ch.style.display=''}el.classList.add('hot')}
function hideTip(el){const t=$('#viz-tip');if(t)t.hidden=true;if(el){el.classList.remove('hot');const ch=el.ownerSVGElement&&el.ownerSVGElement.querySelector('.crosshair');if(ch)ch.style.display='none'}}
/* ---------- chart builders ---------- */
const niceTicks=t=>{const d=+(t/Math.pow(10,Math.floor(Math.log10(t)))).toFixed(2);return d===5||d===2.5?5:4};
function niceMax(v){const p=Math.pow(10,Math.floor(Math.log10(v)));const n=v/p;return (n<=1?1:n<=2?2:n<=2.5?2.5:n<=5?5:10)*p}
const tickFmt=v=>v>=10000?(v/1000)+'K':v.toLocaleString('en-GB');
const svgWrap=(W,H,title,g)=>`<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="group" aria-label="${esc(title)}">${g}</svg>`;
function lineChart(el,{labels,series,fmt,title,min=0,max,ticks=4,axisFmt=tickFmt,thresholds=[],area=true}){
 const W=Math.max(280,el.clientWidth),H=240,m={l:48,r:18,t:16,b:28},iw=W-m.l-m.r,ih=H-m.t-m.b,n=labels.length;
 const vals=series.flatMap(s=>s.values).filter(v=>v!=null),top=max??niceMax(Math.max(...vals));if(max==null&&min===0)ticks=niceTicks(top);
 const x=i=>m.l+i*iw/(n-1),y=v=>m.t+ih-(v-min)/(top-min)*ih;
 let g='';for(let k=0;k<=ticks;k++){const v=min+(top-min)*k/ticks,yy=y(v);g+=`<line x1="${m.l}" x2="${W-m.r}" y1="${yy}" y2="${yy}" stroke="${VIZ.grid}"/><text x="${m.l-8}" y="${yy+4}" text-anchor="end" class="ax">${axisFmt(v)}</text>`}
 const every=W<460&&n>8?2:1;labels.forEach((l,i)=>{if(i%every===0)g+=`<text x="${x(i)}" y="${H-8}" text-anchor="middle" class="ax">${esc(l)}</text>`});
 thresholds.forEach(t=>{const yy=y(t.v);g+=`<line x1="${m.l}" x2="${W-m.r}" y1="${yy}" y2="${yy}" stroke="${VIZ.ink2}" stroke-dasharray="4 4"/><text x="${m.l+6}" y="${yy+14}" class="ax thr">${esc(t.label)}</text>`});
 const pts=s=>s.values.map((v,i)=>v==null?null:[x(i),y(v)]).filter(Boolean);
 const main=series[0],mp=pts(main);
 if(area&&series.length===1&&min===0)g+=`<path d="M${mp[0][0]},${y(0)} ${mp.map(p=>`L${p[0]},${p[1]}`).join(' ')} L${mp[mp.length-1][0]},${y(0)} Z" fill="${main.color}" opacity=".1"/>`;
 series.slice().reverse().forEach(s=>{const ps=pts(s);g+=`<path d="${ps.map((p,i)=>`${i?'L':'M'}${p[0]},${p[1]}`).join(' ')}" fill="none" stroke="${s.color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`;const l=ps[ps.length-1];g+=`<circle cx="${l[0]}" cy="${l[1]}" r="4" fill="${s.color}" stroke="${VIZ.surface}" stroke-width="2"/>`});
 const li=main.values.map((v,i)=>v==null?-1:i).filter(i=>i>=0).pop();g+=`<text x="${Math.min(x(li),W-m.r-20)}" y="${y(main.values[li])-12}" text-anchor="middle" class="lbl">${fmt(main.values[li])}</text>`;
 g+=`<line class="crosshair" y1="${m.t}" y2="${m.t+ih}" stroke="${VIZ.ink2}" stroke-width="1" style="display:none"/>`;
 const step=iw/(n-1);labels.forEach((l,i)=>{const rows=series.filter(s=>s.values[i]!=null).map(s=>[s.name,fmt(s.values[i]),s.color]);if(!rows.length)return;const t=addTip(`${l} · ${title}`,rows);g+=`<rect class="hit" data-tip="${t}" data-x="${x(i)}" x="${Math.max(m.l,x(i)-step/2)}" y="${m.t}" width="${step}" height="${ih}" fill="transparent" tabindex="0" aria-label="${esc(l)}: ${esc(rows.map(r=>r[0]+' '+r[1]).join(', '))}"/>`});
 el.innerHTML=svgWrap(W,H,title,g)}
function barPathH(x0,y,w,h,r=4){r=Math.min(r,w,h/2);return `M${x0},${y} H${x0+w-r} Q${x0+w},${y} ${x0+w},${y+r} V${y+h-r} Q${x0+w},${y+h} ${x0+w-r},${y+h} H${x0} Z`}
function barPathV(x,y0,w,h,r=4){r=Math.min(r,h,w/2);return `M${x},${y0} V${y0-h+r} Q${x},${y0-h} ${x+r},${y0-h} H${x+w-r} Q${x+w},${y0-h} ${x+w},${y0-h+r} V${y0} Z`}
/* Horizontal bars. flag(item) may return '▼', '▲' or '!' to mark a threshold breach next to the value. */
function hbarChart(el,{items,fmt,title,max,min=0,dot=false,lines=[],color=VIZ.s1,flag,highlight}){
 const W=Math.max(280,el.clientWidth),lw=W<460?128:156,rw=W<460?70:92,row=34,top=lines.length?22:4,H=items.length*row+top+(dot?24:4),iw=W-lw-rw;
 const mx=max??niceMax(Math.max(...items.map(i=>i.value))),x=v=>lw+(Math.min(v,mx)-min)/(mx-min)*iw;let g='';
 lines.forEach((l,i)=>{const tx=x(l.v);g+=`<line x1="${tx}" x2="${tx}" y1="${top-6}" y2="${H-2}" stroke="${VIZ.ink}" stroke-width="1"${l.dash?' stroke-dasharray="3 3"':''}/><text x="${tx}" y="${top-10}" text-anchor="${i%2?'start':'end'}" class="ax">${esc(l.label)}</text>`});
 items.forEach((it,k)=>{const yy=top+k*row,bh=18,fl=flag?flag(it):'',dim=highlight&&highlight!==it.label;const t=addTip(it.label,[[title,fmt(it.value),color],...lines.map(l=>[l.label,fmt(l.v),''])]);
  g+=`<text x="${lw-10}" y="${yy+bh/2+4}" text-anchor="end" class="ax cat">${esc(it.label)}</text>${dot?`<line x1="${lw}" x2="${lw+iw}" y1="${yy+bh/2}" y2="${yy+bh/2}" stroke="${VIZ.grid}"/><line x1="${lw}" x2="${x(it.value)}" y1="${yy+bh/2}" y2="${yy+bh/2}" stroke="${it.color||color}" stroke-width="2"/><circle cx="${x(it.value)}" cy="${yy+bh/2}" r="6" fill="${it.color||color}" stroke="${VIZ.surface}" stroke-width="2"/>`:`<path d="${barPathH(lw,yy,Math.max(2,x(it.value)-lw),bh)}" fill="${it.color||color}"${dim?' opacity=".35"':''}/>`}<text x="${dot?lw+iw+12:x(it.value)+6}" y="${yy+bh/2+4}" class="lbl">${fmt(it.value)}${fl?` <tspan class="flag">${fl}</tspan>`:''}</text><rect class="hit" data-tip="${t}" x="0" y="${yy-6}" width="${W}" height="${row}" fill="transparent" tabindex="0" aria-label="${esc(it.label)}: ${fmt(it.value)}${fl==='!'?', action required':fl==='▲'?', monitor':fl==='▼'?', below target':''}"/>`});
 if(dot)for(let v=min;v<=mx;v+=iw<240?4:2)g+=`<text x="${x(v)}" y="${H-4}" text-anchor="middle" class="ax">${v}</text>`;
 el.innerHTML=svgWrap(W,H,title,g)}
function columnChart(el,{labels,series,fmt,title,highlight}){
 const W=Math.max(280,el.clientWidth),H=250,m={l:52,r:8,t:14,b:44},iw=W-m.l-m.r,ih=H-m.t-m.b,n=labels.length,band=iw/n;
 const max=niceMax(Math.max(...series.flatMap(s=>s.values))),nt=niceTicks(max),y=v=>m.t+ih-v/max*ih,bw=Math.min(28,(band-16)/series.length-2);let g='';
 for(let k=0;k<=nt;k++){const v=max*k/nt,yy=y(v);g+=`<line x1="${m.l}" x2="${W-m.r}" y1="${yy}" y2="${yy}" stroke="${VIZ.grid}"/><text x="${m.l-8}" y="${yy+4}" text-anchor="end" class="ax">${fmt(v,true)}</text>`}
 labels.forEach((l,i)=>{const cx=m.l+band*i+band/2,gw=series.length*bw+(series.length-1)*2,dim=highlight&&highlight!==l;series.forEach((s,j)=>{const bx=cx-gw/2+j*(bw+2);g+=`<path d="${barPathV(bx,y(0),bw,y(0)-y(s.values[i]))}" fill="${s.color}"${dim?' opacity=".35"':''}/>`});
  const words=l.split(' ');const lines=W<520&&words.length>1?[words[0],words.slice(1).join(' ')]:[l];g+=`<text x="${cx}" y="${H-m.b+16}" text-anchor="middle" class="ax cat">${lines.map((t,k)=>`<tspan x="${cx}" dy="${k?13:0}">${esc(t)}</tspan>`).join('')}</text>`;
  const t=addTip(l,series.map(s=>[s.name,fmt(s.values[i]),s.color]));g+=`<rect class="hit" data-tip="${t}" x="${cx-band/2}" y="${m.t}" width="${band}" height="${ih}" fill="transparent" tabindex="0" aria-label="${esc(l)}: ${esc(series.map(s=>s.name+' '+fmt(s.values[i])).join(', '))}"/>`});
 el.innerHTML=svgWrap(W,H,title,g)}
/* Donut with a 2px surface gap between slices; the legend beside it carries names and values. */
function donutChart(el,{items,title,fmt,centre,centreLabel}){
 const S=200,R=92,r0=58,cx=S/2,cy=S/2,tot=sum(items.map(i=>i.value));let a0=-Math.PI/2,g='';
 const pt=(a,r)=>[cx+r*Math.cos(a),cy+r*Math.sin(a)];
 items.forEach(it=>{const a1=a0+it.value/tot*Math.PI*2,big=a1-a0>Math.PI?1:0,[x0,y0]=pt(a0,R),[x1,y1]=pt(a1,R),[x2,y2]=pt(a1,r0),[x3,y3]=pt(a0,r0);
  const t=addTip(it.label,[[title,`${fmt(it.value)} (${(it.value/tot*100).toFixed(0)}%)`,it.color]]);
  g+=`<path class="hit slice" data-tip="${t}" tabindex="0" aria-label="${esc(it.label)}: ${fmt(it.value)}, ${(it.value/tot*100).toFixed(0)}%" d="M${x0},${y0} A${R},${R} 0 ${big} 1 ${x1},${y1} L${x2},${y2} A${r0},${r0} 0 ${big} 0 ${x3},${y3} Z" fill="${it.color}" stroke="${VIZ.surface}" stroke-width="2"/>`;a0=a1});
 g+=`<text x="${cx}" y="${cy}" text-anchor="middle" class="donut-n">${esc(centre)}</text><text x="${cx}" y="${cy+18}" text-anchor="middle" class="ax">${esc(centreLabel)}</text>`;
 el.innerHTML=`<div class="donut-wrap"><svg width="${S}" height="${S}" viewBox="0 0 ${S} ${S}" role="group" aria-label="${esc(title)}">${g}</svg><ul class="donut-legend">${items.map(it=>`<li><i style="background:${it.color}"></i><span>${esc(it.label)}</span><b>${fmt(it.value)}</b><small>${(it.value/tot*100).toFixed(0)}%</small></li>`).join('')}</ul></div>`}
/* 100% stacked horizontal bars (e.g. on time / late / missing). */
function stackChart(el,{items,names,colors,title}){
 const W=Math.max(280,el.clientWidth),lw=W<460?128:156,row=32,H=items.length*row+4,iw=W-lw-8;let g='';
 items.forEach((it,k)=>{const yy=4+k*row,bh=18,tot=sum(it.parts);let x0=lw;
  g+=`<text x="${lw-10}" y="${yy+bh/2+4}" text-anchor="end" class="ax cat">${esc(it.label)}</text>`;
  it.parts.forEach((v,j)=>{const w=v/tot*iw;g+=`<rect x="${x0+(j?1:0)}" y="${yy}" width="${Math.max(0,w-(j?2:0)-(j<it.parts.length-1?1:0))}" height="${bh}" fill="${colors[j]}" rx="${j===0||j===it.parts.length-1?3:0}"/>`;if(w>34)g+=`<text x="${x0+w/2}" y="${yy+bh/2+4}" text-anchor="middle" class="in${j===1?' dark':''}">${Math.round(v)}%</text>`;x0+=w});
  const t=addTip(it.label,it.parts.map((v,j)=>[names[j],Math.round(v)+'%',colors[j]]));g+=`<rect class="hit" data-tip="${t}" x="0" y="${yy-6}" width="${W}" height="${row}" fill="transparent" tabindex="0" aria-label="${esc(it.label)}: ${esc(it.parts.map((v,j)=>names[j]+' '+Math.round(v)+'%').join(', '))}"/>`});
 el.innerHTML=svgWrap(W,H,title,g)}
/* A labelled progress bar with threshold markers. */
function meter({label,value,max=100,markers=[],status,fill,valueText,sub,id}){
 const w=Math.min(value,max)/max*100;
 return `<div class="meter"${id?` id="${id}"`:''}><div class="meter-head"><span class="meter-label">${esc(label)}</span><b>${esc(valueText)}</b>${status?stPill(status):''}</div><div class="meter-track" role="img" aria-label="${esc(label)}: ${esc(valueText)}${status?', '+ST[status].label:''}"><span class="meter-fill f-${fill||status||'info'}" style="width:${w.toFixed(1)}%"></span>${markers.map(m=>`<i class="meter-mark" style="left:${(m.v/max*100).toFixed(1)}%" title="${esc(m.label)}"></i>`).join('')}</div>${sub?`<small>${sub}</small>`:''}</div>`}
const legend=items=>`<div class="viz-legend" aria-hidden="true">${items.map(([n,c,line])=>`<span><i class="${line?'line':''}" style="background:${c}"></i>${esc(n)}</span>`).join('')}</div>`;
const dataTable=(key,cols,rows)=>more(key,'Show as table',`<div class="table-wrap"><table><thead><tr>${cols.map(c=>`<th scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map((c,i)=>i?`<td>${esc(c)}</td>`:`<th scope="row">${esc(c)}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`);
function card(id,{title,insight='',body,domain,source,wide,live,link}){
 return `<article class="dash-card${wide?' wide':''}" id="${id}"><header><div><h3>${esc(title)}</h3>${insight?`<p>${insight}</p>`:''}</div>${domain?trustPill(domain):''}</header>${body}<footer><span>${source?`Source: <span class="src-tag">${esc(source)}</span>`:''}${live?' · Live position, not filtered by year':''}</span>${link||(domain&&domain!=='other'?`<button type="button" class="link-btn" data-act="goto" data-id="${domain}" id="goto-${id}">How is this calculated? →</button>`:'')}</footer></article>`}
const chartSlot=(name,draw)=>{dash.draws.push([name,draw]);return `<div class="viz" data-chart="${name}"></div>`};
const yearNote=()=>dash.year===CUR_YEAR?'':`<p class="year-note">Showing ${esc(dash.year)} (final figures). Alerts, actions and live operational data always show the current year, ${esc(CUR_YEAR)}.</p>`;
/* ---------- alerts, approvals and tasks ---------- */
function alertCard(a,compact){
 const b=bizA(a.id),open=dash.open.has(a.id),sid=slug(a.id);
 const tags=[b.reviewed?'<span class="tag ok">✓ Reviewed</span>':'',b.escalated?`<span class="tag esc">↑ Escalated to ${esc(b.escalated)}</span>`:''].join('');
 return `<article class="alert-card a-${a.status}" id="alert-${sid}"><div class="alert-top">${stPill(a.status)}<b class="alert-metric">${esc(a.metric)}</b><span class="alert-where">${esc(a.campus)} · ${esc(a.dept)}</span>${tags}</div>
 <dl class="alert-facts"><div><dt>Current value</dt><dd>${esc(a.value)}</dd></div><div><dt>Threshold</dt><dd>${esc(a.threshold)}</dd></div><div><dt>Owner</dt><dd>${esc(ownerOf(a))}</dd></div>${compact?'':`<div><dt>Priority</dt><dd>${a.status==='action'?'High':'Medium'}</dd></div>`}</dl>
 <p class="alert-rec"><b>Recommended action:</b> ${esc(a.rec)}</p>
 ${compact?'':`<div class="alert-actions"><button type="button" class="mini-btn" data-act="al-view" data-id="${a.id}" id="al-view-${sid}" aria-expanded="${open}">${open?'Hide details':'View details'}</button><button type="button" class="mini-btn" data-act="al-rev" data-id="${a.id}" id="al-rev-${sid}" ${b.reviewed?'disabled':''}>${b.reviewed?'✓ Reviewed':'Mark as reviewed'}</button><button type="button" class="mini-btn" data-act="al-esc" data-id="${a.id}" id="al-esc-${sid}" ${b.escalated?'disabled':''}>${b.escalated?'Escalated':'Escalate'}</button></div>
 ${open?`<div class="alert-detail"><p><b>Source:</b> ${esc(a.source)} · certified data from ${esc(dash.state[a.domain]?.published||baseRefresh)}. <b>Data status:</b> ${trustPill(a.domain)}</p><p>This alert is a <b>business threshold</b>. It is separate from data-quality checks, which decide whether a figure can be published.</p><div class="assign-row"><label for="al-own-${sid}">Assign owner</label><select id="al-own-${sid}">${C.owners.map(o=>`<option ${o===ownerOf(a)?'selected':''}>${esc(o)}</option>`).join('')}</select><button type="button" class="mini-btn" data-act="al-assign" data-id="${a.id}" id="al-assign-${sid}">Assign</button></div>${b.log&&b.log.length?`<ul class="alert-log">${b.log.map(l=>`<li>${esc(l)}</li>`).join('')}</ul>`:''}</div>`:''}`}
 </article>`}
function approvalCard(a){
 const s=approvalState(a.id),open=dash.open.has(a.id),st=dash.biz.approvals[a.id]||{};
 const pill=s==='Pending'?stPill('signoff'):s==='Approved'?'<span class="st st-normal"><span aria-hidden="true">✓</span> Approved</span>':'<span class="st st-rejected"><span aria-hidden="true">✕</span> Rejected</span>';
 return `<article class="alert-card a-${s==='Pending'?'signoff':'done'}" id="apr-${a.id}"><div class="alert-top">${pill}<b class="alert-metric">${esc(a.title)}</b><span class="alert-where">${esc(a.campus)} · ${esc(a.dept)}</span></div>
 <dl class="alert-facts"><div><dt>Type</dt><dd>${esc(a.kind)}</dd></div><div><dt>Value</dt><dd>${esc(a.value)}</dd></div><div><dt>Requested by</dt><dd>${esc(a.requestedBy)}</dd></div><div><dt>Approval needed from</dt><dd>${esc(a.approver)}</dd></div><div><dt>Priority</dt><dd>${esc(a.priority)}</dd></div></dl>
 ${s!=='Pending'?`<p class="alert-rec">${esc(s)} ${esc(st.at||'')} by ${esc(a.approver)}.${s==='Approved'&&a.effect?` The ${esc(a.effect.line.toLowerCase())} allocation at ${esc(a.effect.campus)} is now £${lineAlloc(C.budgetLines.find(l=>l.line===a.effect.line),a.effect.campus)}k.`:''}</p>`:''}
 <div class="alert-actions"><button type="button" class="mini-btn" data-act="apr-view" data-id="${a.id}" id="apr-view-${a.id}" aria-expanded="${open}">${open?'Hide details':'View details'}</button>${s==='Pending'?`<button type="button" class="mini-btn ok" data-act="apr-ok" data-id="${a.id}" id="apr-ok-${a.id}">Approve</button><button type="button" class="mini-btn no" data-act="apr-no" data-id="${a.id}" id="apr-no-${a.id}">Reject</button>`:''}</div>
 ${open?`<div class="alert-detail"><p>This is a <b>business approval</b>. Data-quality fixes are approved separately by data owners in the Data Quality register.</p>${a.effect?`<p>Approving moves £${a.effect.add}k into ${esc(a.effect.line.toLowerCase())} at ${esc(a.effect.campus)}. The related budget alert will be recalculated straight away.</p>`:''}</div>`:''}
 </article>`}
const taskRow=t=>{const done=(dash.biz.tasks[t.id]||{}).done;return `<li class="task${done?' done':''}"><div><b>${esc(t.title)}</b><span>${esc(t.campus)} · ${esc(t.dept)} · due ${esc(t.due)} · ${esc(t.owner)} · ${esc(t.priority)} priority</span></div><button type="button" class="mini-btn" data-act="task-done" data-id="${t.id}" id="task-${t.id}" ${done?'disabled':''}>${done?'✓ Done':'Mark as done'}</button></li>`};
const requestRow=r=>`<li class="task"><div><b>${esc(r.title)}</b><span>${esc(r.id)} · ${esc(r.type)} · ${esc(r.campus)} · raised ${esc(r.raised)} · with ${esc(r.with)}</span></div><span class="tag">${esc(r.status)}</span></li>`;
function severityHtml(){
 const v=visibleChecks(),c={action:0,monitor:0,signoff:pendingApprovals().length,normal:0};v.forEach(a=>c[a.status]++);
 const tot=sum(Object.values(c)),order=['action','signoff','monitor','normal'];
 return `<div class="sev-bar" role="img" aria-label="${order.map(k=>`${ST[k].label} ${c[k]}`).join(', ')}">${order.filter(k=>c[k]).map(k=>`<span class="sev-${k}" style="flex:${c[k]}" title="${ST[k].label}: ${c[k]}"></span>`).join('')}</div>
 <ul class="sev-list">${order.map(k=>`<li>${stPill(k)}<b>${c[k]}</b><span>${k==='normal'?'checks within limits':k==='signoff'?'awaiting approval':k==='action'?'thresholds crossed':'approaching a threshold'}</span></li>`).join('')}</ul><p class="viz-note">${tot} items checked for ${esc(PERSONAS[dash.persona].label.toLowerCase())} · ${esc(scopeName())}.</p>`}
/* ---------- campus comparison (management) ---------- */
function campusCompare(){
 const y=dash.year,t=C.retentionTarget[y],rows=CAMPUSES.map(c=>[c,F(y,c).per[c]]),all=F(y,'All');
 const cell=(v,s)=>`<td class="${s&&s!=='normal'?'c-'+s:''}">${v}${s&&s!=='normal'?` <span class="c-flag" aria-label="${ST[s].label}">${ST[s].icon}</span>`:''}</td>`;
 const tr=(name,p,cls='')=>`<tr class="${cls}"><th scope="row">${esc(name)}</th><td>${fmtInt(p.census)}</td>${cell(fmtPct(p.retAll),retStatus(p.retAll,t))}${cell(fmtPct(p.att),attStatus(p.att))}${cell(fmtPct(p.cpct??p.creditsPct),creditStatus(p.cpct??p.creditsPct))}${cell(fmtPct(p.spend),spendStatus(p.spend))}<td>${fmtInt(p.staffTotal)}</td>${cell(fmtPct(p.avail),availStatus(p.avail))}</tr>`;
 return `<div class="table-wrap"><table class="compare"><thead><tr><th scope="col">Campus</th><th scope="col">Learners</th><th scope="col">Retention</th><th scope="col">Attendance</th><th scope="col">Funded credits</th><th scope="col">Spend vs budget</th><th scope="col">Staff</th><th scope="col">Availability</th></tr></thead><tbody>${rows.map(([c,p])=>tr(c,p,dash.campus===c?'sel':'')).join('')}${tr('College total',all,'total')}</tbody></table></div><p class="viz-note">Learners and staff add up across campuses. Rates are weighted by campus size. ▲ Monitor · ! Action required.</p>`}
/* ---------- the pages ---------- */
function pageInsights(f,p,py){
 const P=dash.persona;
 if(P==='management'){
  const crit=openAlerts().filter(a=>a.status==='action'),pend=pendingApprovals();
  return kpiGrid(stdTiles(f,p,py,['learners','retention','attendance','credits','spend','staff']))+`<div class="dash-grid">
  ${card('campus-compare',{title:'Campus performance comparison',insight:`Ayr, Kilmarnock and Kilwinning side by side for ${esc(dash.year)}. Marks show where a campus is near or past a threshold.`,body:campusCompare(),wide:true,source:'Student Records · SFC · Financial Systems · HR Systems · Workforce Management'})}
  ${card('alert-summary',{title:'Critical alerts',insight:crit.length?`${crit.length} threshold${crit.length>1?'s':''} crossed for ${esc(scopeName())}. Each has an owner and a recommended action.`:`No thresholds crossed for ${esc(scopeName())}.`,body:`<div class="alert-stack">${crit.slice(0,4).map(a=>alertCard(a,true)).join('')||'<p class="empty">Nothing needs action.</p>'}</div>`,link:`<button type="button" class="link-btn" data-act="page" data-id="actions" id="go-actions-1">All actions & approvals →</button>`})}
  ${card('alert-severity',{title:'Alerts by status',insight:'Business thresholds checked overnight across learners, finance and workforce.',body:severityHtml(),link:`<button type="button" class="link-btn" data-act="page" data-id="actions" id="go-actions-2">Open Actions & Approvals →</button>`})}
  ${card('signoff',{title:'Awaiting your sign-off',insight:pend.length?`${pend.length} request${pend.length>1?'s':''} waiting for senior approval.`:'Nothing is waiting for approval.',body:`<ul class="task-list">${pend.map(a=>`<li class="task"><div><b>${esc(a.title)}</b><span>${esc(a.kind)} · ${esc(a.campus)} · ${esc(a.value)} · ${esc(a.priority)} priority</span></div>${stPill('signoff')}</li>`).join('')||'<li class="empty">All approvals are complete.</li>'}</ul>`,link:`<button type="button" class="link-btn" data-act="page" data-id="actions" id="go-actions-3">Review and approve →</button>`})}
  ${card('chart-enrol',{title:'Learner enrolment by campus',insight:enrolInsight(f,py),body:`${legend(py?[[dash.year,VIZ.s1],[py,VIZ.muted]]:[[dash.year,VIZ.s1]])}${chartSlot('enrol',drawEnrol)}${enrolTable(py)}`,domain:'student',source:'Student Records'})}
  </div>`}
 if(P==='lecturer'){
  const L=myLearners(),n=L.length,need=L.filter(l=>l.status!=='normal'),subT=sum(L.map(l=>l.on+l.late+l.miss));
  const tiles=[{id:'mylearners',label:'My learners',value:fmtInt(n),sub:`${new Set(L.map(l=>l.cls.id)).size} class${new Set(L.map(l=>l.cls.id)).size>1?'es':''} · ${esc(scopeName())}`,domain:'student',source:'Student Records'},
   {id:'myatt',label:'Average attendance',value:fmtPct(mean(L.map(l=>l.att))),status:attStatus(mean(L.map(l=>l.att))),sub:`Last month ${fmtPct(mean(L.map(l=>l.attPrev)))}`,domain:'student',source:'Student Records'},
   {id:'mygrade',label:'Average grade',value:fmtPct(mean(L.map(l=>l.grade))),sub:`Last month ${fmtPct(mean(L.map(l=>l.gradePrev)))}`,domain:'student',source:'Student Records'},
   {id:'mysubs',label:'Assignments on time',value:fmtPct(sum(L.map(l=>l.on))/subT*100),sub:`${sum(L.map(l=>l.miss))} missing`,domain:'student',source:'VLE'},
   {id:'myvle',label:'Active on the VLE',value:fmtPct(L.filter(l=>l.vle>=8).length/n*100),sub:'8+ logins in 4 weeks',domain:'student',source:'VLE'},
   {id:'myrisk',label:'Need intervention',value:fmtInt(need.length),status:need.some(l=>l.status==='action')?'action':need.length?'monitor':'normal',domain:'student',source:'Student Records · VLE'}];
  return yearNote()+kpiGrid(tiles,'My classes')+`<div class="dash-grid">${riskCard(L)}
  ${card('chart-subs-class',{title:'Assignment submissions by class',insight:'Share of assignments submitted on time, late or not yet submitted.',body:`${legend([['On time',VIZ.s1],['Late',VIZ.s4],['Missing',VIZ.s2]])}${chartSlot('subsClass',el=>{const cl=C.classes.filter(k=>inCampus(k.campus));stackChart(el,{title:'Submissions',names:['On time','Late','Missing'],colors:[VIZ.s1,VIZ.s4,VIZ.s2],items:cl.map(k=>{const ls=L.filter(l=>l.cls.id===k.id),t=sum(ls.map(l=>l.on+l.late+l.miss));return {label:k.id,parts:[sum(ls.map(l=>l.on))/t*100,sum(ls.map(l=>l.late))/t*100,sum(ls.map(l=>l.miss))/t*100]}})})})}`,domain:'student',source:'VLE',live:dash.year!==CUR_YEAR})}
  ${vleCard(f)}
  ${actionsCard()}
  </div>`}
 const pend=pendingApprovals(),reqs=myRequests();
 const tiles=[...stdTiles(f,p,py,['staff','avail','vac','hours']),{id:'requests',label:'Outstanding requests',value:fmtInt(reqs.length),sub:'Raised by you',source:'Other College Systems',domain:'other'},{id:'pending',label:'Pending approvals',value:fmtInt(pend.length),status:pend.length?'signoff':'normal',source:'HR Systems',domain:'hr'}];
 return yearNote()+kpiGrid(tiles,'My workplace')+`<div class="dash-grid">${staffDonutCard(f)}${workloadCard(f)}
 ${card('ops-alerts',{title:'Operational alerts',insight:`Workforce and budget alerts for ${esc(scopeName())}.`,body:`<div class="alert-stack">${openAlerts().slice(0,4).map(a=>alertCard(a,true)).join('')||'<p class="empty">No operational alerts.</p>'}</div>`,link:`<button type="button" class="link-btn" data-act="page" data-id="actions" id="go-actions-4">All actions & approvals →</button>`})}
 ${actionsCard()}</div>`}
function enrolInsight(f,py){const y=dash.year,vals=CAMPUSES.map(c=>F(y,c).per[c].census),pv=py?CAMPUSES.map(c=>F(py,c).per[c].census):null;
 if(dash.campus!=='All'){const i=CAMPUSES.indexOf(dash.campus);return `${esc(dash.campus)}: ${fmtInt(vals[i])} learners${pv?`, ${vals[i]>=pv[i]?'up':'down'} ${Math.abs((vals[i]-pv[i])/pv[i]*100).toFixed(1)}% on ${esc(py)}`:''}. Other campuses are shown faded for comparison.`}
 return `${fmtInt(sum(vals))} learners in total; Ayr is the largest campus with ${fmtInt(vals[0])}.`}
function enrolTable(py){return dataTable('t-enrol',['Campus',dash.year,...(py?[py]:[])],CAMPUSES.map(c=>[c,fmtInt(F(dash.year,c).per[c].census),...(py?[fmtInt(F(py,c).per[c].census)]:[])]))}
function drawEnrol(el){const py=prevYear(dash.year);columnChart(el,{labels:CAMPUSES,title:'Learners at October census',highlight:dash.campus==='All'?null:dash.campus,fmt:(v,axis)=>axis?tickFmt(v):fmtInt(v),series:[{name:dash.year,color:VIZ.s1,values:CAMPUSES.map(c=>F(dash.year,c).per[c].census)},...(py?[{name:py,color:VIZ.muted,values:CAMPUSES.map(c=>F(py,c).per[c].census)}]:[])]})}
function riskCard(L){
 const rows=L.slice().sort((a,b)=>ST_ORDER[a.status]-ST_ORDER[b.status]||a.att-b.att);
 return card('risk-list',{title:'Learners needing intervention',insight:`${rows.filter(l=>l.status!=='normal').length} of ${rows.length} learners are flagged. Attendance below 75% needs action; falling grades or missing work are monitored.`,wide:true,domain:'student',source:'Student Records · VLE',
  body:`<div class="table-wrap"><table class="risk"><thead><tr><th scope="col">Learner</th><th scope="col">Class</th><th scope="col">Attendance</th><th scope="col">Grade</th><th scope="col">Submissions</th><th scope="col">VLE logins</th><th scope="col">Status</th><th scope="col">Recommended action</th><th scope="col"><span class="sr-only">Action</span></th></tr></thead><tbody>${rows.map(l=>{const id='lrn-'+slug(l.id),b=bizA(id);return `<tr class="${l.status!=='normal'?'r-'+l.status:''}"><th scope="row">${esc(l.name)}<small>${esc(l.id)}</small></th><td>${esc(l.cls.id)}<small>${esc(l.cls.campus)}</small></td><td>${l.att}%<small>${l.att<l.attPrev?'▼':'▲'} from ${l.attPrev}%</small></td><td>${l.grade}%<small>${l.drop>0?'▼':'▲'} from ${l.gradePrev}%</small></td><td>${l.late||l.miss?[l.late?l.late+' late':'',l.miss?l.miss+' missing':''].filter(Boolean).join(' · '):'All on time'}</td><td>${l.vle}</td><td>${stPill(l.status)}</td><td class="rec">${esc(l.rec)}</td><td>${l.status==='normal'?'':`<button type="button" class="mini-btn" data-act="al-rev" data-id="${id}" id="al-rev-${slug(id)}" ${b.reviewed?'disabled':''}>${b.reviewed?'✓ Reviewed':'Mark reviewed'}</button>`}</td></tr>`}).join('')}</tbody></table></div>`})}
function vleCard(f){
 const multi=dash.campus==='All';
 return card('chart-vle',{title:'VLE engagement',insight:`${multi?'Weekly active learners by campus.':`Weekly active learners at ${esc(dash.campus)}.`} Kilwinning has fallen from ${C.vle.Kilwinning[0]}% to ${C.vle.Kilwinning[7]}% in eight weeks.`,body:`${legend(multi?CAMPUSES.map(c=>[c,CAMPUS_COLOR[c],1]):[[dash.campus,CAMPUS_COLOR[dash.campus],1],['College average',VIZ.muted,1]])}${chartSlot('vle',el=>lineChart(el,{labels:C.vleWeeks,title:'VLE weekly active',fmt:v=>v.toFixed(0)+'%',min:40,max:100,ticks:3,axisFmt:v=>v+'%',area:false,thresholds:[{v:65,label:'Monitor 65%'}],series:multi?CAMPUSES.map(c=>({name:c,color:CAMPUS_COLOR[c],values:C.vle[c]})):[{name:dash.campus,color:CAMPUS_COLOR[dash.campus],values:C.vle[dash.campus]},{name:'College average',color:VIZ.muted,values:F(CUR_YEAR,'All').vle}]}))}${dataTable('t-vle',['Week',...(multi?CAMPUSES:[dash.campus])],C.vleWeeks.map((w,i)=>[w,...(multi?CAMPUSES:[dash.campus]).map(c=>C.vle[c][i]+'%')]))}`,domain:'student',source:'VLE',live:dash.year!==CUR_YEAR})}
function actionsCard(){
 const t=myTasks(),a=myApprovals(),r=dash.persona==='staff'?myRequests():[];
 return card('my-actions',{title:dash.persona==='lecturer'?'My actions':'My tasks, requests and approvals',insight:`${t.filter(x=>!(dash.biz.tasks[x.id]||{}).done).length} open task${t.length===1?'':'s'}, ${pendingApprovals().length} waiting for your approval.`,
  body:`<h4 class="sub-h">Tasks</h4><ul class="task-list">${t.map(taskRow).join('')||'<li class="empty">No tasks.</li>'}</ul>${r.length?`<h4 class="sub-h">Outstanding requests</h4><ul class="task-list">${r.map(requestRow).join('')}</ul>`:''}<h4 class="sub-h">Waiting for your approval</h4><ul class="task-list">${a.map(x=>`<li class="task"><div><b>${esc(x.title)}</b><span>${esc(x.kind)} · ${esc(x.campus)} · ${esc(x.value)}</span></div>${approvalState(x.id)==='Pending'?stPill('signoff'):`<span class="tag ${approvalState(x.id)==='Approved'?'ok':''}">${esc(approvalState(x.id))}</span>`}</li>`).join('')||'<li class="empty">Nothing to approve.</li>'}</ul>`,
  link:`<button type="button" class="link-btn" data-act="page" data-id="actions" id="go-actions-5">Open Actions & Approvals →</button>`})}
function staffDonutCard(f){
 return card('chart-staff',{title:'Staff by function',insight:`${fmtInt(f.staffTotal)} staff at ${esc(scopeName())}; teaching is ${(f.staff[0]/f.staffTotal*100).toFixed(0)}% of the workforce.`,body:`${chartSlot('staffDonut',el=>donutChart(el,{title:'Headcount',fmt:fmtInt,centre:fmtInt(f.staffTotal),centreLabel:'staff',items:C.functions.map((x,i)=>({label:x,value:f.staff[i],color:CAT[i]}))}))}${dash.campus==='All'?`<div class="campus-split" aria-label="Staff by campus">${CAMPUSES.map(c=>{const n=F(dash.year,c).per[c].staffTotal;return `<span style="flex:${n}"><i style="background:${CAMPUS_COLOR[c]}"></i>${esc(c)} <b>${fmtInt(n)}</b></span>`}).join('')}</div>`:''}${dataTable('t-staff',['Function',...CAMPUSES,'Total'],C.functions.map((x,i)=>[x,...CAMPUSES.map(c=>fmtInt(F(dash.year,c).per[c].staff[i])),fmtInt(F(dash.year,'All').staff[i])]))}`,domain:'hr',source:'HR Systems'})}
function workloadCard(f){
 return card('workload',{title:'Staff workload by function',insight:`Average weekly hours at ${esc(scopeName())}. Contracted hours are 35; above 38.5 is Monitor and 40 or more is Action required.`,body:`${chartSlot('workload',el=>hbarChart(el,{title:'Average weekly hours',fmt:v=>v.toFixed(1),min:32,max:42,dot:true,lines:[{v:38.5,label:'38.5 monitor',dash:1},{v:40,label:'40 action'}],flag:it=>{const s=workStatus(it.value);return s==='action'?'!':s==='monitor'?'▲':''},items:C.functions.map((x,i)=>({label:x,value:f.work[i]}))}))}<p class="viz-note">Dots show average weekly hours on a 32–42 hour scale. ▲ Monitor · ! Action required.</p>`,domain:'hr',source:'Workforce Management',live:dash.year!==CUR_YEAR})}
function pageStudent(f,p,py){
 const t=C.retentionTarget[dash.year],below=C.areas.map((a,i)=>({a,v:f.ret[i]})).filter(x=>x.v<t).sort((a,b)=>a.v-b.v),n=f.attM.length,pa=py?F(py,dash.campus):null;
 return yearNote()+kpiGrid(stdTiles(f,p,py,['learners','retention','attendance','credits','atrisk']))+`<div class="dash-grid">
 ${card('chart-enrol',{title:'Learner enrolment by campus',insight:enrolInsight(f,py),body:`${legend(py?[[dash.year,VIZ.s1],[py,VIZ.muted]]:[[dash.year,VIZ.s1]])}${chartSlot('enrol',drawEnrol)}${enrolTable(py)}`,domain:'student',source:'Student Records'})}
 ${card('chart-learners',{title:'Learners by month',insight:`${fmtInt(Math.max(...f.learners))} at the peak${n<11?` (${n} months so far this year)`:''}.`,body:`${py?legend([[dash.year,VIZ.s1,1],[py,VIZ.muted,1]]):''}${chartSlot('learners',el=>lineChart(el,{labels:C.months,title:'Learners',fmt:fmtInt,series:[{name:dash.year,color:VIZ.s1,values:C.months.map((_,i)=>f.learners[i]??null)},...(pa?[{name:py,color:VIZ.muted,values:pa.learners}]:[])]}))}${dataTable('t-learners',['Month',dash.year,...(pa?[py]:[])],C.months.map((m,i)=>[m,f.learners[i]!=null?fmtInt(f.learners[i]):'—',...(pa?[fmtInt(pa.learners[i])]:[])]))}`,domain:'student',source:'Student Records'})}
 ${card('chart-attendance',{title:'Attendance trend',insight:`Attendance is ${fmtPct(f.attM[n-1])} in ${C.months[n-1]}. It usually dips through winter; below 80% is Monitor and below 75% is Action required.`,body:`${py?legend([[dash.year,VIZ.s1,1],[py,VIZ.muted,1]]):''}${chartSlot('attendance',el=>lineChart(el,{labels:C.months,title:'Attendance',fmt:fmtPct,min:60,max:100,ticks:4,axisFmt:v=>v+'%',area:false,thresholds:[{v:80,label:'Monitor 80%'},{v:75,label:'Action 75%'}],series:[{name:dash.year,color:VIZ.s1,values:C.months.map((_,i)=>f.attM[i]??null)},...(pa?[{name:py,color:VIZ.muted,values:pa.attM}]:[])]}))}${dataTable('t-att',['Month',dash.year,...(pa?[py]:[])],C.months.map((m,i)=>[m,f.attM[i]!=null?fmtPct(f.attM[i]):'—',...(pa?[fmtPct(pa.attM[i])]:[])]))}`,domain:'student',source:'Student Records'})}
 ${card('chart-retention',{title:'Retention by curriculum area',insight:below.length?`${below.length} of ${C.areas.length} areas are below the ${t}% target; lowest is ${esc(below[0].a)} (${fmtPct(below[0].v)}).`:`All areas meet the ${t}% target.`,body:`${chartSlot('retention',el=>hbarChart(el,{title:'Retention',fmt:fmtPct,max:100,lines:[{v:t,label:`Target ${t}%`}],flag:it=>it.value<t?'▼':'',items:C.areas.map((a,i)=>({label:a,value:f.ret[i]}))}))}<p class="viz-note">▼ marks an area below target.${dash.year===CUR_YEAR?' In-year retention: the target is higher because the year is not finished.':''}</p>${dataTable('t-retention',['Area','Retention','Target'],C.areas.map((a,i)=>[a,fmtPct(f.ret[i]),t+'%']))}`,domain:'student',source:'Student Records'})}
 ${card('credits-campus',{title:'Funded credits against target',insight:'Credits delivered as a share of each campus’s SFC target.',wide:true,body:`<div class="meter-grid">${CAMPUSES.map(c=>{const q=F(dash.year,c).per[c];return meter({label:c,value:q.cpct,valueText:`${fmtPct(q.cpct)} · ${fmtInt(q.credits)} of ${fmtInt(q.target)}`,status:creditStatus(q.cpct),markers:[{v:92,label:'Action below 92%'},{v:95,label:'Monitor below 95%'}]})}).join('')}${meter({label:'College total',value:F(dash.year,'All').creditsPct,valueText:`${fmtPct(F(dash.year,'All').creditsPct)} · ${fmtInt(F(dash.year,'All').credits)} of ${fmtInt(F(dash.year,'All').target)}`,status:creditStatus(F(dash.year,'All').creditsPct),markers:[{v:92,label:'Action'},{v:95,label:'Monitor'}]})}</div><p class="viz-note">Marks at 92% and 95% show the action and monitor thresholds. The College total is the sum of the three campuses.</p>`,domain:'student',source:'SFC'})}
 </div>`}
function pageFinance(f,p,py){
 const over=C.directorates.filter((d,i)=>f.actual[i]>f.budget[i]);
 const lines=C.budgetLines.map(l=>{const cs=dash.campus==='All'?CAMPUSES:[dash.campus],al=sum(cs.map(c=>lineAlloc(l,c))),sp=sum(cs.map(c=>l.spent[c])),worst=cs.map(c=>({c,u:l.spent[c]/lineAlloc(l,c)*100})).sort((a,b)=>b.u-a.u)[0];return {l,al,sp,u:sp/al*100,worst}});
 const nAct=lines.filter(x=>lineStatus(x.worst.u)!=='normal').length;
 return yearNote()+kpiGrid([...stdTiles(f,p,py,['budget','actual','spend']),{id:'lines',label:'Budget lines to watch',value:String(nAct),sub:'At or above 90% of allocation',status:nAct?'monitor':'normal',domain:'finance',source:'Financial Systems'}])+`<div class="dash-grid">
 ${card('chart-budget',{title:'Budget vs actual by directorate',insight:`Spend is ${fmtPct(f.spend)} of the ${dash.year===CUR_YEAR?'profiled budget to date':'budget'} at ${esc(scopeName())}${over.length?`; ${andList(over)} ${over.length>1?'are':'is'} over budget`:''}.`,body:`${legend([['Budget',VIZ.s1],['Actual',VIZ.s2]])}${chartSlot('budget',el=>columnChart(el,{labels:C.directorates,title:'Budget vs actual',fmt:(v,axis)=>axis?(v?'£'+(v>=1000?(v/1000)+'m':v+'k'):'0'):fmtK(v),series:[{name:'Budget',color:VIZ.s1,values:f.budget},{name:'Actual',color:VIZ.s2,values:f.actual}]}))}${dataTable('t-budget',['Directorate','Budget','Actual','Variance'],C.directorates.map((d,i)=>[d,fmtK(f.budget[i]),fmtK(f.actual[i]),(f.actual[i]>f.budget[i]?'+':'−')+fmtK(Math.abs(f.actual[i]-f.budget[i]))]))}`,domain:'finance',source:'Financial Systems'})}
 ${card('budget-lines',{title:'Budget-line utilisation (2026/27)',insight:'Spend so far against each line’s full-year allocation. Lines at 90% are monitored; spending beyond the allocation needs action.',body:`<div class="meter-grid one">${lines.map(x=>meter({id:'line-'+slug(x.l.line),label:x.l.line,value:x.u,max:120,valueText:`${fmtPct(x.u)} · £${x.sp}k of £${x.al}k`,status:lineStatus(x.worst.u),markers:[{v:90,label:'Monitor 90%'},{v:100,label:'Allocation 100%'}],sub:dash.campus==='All'&&lineStatus(x.worst.u)!=='normal'?`Highest: ${esc(x.worst.c)} at ${fmtPct(x.worst.u)}`:`Budget holder: ${esc(x.l.owner)}`})).join('')}</div>`,domain:'finance',source:'Financial Systems',live:dash.year!==CUR_YEAR})}
 </div>`}
function pageHR(f,p,py){
 return yearNote()+kpiGrid(stdTiles(f,p,py,['staff','avail','vac','hours']))+`<div class="dash-grid">${staffDonutCard(f)}
 ${card('staff-campus',{title:'Staff by campus',insight:'Headcount at each campus. The College total is the sum of the three.',body:`${chartSlot('staffCampus',el=>hbarChart(el,{title:'Headcount',fmt:fmtInt,highlight:dash.campus==='All'?null:dash.campus,items:CAMPUSES.map(c=>({label:c,value:F(dash.year,c).per[c].staffTotal}))}))}<p class="viz-note">College total: ${fmtInt(F(dash.year,'All').staffTotal)} staff.</p>`,domain:'hr',source:'HR Systems'})}
 ${workloadCard(f)}
 ${card('availability',{title:'Staff availability today',insight:'Share of rostered staff available today. Below 90% is Monitor; below 85% is Action required.',body:`<div class="meter-grid one">${CAMPUSES.filter(inCampus).map(c=>{const q=F(CUR_YEAR,c).per[c];return meter({label:c,value:q.avail,valueText:`${fmtPct(q.avail)} · ${q.vac} vacancies`,status:availStatus(q.avail),markers:[{v:85,label:'Action below 85%'},{v:90,label:'Monitor below 90%'}]})}).join('')}</div>`,domain:'hr',source:'Workforce Management',live:dash.year!==CUR_YEAR})}
 </div>`}
function pageTeaching(f,p,py){
 const L=myLearners();
 return yearNote()+kpiGrid([...stdTiles(F(CUR_YEAR),null,null,['vle','ontime','missing']),{id:'needs',label:'Learners needing intervention',value:String(L.filter(l=>l.status!=='normal').length),sub:'In my classes',status:L.some(l=>l.status==='action')?'action':'normal',domain:'student',source:'Student Records · VLE'}])+`<div class="dash-grid">${vleCard(f)}
 ${card('chart-subs',{title:'Assignment submissions by curriculum area',insight:'Share of assignments submitted on time, late or not yet submitted, this term.',body:`${legend([['On time',VIZ.s1],['Late',VIZ.s4],['Missing',VIZ.s2]])}${chartSlot('subs',el=>stackChart(el,{title:'Submissions',names:['On time','Late','Missing'],colors:[VIZ.s1,VIZ.s4,VIZ.s2],items:C.areas.map((a,i)=>({label:a,parts:F(CUR_YEAR).subs[i]}))}))}`,domain:'student',source:'VLE',live:dash.year!==CUR_YEAR})}
 ${riskCard(L)}</div>`}
function pageActions(){
 const all=openAlerts(),flt=dash.alertFilter,shown=all.filter(a=>flt==='All'||a.status===flt),apr=myApprovals();
 const chips=[['All','All',all.length],['action','Action required',all.filter(a=>a.status==='action').length],['monitor','Monitor',all.filter(a=>a.status==='monitor').length]];
 return yearNote()+`<div class="dash-grid">
 ${card('alert-severity',{title:'Alerts by status',insight:`${esc(PERSONAS[dash.persona].label)} · ${esc(scopeName())}.`,body:severityHtml()})}
 ${card('approvals',{title:'Approvals and sign-offs',insight:`${pendingApprovals().length} business request${pendingApprovals().length===1?'':'s'} waiting for approval. Data-quality fixes are approved separately in Data Quality.`,wide:true,body:`<div class="alert-stack cols">${apr.map(approvalCard).join('')||'<p class="empty">Nothing to approve.</p>'}</div>`})}
 ${card('alerts',{title:'Threshold alerts and recommended actions',wide:true,insight:'Each alert shows the current value, the threshold it crossed, who owns it and what to do next.',body:`<div class="chip-row" role="group" aria-label="Filter alerts">${chips.map(([k,l,n])=>`<button type="button" class="chip" data-act="afilter" data-id="${k}" id="afilter-${k}" aria-pressed="${flt===k}">${esc(l)} <b>${n}</b></button>`).join('')}</div><div class="alert-stack">${shown.map(a=>alertCard(a)).join('')||'<p class="empty">No alerts match this filter.</p>'}</div>`})}
 ${myTasks().length||dash.persona==='staff'?card('tasks',{title:'Tasks and requests',wide:true,body:`<ul class="task-list">${myTasks().map(taskRow).join('')||'<li class="empty">No tasks.</li>'}</ul>${dash.persona==='staff'?`<h4 class="sub-h">Outstanding requests</h4><ul class="task-list">${myRequests().map(requestRow).join('')}</ul>`:''}`}):''}
 </div>`}
function pageQuality(){
 const areas=[['student','Learner','Student Records · SFC · VLE',14],['finance','Finance','Financial Systems',8],['hr','Staff','HR Systems · Workforce Management',9],['other','Operational','Other College Systems',4]];
 const isHeld=k=>k!=='other'&&dash.state[k].held,cert=sum(areas.filter(a=>!isHeld(a[0])).map(a=>a[3])),held=sum(areas.filter(a=>isHeld(a[0])).map(a=>a[3]));
 return `<div class="dash-grid">
 <section class="dash-card wide" id="refresh-panel" aria-labelledby="refresh-title"><header><div><h3 id="refresh-title">Overnight refresh</h3><p>Every night new data is received, checked and processed. Only data that passes the critical checks is published.</p></div><button type="button" class="primary-btn" data-act="refresh" id="refresh-btn-2" ${dash.refreshing?'disabled':''}>⟳ Run overnight refresh</button></header><div id="refresh-body">${refreshBody()}</div></section>
 ${card('dq-status',{title:'Data quality status',insight:held?`${held} of ${cert+held} dashboard figures are held and show their last certified value.`:`All ${cert} dashboard figures are certified.`,body:`<div class="sev-bar" role="img" aria-label="Certified ${cert}, held ${held}"><span class="sev-normal" style="flex:${cert}"></span>${held?`<span class="sev-held" style="flex:${held}"></span>`:''}</div><ul class="sev-list">${areas.map(([k,n,src,c])=>`<li>${isHeld(k)?stPill('held'):'<span class="st st-normal"><span aria-hidden="true">✓</span> Certified</span>'}<b>${c}</b><span>${esc(n)} figures · ${esc(src)}</span></li>`).join('')}</ul><p class="viz-note">Data-quality status decides whether a figure can be published. Business alerts are shown separately in Actions & Approvals.</p>`})}
 <section class="dash-card dash-health" id="dash-health" aria-labelledby="health-title"><header><div><h3 id="health-title">Data health by area</h3><p>Quality checks on the newest incoming data. Records that fail a critical rule are held, so they never reach a dashboard.</p></div></header><div class="health-grid">${['student','finance','hr'].map(k=>{const ev=evaluate(k),open=exceptions.filter(x=>domainKey(x.domain)===k&&!isResolved(x));return `<div class="health-item"><div class="health-head"><b>${DOMAIN_NAMES[k]} data</b>${trustPill(k)}</div><ul><li><b>${ev.results.length}</b> quality rules checked</li><li><b>${ev.quarantined}</b> record${ev.quarantined===1?'':'s'} failing a critical rule</li><li><b>${open.length}</b> open issue${open.length===1?'':'s'} with the data owner</li></ul><button type="button" class="link-btn" data-act="goto" data-id="${k}" id="goto-health-${k}">See the checks →</button></div>`}).join('')}</div></section>
 </div><h3 class="register-h" id="register-h">Data-owner approval register</h3><p class="register-p">Data owners review each issue found by the quality rules and approve the fix. Approved fixes are published at the next overnight refresh.</p>`}
const TRACES=[
 {id:'learners',label:'Learners at October census',domain:'student',source:'Student Records',field:'Enrolment records with a census-date status of Active',model:'Trusted Learner Data Model',page:'College Insights · Student Intelligence',val:f=>fmtInt(f.census)},
 {id:'credits',label:'Funded credits vs target',domain:'student',source:'SFC',field:'Credit targets from the SFC funding return, matched to enrolments',model:'Trusted Learner Data Model',page:'College Insights · Student Intelligence',val:f=>fmtPct(f.creditsPct)},
 {id:'vle',label:'VLE weekly active learners',domain:'student',source:'VLE',field:'Login and activity events, de-duplicated per learner per week',model:'Trusted Learner Data Model',page:'Teaching & Learning',val:f=>fmtPct(f.vle[f.vle.length-1])},
 {id:'spend',label:'Spend vs budget',domain:'finance',source:'Financial Systems',field:'Ledger transactions and approved budgets by cost centre',model:'Curated Finance Data Model',page:'College Insights · Finance',val:f=>fmtPct(f.spend)},
 {id:'staff',label:'Staff headcount',domain:'hr',source:'HR Systems',field:'Employee records with an active contract on the reporting date',model:'Curated Workforce Data Model',page:'College Insights · HR & Workforce',val:f=>fmtInt(f.staffTotal)},
 {id:'avail',label:'Staff availability today',domain:'hr',source:'Workforce Management',field:'Rostered shifts less recorded absence',model:'Curated Workforce Data Model',page:'HR & Workforce',val:f=>fmtPct(f.avail)},
 {id:'rooms',label:'Room utilisation',domain:'other',source:'Other College Systems',field:'Timetabled room bookings against available hours',model:'Operational Data Model',page:'Other College Systems',val:f=>fmtPct(f.rooms)}];
function pageLineage(f){
 const n=refreshNumbers(),tr=TRACES.find(t=>t.id===dash.trace)||TRACES[0],src=n.src.find(s=>s.name===tr.source),k=tr.domain;
 const ev=k==='other'?null:evaluate(k),held=k!=='other'&&dash.state[k].held&&dash.year===CUR_YEAR,stamp=(dash.lastRun||baseRefresh).replace(/^(\d+) Dec 2026, 02:00$/,(m,d)=>`202612${String(d).padStart(2,'0')}`);
 const code={'Student Records':'STU',SFC:'SFC',VLE:'VLE','Financial Systems':'FIN','HR Systems':'HR','Workforce Management':'WFM','Other College Systems':'OPS'}[tr.source];
 const nr=k==='other'?0:rules.filter(r=>r.domain===k).length;
 const steps=[
  ['Source system',tr.source,`${src.full}. ${src.provides}. ${src.schedule} extract.`],
  ['Data ingestion',`Batch LB-${code}-${stamp}-01`,`${fmtInt(src.now)} records landed unchanged in the raw layer at 02:00.`],
  ['Validation',k==='other'?'Standard checks passed':`${nr} quality rules`,k==='other'?'Completeness and timeliness checks.':ev.quarantined?`${ev.quarantined} incoming record${ev.quarantined===1?'':'s'} fail${ev.quarantined===1?'s':''} a critical rule${held?', so this area is held':', so they will be held at the next refresh. Published figures are not affected'}.`:'All critical rules passed.'],
  ['Data processing',tr.model,`${tr.field}. Campus, year and curriculum dimensions applied.`],
  ['Certified data',held?'Held':'Certified',held?`Showing the figures certified on ${dash.state[k].published}.`:`Published ${k==='other'?(dash.lastRun||baseRefresh):dash.state[k].published}.`],
  ['Dashboard',`${tr.label}: ${tr.val(f)}`,`${scopeName()} · ${dash.year}. Shown on ${tr.page}.`]];
 return `<div class="dash-grid">
 <section class="dash-card wide" id="sources" aria-labelledby="sources-title"><header><div><h3 id="sources-title">Connected College systems</h3><p>Seven systems feed the platform. Choose one to trace a figure it supplies.</p></div></header><div class="source-grid">${n.src.map(s=>{const sk=s.area==='other'?'other':s.area,sel=s.name===tr.source,t=TRACES.find(x=>x.source===s.name);return `<button type="button" class="source-card${sel?' sel':''}" data-act="trace" data-id="${t.id}" id="src-${slug(s.name)}" aria-pressed="${sel}"><b>${esc(s.name)}</b><span>${esc(s.provides)}</span><small>${esc(s.schedule)} · ${fmtInt(s.now)} records</small>${trustPill(sk,true)}</button>`}).join('')}</div></section>
 <section class="dash-card wide" id="trace-panel" aria-labelledby="trace-title"><header><div><h3 id="trace-title">Trace a figure to its source</h3><p>Follow one dashboard figure through every stage: Source system → Data ingestion → Validation → Data processing → Certified data → Dashboard.</p></div><label class="trace-pick">Figure<select id="trace-select">${TRACES.map(t=>`<option value="${t.id}" ${t.id===tr.id?'selected':''}>${esc(t.label)} (${esc(t.source)})</option>`).join('')}</select></label></header>
 <ol class="flow">${steps.map(([h,v,d],i)=>`<li class="flow-step${i===2&&held?' held':''}${i===4?(held?' held':' ok'):''}"><span class="flow-n">${i+1}</span><b>${esc(h)}</b><span class="flow-v">${esc(v)}</span><small>${esc(d)}</small></li>`).join('')}</ol>
 ${k==='other'?'':`<p class="viz-note">Below, follow sample ${esc(DOMAIN_NAMES[k].toLowerCase())} records through the same stages, with the rules, row counts, totals and load batch for each record.</p><button type="button" class="secondary-btn" data-act="record" data-id="${k}" id="trace-records">Inspect sample ${esc(DOMAIN_NAMES[k].toLowerCase())} records →</button>`}</section>
 </div>`}
/* ---------- The challenge: why the College's figures don't agree ---------- */
const PAINS=[
 ['Figures conflict between systems','Student Records, QlikView and Excel give different learner numbers.','insights','One certified figure for each measure','Q7 Reporting'],
 ['Data spread across 15–20 systems','Each system is reached by its own SSIS package, script or export.','systems','Every system feeds one central data lake','Q3 Integration'],
 ['Manual corrections before SFC returns','Staff fix data by hand before each funding return.','quality','Problems caught every night, at source','Q6 Data quality'],
 ['Problems are spotted too late','Falling attendance or overspending shows up weeks later.','actions','Thresholds raise alerts with a named owner','Q7 Insight'],
 ['Reports nobody trusts','Users cannot tell whether a report is current or correct.','quality','Every figure labelled Certified or Held','Q6 Data quality'],
 ['No audit trail or clear ownership','Nobody can say where a number came from or who owns it.','lineage','Any figure traced to its source and owner','Q4 Governance']];
const PAGE_NAMES={insights:'College Insights',systems:'Connected systems',quality:'Data Quality',actions:'Actions & Approvals',lineage:'Behind the Numbers'};
function pageProblem(){
 const A=C.todayAnswers,truth=A[2].value;
 return `<div class="dash-grid">
 <section class="dash-card wide" id="same-question" aria-labelledby="sq-title"><header><div><span class="eyebrow-sm">AN EXAMPLE</span><h3 id="sq-title">“How many learners do we have?”</h3><p>Today, three reports can give three different answers. All figures are synthetic.</p></div></header>
  <div class="answers">${A.map(a=>`<div class="answer"><span class="answer-src">${esc(a.source)}</span><b class="answer-n">${fmtInt(a.value)}</b><small>${esc(a.from)}</small>${dash.reveal?`<ul class="answer-why">${a.why.map(w=>`<li>${esc(w)}</li>`).join('')}</ul>`:''}</div>`).join('')}</div>
  ${dash.reveal?`<div class="answer-fix"><div><span class="eyebrow-sm">WITH THE DATA PLATFORM</span><p>One agreed definition of a learner, checked every night, published once for every role.</p></div><div class="answer-one"><b>${fmtInt(truth)}</b><span class="trust-pill ok"><span aria-hidden="true">✓</span> Certified</span></div><button type="button" class="primary-btn" data-act="page" data-id="systems" id="go-systems">See how it works →</button></div>`:`<button type="button" class="primary-btn" data-act="reveal" id="reveal-btn">Why don’t they agree?</button>`}
 </section>
 <section class="dash-card wide" id="landscape" aria-labelledby="land-title"><header><div><h3 id="land-title">How data reaches reports today</h3><p>Data passes through many separate routes, so each report can end up with a different version of it.</p></div></header>
  <ol class="land">
   <li><b>15–20 business systems</b><span class="chips">${['Student Records','SFC','VLE','Finance','HR & payroll','Rostering','Timetabling','Excel trackers'].map(x=>`<i>${esc(x)}</i>`).join('')}</span><small>Spread across Ayr, Kilmarnock and Kilwinning</small></li>
   <li><b>Separate data routes</b><span class="chips">${['SSIS packages','C#/.NET routines','Manual exports'].map(x=>`<i>${esc(x)}</i>`).join('')}</span><small>Often undocumented, with no shared quality checks</small></li>
   <li><b>Many reporting tools</b><span class="chips">${['QlikView','Power BI','Excel reports'].map(x=>`<i>${esc(x)}</i>`).join('')}</span><small>Each with its own definitions and refresh times</small></li>
  </ol></section>
 <section class="dash-card wide" id="pains" aria-labelledby="pain-title"><header><div><h3 id="pain-title">The College’s pain points, and where the demo answers each one</h3><p>Taken from the tender requirements. Select one to jump to the answer.</p></div></header>
  <div class="pain-grid">${PAINS.map(([t,d,pg,fix,req])=>`<div class="pain"><span class="req-tag">Tender ${esc(req)}</span><b>${esc(t)}</b><p>${esc(d)}</p><button type="button" class="pain-fix" data-act="page" data-id="${pg}" id="pain-${slug(t)}"><span>${esc(PAGE_NAMES[pg])}</span>${esc(fix)} →</button></div>`).join('')}</div>
  <p class="viz-note">Based on the tender and our experience of similar colleges. Stage 2 discovery would confirm the facts before any design decision.</p></section>
 </div>`}
/* ---------- Connected systems → one central data lake ---------- */
function sysStatus(s){
 if(s.area!=='other'&&dash.state[s.area].held&&dash.year===CUR_YEAR)return ['held','Held','Tonight’s data failed a critical check'];
 if(s.monitor)return ['monitor','Monitor',s.monitor];
 return ['normal','Connected','Data received and checked'];}
function pageSystems(){
 const n=refreshNumbers(),sel=C.sources.find(s=>s.name===dash.sys)||C.sources[0],sn=n.src.find(x=>x.name===sel.name),[sk,sl,sw]=sysStatus(sel);
 const held=heldKeys(),goldFigs=35,heldFigs=sum([['student',14],['finance',8],['hr',9]].filter(([k])=>dash.state[k].held).map(x=>x[1]));
 const layer=(name,desc,val,cls)=>`<div class="layer ${cls}"><div><b>${name}</b><small>${desc}</small></div><span>${val}</span></div>`;
 return `<section class="dash-card wide hub-card" id="hub" aria-labelledby="hub-title"><header><div><h3 id="hub-title">College systems feeding one central data lake</h3><p>Select a system to see what it sends, how it is checked and who can see it.</p></div><span class="hub-policy">Viewing as: <b>${esc(PERSONAS[dash.persona].label)}</b></span></header>
 <div class="hub${dash.refreshing?' running':''}">
  <ul class="hub-sources" aria-label="Connected College systems">${n.src.map(s=>{const [k,l]=sysStatus(s),on=s.name===sel.name;return `<li><button type="button" class="hub-src${on?' sel':''} s-${k}" data-act="sys" data-id="${esc(s.name)}" id="sys-${slug(s.name)}" aria-pressed="${on}"><span class="hub-src-top"><b>${esc(s.name)}</b><span class="hub-st st-${k}"><span aria-hidden="true">${k==='held'?'⏸':k==='monitor'?'▲':'✓'}</span> ${l}</span></span><small>${esc(s.tech)} · ${esc(s.method)} · ${fmtInt(s.now)} records</small><span class="hub-feeds">Feeds: ${esc(s.feeds.join(', '))}</span></button></li>`}).join('')}</ul>
  <div class="hub-lake" id="lake"><span class="lake-eyebrow">CENTRAL DATA LAKE · PROPOSED</span><h4>Microsoft Fabric OneLake</h4><p>One copy of College data. Every dashboard and return reads from here, so every report shows the same figure.</p>
   <div class="layers">${layer('Bronze','Raw data, exactly as received',fmtInt(n.processed)+' records','l-bronze')}${layer('Silver','Checked against '+rules.length+' quality rules',fmtInt(n.passed)+' passed · '+fmtInt(n.held)+' held','l-silver')}${layer('Gold','Certified figures for dashboards',`${goldFigs-heldFigs} of ${goldFigs} certified`,'l-gold')}</div>
   <dl class="lake-facts"><div><dt>Connected systems</dt><dd>${C.sources.length} of ${C.sources.length}</dd></div><div><dt>Last refresh</dt><dd>${esc(dash.lastRun||baseRefresh)}</dd></div><div><dt>Access control</dt><dd>By role and campus</dd></div><div><dt>Data areas held</dt><dd>${held.length?esc(andList(held.map(k=>DOMAIN_NAMES[k]))):'None'}</dd></div></dl>
   <small class="lake-note">Our proposal’s leading option. It is adopted only if the evidence supports it at decision point D2.</small></div>
  <div class="hub-detail">
   <div class="hub-panel" id="sys-detail"><span class="eyebrow-sm">WHAT IT SENDS</span><h4>${esc(sel.full)}</h4><p>${esc(sel.provides)}. ${esc(sel.schedule)}, ${fmtInt(sn.now)} records tonight.</p><p class="hub-status">${stPill(sk==='normal'?'normal':sk)} <span>${esc(sw)}</span></p><span class="chips">${sel.gold.map(g=>`<i>${esc(g)}</i>`).join('')}</span></div>
   <div class="hub-panel" id="sys-access"><span class="eyebrow-sm">WHO CAN SEE IT</span><ul class="access-list">${Object.entries(PERSONAS).map(([k,v])=>`<li class="${k===dash.persona?'me':''}"><b>${esc(v.label)}</b><span>${esc(sel.access[k])}</span></li>`).join('')}</ul></div>
   <div class="hub-panel"><span class="eyebrow-sm">FEEDS THESE OUTPUTS</span><ul class="feed-list">${sel.feeds.map(f=>`<li>${esc(f)}</li>`).join('')}</ul>${sel.area!=='other'?`<button type="button" class="link-btn" data-act="trace" data-id="${TRACES.find(t=>t.source===sel.name).id}" id="sys-trace">Trace a figure from this system →</button>`:''}</div>
  </div>
 </div></section>`}
/* ---------- Findings and improvements ---------- */
function pageFindings(){
 const cert=dash.year!==CUR_YEAR?35:35-sum([['student',14],['finance',8],['hr',9]].filter(([k])=>dash.state[k].held).map(x=>x[1]));
 const prog=[...C.progress,{label:'Dashboard figures certified tonight',done:cert,total:35}];
 const fStatus=f=>{if(f.dq){const ex=exceptions.find(x=>x.id===f.dq);return isResolved(ex)?['normal','Fixed at source']:['monitor','With the data owner']}return ['normal',f.fixed]};
 const imp=C.improvements;
 return `<div class="dash-grid">
 ${card('progress',{title:'Progress',insight:'How far the platform has been rolled out (synthetic).',wide:true,body:`<div class="meter-grid">${prog.map(p=>{const pct=p.done/p.total*100,s=pct>=100?'normal':pct>=60?'signoff':'monitor';return meter({label:p.label,value:pct,valueText:`${fmtInt(p.done)} of ${fmtInt(p.total)}`,status:null,fill:s,sub:p.note?esc(p.note):''})}).join('')}</div><p class="viz-note">Bar colour: green = complete, blue = on track, amber = needs attention.</p>`})}
 ${card('findings',{title:'What we found',insight:`${C.findings.length} findings from profiling the College’s sources. Each is linked to a tender requirement and to its fix.`,wide:true,body:`<div class="table-wrap"><table class="compare findings-t"><thead><tr><th scope="col">Finding</th><th scope="col">Where</th><th scope="col">Scale</th><th scope="col">Impact today</th><th scope="col">Requirement</th><th scope="col">Status</th></tr></thead><tbody>${C.findings.map(f=>{const [k,l]=fStatus(f);return `<tr><th scope="row">${esc(f.title)}</th><td>${esc(f.source)}</td><td>${esc(f.count)}</td><td>${esc(f.impact)}</td><td><span class="req-tag">${esc(f.req)}</span></td><td><span class="st st-${k}"><span aria-hidden="true">${k==='normal'?'✓':'▲'}</span> ${esc(l)}</span></td></tr>`}).join('')}</tbody></table></div><p class="viz-note">Findings linked to the data-owner register change to “Fixed at source” when the owner approves the fix in Data Quality.</p>`})}
 ${card('improvements',{title:'Improvements: before and after',insight:'Target improvements for each pain point. Baselines would be measured in Stage 2.',wide:true,body:`<div class="imp-grid">${imp.map(m=>{const mx=Math.max(m.before,m.after)||1,better=m.lowerIsBetter?m.before>m.after:m.after>m.before,chg=m.lowerIsBetter?Math.round((1-m.after/m.before)*100)+'% less':`+${m.after-m.before}${m.unit}`;return `<div class="imp"><div class="imp-head"><b>${esc(m.label)}</b><span class="imp-chg">${better?'▼▲'[m.lowerIsBetter?0:1]:''} ${esc(chg)}</span></div><div class="imp-row"><span>Today</span><div class="imp-track"><i class="imp-before" style="width:${(m.before/mx*100).toFixed(1)}%"></i></div><b>${m.before}${esc(m.unit)}</b></div><div class="imp-row"><span>With platform</span><div class="imp-track"><i class="imp-after" style="width:${Math.max(1.5,m.after/mx*100).toFixed(1)}%"></i></div><b>${m.after}${esc(m.unit)}</b></div><small>Pain point: ${esc(m.pain)}</small></div>`}).join('')}</div>`})}
 </div>`}
/* ---------- shell: sidebar, persona switch and filters ---------- */
const allowed=(id,p=dash.persona)=>PAGES.find(x=>x.id===id).personas.includes(p);
function renderShell(){
 const nav=$('#side-nav');if(!nav)return;
 const badge={actions:openAlerts().filter(a=>a.status==='action').length+pendingApprovals().length,quality:heldKeys().length?openDq().length:0};
 nav.innerHTML=`<div class="side-persona"><span>Viewing as</span><b>${esc(PERSONAS[dash.persona].label)}</b><small>${esc(PERSONAS[dash.persona].who)}</small></div><ul>${PAGES.filter(x=>allowed(x.id)).map(x=>`${x.group?`<li class="side-group">${esc(x.group)}</li>`:''}<li><button type="button" class="side-link${dash.page===x.id?' active':''}" data-act="page" data-id="${x.id}" id="nav-${x.id}" ${dash.page===x.id?'aria-current="page"':''}><span class="side-ic" aria-hidden="true">${x.icon}</span><span>${esc(x.label)}</span>${badge[x.id]?`<span class="side-badge" aria-label="${badge[x.id]} items">${badge[x.id]}</span>`:''}</button></li>`).join('')}</ul>`;
 const head=PAGE_HEAD[dash.page],[title,subt]=dash.page==='insights'?head[dash.persona]:head;
 $('#page-title').textContent=title;$('#page-sub').textContent=subt;
 $('#control-bar').hidden=dash.page==='problem';
 $('#control-bar').innerHTML=`<div class="persona-switch" role="group" aria-label="View as"><span class="cb-label">View as</span>${Object.entries(PERSONAS).map(([k,v])=>`<button type="button" data-act="persona" data-id="${k}" id="persona-${k}" aria-pressed="${dash.persona===k}">${esc(v.label)}</button>`).join('')}</div>
 <label>Campus<select id="dash-campus">${['All',...CAMPUSES].map(c=>`<option value="${c}" ${c===dash.campus?'selected':''}>${c==='All'?'All campuses':c}</option>`).join('')}</select></label>
 <label>Academic year<select id="dash-year">${C.years.map(y=>`<option ${y===dash.year?'selected':''}>${y}</option>`).join('')}</select></label>
 <button type="button" class="primary-btn" id="refresh-btn" data-act="refresh" ${dash.refreshing?'disabled':''}>${dash.refreshing?'Refreshing…':'⟳ Run overnight refresh'}</button>`}
/* ---------- render ---------- */
function setPage(id){
 if(!allowed(id))id='insights';dash.page=id;
 const fv=$('#future-view'),dq=id==='quality',lin=id==='lineage';
 fv.hidden=!(dq||lin);fv.classList.toggle('dq-mode',dq);
 if(dq&&current!=='quality')selectDomain('quality');
 if(lin&&current==='quality')selectDomain('student');
 renderDashboard()}
function setProgrammeView(id){setPage(id==='future-view'?'lineage':'insights')}
function renderDashboard(){
 const root=$('#dashboard');if(!root)return;
 figCache=new Map();dash.tips=[];dash.draws=[];hideTip();
 renderShell();
 const f=F(dash.year),py=prevYear(dash.year),p=py?F(py):null;
 const pages={problem:pageProblem,systems:pageSystems,findings:pageFindings,insights:pageInsights,student:pageStudent,finance:pageFinance,hr:pageHR,teaching:pageTeaching,actions:pageActions,quality:pageQuality,lineage:pageLineage};
 root.innerHTML=pages[dash.page](f,p,py);
 paintStatus();
 const draw=()=>{dash.tips=[];dash.draws.forEach(([name,fn])=>{const el=root.querySelector(`[data-chart="${name}"]`);if(el)fn(el)})};
 draw();dash.redraw=draw;
 if(typeof tourIndex!=='undefined'&&tourIndex>=0){const s=walkthrough[tourIndex];const t=s&&document.querySelector(s.target);if(t)t.classList.add('tour-highlight')}}
function act(type,id,el){
 const rerender=()=>keepFocus(renderDashboard);
 if(type==='page'){setPage(id);$('#main').focus({preventScroll:true});window.scrollTo({top:0,behavior:scrollBehavior()});return}
 if(type==='persona'){dash.persona=id;dash.alertFilter='All';if(!allowed(dash.page))dash.page='insights';setPage(dash.page);$('#persona-'+id)?.focus();toast(`Now viewing as ${PERSONAS[id].label}. The same certified data, shown for this role.`);return}
 if(type==='refresh'){runRefresh();return}
 if(type==='goto'){if(id==='quality'){setPage('quality');return}setPage('lineage');selectDomain(id);document.querySelector('.journey-box')?.scrollIntoView({behavior:scrollBehavior(),block:'start'});return}
 if(type==='record'){selectDomain(id);document.querySelector('.journey-box')?.scrollIntoView({behavior:scrollBehavior(),block:'start'});return}
 if(type==='trace'){dash.trace=id;if(dash.page!=='lineage'){setPage('lineage');window.scrollTo({top:0,behavior:scrollBehavior()})}else rerender();return}
 if(type==='reveal'){dash.reveal=true;renderDashboard();$('#go-systems')?.focus();return}
 if(type==='sys'){dash.sys=id;rerender();return}
 if(type==='afilter'){dash.alertFilter=id;rerender();return}
 if(type==='al-view'||type==='apr-view'){dash.open.has(id)?dash.open.delete(id):dash.open.add(id);rerender();return}
 const stamp=`${C.refreshDay+dash.runs} Dec, 09:${String(10+Object.keys(dash.biz.alerts).length%40).padStart(2,'0')}`;
 if(type==='al-rev'){const b=bizA(id);b.reviewed=true;(b.log=b.log||[]).push(`Marked as reviewed · ${stamp}`);toast('Marked as reviewed. The alert stays open until the value is back within its threshold.');rerender();return}
 if(type==='al-esc'){const b=bizA(id);b.escalated='Senior leadership team';(b.log=b.log||[]).push(`Escalated to the senior leadership team · ${stamp}`);toast('Escalated to the senior leadership team.');rerender();return}
 if(type==='al-assign'){const sel=$('#al-own-'+slug(id));const b=bizA(id);b.owner=sel.value;(b.log=b.log||[]).push(`Owner changed to ${sel.value} · ${stamp}`);toast(`Assigned to ${sel.value}.`);rerender();return}
 if(type==='apr-ok'||type==='apr-no'){approve(id,type==='apr-ok');rerender();return}
 if(type==='task-done'){dash.biz.tasks[id]={done:true};toast('Task marked as done.');rerender();return}}
function approve(id,yes=true){
 const a=C.approvals.find(x=>x.id===id);if(!a||approvalState(id)!=='Pending')return;
 dash.biz.approvals[id]={status:yes?'Approved':'Rejected',at:`${C.refreshDay+dash.runs} Dec 2026`};
 toast(yes?(a.effect?`Approved. £${a.effect.add}k moved into ${a.effect.line.toLowerCase()} at ${a.effect.campus}; the budget alert has been recalculated.`:`Approved: ${a.title}.`):`Rejected: ${a.title}. The requester has been told.`)}
(()=>{const shell=$('.app-shell');
 shell.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b||b.disabled)return;act(b.dataset.act,b.dataset.id,b)});
 shell.addEventListener('change',e=>{const t=e.target;if(t.id==='dash-campus'){dash.campus=t.value;keepFocus(renderDashboard)}else if(t.id==='dash-year'){dash.year=t.value;keepFocus(renderDashboard)}else if(t.id==='trace-select'){dash.trace=t.value;keepFocus(renderDashboard)}});
 const root=$('#dashboard'),hit=e=>e.target.closest&&e.target.closest('[data-tip]');
 root.addEventListener('pointermove',e=>{const h=hit(e);if(h)showTip(h,e.clientX,e.clientY)});
 root.addEventListener('pointerout',e=>{const h=hit(e);if(h&&!h.contains(e.relatedTarget))hideTip(h)});
 root.addEventListener('focusin',e=>{const h=hit(e);if(h)showTip(h)});
 root.addEventListener('focusout',e=>{const h=hit(e);if(h)hideTip(h)});
 let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{if(dash.redraw)dash.redraw()},150)})})();
renderJourney(domains.student);renderDomain();setPage('problem');

let pipeTimer=null;
const exceptionsInitial=JSON.parse(JSON.stringify(exceptions));
function resetDemo(){
 clearInterval(traceTimer);
 clearInterval(pipeTimer);
 traceTimer=pipeTimer=null;
 tourBusy=false;
 tourOpener=null;
 closeWalkthrough();
 document.querySelector('.toast')?.remove();
 exceptions.splice(0,exceptions.length,...JSON.parse(JSON.stringify(exceptionsInitial)));
 selectedException=exceptions[0].id;
 exceptionFilter='All';
 exceptionTypeFilter='All';
 completedPipelines.clear();
 viewRole='steward';
 driftOn={};
 document.querySelectorAll('details').forEach(d=>d.open=false);
 dashReset();
 selectDomain('student');
 setPage('problem');
 window.scrollTo({top:0,behavior:scrollBehavior()});
 toast('Demo reset. All simulated changes have been cleared.')}
$('#reset-demo').onclick=resetDemo;
tablistKeys('.domain-tabs','.domain-tab',t=>selectDomain(t.dataset.domain));
let printOpened=[];addEventListener('beforeprint',()=>{printOpened=[...document.querySelectorAll('main details:not([open])')];printOpened.forEach(d=>d.open=true)});addEventListener('afterprint',()=>{printOpened.forEach(d=>d.open=false);printOpened=[]});

/* Presenter mode: larger, calmer layout for screen sharing. */
$('#present-toggle').onclick=()=>{const on=document.body.classList.toggle('present');$('#present-toggle').setAttribute('aria-pressed',String(on));$('#present-toggle').textContent=on?'✕ Exit presenter mode':'⛶ Presenter mode';if(on)window.scrollTo({top:document.querySelector('.workspace').offsetTop,behavior:scrollBehavior()})};
