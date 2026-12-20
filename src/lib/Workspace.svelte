<script lang="ts">
import type {Group,Store} from './model'
import {counts,validateForms} from './forms/register.js'
import {reading,shuffled,localDay,validBook} from './teacher.js'
import Calendar from './Calendar.svelte'
import Gradebook from './Gradebook.svelte'
import {download} from './model'
export let d:Store,cid:string,mode:string,t:(a:string,b:string)=>string,dirty=false,save:(g:Group)=>Promise<boolean>,go:(s:string)=>void
const original=d.classes.find(x=>x.id===cid)!
let g:Group=structuredClone(original)
g.tools={notes:[],books:{},periods:3,readings:[],columns:4,order:[],...g.tools}
g.forms={...g.forms}
let notice='',busy=false,day=localDay(),month=day.slice(0,7),pupil=0,title='',body='',link='',who='',theme='',objective='',minutes=45,kind='DLL',evidence='',score=0,words=100,seconds=60,errors=0,editing='',query='',custom='',session='',reason='',swap=-1,assignment='',material=''
const id=()=>crypto.randomUUID()
const classQuizzes=d.quizzes.filter(x=>x.cid===cid)
$: f=g.forms!
$: kit=g.tools
$: learner=f['name:'+pupil]||g.names[pupil]
$: metric=reading(words,errors,seconds)
$: notes=kit.notes.filter(n=>n.kind===mode&&[n.title,n.body].join(' ').toLowerCase().includes(query.toLowerCase())).sort((a,b)=>a.date.localeCompare(b.date))
$: att=counts(f,pupil,month)
$: result=classQuizzes.filter(q=>q.rows[pupil]).map(v=>v.name+' '+[...v.key].filter((k,j)=>k===v.rows[pupil][j]).length+'/'+v.key.length)
$: order=[...kit.order,...g.names.map((_,i)=>i).filter(i=>!kit.order.includes(i))]
$: selected=classQuizzes.find(v=>v.id===assignment)
function touched(){dirty=true;notice=''}
async function persist(){
 if(busy)return
 if(!validateForms(g.forms)||!Object.values(kit.books).every(validBook)){notice=t('Check weights and points before saving.','Ayusin ang timbang at puntos bago i-save.');return}
 busy=true
 try{
 if(!await save(structuredClone(g)))throw Error()
 notice=t('Changes saved in this workspace.','Na-save ang pagbabago sa workspace.');dirty=false
 }catch{notice=t('Save failed. Check storage and other tabs.','Hindi na-save. Tingnan ang storage at ibang tab.')}
 finally{busy=false}
}
function edit(n){title=n.title;day=n.date;body=n.body;link=n.link||'';editing=n.id;notice=''}
function reset(){title=body=link=editing=''}
async function storeNote(){
 if(!day||!title.trim()||link&&!/^https:\/\//i.test(link)){notice=t('Provide a title, date and HTTPS link if used.','Lagyan ng pamagat, petsa at HTTPS kung may link.');return}
 const existing=kit.notes.find(n=>n.id===editing)
 const note={id:editing||id(),kind:mode,title,date:day,body,link,done:existing?.done??false}
 g.tools.notes=[...kit.notes.filter(n=>n.id!==editing),note];touched();reset();await persist()
}
function plan(){
 if(!objective.trim()||!theme.trim()||!minutes||minutes<5){notice=t('Enter a topic, objective and at least 5 minutes.','Kailangan ng paksa, layunin at 5 minuto.');return}
 const intro=Math.round(minutes*.2),end=Math.round(minutes*.2)
 const targets=selected?[...new Set(selected.tags)].join(', '):theme
 title=kind+' · '+theme
 body=[t('Objective','Layunin')+' — '+objective,t('Focus','Tutuunan')+' — '+targets,t('Materials','Kagamitan')+' — '+(material||t('Board and paper','Pisara at papel')),
 t('Review','Balik-aral')+' ('+intro+' min) · '+t('Ask learners to give an example of ','Magbigay ng halimbawa ng ')+theme,
 t('Guided practice','Pagsasanay')+' ('+(minutes-intro-end)+' min) · '+t('Model one example. Ask pairs to explain the solution.','Magpakita ng halimbawa at ipapaliwanag sa magkapareha.'),
 ...(kind==='DLP'?[t('Teacher prompt: How did you decide?','Tanong ng guro: Paano mo napili ang sagot?'),t('Learner response: Compare two solutions and justify one.','Mag-aaral: Ihambing ang dalawang solusyon at ipaliwanag ang isa.')]:[]),
 t('Exit check','Pagtataya')+' ('+end+' min) · '+(selected?.name||t('Ask for one independent example.','Humingi ng sariling halimbawa.')),t('Reflection after teaching','Pagninilay pagkatapos ng aralin')+' — ____'].join('\n')
 touched()
}
function letter(){
 title=t('Progress update','Ulat ng pag-unlad')+' · '+learner
 body=t('Dear parent or guardian,','Mahal na magulang o tagapag-alaga,')+'\n\n'+learner+' · '+g.name+'\n'+t('Checked quizzes','Mga nasuring quiz')+' — '+(result.join(', ')||'—')+'\n'+month+' · '+t('Present (including late)','Pumasok (kasama ang nahuli)')+' '+att.present+' · '+t('Absent','Lumiban')+' '+att.A+' · '+t('Unmarked','Walang marka')+' '+att.unknown+'\n\n'+reason+'\n\n'+(f.adviser||'')
 touched()
}
function before(e:BeforeUnloadEvent){if(dirty){e.preventDefault();e.returnValue=''}}
</script>
<svelte:window on:beforeunload={before}/>
<div class="heading"><b>{g.name} · {f.year||'—'}</b><div class="actions"><button on:click={()=>window.print()}>{t('Print draft','I-print')} / PDF</button>
{#if ['grade','seats','attendance'].includes(mode)}<button class="primary" disabled={busy||!dirty} on:click={persist}>{t('Save changes','I-save')}</button>{/if}</div></div>
{#if notice}<p class="note screen" role="status">{notice}</p>{/if}
<section>
<fieldset disabled={busy}>
{#if ['certificate','parent','reading','attendance'].includes(mode)}
<label class="screen">{t('Learner','Mag-aaral')}<select bind:value={pupil} on:change={()=>{if(['parent','certificate'].includes(mode))reset()}}>{#each g.names as code,i}<option value={i}>{code} {f['name:'+i]||''}</option>{/each}</select></label>
{/if}
{#if mode==='grade'}
<Gradebook bind:group={g} quizzes={classQuizzes} {t} bind:dirty/>
{:else if mode==='attendance'}
<div class="actions"><button class="primary" on:click={()=>go('daily')}>{t('Take attendance · SF2','Pagpasok · SF2')}</button><button class="soft" on:click={()=>go('movement')}>SF4</button></div>
<label>{t('Month','Buwan')}<input type="month" bind:value={month}/></label>
<p>{t('Late counts as present. Unmarked days are not absences.','Kasama sa pumasok ang nahuli. Hindi pagliban ang blangko.')}</p>
<div class="scroll"><table><thead><tr><th>Code</th><th>{t('Present','Pumasok')}</th><th>{t('Late','Nahuli')}</th><th>{t('Absent','Lumiban')}</th><th>?</th></tr></thead><tbody>
{#each g.names as x,i}{@const a=counts(f,i,month)}<tr class:needs={a.A>=3}><td>{x}</td><td>{a.present}</td><td>{a.L}</td><td>{a.A}</td><td>{a.unknown}</td></tr>{/each}
</tbody></table></div>
<p>{t('Highlighted for follow-up at three recorded absences.','Naka-highlight para sa follow-up kapag tatlo ang pagliban.')}</p>
<h2>{learner}</h2>
{#each Object.keys(f).filter(k=>k.startsWith('att:'+month+'-')&&k.endsWith(':'+pupil)&&['A','L'].includes(f[k])).sort() as k}
<label>{k.slice(4,14)} · {f[k]} · {t('Reason / follow-up','Dahilan / follow-up')}<input maxlength="250" value={f['follow:'+k]||''} on:input={e=>{g.forms!['follow:'+k]=e.currentTarget.value;touched()}}/></label>
{:else}<small>{t('No absence or late entry.','Walang tala ng pagliban o pagkahuli.')}</small>{/each}
{:else if mode==='seats'}
<label class="screen">{t('Columns','Mga hanay')}<select bind:value={g.tools.columns} on:change={touched}>{#each [2,3,4,5,6,7,8] as n}<option value={n}>{n}</option>{/each}</select></label>
<div class="actions"><button class="soft" on:click={()=>{g.tools.order=shuffled(g.names.length);swap=-1;touched()}}>{t('Shuffle','Balasahin')}</button><button on:click={()=>{g.tools.order=[];swap=-1;touched()}}>{t('Roster order','Ayon sa listahan')}</button></div>
<p>{t('Select two seats to swap.','Pumili ng dalawang upuan para magpalit.')}</p>
<div class="note">{t('Front of room','Harapan ng silid')}</div>
<div class="scroll"><div class="seats" style:grid-template-columns={'repeat('+kit.columns+', minmax(76px,1fr))'}>{#each order as i,j}<button class:marked={swap===j} on:click={()=>{if(swap<0)swap=j;else{const next=order.slice();[next[swap],next[j]]=[next[j],next[swap]];g.tools.order=next;swap=-1;touched()}}}>{j+1} · {g.names[i]}</button>{/each}</div></div>
{:else if mode==='reading'}
<h2>{learner}</h2>
<div class="toolsgrid screen"><label>{t('Passage','Babasahin')}<input bind:value={title}/></label><label>{t('Date','Petsa')}<input type="date" bind:value={day}/></label>
<label>{t('Words attempted','Salitang binasa')}<input type="number" bind:value={words}/></label><label>{t('Errors','Mali')}<input type="number" bind:value={errors}/></label><label>{t('Seconds','Segundo')}<input type="number" bind:value={seconds}/></label></div>
<p>{metric?metric.wcpm+' '+t('correct words/min','tamang salita/min')+' · '+metric.accuracy+'%':t('Check time and counts.','Suriin ang oras at bilang.')}</p>
<button class="primary" disabled={!metric||!title.trim()||!day} on:click={async()=>{g.tools.readings=[...kit.readings,{id:id(),pupil,day,title,words,seconds,errors,...metric}];title='';touched();await persist()}}>{t('Record reading','Itala ang pagbasa')}</button>
{#each kit.readings.filter(x=>x.pupil===pupil).sort((a,b)=>b.day.localeCompare(a.day)) as r}
<div class="line"><b>{r.title} · {r.day}</b><span>{r.wcpm} WCPM · {r.accuracy}%</span><button on:click={()=>{if(confirm(t('Remove this reading?','Alisin ito?'))){g.tools.readings=kit.readings.filter(x=>x.id!==r.id);touched();persist()}}}>×</button></div>{/each}
{:else}
<div class="screen">
{#if mode==='calendar'}<Calendar bind:day notes={kit.notes} {t}/>{/if}
<label>{t('Date','Petsa')}<input type="date" bind:value={day}/></label>
{#if mode==='lesson'}
<div class="toolsgrid"><label>{t('Format','Uri')}<select bind:value={kind}><option>DLL</option><option>DLP</option></select></label><label>{t('Minutes','Minuto')}<input type="number" bind:value={minutes}/></label>
<label>{t('Topic','Paksa')}<input bind:value={theme}/></label><label>{t('Objective','Layunin')}<input bind:value={objective}/></label>
<label>{t('Linked assessment','Pagtataya')}<select bind:value={assignment}><option value="">—</option>{#each classQuizzes as v}<option value={v.id}>{v.name}</option>{/each}</select></label>
<label>{t('Learning material','Kagamitan')}<select bind:value={material}><option value="">—</option>{#each kit.notes.filter(n=>n.kind==='materials') as n}<option value={n.title}>{n.title}</option>{/each}</select></label></div>
<button class="soft" on:click={plan}>{t('Build editable draft','Bumuo ng draft')}</button>
{:else if mode==='parent'}
<label>{t('Attendance month','Buwan ng pagpasok')}<input type="month" bind:value={month}/></label>
<label>{t('Suggested next step','Susunod na hakbang')}<input bind:value={reason}/></label>
<button class="soft" on:click={letter}>{t('Prepare message','Gumawa ng mensahe')}</button><p>{t('Review before sharing. Nothing is sent automatically.','Suriin muna. Walang awtomatikong pagpapadala.')}</p>
{:else if mode==='certificate'}
<button class="soft" on:click={()=>{title=t('Certificate of Recognition','Sertipiko ng Pagkilala');body=learner+'\n'+g.name+' · '+(f.school||'')+'\n'+t('For outstanding effort in','Para sa ipinakitang pagsisikap sa')+' …';touched()}}>{t('Use learner details','Ilagay ang detalye ng mag-aaral')}</button>
{/if}
<label>{t('Title','Pamagat')}<input bind:value={title} maxlength="160" on:input={touched}/></label>
<label>{t('Content / notes','Nilalaman / tala')}<textarea rows="6" bind:value={body} on:input={touched} maxlength="12000"></textarea></label>
{#if ['materials','portfolio'].includes(mode)}
<label>{t('Resource or evidence link · HTTPS, optional','Link ng materyal o ebidensiya · HTTPS, opsyonal')}<input type="url" bind:value={link} on:input={touched}/></label>
<p>{t('Saved text is available offline. External links need internet.','Offline ang naka-save na teksto. Kailangan ng internet para sa mga link.')}</p>
{/if}
<div class="actions"><button class="primary" on:click={storeNote}>{editing?t('Update','Palitan'):t('Save entry','Itala')}</button><button on:click={()=>{reset();dirty=false}}>{t('New','Bago')}</button></div>
</div>
<div class:award={mode==='certificate'} class:print={mode!=='certificate'}>
<h1>{title}</h1><div class="pre">{body}</div><p>{day} · {f.adviser||''}</p><small>{t('Teacher draft','Draft ng guro')}</small>
</div>
<div class="screen"><h2>{t('Saved entries','Mga tala')}</h2>
<input aria-label={t('Search entries','Hanapin ang tala')} placeholder={t('Search','Hanapin')} bind:value={query}/>
{#each notes as n}<article><small>{n.date}</small><b>{n.title}</b>
{#if n.link&&n.link.startsWith('https://')}<a href={n.link} rel="noreferrer" target="_blank">{t('Open link','Buksan')}</a>{/if}
<div class="actions">
{#if mode==='calendar'}<button class="soft" on:click={()=>{g.tools.notes=kit.notes.map(x=>x.id===n.id?{...x,done:!x.done}:x);touched();persist()}}>{n.done?t('Reopen','Buksan muli'):t('Complete','Tapos')}</button>{/if}
<button on:click={()=>{edit(n);window.scrollTo(0,0)}}>{t('Open','Buksan')}</button>
<button on:click={()=>{edit(n);editing='';touched()}}>{t('Reuse','Gamitin muli')}</button>
<button class="danger" on:click={()=>{if(confirm(t('Delete this entry?','Burahin ang tala?'))){g.tools.notes=kit.notes.filter(x=>x.id!==n.id);if(editing===n.id)reset();touched();persist()}}}>{t('Delete','Burahin')}</button></div></article>{:else}<p>{t('No entries yet.','Wala pang tala.')}</p>{/each}</div>
{/if}
</fieldset></section>
<style>fieldset{min-width:0}.needs{background:#fff2db}.award{text-align:center;padding:32px;border:5px double #99783a;margin:24px 0}.pre{white-space:pre-wrap;overflow-wrap:anywhere}.seats{display:grid;gap:8px;margin-top:12px}.seats button{border:1px solid #a3bbab;overflow-wrap:anywhere}.marked{background:#e1f1ed}article a{display:block;text-decoration:underline}h2{margin:16px 0}@media print{.seats button{display:block!important}.seats{grid-template-columns:repeat(4,1fr)}.screen{display:none!important}}</style>
