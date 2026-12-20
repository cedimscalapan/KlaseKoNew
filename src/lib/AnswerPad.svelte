<script lang="ts">
 export let value:string,t:(a:string,b:string)=>string
 let editing=-1,history:string[]=[]
 $: clean=value.toUpperCase().replace(/\s/g,'')
 $: invalid=/[^A-D]/.test(clean)||clean.length>100
 function choose(k:string){
  history=[...history.slice(-99),value]
  value=editing<0?clean+k:clean.slice(0,editing)+k+clean.slice(editing+1)
  editing=-1
 }
</script>
<div class="answerEditor">
<div class="heading"><b aria-live="polite">{editing>=0?t('Change answer','Palitan ang sagot')+' '+(editing+1):clean.length>=100?t('Review answers','Suriin ang sagot'):t('Question','Tanong')+' '+(clean.length+1)}</b>
<small>{clean.length} / 100</small></div>
<div class="keypad">{#each ['A','B','C','D'] as k}
<button type="button" disabled={invalid||(editing<0&&clean.length>=100)} on:click={()=>choose(k)}>{k}</button>{/each}
<button type="button" disabled={!history.length&&editing<0} on:click={()=>{if(editing<0){value=history.at(-1)??'';history=history.slice(0,-1)}editing=-1}}>{editing>=0?t('Cancel','Huwag'):t('Undo','Bawi')}</button></div>
{#if clean&&!invalid}<small>{t('Tap a number to correct its answer.','Pumili ng bilang para itama ang sagot.')}</small>
<div class="answers">{#each [...clean] as k,i}<button type="button" aria-pressed={editing===i} on:click={()=>editing=editing===i?-1:i}><small>{i+1}</small>{k}</button>{/each}</div>{/if}
<label>{t('Type or paste answer key','I-type o i-paste ang susi')}
<input bind:value required placeholder="ABCDABCD" aria-invalid={invalid} on:input={()=>{editing=-1;history=[]}}/></label>
{#if invalid}<p role="alert">{t('Use only A to D, up to 100 answers.','A hanggang D lang, hanggang 100 sagot.')}</p>{/if}
</div>
