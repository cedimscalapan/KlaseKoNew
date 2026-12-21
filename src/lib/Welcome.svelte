<script lang="ts">
 import ArrowRight from 'lucide-svelte/icons/arrow-right'
 import ShieldCheck from 'lucide-svelte/icons/shield-check'
 export let t:(a:string,b:string)=>string,choose:(p:string)=>void
</script>
<section class="intro">
<div class="intro-art" aria-hidden="true"><div class="paper">
<div class="rules"></div>
{#each ['B','D','A','C'] as answer,i}<div class="bubbles"><b>{i+1}</b>{#each ['A','B','C','D'] as k}<span class:shade={k===answer}>{k}</span>{/each}</div>{/each}
<div class="mark"><img src="/kk-symbol.svg" width="28" height="28" alt=""/>4/4</div></div></div>
<div class="intro-copy">
<small>{t('For teachers','Para sa mga guro')}</small>
<h1>{t('Less paperwork. More teaching.','Bawas papeles. Mas maraming oras para magturo.')}</h1>
<p>{t('Check papers, track attendance and prepare reports, even offline after setup.','Mag-check ng papel, magtala ng pagpasok at gumawa ng ulat kahit offline pagkatapos ng setup.')}</p>
<p>{t('Use a personal device. Anyone using this browser can open your records.','Gumamit ng personal na device. Mabubuksan ng ibang gumagamit ng browser ang mga tala mo.')}</p>
<button class="primary" on:click={()=>choose('unlock')}>{t('Get started','Magsimula')}<ArrowRight/></button>
<button class="soft" on:click={()=>choose('home')}>{t('Try a sample class','Subukan ang halimbawang klase')}</button>
<button on:click={()=>choose('restore')}><ShieldCheck size={19}/>{t('Restore a backup','Ibalik ang backup')}</button>
</div></section>
