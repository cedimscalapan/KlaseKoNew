<script lang="ts">
import {onDestroy,onMount} from 'svelte'
export let t:(a:string,b:string)=>string, capture:(file:File)=>Promise<boolean>,paused:boolean
export let auto=false
onMount(()=>{if(auto)start()})
let rear=true,automatic=true
let active=false,video:HTMLVideoElement,stream:MediaStream|undefined,problem='',timer:any,session=0,processing=false
function stop(){auto=false;active=false;session++;clearTimeout(timer);stream?.getTracks().forEach(v=>v.stop());stream=undefined}
async function start(){
 stop();problem=''
 const n=session
 try{
 const camera=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:rear?'environment':'user'},width:{ideal:1920},height:{ideal:1080}},audio:false})
 if(session!==n){camera.getTracks().forEach(v=>v.stop());return}
 stream=camera;video.srcObject=stream;await video.play();active=auto=true;loop(n)
 }catch{stop();problem=t('Camera unavailable. Use a photo or manual entry.','Walang camera. Gumamit ng larawan o mag-type.')}
}
async function loop(n:number,manual=false){
 if(session!==n)return
 if((automatic||manual)&&!paused&&!processing&&video.videoWidth){
 processing=true
 try{
 const c=document.createElement('canvas'),w=video.videoWidth,h=video.videoHeight
 const crop=Math.min(w,Math.round(h*.79));c.width=crop;c.height=h
 c.getContext('2d')!.drawImage(video,(w-crop)/2,0,crop,h,0,0,crop,h)
 const b=await new Promise<Blob|null>(ok=>c.toBlob(ok,'image/jpeg',.94))
 if(b&&session===n&&!paused)await capture(new File([b],'frame.jpg',{type:'image/jpeg'}))
 }finally{processing=false}
 }
 if(n===session&&automatic)timer=setTimeout(()=>loop(n),950)
}
onDestroy(stop)
</script>
<svelte:window on:pagehide={stop}/>
<div class="screen">
<button class="primary" on:click={()=>active?stop():start()}>{active?t('Stop camera','Itigil ang camera'):t('Live scan','Live na scan')}</button>
<div class:guide={active&&!paused}><video class:shown={active&&!paused} bind:this={video} playsinline muted aria-label={t('Camera preview','Tanaw ng camera')}></video></div>
{#if active}<div class="actions">
<button class="soft" on:click={()=>{rear=!rear;start()}}>{t('Switch camera','Palit camera')}</button>
<button class="soft" aria-pressed={automatic} on:click={()=>{automatic=!automatic;clearTimeout(timer);if(automatic&&!processing)loop(session)}}>{automatic?t('Pause automatic capture','I-pause ang pagkuha'):t('Resume automatic capture','Ituloy ang pagkuha')}</button>
{#if !automatic}<button class="primary" disabled={processing||paused} on:click={()=>loop(session,true)}>{t('Capture','Kunan')}</button>{/if}</div>{/if}
{#if active}<small role="status">{paused?t('Review before continuing.','Suriin bago magpatuloy.'):!automatic?t('Keep the full sheet in view and tap Capture.','Igitna ang papel at pindutin ang Kunan.'):t('Center the whole upright page. Automatic capture every second.','Igitna ang buong pahina. Awtomatikong kukuha bawat segundo.')}</small>{/if}
{#if problem}<p role="alert">{problem}</p>{/if}
</div>
<style>.guide{position:relative;width:min(100%,330px);margin:auto}.guide:after{content:"";position:absolute;inset:4%;border:2px dashed white;box-shadow:0 0 0 1px #063f42;pointer-events:none}video{display:none}.shown{display:block;width:min(100%,330px);aspect-ratio:.79;object-fit:cover;margin:10px auto;border:4px solid #063f42;border-radius:12px}</style>
