<script lang="ts">
 import {rosterCodes} from './exam'
 export let list:string,t:(a:string,b:string)=>string
 let rows:string[]=[],pending=false,problem=false,header=false
 $: preview=rosterCodes(rows.slice(header?1:0).join('\n'))
 $: typed=rosterCodes(list)
 async function read(file:File){
  problem=false;pending=true;rows=[];header=false
  try{
   if(file.size>3000000)throw Error()
   const lines=/\.xlsx$/i.test(file.name)?await excel(file):(await file.text()).split(/\r?\n/)
   if(!lines.some(x=>x.trim())||lines.length>3000)throw Error()
   header=/^(code|learner code|student code|lrn|id|name)$/i.test(lines[0].trim())
   rows=lines
  }catch{problem=true}
  finally{pending=false}
 }
 async function excel(file:File){
  const {default:Zip}=await import('jszip')
  const zip=await Zip.loadAsync(await file.arrayBuffer())
  async function load(path:string){
   const item=zip.file(path)
   if(!item||(item as any)._data?.uncompressedSize>5000000)throw Error()
   const source=await item.async('string')
   if(source.includes('<!DOCTYPE'))throw Error()
   const doc=new DOMParser().parseFromString(source,'application/xml')
   if(doc.querySelector('parsererror'))throw Error()
   return doc
  }
  const doc=await load('xl/worksheets/sheet1.xml')
  const shared=zip.file('xl/sharedStrings.xml')?Array.from((await load('xl/sharedStrings.xml')).querySelectorAll('si'),s=>s.textContent||''):[]
  const result:string[]=[]
  for(const cell of doc.querySelectorAll('sheetData c')){
   if(cell.querySelector('f'))throw Error()
   const type=cell.getAttribute('t')
   const raw=cell.querySelector('v')?.textContent||''
   const code=type==='s'?shared[Number(raw)]:type==='inlineStr'?cell.querySelector('is')?.textContent:raw
   if(code==null||/[\r\n]/.test(code))throw Error()
   if(!code.trim())continue
   if(!/^A\d+$/.test(cell.getAttribute('r')||'')||type==='e'||type==='b')throw Error()
   result.push(code.trim())
  }
  return result
 }
 function use(){
  if(list.trim()&&!confirm(t('Replace the list in this draft?','Palitan ang listahan sa draft?')))return
  list=preview.codes.join('\n');rows=[]
 }
</script>
<label>{t('Upload a class list','Mag-upload ng listahan')}
<input disabled={pending} type="file" accept=".xlsx,.csv,.txt" on:change={e=>{const f=e.currentTarget.files?.[0];e.currentTarget.value='';if(f)read(f)}}/></label>
<small>{t('One column of codes in Excel (A, sheet1), CSV or TXT. Use text cells to keep leading zeros.','Isang column ng code sa Excel (A, sheet1), CSV o TXT. Gamitin ang text format para manatili ang mga zero sa unahan.')}</small>
{#if pending}<p role="status">{t('Reading list…','Binabasa ang listahan…')}</p>
{:else if problem}<p role="alert">{t('Cannot read this list. Paste one column of codes without formulas. Your draft is unchanged.','I-paste ang isang column ng code na walang formula. Hindi nabago ang draft.')}</p>
{:else if rows.length}<section>
<label><input type="checkbox" bind:checked={header}/> {t('Skip the heading','Laktawan ang pamagat')}</label>
{#if preview.error}<p role="alert">{preview.error==='duplicate'?t('Duplicate code','Dobleng code'):t('Invalid code','Maling code')} · {t('Row','Hilera')} {preview.line+Number(header)}</p>
{:else}<b>{preview.codes.length} {t('learners','mag-aaral')}</b><p>{preview.codes.slice(0,5).join(' · ')}{preview.codes.length>5?'…':''}</p>
<button type="button" class="soft" disabled={!preview.codes.length} on:click={use}>{t('Use this list','Gamitin ang listahan')}</button>{/if}
<button type="button" on:click={()=>rows=[]}>{t('Cancel','Kanselahin')}</button></section>
{:else if list.trim()}<p role="status">{typed.error?(typed.error==='duplicate'?t('Duplicate code','Dobleng code'):t('Invalid code','Maling code'))+' · '+t('Line ','Linya ')+typed.line:typed.codes.length+' '+t('learners','mag-aaral')}</p>{/if}
