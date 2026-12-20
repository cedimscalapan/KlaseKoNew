<script lang="ts">
import {onMount} from 'svelte'
import {counts} from './forms/register.js'
import type {Group,Quiz} from './model'
export let cloud:any,account:string,month:string,groups:Group[],quizzes:Quiz[],t:(a:string,b:string)=>string
let spaces:any[]=[],members:any[]=[],rows:any[]=[],school='',teacher='',label='',msg='',busy=false,owner='',selected:string[]=[]
$: mine=spaces.find(x=>x.owner===account)
$: chosen=groups.filter(g=>selected.includes(g.id))
$: people=chosen.flatMap(g=>g.names.map((_,i)=>counts(g.forms||{},i,month)))
$: summary={enrollments:people.length,papers:quizzes.filter(q=>chosen.some(g=>g.id===q.cid)).reduce((n,v)=>n+Object.keys(v.rows).length,0),present:people.reduce((n,p)=>n+p.present,0),absent:people.reduce((n,p)=>n+p.A,0)}
let loaded=''
async function refresh(){
 const res=await Promise.all([cloud.from('tsekna_schools').select('*'),cloud.from('tsekna_members').select('*'),cloud.from('tsekna_totals').select('*').eq('month',month)])
 if(res.some(r=>r.error))throw Error()
 spaces=res[0].data;members=res[1].data;rows=res[2].data;loaded=month
}
async function request(op?:()=>any){
 if(busy)return
 busy=true;msg=''
 try{
 if(op){const r=await op();if(r.error)throw Error()}
 await refresh();if(op)msg=t('Saved to school dashboard.','Nai-save sa dashboard.')
 }catch{msg=t('Check your connection, membership and account ID. Sign in again if necessary.','Suriin ang koneksyon, membership at account ID. Mag-sign in muli kung kailangan.')}finally{busy=false}
}
onMount(()=>{request()})
</script>
<section>
<h2>{t('Shared school totals','Mga ibinahaging bilang')}</h2>
<label class="screen">{t('Your account ID · share only with your school lead','Account ID · ibigay lang sa namamahala')}<input readonly value={account}/></label>
<p>{t('Only totals explicitly submitted by members are included. School names are self-declared. Verify the owner ID.','Tanging ipinadalang bilang ang kasama. Suriin ang ID ng may-ari ng grupo.')}</p>
<button disabled={busy} class="soft" on:click={()=>request()}>{t('Refresh','I-update')} · {month}</button>
{#if msg}<p role="status">{msg}</p>{/if}
{#if mine}
<h2>{mine.title}</h2>
<details class="screen"><summary>{t('Manage members','Mga miyembro')}</summary>
<label>{t('Teacher account ID','ID ng guro')}<input bind:value={teacher}/></label>
<label>{t('Member label','Tawag sa miyembro')}<input bind:value={label} maxlength="80"/></label>
<button disabled={busy||!label.trim()||!teacher.trim()} on:click={()=>request(()=>cloud.from('tsekna_members').insert({teacher:teacher.trim(),owner:account,label}))}>{t('Add teacher','Idagdag ang guro')}</button>
{#each members.filter(x=>x.owner===account) as member}
<div class="line"><b>{member.label}</b><button class="danger" on:click={()=>{if(confirm(t('Remove member and all shared totals?','Alisin ang miyembro at mga ibinahaging bilang?')))request(()=>cloud.from('tsekna_members').delete().eq('owner',account).eq('teacher',member.teacher))}}>{t('Remove','Alisin')}</button></div>{/each}</details>
{#if loaded===month}
{@const list=rows.filter(x=>x.owner===account&&x.month===month)}
<div class="scroll"><table><thead><tr><th>{t('Member','Miyembro')}</th><th>{t('Enrolled','Lahok')}</th><th>{t('Papers','Papel')}</th><th>P</th><th>A</th></tr></thead>
<tbody>{#each list as x}<tr><td>{members.find(m=>m.teacher===x.teacher&&m.owner===account)?.label}</td><td>{x.enrollments}</td><td>{x.papers}</td><td>{x.present}</td><td>{x.absent}</td></tr>{/each}
<tr><th>{t('Total','Kabuuan')}</th>{#each ['enrollments','papers','present','absent'] as k}<td>{list.reduce((a,x)=>a+x[k],0)}</td>{/each}</tr></tbody></table></div>
{:else}<p>{t('Refresh for this month.','I-update para sa buwang ito.')}</p>{/if}
{:else}
<details class="screen"><summary>{t('Create my own group','Bumuo ng grupo')}</summary><input placeholder={t('Group name','Pangalan')} bind:value={school} maxlength="90"/><button disabled={busy||!school.trim()} on:click={()=>request(()=>cloud.from('tsekna_schools').insert({owner:account,title:school}))}>{t('Create','Gumawa')}</button></details>
{/if}
{#if members.some(x=>x.teacher===account)}
<details class="screen"><summary>{t('Share a monthly snapshot','Ibahagi ang buod')}</summary>
<label>{t('Recipient','Tatanggap')}<select bind:value={owner}><option value="">—</option>{#each members.filter(m=>m.teacher===account) as m}<option value={m.owner}>{spaces.find(x=>x.owner===m.owner)?.title} · {m.owner}</option>{/each}</select></label>
{#each groups as g}<label class="pick"><input type="checkbox" value={g.id} bind:group={selected}/>{g.name}</label>{/each}
<p>{month} · {summary.enrollments} {t('enrollments','lahok')} · {summary.papers} {t('all-time checked papers','lahat ng na-check')} · P {summary.present} / A {summary.absent}</p>
<button disabled={!owner||!chosen.length||busy||!month} on:click={()=>{if(confirm(t('Send these totals to the selected group and replace your previous snapshot for this month?','Ipadala ang mga bilang at palitan ang lumang buod sa grupo para sa buwang ito?')))request(()=>cloud.from('tsekna_totals').upsert({owner,teacher:account,month,...summary}))}}>{t('Submit totals','Ibahagi')}</button></details>
{/if}
</section>
<style>.pick{display:flex;align-items:center}.pick input{width:20px}h2{margin:15px 0}</style>
