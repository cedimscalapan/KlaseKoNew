<script lang="ts">
export let day:string,notes:any[],t:(a:string,b:string)=>string
let month=day.slice(0,7)
$: first=new Date(month+'-01T12:00:00')
$: size=month?new Date(first.getFullYear(),first.getMonth()+1,0).getDate():0
</script>
<label>{t('Calendar month','Buwan')}<input type="month" value={month} on:change={e=>{if(e.currentTarget.value)month=e.currentTarget.value}}/></label>
{#if month}<div class="month">
{#each t('Su Mo Tu We Th Fr Sa','Li Lu Ma Mi Hu Bi Sa').split(' ') as d}<b>{d}</b>{/each}
{#each Array(first.getDay()) as _}<span></span>{/each}
{#each Array(size) as _,i}
{@const date=month+'-'+String(i+1).padStart(2,'0')}
{@const count=notes.filter(n=>n.kind==='calendar'&&n.date===date&&!n.done).length}
<button aria-label={date+' · '+count} class:active={day===date} class:due={count>0} on:click={()=>day=date}>{i+1}{#if count}<small>{count}</small>{/if}</button>
{/each}</div>{/if}
<style>.month{display:grid;grid-template-columns:repeat(7,1fr);text-align:center;gap:2px}.month button{min-width:0;padding:2px;gap:2px}.due{background:#f9eed7}.active{outline:2px solid #063f42}.month small{border-radius:10px;background:#063f42;color:white;font-size:10px;padding:0 3px}</style>
