<script lang="ts">
 import {onMount} from 'svelte'
 export let t:(a:string,b:string)=>string
 let kept=false,asked=false,available=false
 onMount(()=>{
  available=!!navigator.storage?.persist
  navigator.storage?.persisted?.().then(v=>kept=v).catch(()=>{})
 })
 async function request(){
  try{kept=await navigator.storage.persist()}catch{kept=false}
  asked=true
 }
</script>
{#if available}
<div class="note" role="status">
{#if kept}{t('Persistent storage enabled. Keep a separate backup.','Naka-on ang persistent storage. Magtabi pa rin ng backup.')}
{:else if asked}{t('Storage protection unavailable. Download a backup regularly.','Hindi available ang proteksyon. Regular na mag-backup.')}
{:else}<button class="soft" on:click={request}>{t('Ask browser to keep local data','Hilinging panatilihin ang lokal na datos')}</button>{/if}
</div>
{/if}
