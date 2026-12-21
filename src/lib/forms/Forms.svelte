<script lang="ts">
import {onDestroy} from 'svelte'
let pending:ReturnType<typeof setTimeout>,changes=0,prior:Record<string,string>|null=null,alive=true
onDestroy(()=>{alive=false;clearTimeout(pending)})
function queue(){
 clearTimeout(pending)
 if(alive)pending=setTimeout(()=>{if(dirty&&!busy)void persist()},700)
}
function remember(){prior={...st}}
function undo(){if(prior){st=prior;prior=null;touch()}}
import type {Group,Quiz} from '../model'
import {forms,profile,counts,assignments,valid,markMissing,officialSources} from './register.js'
import {stats} from '../core.js'
import Printer from 'lucide-svelte/icons/printer'
import Check from 'lucide-svelte/icons/check'
import ArrowLeft from 'lucide-svelte/icons/arrow-left'
export let group:Group, quizzes:Quiz[], demo:boolean,t:(en:string,fil:string)=>string,save:(values:Record<string,string>)=>Promise<boolean>
export let dirty=false
const now=new Date(),today=new Date(now.getTime()-now.getTimezoneOffset()*60000).toISOString().slice(0,10)
let st:Record<string,string>={section:group.name,...group.forms}
export let start=''
let id=start,search='',filter='all',date=today,slot=1,period=1,book=1,subject=1,pupil=0,find='',busy=false,notice='',issue='',summary=false
const codes=group.names
const opt=(v:string)=>v||'—'
$: month=date.slice(0,7)
$: opts={month,date,slot,period,book,subject}
$: title=forms.find(f=>f[0]===id)
$: individual=['SF9','SF10','IR','RF01','RF02','RF03','RF04','RF08','RF09'].includes(id)
$: request=id.startsWith('RF')||id==='IR'
$: single=individual||request||id==='SF7'
$: people=individual?[pupil]:single?[0]:codes.map((_,i)=>i)
$: rows=people.map(i=>({i,fields:assignments(id,st,i,opts,t),attendance:['SF2','SF4','SF9'].includes(id)?counts(st,i,month):null}))
$: openDays=Object.keys(st).filter(k=>k.startsWith('day:'+month+'-')&&st[k]==='1').length
$: compact=rows.filter(r=>!find||single||[codes[r.i],st['name:'+r.i]].join(' ').toLowerCase().includes(find.toLowerCase()))
$: savedSubjects=Array.from({length:20},(_,i)=>i+1).filter(n=>st['subject:'+n])
$: evals=quizzes.filter(v=>v.cid===group.id).map(v=>({v,s:stats(v)}))
$: optionList=forms.filter(f=>(filter==='all'||(filter==='core'?f[0].startsWith('SF'):!f[0].startsWith('SF')))&&f.join(' ').toLowerCase().includes(search.trim().toLowerCase()))
$: totalFields=rows.flatMap(r=>r.fields)
$: incomplete=totalFields.filter(f=>!st[f.key]?.trim()).length
function touch(){changes++;dirty=true;notice=issue='';if(id==='SF2')queue();else prior=null}
function open(code:string){prior=null;clearTimeout(pending);id=code;find='';summary=false;notice=issue='';slot=1;window.scrollTo(0,0)}
function update(key:string,value:string){
 if(key.startsWith('att:'))remember();st[key]=value;if(key.startsWith('att:'))st['day:'+date]='1'
 touch()
}
function toggleDay(){
 const k='day:'+date
 if(st[k]==='1'){
 if(!confirm(t('Clear this day and its attendance marks?','Burahin ang araw at mga tala nito?')))return
 remember();for(let i=0;i<codes.length;i++)delete st['att:'+date+':'+i]
 delete st[k]
 }else {remember();st[k]='1'}
 touch()
}
function errors(){
 const seen=new Set()
 for(const [k,v] of Object.entries(st)){
 if(!v)continue
 const [type,n]=k.split(':')
 if(type==='lrn'){
 if(!valid('lrn',v)||seen.has(v))return t('SF1 · Invalid or duplicate LRN for ','SF1 · Mali o dobleng LRN sa ')+codes[Number(n)]
 seen.add(v)
 }
 if(['term','final','average'].includes(type)&&!valid('grade',v))return t('Grade must be between 0 and 100.','Dapat nasa 0 hanggang 100 ang marka.')
 if(['height','weight'].includes(k.split(':').at(-1)!)&&!valid('measure',v))return t('Enter a positive measurement.','Ilagay ang positibong sukat.')
 if(type==='returned'&&(!st[k.replace('returned','issued')]||v<st[k.replace('returned','issued')]))return t('SF3 · Check issue and return dates.','SF3 · Suriin ang petsa ng hiram at balik.')
 if(type==='dob'&&v>today)return t('SF1 · Birth date cannot be in the future.','SF1 · Suriin ang petsa ng kapanganakan.')
 }
 return ''
}
async function persist(){
 if(busy)return false
 issue=errors()
 if(issue)return false
 busy=true
 try{
 const version=changes;const ok=await save({...st});if(version!==changes){if(id==="SF2")queue();return false}
 if(!ok){issue=t('Not saved. Check storage or another open tab.','Hindi na-save. Tingnan ang storage o ibang tab.');return false}
 dirty=false;notice=demo?t('Updated for this demo only.','Para sa demo lang.'):t('Saved to this browser.','Naka-save sa browser.');return true
 }catch{issue=t('Not saved. Check storage and close other tabs, then retry.','Hindi na-save. Suriin ang storage at isara ang ibang tab.');return false}finally{busy=false}
}
function before(e:BeforeUnloadEvent){if(dirty){e.preventDefault();e.returnValue=''}}
function tally(st:Record<string,string>,prefix:string,value:string){return codes.filter((_,i)=>(st[prefix+i]||'')===value).length}
function display(f:any,v:string){return f.choices.find(a=>a[0]===v)?.[1]||opt(v)}
</script>
<svelte:window on:beforeunload={before}/>
<div class="forms">
<div class="bar screen">
<button class="soft" disabled={busy} on:click={()=>id?open(''):open('profile')}><ArrowLeft size={17}/>{id?t('All worksheets','Lahat ng tala'):t('Class profile','Profile ng klase')}</button>
<div class="actions">
{#if title}<button class="soft" on:click={async()=>{find='';if(!dirty||await persist())window.print()}} disabled={busy}><Printer size={17}/>{t('Print draft','I-print ang draft')}</button>{/if}
{#if id==='SF2'&&prior}<button class="soft" disabled={busy} on:click={undo}>{t('Undo attendance','Ibalik ang dating tala')}</button>{/if}
<button class="primary" on:click={persist} disabled={busy||!dirty}><Check size={16}/>{busy?t('Saving…','Sine-save…'):t('Save changes','I-save')}</button></div>
</div>
{#if issue}<p class="warn" role="alert">{issue}</p>{:else if notice||dirty}<small role="status" class="screen">{busy?t('Saving…','Sine-save…'):notice||t('Unsaved changes · save before leaving','May pagbabago · i-save bago umalis')}</small>{/if}
{#if !id}
<div class="intro"><small>{group.name} · {codes.length} {t('learners','mag-aaral')}</small>
<h1>{t('School forms','Mga school form')}</h1>
<p>{t('Enter class details once. Use the same roster, attendance and grades in every worksheet.','Isang beses lang ilagay ang detalye. Gamitin ang parehong listahan, pagpasok at marka sa mga tala.')}</p>
<div class="actions"><button class="lime" on:click={()=>open('profile')}>{t('Set up class','Ihanda ang klase')}</button><button class="glass" on:click={()=>open('SF2')}>{t('Take attendance','Mag-attendance')}</button></div></div>
{:else if id==='profile'}
<section><h2>{t('Class profile','Profile ng klase')} · {group.name}</h2>
<p>{t('Use a separate class for each school year. Changing this header changes all drafts for this class.','Hiwalay na klase bawat taon. Lahat ng draft ng klase ay gagamit ng impormasyong ito.')}</p>
<div class="fields">{#each profile as field}<label>{t(field[1],field[2])}<input maxlength="90" value={st[field[0]]||''} on:input={e=>update(field[0],e.currentTarget.value)}/></label>{/each}</div>
<button class="soft" on:click={()=>open('SF1')}>{t('Next · learner details','Susunod · impormasyon ng mag-aaral')}</button></section>
{:else if title}
<div class="paperhead">
<small>{t('UNOFFICIAL KLASEKO WORKSHEET · NOT FOR DEPED SUBMISSION','HINDI OPISYAL NA WORKSHEET NG KLASEKO · HUWAG IPASA SA DEPED')}</small>
<h2>{title[0]} · {t(title[1],title[2])}</h2>
<div class="sourcePrint">{t('Verify the current official template in DepEd LIS. This worksheet is not an official form. Policy references: DepEd Order No. 006, s. 2025; DO No. 058, s. 2017; DO No. 011, s. 2018.','Beripikahin sa DepEd LIS ang kasalukuyang opisyal na template. Hindi ito opisyal na form. Mga sanggunian: DepEd Order No. 006, s. 2025; DO No. 058, s. 2017; DO No. 011, s. 2018.')}</div>
<a class="sourceLink screen" href={officialSources[0].url} target="_blank" rel="noreferrer">{t('Open official DepEd LIS templates and records','Buksan ang mga opisyal na template at rekord sa DepEd LIS')}</a>
<b>{opt(st.school)} · {opt(st.schoolId)} · {opt(st.year)}</b>
<div>{[st.region,st.division,st.district].filter(Boolean).join(' / ')}</div>
<div>{[st.grade,st.section,st.track,st.adviser,st.head].filter(Boolean).join(' · ')}</div>
{#if !st.school||!st.year||!st.adviser}<button class="soft screen" on:click={()=>open('profile')}>{t('Complete class profile','Kumpletuhin ang profile')}</button>{/if}
</div>
{/if}
<p class="privacy screen">{demo?t('Temporary demo. ','Pansamantalang demo. '):t('Local draft. ','Lokal na draft. ')}{t('Use fictional data during the pilot. For official transactions, use','Sample data lang muna. Para sa opisyal na transaksiyon, gamitin ang')} <a href={officialSources[0].url} target="_blank" rel="noreferrer">DepEd LIS</a>.</p>
{#if !id}
<div class="tools"><input aria-label={t('Find a worksheet','Hanapin ang form')} placeholder={t('Search SF2, grades, books…','Hanapin ang SF2, marka, libro…')} bind:value={search}/>
<select aria-label={t('Category','Kategorya')} bind:value={filter}><option value="all">{t('All','Lahat')} · {forms.length}</option><option value="core">SF1–SF10</option><option value="requests">{t('Requests & incident','Mga request at insidente')}</option></select></div>
<section class="sourceNotice">
<h2>{t('Official DepEd K–12 references','Opisyal na sanggunian ng DepEd K–12')}</h2>
<p>{t('These are local worksheets, not current official templates. DepEd Order No. 006, s. 2025 lists the Learning Outcome Assessment Record, Class Record, Test Result and Analysis, Report on Remedial and Intervention Program, and Individualized Learning Plan as standard school forms for all teachers; it also assigns ancillary forms by role. Check DepEd LIS for current files and instructions before printing or submitting.','Mga lokal na worksheet ito, hindi kasalukuyang opisyal na template. Itinatakda ng DepEd Order No. 006, s. 2025 ang Learning Outcome Assessment Record, Class Record, Test Result and Analysis, Report on Remedial and Intervention Program, at Individualized Learning Plan bilang mga standard school form para sa lahat ng guro; itinatalaga rin nito ang mga karagdagang form ayon sa tungkulin. Tingnan ang DepEd LIS para sa pinakabagong files at tagubilin bago mag-print o magsumite.')}</p>
<div class="sourceLinks">{#each officialSources as source}<a href={source.url} target="_blank" rel="noreferrer">{source.label}</a>{/each}</div>
</section>
{#if filter==='requests'}<p class="sourceNotice">{t('Incident and LIS-support entries below are local helper worksheets; they are not official DepEd templates. Complete official LIS requests in the DepEd portal.','Mga lokal na worksheet lamang ang tala ng insidente at tulong sa LIS sa ibaba; hindi ito opisyal na template ng DepEd. Gawin ang opisyal na LIS request sa DepEd portal.')}</p>{/if}
<div class="catalog">{#each optionList as f}<button on:click={()=>open(f[0])}><span>{f[0]}</span>{t(f[1],f[2])}</button>{:else}<p>{t('No matches.','Walang tugma.')}</p>{/each}</div>
{:else if title}
<section class="editor">
<div class="tools">
{#if individual}<label>{t('Learner','Mag-aaral')}<select bind:value={pupil}>{#each codes as code,i}<option value={i}>{code} · {st['name:'+i]||''}</option>{/each}</select></label>{/if}
{#if ['SF2','SF4','SF9'].includes(id)}<label>{t('Date','Petsa')}<input type="date" value={date} on:change={e=>{if(e.currentTarget.value){date=e.currentTarget.value;prior=null}else e.currentTarget.value=date}}/></label>{/if}
{#if id==='SF3'}<label>{t('Book number','Bilang ng libro')}<select bind:value={book}>{#each Array(30) as _,j}<option value={j+1}>{j+1} {st['book:'+(j+1)]||''}</option>{/each}</select></label>
<label>{t('Book title','Pamagat')}<input maxlength="100" value={st['book:'+book]||''} on:input={e=>update('book:'+book,e.currentTarget.value)}/></label>{/if}
{#if ['SF5A','SF9'].includes(id)}<label>{t('Reporting period','Yugto')}<select bind:value={period}>{#each [1,2,3,4] as j}<option value={j}>{j}</option>{/each}</select></label>{/if}
{#if id==='SF9'||id==='SF10'}<label>{t('Subject slot','Asignatura')}<select bind:value={subject}>{#each Array(20) as _,j}<option value={j+1}>{j+1} {st['subject:'+(j+1)]||''}</option>{/each}</select></label><label>{t('Subject name','Pangalan ng asignatura')}<input maxlength="100" value={st['subject:'+subject]||''} on:input={e=>update('subject:'+subject,e.currentTarget.value)}/></label>{/if}
{#if request||['SF7','SF8'].includes(id)}<label>{t('Entry number','Bilang ng tala')}<select bind:value={slot}>{#each Array(50) as _,j}<option value={j+1}>{j+1}</option>{/each}</select></label>{/if}
</div>
{#if individual}<p>{codes[pupil]} · {opt(st['name:'+pupil])} · LRN {opt(st['lrn:'+pupil])}</p>{/if}
{#if id==='SF2'}
<div class="actions"><button class="soft" on:click={toggleDay}>{st['day:'+date]?t('Remove school day','Alisin ang araw'):t('Add school day','Idagdag ang araw')}</button>
<button class="primary" on:click={()=>{if(confirm(t('Mark every unmarked learner in the class present?','Markahang pumasok ang lahat ng wala pang marka sa klase?'))){remember();st=markMissing(st,date,codes.length);touch()}}}>{t('Mark remaining present','Pumasok ang natitira')}</button>
<button on:click={()=>summary=!summary}>{t('Month view','Buong buwan')}</button></div>
<p>{t('Present','Pumasok')} {tally(st,'att:'+date+':','P')} · {t('Late','Nahuli')} {tally(st,'att:'+date+':','L')} · {t('Absent','Lumiban')} {tally(st,'att:'+date+':','A')} · {t('Unmarked','Walang marka')} {tally(st,'att:'+date+':','')}</p>
{/if}
{#if id==='SF4'||id==='SF2'||id==='SF9'}
<p>{month} · {openDays} {t('recorded school days. Late counts as present. Unknown is not absent.','araw na naitala. Kasama sa pumasok ang nahuli. Hindi absent ang walang marka.')}</p>
{/if}
{#if id==='SF4'}
<div class="total">{#each [['in','In','Papasok'],['out','Out','Palabas'],['left','Left','Tumigil'],['','Unknown','Hindi alam']] as m}<span>{t(m[1],m[2])} · {tally(st,'move:'+month+':',m[0])}</span>{/each}</div>
<p>{t('Recorded learner-days','Naitalang learner-days')} · {rows.reduce((sum,r)=>sum+(r.attendance?.present||0),0)} {t('present','pumasok')} / {rows.reduce((sum,r)=>sum+(r.attendance?.A||0),0)} {t('absent','lumiban')} / {rows.reduce((sum,r)=>sum+(r.attendance?.unknown||0),0)} {t('unknown','walang marka')}</p>
{/if}
{#if id==='SF6'}
<p>{t('Class subtotal from SF5, not a school consolidation.','Buod lang ng klaseng ito mula sa SF5, hindi ng buong paaralan.')}</p>
{#each [['promoted','Promoted','Umakyat'],['retained','Retained','Nanatili'],['conditional','Conditional','May kondisyon'],['pending','Pending','Naghihintay'],['','Unconfirmed','Hindi nasuri']] as m}<div class="line"><span>{t(m[1],m[2])}</span><b>{tally(st,'status:',m[0])}</b></div>{/each}
<button class="soft" on:click={()=>open('SF5')}>{t('Review decisions in SF5','Suriin ang pasya sa SF5')}</button>
{:else}
{#if id==='SF8'}<p>{t('Record verified measurements only. No diagnosis or automatic classification.','Beripikadong sukat lang. Walang awtomatikong diagnosis o klasipikasyon.')}</p>{/if}
{#if ['SF5','SF9','SF10'].includes(id)}<p>{t('Use verified grades only. Quiz scores never decide promotion.','Ilagay ang beripikadong marka. Hindi batayan ang quiz lang sa pag-angat.')}</p>{/if}
{#if !single}<input class="screen" aria-label={t('Filter roster','Salain ang klase')} placeholder={t('Search learner code or name','Hanapin ang code o pangalan')} bind:value={find}/>{/if}
{#if id==='SF2'&&summary}
<div class="scroll"><table><thead><tr><th>Code</th>{#each Object.keys(st).filter(k=>k.startsWith('day:'+month+'-')&&st[k]==='1').sort() as day}<th>{day.slice(-2)}</th>{/each}</tr></thead>
<tbody>{#each compact as r}<tr><td>{codes[r.i]}</td>{#each Object.keys(st).filter(k=>k.startsWith('day:'+month+'-')&&st[k]==='1').sort() as day}<td>{opt(st['att:'+day.slice(4)+':'+r.i])}</td>{/each}</tr>{/each}</tbody></table></div>
{:else}
{#each compact as r (id+'-'+r.i)}
<article>
{#if !single}<b>{codes[r.i]} {st['name:'+r.i]||''}</b>{/if}
{#if r.attendance}<small>{t('Month','Buwan')} · P {r.attendance.present} / A {r.attendance.A} / L {r.attendance.L} / ? {r.attendance.unknown}</small>{/if}
<div class="fields">
{#each r.fields as f (f.key)}
{#if id==='SF2'}<div class="marksrow" role="group" aria-label={codes[r.i]}>{#each [...f.choices,['',t('Clear','Alisin')]] as optn}<button data-mark={optn[0]} aria-pressed={(st[f.key]||'')===optn[0]} class:marked={optn[0]&&st[f.key]===optn[0]} on:click={()=>update(f.key,optn[0])}>{optn[1]}</button>{/each}</div>
{:else}
<label class="screen">{f.label}
{#if f.type==='select'}<select value={st[f.key]||''} on:change={e=>update(f.key,e.currentTarget.value)}>
<option value="">—</option>{#each f.choices as choice}<option value={choice[0]}>{choice[1]}</option>{/each}</select>
{:else if f.type==='date'}<input type="date" value={st[f.key]||''} on:change={e=>update(f.key,e.currentTarget.value)}/>
{:else}<input maxlength={f.type==='lrn'?12:300} inputmode={f.type==='lrn'?'numeric':['measure','grade'].includes(f.type)?'decimal':'text'} value={st[f.key]||''} aria-invalid={!valid(f.type,st[f.key])} on:input={e=>update(f.key,e.currentTarget.value)}/>{/if}
</label>{/if}
<div class="print">{f.label} · {display(f,st[f.key])}</div>
{/each}
</div></article>
{:else}<p>{t('No matches.','Walang tugma.')}</p>{/each}
{/if}
<small>{t('Blank fields including optional entries','Blangko kasama ang opsyonal')} · {incomplete}/{totalFields.length}</small>
{/if}
{#if id==='SF9'||id==='SF10'}
<h2>{t('Subject summary','Buod ng asignatura')}</h2>
<div class="scroll"><table><thead><tr><th>{t('Subject','Asignatura')}</th>{#if id==='SF9'}{#each [1,2,3,4] as j}<th>{j}</th>{/each}{/if}<th>Final</th></tr></thead>
<tbody>{#each savedSubjects as j}<tr><td>{st['subject:'+j]}</td>{#if id==='SF9'}{#each [1,2,3,4] as n}<td>{opt(st['term:'+n+':'+j+':'+pupil])}</td>{/each}{/if}<td>{opt(st['final:'+j+':'+pupil])}</td></tr>{/each}</tbody></table></div>
<details class="screen"><summary>{t('Quiz evidence · raw scores only','Mga quiz · hilaw na iskor lamang')}</summary>
{#each evals as item}<p>{item.v.name} · {item.v.rows[pupil]?item.s.scores[item.s.ids.indexOf(String(pupil))]+'/'+item.v.key.length:t('Not checked','Hindi pa nasusuri')}</p>{/each}</details>
{/if}
</section>
{/if}
</div>
<style>
.forms{padding-bottom:28px}.bar,.tools,.marksrow,.total{display:flex;align-items:center;flex-wrap:wrap;gap:8px}.bar{position:sticky;top:0;background:#faf8f3;z-index:2;padding:10px 0;justify-content:space-between}.intro{margin-top:12px;background:#063f42;color:white;padding:26px;border-radius:20px}.intro p,.intro small{color:#e1f1ed}.catalog,.fields{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(230px,100%),1fr));gap:12px;min-width:0}.catalog button{justify-content:flex-start;text-align:left;border:1px solid #dbe5e1;background:white;padding:18px 14px;min-height:80px}.catalog button:hover{border-color:#063f42;background:#e1f1ed}.catalog span,.total span{border-radius:10px;background:#e1f1ed;color:#063f42;font-weight:750;padding:9px;min-width:58px;text-align:center}
.sourceNotice{margin:16px 0;padding:16px;border:1px solid #dbe5e1;border-radius:14px;background:#fff}.sourceNotice h2{margin-top:0}.sourceLinks{display:flex;flex-wrap:wrap;gap:10px 18px}.sourceLinks a,.sourceLink{color:#063f42;text-decoration:underline;font-weight:650}.sourcePrint{margin:6px 0;font-size:9pt}.sourceLink{display:block;margin:6px 0}
.tools{margin-bottom:16px}.tools>*{flex:1;min-width:min(175px,100%)}.tools select{max-width:100%}article{border-top:1px solid #dce7e3;padding:12px 0;margin:0}.marksrow button{background:#edf3f2;padding:9px 13px}.marksrow button.marked{background:#063f42;color:white}.marksrow button.marked:before{content:'✓'}.paperhead{padding:18px 0;line-height:1.8;overflow-wrap:anywhere}.paperhead small{letter-spacing:1px;color:#8a4614;font-weight:bold}.privacy{font-size:14px}a{text-decoration:underline}input[aria-invalid=true]{border:2px solid #ac481e}
@media(max-width:600px){.bar button{padding:7px 10px;font-size:13px}.intro{padding:18px}.marksrow{display:grid;grid-template-columns:1fr 1fr}.marksrow button{padding:7px}.bar{position:static}}
@media print{.screen,.marksrow{display:none!important}.fields{display:flex;flex-wrap:wrap;gap:10px}.paperhead{padding:0}.forms{font-size:10pt}article{padding:6px 0}.tools input,.tools select{padding:0;border:none;appearance:none;min-height:0}.tools{break-inside:avoid}.print{display:block}}
</style>
