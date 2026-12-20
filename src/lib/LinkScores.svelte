<script lang="ts">
 import {linkedBook,attachQuiz} from './teacher.js'
 import type {Group,Quiz} from './model'
 export let group:Group,quiz:Quiz,t:(a:string,b:string)=>string,save:(g:Group)=>Promise<boolean>
 let subject=1,period=1,category=0,slot=0,saving=false,failed=false
 $: link=linkedBook(group,quiz)
 $: split=group.tools?.books?.[subject+'-'+period]?.split
 async function connect(){
  if(saving)return
  saving=true
  try{failed=!await save(attachQuiz(group,quiz,subject,period,category,slot))}
  catch{failed=true}
  finally{saving=false}
 }
</script>
{#if link}
<p class="note" role="status">{t('Scores update automatically in the gradebook','Awtomatikong naitatala ang iskor')} · {group.forms?.['subject:'+link.split('-')[0]]||t('Subject ','Asignatura ')+link.split('-')[0]} · {t('Period ','Yugto ')+link.split('-')[1]}</p>
{:else}
<details><summary>{t('Link to gradebook','Ikonekta sa markahan')}</summary>
<p>{t('Include existing and future scores. Missing papers stay pending. Review your grading weights before reporting.','Isasama ang mga iskor ngayon at sa susunod. Mananatiling walang marka ang hindi pa nasusuri. Suriin ang timbang bago mag-ulat.')}</p>
<label>{t('Subject','Asignatura')}<select bind:value={subject}>{#each Array(20) as _,i}<option value={i+1}>{i+1} {group.forms?.['subject:'+(i+1)]||''}</option>{/each}</select></label>
<label>{t('Period','Yugto')}<select bind:value={period}>{#each Array(group.tools?.periods??3) as _,i}<option value={i+1}>{i+1}</option>{/each}</select></label>
<label>{t('Category','Uri')}<select bind:value={category}>{#each [t('Written work','Pasulat'),t('Performance','Pagganap'),t('Assessment','Pagtataya')] as label,i}<option value={i}>{label}</option>{/each}</select></label>
{#if split&&category===2}<label>Exam<select bind:value={slot}>{#each ['ST1','ST2','Term exam'] as label,i}<option value={i}>{label}</option>{/each}</select></label>{/if}
<button class="primary" disabled={saving} on:click={connect}>{t('Link scores','Ikonekta ang iskor')}</button>
{#if failed}<p role="alert">{t('Could not save. Check gradebook weights and local storage.','Hindi na-save. Suriin ang timbang at storage.')}</p>{/if}</details>
{/if}
