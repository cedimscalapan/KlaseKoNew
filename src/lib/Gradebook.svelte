<script lang="ts">
import {convert,presets,letter} from './klase.js'
let slot=0
import {blankBook,grade,validBook} from './teacher.js'
import type {Group,Quiz} from './model'
import {workbook} from './excel.js'
import {download} from './model'
export let group:Group, quizzes:Quiz[], t:(a:string,b:string)=>string, dirty=false
let sub=1,period=1,category=0,maximum=10,label='',quiz='',message='',tab='summary'
let books=group.tools.books
$: f=group.forms!
$: book=books[sub+'-'+period]??blankBook()
$: categories=[t('Written work','Pasulat'),t('Performance','Pagganap'),t('Assessment','Pagtataya')]
$: scores=group.names.map((_,i)=>grade(book,quizzes,i))
$: valid=validBook(book)
function changed(){
 books[sub+'-'+period]=book;group.tools.books=books;dirty=true;message=''
}
function pastePoints(event:ClipboardEvent,entry:any,first:number){
 const data=event.clipboardData?.getData('text/plain')?.replace(/\r/g,'').replace(/\n$/,'')
 if(!data||!/[\n\t]/.test(data))return
 event.preventDefault()
 const lines=data.split('\n').map(v=>v.trim())
 if(data.includes('\t')||first+lines.length>group.names.length||lines.some(v=>v!==''&&(!/^\d+(?:\.\d+)?$/.test(v)||Number(v)>entry.max))){
 message=t('Paste one column of scores within the maximum. No scores changed.','Isang column lang ng wastong iskor. Walang nabago.');return
 }
 if(!confirm(t('Apply these rows? Blank cells keep previous scores. ','Ilapat ang mga hilera? Hindi papalitan ng blangko ang iskor. ')+lines.length))return
 const scores={...entry.scores}
 lines.forEach((v,i)=>{if(v!=='')scores[first+i]=+v})
 entry.scores=scores
 book.entries=[...book.entries];changed()
 message=t('Scores added. Review and save changes.','Naidagdag ang mga iskor. Suriin at i-save.')
}
function add(){
 const q=quizzes.find(x=>x.id===quiz)
 if(q&&Object.values(books).some((b:any)=>b.entries.some(e=>e.quiz===q.id))){message=t('Already linked in this class.','Naka-link na sa klase.');return}
 if(!q&&(!label.trim()||!(maximum>0))){message=t('Enter an activity and maximum points.','Ilagay ang gawain at pinakamataas na puntos.');return}
 book.entries=[...book.entries,{title:q?.name||label,group:category,slot,max:q?.key.length||maximum,quiz,scores:{}}]
 label='';quiz='';changed();tab='input'
}
function apply(final:boolean){
 if(!valid||!f['subject:'+sub]?.trim()){message=t('Check the weights, scores and subject.','Suriin ang timbang, puntos at asignatura.');return}
 const prefix=final?'final:':'term:'+period+':'
 const values=group.names.map((_,i)=>final?overall(f,i,sub,group.tools.periods):convert(scores[i].value,book.scale))
 if(!values.some(v=>v!=null)){message=t('Missing grades. Complete all required components or periods.','Kulang ang marka. Kumpletuhin ang mga bahagi o yugto.');return}
 if(!confirm(t('Reviewed? Copy complete grades only and replace corresponding draft grades?','Nasuri na? Palitan ang katapat na marka gamit ang kumpletong marka?')))return
 values.forEach((v,i)=>{if(v!=null)group.forms![prefix+sub+':'+i]=String(v)})
 dirty=true;message=t('Draft updated. Save changes.','Na-update ang draft. I-save.')
}
function overall(form:Record<string,string>,i:number,s:number,n:number){
 const grades=Array.from({length:n},(_,j)=>form['term:'+(j+1)+':'+s+':'+i])
 return grades.every(v=>v!==''&&v!=null&&Number.isFinite(+v))?+(grades.reduce((a,b)=>a+Number(b),0)/n).toFixed(2):null
}
function excel(){
 const rows=[[group.name,f['subject:'+sub]||sub,period],['Code',...categories,'Weighted %','Converted','Period draft','Final draft'],...group.names.map((x,i)=>[x,...scores[i].parts.map(p=>p.pct==null?'':+p.pct.toFixed(2)),scores[i].value??'',convert(scores[i].value,book.scale)??'',f['term:'+period+':'+sub+':'+i]||'',f['final:'+sub+':'+i]||''])]
 download('KlaseKo-Gradebook.xlsx',workbook(rows))
}
</script>
<p>{t('Draft grades only. Check the scale with your school. Missing scores stay pending.','Draft lang. Ipa-verify ang iskala sa paaralan. Hinihintay ang kulang na iskor.')}</p>
<div class="toolsgrid">
<label>{t('Subject slot','Asignatura')}<select bind:value={sub}>{#each Array(20) as _,i}<option value={i+1}>{i+1} {f['subject:'+(i+1)]||''}</option>{/each}</select></label>
<label>{t('Subject name','Pangalan ng asignatura')}<input maxlength="100" value={f['subject:'+sub]||''} on:input={e=>{group.forms!['subject:'+sub]=e.currentTarget.value;dirty=true}}/></label>
<label>{t('Periods per year','Yugto bawat taon')}<select bind:value={group.tools.periods} on:change={()=>{period=1;dirty=true}}>{#each [1,2,3,4] as n}<option value={n}>{n}</option>{/each}</select></label>
<label>{t('Period','Yugto')}<select bind:value={period}>{#each Array(group.tools.periods) as _,i}<option value={i+1}>{i+1}</option>{/each}</select></label>
</div>
<div class="toolsgrid">
<label>{t('Apply a preset','Pumili ng timbang')}<select on:change={e=>{const p=presets[+e.currentTarget.value];if(p){book={...book,weights:[...p.weights],scale:p.scale,split:p.split};changed()}e.currentTarget.value='-1'}}>
<option value="-1">KlaseKo • {t('Choose','Pumili')}</option>{#each presets as p,i}<option value={i}>{p.name}</option>{/each}</select></label>
<label>{t('Grade scale','Iskala')}<select value={book.scale||'raw'} on:change={e=>{book.scale=e.currentTarget.value;changed()}}><option value="raw">Raw %</option><option value="table2026">2026 • KlaseKo draft</option><option value="do8">2015</option><option value="none">Minimum 60</option></select></label>
<label><input type="checkbox" bind:checked={book.split} on:change={changed}/> ST1 30% · ST2 30% · Exam 40%</label></div>
{#if book.split}<p>{t('Unassigned exams count as ST1. Review each activity.','Sa ST1 mapupunta ang walang kategorya. Suriin ang mga gawain.')}</p>{/if}
<h2>{t('Weights','Timbang')} · {book.weights.reduce((a,b)=>a+(b||0),0)}%</h2>
<div class="toolsgrid">{#each categories as cat,i}<label>{cat} %<input type="number" min="0" max="100" bind:value={book.weights[i]} on:change={changed}/></label>{/each}</div>
{#if !valid}<p role="alert" class="warn">{t('Use 100% total and valid scores.','Dapat 100% ang kabuuan at wasto ang iskor.')}</p>{/if}
<div class="toolsgrid screen">
<label>{t('Source','Pinagmulan')}<select bind:value={quiz}><option value="">{t('Manual activity','Manu-manong gawain')}</option>{#each quizzes as v}<option value={v.id}>{v.name}</option>{/each}</select></label>
<label>{t('Category','Kategorya')}<select bind:value={category}>{#each categories as c,i}<option value={i}>{c}</option>{/each}</select></label>
{#if category===2&&book.split}<label>Exam<select bind:value={slot}>{#each ['ST1','ST2','Term exam'] as title,k}<option value={k}>{title}</option>{/each}</select></label>{/if}
{#if !quiz}<label>{t('Activity','Gawain')}<input bind:value={label} maxlength="100"/></label><label>{t('Maximum','Pinakamataas')}<input type="number" min="1" bind:value={maximum}/></label>{/if}
</div>
<div class="actions"><button class="soft" on:click={add}>+ {t('Add activity','Gawain')}</button>
<button on:click={()=>tab=tab==='input'?'summary':'input'}>{tab==='input'?t('View grades','Tingnan ang marka'):t('Enter points','Ilagay ang puntos')}</button><button disabled={!valid} on:click={excel}>Excel</button></div>
{#if message}<p role="status">{message}</p>{/if}
<details><summary>{t('Missing work','Kulang na gawain')}</summary>
{#each book.entries as e}
{@const linked=quizzes.find(x=>x.id===e.quiz)}
{@const missing=group.names.filter((_,i)=>e.quiz?!linked?.rows[i]:e.scores[i]==null||e.scores[i]==='')}
<p><b>{e.title} ({missing.length})</b> {missing.join(', ')||'✓'}</p>
{:else}<p>{t('No activities yet','Wala pang gawain')}</p>{/each}</details>
{#if tab==='input'}
<p>{t('Paste one column from Excel into the first matching learner. Check the order first.','I-paste ang isang column sa unang katugmang mag-aaral. Suriin muna ang pagkakasunod.')}</p>
{#each book.entries as e,j}{@const linked=quizzes.find(x=>x.id===e.quiz)}
<details open={j===book.entries.length-1}><summary>{e.title} · {categories[e.group]} / {e.max}</summary>
{#if e.group===2&&book.split}<select aria-label="Exam" value={e.slot??0} on:change={event=>{e.slot=+event.currentTarget.value;changed()}}>{#each ['ST1','ST2','Term exam'] as title,k}<option value={k}>{title}</option>{/each}</select>{/if}

{#each group.names as code,i}
<div class="line"><span>{code}</span>
{#if e.quiz}<b>{linked?.rows[i]?[...linked.key].filter((k,n)=>linked.rows[i][n]===k).length:'—'} / {e.max}</b>
{:else}<input on:paste={event=>pastePoints(event,e,i)} aria-label={code} inputmode="decimal" type="number" min="0" max={e.max} step="any" bind:value={e.scores[i]} on:change={changed}/>{/if}</div>{/each}
<button class="danger" on:click={()=>{if(confirm(t('Remove activity and points?','Alisin ang gawain at puntos?'))){book.entries.splice(j,1);changed()}}}>{t('Remove','Alisin')}</button></details>
{/each}
{:else}
<div class="scroll"><table><thead><tr><th>Code</th>{#each categories as cat}<th>{cat}</th>{/each}<th>%</th><th>Grade</th><th>Gr. 1</th><th>{t('Year average','Taunan')}</th></tr></thead><tbody>
{#each group.names as code,i}<tr><td>{code}</td>{#each scores[i].parts as p}<td>{p.pct==null?'—':p.pct.toFixed(1)}</td>{/each}<td>{valid?scores[i].value??'—':'—'}</td><td>{valid?convert(scores[i].value,book.scale)??'-':'-'}</td><td>{valid?letter(convert(scores[i].value,book.scale)):''}</td><td>{overall(f,i,sub,group.tools.periods)??'—'}</td></tr>{/each}</tbody></table></div>
<div class="actions"><button class="soft" on:click={()=>apply(false)}>{t('Review → SF9 period','Suriin → SF9 yugto')}</button><button class="soft" on:click={()=>apply(true)}>{t('Year average → SF9/10','Taunan → SF9/10')}</button></div>
{/if}
<style>.line input{width:98px}h2{margin:18px 0}th{min-width:85px}</style>
