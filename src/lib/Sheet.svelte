<script lang="ts">
import {layout,bits,bx,stamp} from './grid.js'
import type {Quiz,Group} from './model'
export let q:Quiz,c:Group,t:(a:string,b:string)=>string
import qr from 'qrcode-generator'
import {token} from './teacher.js'
let learner=''
function encode(data:string){
 const image=qr(0,'M');image.addData(data);image.make()
 return image.createDataURL(5,20)
}

$: l=layout(q.key.length)
</script>
<div class="screen"><label>{t('Print for','I-print para sa')}<select bind:value={learner}><option value="">{t('Blank code','Isusulat ang code')}</option>{#each c.names as id}<option value={id}>{id}</option>{/each}</select></label>
<p>{t('A4 or Letter, portrait, 100% size. Turn off headers and footers. Keep all four squares visible.','A4 o Letter, patayo, 100% ang sukat. Alisin ang header at footer. Dapat kita ang apat na parisukat.')}</p></div>
<section class="paper">{#if learner}<img class="learnerqr" alt="QR" src={encode(token(q,c,c.names.indexOf(learner)))}/>{/if}<b>{q.name} · V{q.version||1} · {stamp(q)}</b>
<div>{c.name} · {q.key.length} {t('items','tanong')} · {t('Learner code','Code ng mag-aaral')} <b>{learner||'____________________'}</b></div>
<div>{t('Fill one circle completely per row. Erase cleanly. Keep the frame clean.','Itiman nang buo ang isang bilog bawat bilang. Burahing mabuti. Huwag sulatan ang frame.')}</div>
<svg class="formgrid" viewBox="-50 -50 1100 1350" xmlns="http://www.w3.org/2000/svg" aria-label={t('KlaseKo answer sheet A–D','Sagutang papel ng KlaseKo A–D')}>
<rect x="-50" y="-50" width="1100" height="1350" fill="white"/>
{#each [[0,0],[1000,0],[0,1250],[1000,1250]] as xy}<rect x={xy[0]-28} y={xy[1]-28} width="56" height="56"/>{/each}
{#each [...bits(stamp(q))] as v,i}{#if v==='1'}<rect x={bx(i)-9} y="14" width="18" height="23"/>{/if}{/each}
{#each Array(l.cols) as _,j}{#each [...'ABCD'] as v,k}<text x={l.x(j*l.rows,k)} y="85" font-size="29" text-anchor="middle">{v}</text>{/each}{/each}
{#each [...q.key] as _,i}<g><text x={l.x(i,0)-27} y={l.y(i)+8} font-size="24" text-anchor="end">{i+1}</text>{#each [0,1,2,3] as j}<circle cx={l.x(i,j)} cy={l.y(i)} r={l.r} fill="white" stroke="black" stroke-width="2.5"/>{/each}</g>{/each}
</svg></section>
<style>.learnerqr{display:block;width:26mm;height:26mm;float:right;image-rendering:pixelated}.formgrid{clear:both}.paper{color:black;font-size:14px;overflow-wrap:anywhere}.formgrid{display:block;width:100%;max-width:165mm;margin:auto;font-family:Arial,sans-serif}@media print{.paper{font-size:10pt;line-height:1.35;break-inside:avoid}.formgrid{width:146mm}}</style>
