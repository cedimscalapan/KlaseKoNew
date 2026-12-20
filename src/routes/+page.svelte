<script lang="ts">
import {createClient} from '@supabase/supabase-js'
import RosterUpload from '$lib/RosterUpload.svelte'
import Welcome from '$lib/Welcome.svelte'
import AnswerPad from '$lib/AnswerPad.svelte'

let size='standard',contrast=false,teacher='',school='',year='',greeting='',classSearch=''
function enter(p:string){pref('seen','1');go(p)}
function appearance(){
 document.documentElement.dataset.size=size
 document.documentElement.classList.toggle('contrast',contrast)
 pref('size',size);pref('contrast',String(contrast))
}
function sayHello(){
 const h=new Date().getHours()
 greeting=h<12?'morning':h<18?'afternoon':'evening'
}
onMount(()=>{
 try{size=localStorage.getItem('tk.size')||'standard';contrast=localStorage.getItem('tk.contrast')==='true'}catch{}
 appearance();sayHello()
})
$: displayName=demo?'':activeClass?.forms?.adviser||d.classes.find(g=>g.forms?.adviser)?.forms?.adviser||''
import LinkScores from '$lib/LinkScores.svelte'
import {linkedBook} from '$lib/teacher.js'
import StorageStatus from '$lib/StorageStatus.svelte'
let today=localDay(),reportClass=''
$: activeClass=c??d.classes[0]
$: unmarked=activeClass?.names.filter((_,i)=>!activeClass.forms?.['att:'+today+':'+i]).length??0
$: reportGroup=d.classes.find(g=>g.id===reportClass)??activeClass
onMount(()=>{
 const refresh=()=>today=localDay()
 const timer=setInterval(refresh,60000)
 window.addEventListener('focus',refresh)
 return ()=>{clearInterval(timer);window.removeEventListener('focus',refresh)}
})
import {forms as registry,officialSources} from '$lib/forms/register.js'
import Forms from '$lib/forms/Forms.svelte'
import Sheet from '$lib/Sheet.svelte'
import {stamp} from '$lib/grid.js'
import {onMount,tick} from 'svelte'
import LayoutDashboard from 'lucide-svelte/icons/layout-dashboard'
import BookOpen from 'lucide-svelte/icons/book-open'
import Files from 'lucide-svelte/icons/files'
import ChartNoAxesColumn from 'lucide-svelte/icons/chart-no-axes-column'
import Settings2 from 'lucide-svelte/icons/settings-2'
import ArrowRight from 'lucide-svelte/icons/arrow-right'
import ChevronRight from 'lucide-svelte/icons/chevron-right'
import ArrowLeft from 'lucide-svelte/icons/arrow-left'
import Plus from 'lucide-svelte/icons/plus'
import ScanLine from 'lucide-svelte/icons/scan-line'
import Check from 'lucide-svelte/icons/check'
import LockKeyhole from 'lucide-svelte/icons/lock-keyhole'
import Download from 'lucide-svelte/icons/download'
import Printer from 'lucide-svelte/icons/printer'
import Trash2 from 'lucide-svelte/icons/trash-2'
import FileSpreadsheet from 'lucide-svelte/icons/file-spreadsheet'
import UsersRound from 'lucide-svelte/icons/users-round'
import ShieldCheck from 'lucide-svelte/icons/shield-check'
import GraduationCap from 'lucide-svelte/icons/graduation-cap'
import X from 'lucide-svelte/icons/x'
import ClipboardCheck from 'lucide-svelte/icons/clipboard-check'
import Pencil from 'lucide-svelte/icons/pencil'
import Globe2 from 'lucide-svelte/icons/earth'
import {stats,openDB,transact,b64,rand,derive,seal,unseal} from '$lib/engine.js'
import {workbook} from '$lib/excel.js'
import {scan} from '$lib/photo'
import {blank,samples,tags,validate,download,type Store,type Quiz,type Group} from '$lib/model'
import '../style.css'
import '../theme.css'
import {good,rosterCodes,mapItems} from '$lib/exam'
import type {Item} from '$lib/model'
let individual=-1
let items:Item[]=[],version=1,bankQuery='',questionMode=false
let flags:string[]=[],verified=false,queue:File[]=[],rawScan='',focusItem=0,missingOnly=false
const emptyItem=():Item=>({text:'',choices:['','','',''],skill:'',key:'A'})
$: bank=[...new Map(d.quizzes.flatMap(v=>v.items??[]).filter(i=>(i.skill+' '+i.text).toLowerCase().includes(bankQuery.toLowerCase())).map(i=>[JSON.stringify(i),i])).values()]
function addItem(it:Item){
 if(items.length>=100)return
 items=[...items,structuredClone(it)]
}
function startQuestions(){
 const k=quizkey.toUpperCase().replace(/\s/g,'')
 if(k&&!/^[A-D]{1,100}$/.test(k)){error=t('Correct the key first.','Ayusin muna ang answer key.');return}
 try{
 const skills=tags(mapping,k.length)
 if(!items.length)items=k?[...k].map((key,i)=>({...emptyItem(),key,skill:skills[i]})):[emptyItem()]
 questionMode=true;error=''
 }catch{error=t('Check skill ranges.','Suriin ang mga bilang ng kasanayan.')}
}
async function importQuiz(f:File){
 try{
 if(f.size>2000000)throw Error()
 const v=JSON.parse(await f.text())
 if(typeof v.name!=='string'||typeof v.key!=='string'||!/^[A-D]{1,100}$/.test(v.key)||!Array.isArray(v.tags)||v.tags.length!==v.key.length||v.tags.some(x=>typeof x!=='string'||/[:\n\r]/.test(x))||!Number.isInteger(v.target)||v.target<1||v.target>100||!Array.isArray(v.items)||v.items.length&&(v.items.length!==v.key.length||v.items.some((x,i)=>!good(x)||x.key!==v.key[i]||x.skill!==v.tags[i])))throw Error()
 name=v.name;target=v.target;items=v.items;questionMode=!!items.length;quizkey=v.key;mapping=mapItems(v.tags.map(skill=>({skill})));error=''
 }catch{error=t('Invalid KlaseKo quiz file. Original draft unchanged.','Hindi wastong quiz file. Hindi nabago ang draft.')}
}
function exportQuiz(v:Quiz){
 const {name,key,target,tags,items=[]}=v
 download('KlaseKo-exam-v'+(v.version||1)+'.json',JSON.stringify({name,key,target,tags,items},null,2))
}
function nextImage(){
 const f=queue[0]
 if(f){queue=queue.slice(1);return read(f)}
}
function editMark(i:number,k:string){
 answer=answer.slice(0,i)+k+answer.slice(i+1);verified=false
 const next=answer.indexOf('?');if(next>=0)focusItem=next
}
function reason(s:string){
 return ({blank:t('Blank','Blangko'),multiple:t('Multiple','Doble'),uncertain:t('Faint / uncertain','Malabo'),light:t('Lighting','Ilaw')})[s]||''
}


$: draftKey=questionMode?items.map(x=>x.key).join(''):quizkey.replace(/\s/g,'')
function blueprint(k:string,m:string,it:Item[],mode:boolean){
 try{const a=mode?it.map(i=>i.skill||'—'):tags(m,k.length)
 return [...new Set(a)].map(tag=>{const n=a.filter(x=>x===tag).length;return tag+' · '+n+' / '+k.length+' ('+(100*n/k.length).toFixed(1)+'%)'})}catch{return ['⚠ '+m]}
}
import School from '$lib/School.svelte'
import Workspace from '$lib/Workspace.svelte'
import Live from '$lib/Live.svelte'
import {token,recognize,parseExam,tasks,localDay} from '$lib/teacher.js'
import {counts} from '$lib/forms/register.js'
let activeTool='',schoolYear='',newClass='',sourceText='',importing=false,qrStatus='',liveActive=false,scanMsg='',initialForm='',schoolMonth=localDay().slice(0,7),yearFilter='',currentCamera=''

let savedDraft:any=null,revision=0,saveState='',draftTimer:any
function draftId(){return 'tk.quiz.'+pack.salt}
function clearDraft(){revision++;clearTimeout(draftTimer);savedDraft=null;saveState='';try{localStorage.removeItem(draftId())}catch{}}
async function readDraft(){
 const currentKey=key
 try{
 const value=JSON.parse(localStorage.getItem(draftId())||'null')
 if(!value)return
 const bytes=(str:string)=>Uint8Array.from(atob(str),c=>c.charCodeAt(0))
 const raw=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes(value.iv)},currentKey,bytes(value.body))
 const data=JSON.parse(new TextDecoder().decode(raw))
 if(key===currentKey&&data.type==='new-quiz'&&d.classes.some(g=>g.id===data.cid))savedDraft=data
 }catch{if(key===currentKey)error=t('Cannot read quiz draft.','Hindi mabasa ang draft.')}
}
function scheduleDraft(data:any){
 clearTimeout(draftTimer)
 const rev=++revision,storage=draftId(),cryptoKey=key,salt=pack.salt
 saveState='saving'
 draftTimer=setTimeout(async()=>{
 try{const v=await seal(data,cryptoKey,salt)
 if(rev!==revision||cryptoKey!==key)return
 localStorage.setItem(storage,JSON.stringify(v));savedDraft=data;saveState='saved'
 }catch{if(rev===revision)saveState='failed'}
 },220)
}
$: if(page==='quiz'&&!demo&&!edit&&!parent&&version===1&&(name||quizkey||items.length||mapping||sourceText)){
 scheduleDraft({type:'new-quiz',cid,name,quizkey,items:structuredClone(items),target,mapping,sourceText,questionMode,advanced})
}
function resume(){
 const data=savedDraft
 if(!data)return
 quiz(data.cid,undefined,false,true)
 name=data.name;quizkey=data.quizkey;items=structuredClone(data.items);target=data.target;mapping=data.mapping;sourceText=data.sourceText;questionMode=data.questionMode;advanced=data.advanced
}
let pins:string[]=[],hits:Record<string,number>={},profile=false,advanced=false,backupDue=true,updateReady=false,waiting:ServiceWorker|null=null
let undoQuiz:Quiz|undefined
function pref(k:string,v:string){try{localStorage.setItem('tk.'+k,v)}catch{}}
function pin(id:string){pins=pins.includes(id)?pins.filter(x=>x!==id):[id,...pins];pref('pins',JSON.stringify(pins))}
const icons:Record<string,any>={grade:FileSpreadsheet,attendance:ClipboardCheck,seats:UsersRound,reading:BookOpen,lesson:Pencil,calendar:LayoutDashboard,admin:ShieldCheck,reports:ChartNoAxesColumn,certificate:GraduationCap,years:ArrowRight,parent:UsersRound,materials:BookOpen}
$: query=term.trim().toLowerCase()
$: shortcuts=Object.keys(hits).sort((a,b)=>hits[b]-hits[a]).filter(x=>!pins.includes(x)).slice(0,4)
$: sections=[
 [t('Pinned','Naka-pin'),query?[]:pins],
 [t('Frequently used','Madalas gamitin'),query?[]:shortcuts],
 [t('Classroom','Silid-aralan'),['attendance','grade','seats','reading']],
 [t('Teaching','Pagtuturo'),['lesson','materials','calendar','quizzes']],
 [t('Documents & reports','Mga dokumento at ulat'),['forms','certificate','reports',...(query?registry.map(f=>'form/'+f[0]):[])]],
 [t('Professional','Propesyonal'),['portfolio','parent','years','admin']]
].map(([title,ids],i)=>({title:String(title),rows:(ids as string[]).map(id=>actions.find(a=>a[0]===id)).filter((a):a is string[]=>!!a&&(query? a.join(' ').toLowerCase().includes(query):i<2||![...pins,...shortcuts].includes(a[0])))}))
$: actions=[
 ...registry.map(f=>['form/'+f[0],f[0]+' · '+t(f[1],f[2])]),
 ['daily','SF2 · '+t('Daily attendance','Pagpasok')],['movement','SF4 · '+t('Monthly report','Buwanang ulat')],['quizzes',t('Assessments & item bank','Pagsusulit at mga tanong')],
 ['grade',t('Gradebook','Markahan')],['attendance',t('Attendance','Pagpasok')],['forms',t('School forms','Mga form')],
 ['years',t('School years','Taong panuruan')],['calendar',t('Calendar','Kalendaryo')],['lesson',t('Lesson planner','Banghay-aralin')],
 ['materials',t('Materials library','Mga kagamitang panturo')],['seats',t('Seating plan','Ayos ng upuan')],['certificate',t('Certificates','Mga sertipiko')],
 ['portfolio',t('Portfolio','Portfolio')],['parent',t('Parent messages','Mensahe sa magulang')],['reading',t('Reading assessment','Pagbasa')],
 ['admin',t('School dashboard','Buod ng paaralan')],['reports',t('Reports & interventions','Ulat at interbensyon')],['settings',t('Settings & backup','Settings at backup')]
]
$: todos=tasks(d.classes)
$: visibleClasses=d.classes.filter(x=>!yearFilter||x.forms?.year===yearFilter)
function route(action:string,gid=cid){
 if(!leaveForms())return
 if(!action.startsWith('form/')&&actions.some(a=>a[0]===action)&&!['settings','daily','movement','quizzes'].includes(action)){hits={...hits,[action]:(hits[action]||0)+1};pref('usage',JSON.stringify(hits))}
 if(action==='reports')reportClass=cid; if(['reports','settings','admin','years','classes','home','quizzes','scan','more'].includes(action)){go(action);return}
 if(!d.classes.length){roster();return}
 cid=d.classes.some(v=>v.id===gid)?gid:d.classes[0].id
 initialForm=action.startsWith('form/')?action.slice(5):action==='daily'?'SF2':action==='movement'?'SF4':''
 activeTool=action
 go(action==='forms'||initialForm?'forms':'tool')
}
async function saveTool(g:Group){
 const session=epoch
 const next={...d,classes:d.classes.map(x=>x.id===g.id?g:x)}
 if(!demo){const v=await seal(next,key,pack.salt);if(session!==epoch)return false;await transact(db,pack,v);pack=v}
 if(session!==epoch)return false
 d=next;queueCloudSync(next);return true
}
async function rollover(){
 if(!c||!/^\d{4}-\d{4}$/.test(schoolYear)||+schoolYear.slice(-4)!==+schoolYear.slice(0,4)+1||!newClass.trim()||d.classes.some(g=>g.forms?.year===schoolYear&&g.name===newClass.trim())){error=t('Use a unique class and consecutive years, e.g. 2026-2027.','Gumamit ng bagong klase at magkasunod na taon, gaya ng 2026-2027.');return}
 const forms={year:schoolYear,section:newClass.trim()}
 for(const k of ['school','schoolId','region','district','division','head'])if(c.forms?.[k])forms[k]=c.forms[k]
 await commit({...d,classes:[{name:newClass.trim(),names:[...c.names],id:uid(),forms},...d.classes]},'classes')
}
async function loadDocument(file:File){
 const key=epoch;importing=true;error=''
 try{const text=await (await import('$lib/docreader')).extract(file);if(key!==epoch)return
 if(!text.trim())throw Error();sourceText=text
 }catch{error=t('No readable text. Use a text PDF, .docx or paste the questions.','Walang mabasang teksto. Gumamit ng text PDF, .docx o i-paste ang tanong.')}
 finally{importing=false}
}
function convert(){
 try{const a=parseExam(sourceText);items=a;questionMode=true;error='';msg=t('Review every answer and supply each competency.','Suriin ang bawat sagot at ilagay ang kasanayan.')}
 catch{error=t('Use numbered questions with A. B. C. D. in order. Check the text below.','Gumamit ng may bilang at sunod-sunod na A. B. C. D. Suriin ang teksto.')}
}
function acceptScan(result:any){
 const found=recognize(q!,c!,result.qr)
 if(found>=0){index=found;qrStatus=t('QR matched','Natukoy sa QR')+' · '+c!.names[index]+(q!.rows[index]?t(' · Already scored',' · May iskor na'):'')}
 else qrStatus=t('No QR read. Match the learner manually.','Walang nabasang QR. Itugma ang code.')
 photo=true;verified=false;answer=rawScan=result.answer;flags=result.flags;focusItem=Math.max(0,answer.indexOf('?'))
}
async function frame(file:File){
 const token=epoch
 if(busy||photo||answer.length||page!=='check')return false
 try{
 const result=await scan(file,q!.key.length,stamp(q!),canvas)
 if(token!==epoch||busy||photo||answer.length)return false
 if(!result.qr){scanMsg=t('Include the printed QR or use photo mode.','Isama ang QR o gamitin ang larawan.');return false}
 const found=recognize(q!,c!,result.qr)
 if(q!.rows[found]){scanMsg=t('Already checked. Move to the next paper.','May iskor na. Susunod na papel.');return false}
 scanMsg='';acceptScan(result);return true
 }catch(e){if(token===epoch)scanMsg=e instanceof Error&&['identity','version'].includes(e.message)?t('Wrong learner or quiz.','Maling code o quiz.'):t('Keep all corners clear and steady.','Panatilihing malinaw at tuwid ang apat na sulok.');return false}
}


let dirtyForms=false
async function saveForms(values:Record<string,string>){
 const token=epoch
 const next={...d,classes:d.classes.map(g=>g.id===cid?{...g,forms:values}:g)}
 if(!demo){
 const encrypted=await seal(next,key,pack.salt)
 if(token!==epoch)return false
 await transact(db,pack,encrypted)
 pack=encrypted
 }
 if(token!==epoch)return false
 d=next;queueCloudSync(next)
 return true
}
function leaveForms(){if(page==='quiz'&&demo&&(quizkey||items.length||name)&&!confirm(t('Leave this practice exam? Unsaved work will be lost.','Iwan ang pagsusulit? Mawawala ang hindi pa na-save.')))return false;if(page==='quiz'&&saveState==='failed'&&!confirm(t('Draft not saved. Leave anyway?','Hindi na-save. Umalis pa rin?')))return false;return !dirtyForms||confirm(t('Discard unsaved worksheet changes?','Iwan ang hindi pa nai-save na tala?'))}
let fil=false,page='home',d:Store=samples(),demo=true,ready=false,db:any,pack:any,key:any,offline=false
let selected='0',cid='0',name='',list='',answer='',index=0,mapping='',target=75,quizkey='',edit=false,parent='',draft='',pw='',again='',error='',busy=false,photo=false,canvas:HTMLCanvasElement,rest:File|undefined
let timer:any,epoch=0,term='',msg='',email='',secret='',cloud:any,account='',remote=''
let cloudData:Store|null=null,cloudVersion=0,cloudLoaded=false,cloudConflict=false,cloudChoice='',cloudSyncState='off',authReady=false,passwordRecovery=false
let pendingCloudData:Store|null=null,cloudSyncTimer:any,cloudSyncBusy=false,loadedAccount=''
const cloudURL=import.meta.env.VITE_SUPABASE_URL,cloudKey=import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
$: t=fil?(a:string,b:string)=>b:(a:string,b:string)=>a
$: nav=[[LayoutDashboard,t('Home','Home'),'home'],[UsersRound,t('Classes','Klase'),'classes'],[Files,t('Exams','Exam'),'quizzes'],[ScanLine,t('Check','Suri'),'scan'],[ChartNoAxesColumn,t('Reports','Ulat'),'reports']] as const
$: q=d.quizzes.find(x=>x.id===selected)
$: c=d.classes.find(x=>x.id===cid)
$: s=q?stats(q):null
$: total=d.quizzes.reduce((a,v)=>a+Object.keys(v.rows).length,0)
$: codes=d.classes.reduce((a,v)=>a+v.names.length,0)
$: current=page==='reports'?t('Reports','Mga ulat'):page==='settings'?t('Settings','Mga setting'):page==='tool'?t('Class tools','Mga gamit'):page==='forms'?t('School forms','Mga form'):nav.find(x=>x[2]===page)?.[1]??(page==='roster'?t('Students','Mga mag-aaral'):page==='welcome'? 'KlaseKo':t('Exams','Pagsusulit'))
$: filtered=d.quizzes.filter(x=>(x.name+' '+group(x,d).name).toLowerCase().includes(term.toLowerCase()))
const group=(v:Quiz,state:Store)=>state.classes.find(x=>x.id===v.cid)!
const uid=()=>b64(rand(12))
function language(){fil=!fil;document.documentElement.lang=fil?'fil':'en';try{localStorage.setItem('tsekna.lang',fil?'fil':'en')}catch{}}
function go(p:string){
 if(p==='home')sayHello()
 if(p==='home'&&!demo&&!d.classes.some(g=>g.id===cid)){try{cid=localStorage.getItem('tk.lastClass')||''}catch{}}
 if(p==='classes')classSearch=''
 tick().then(()=>document.getElementById('content')?.focus({preventScroll:true}))
 profile=false;undoQuiz=undefined;if(p==='home'&&!d.classes.some(g=>g.id===cid))cid=d.classes[0]?.id||'';qrStatus=scanMsg='';if(p!=='check'&&p!=='detail')liveActive=false;if(p!=='quiz')sourceText='';if(p==='more'||p==='years'){if(!d.classes.some(x=>x.id===cid))cid=d.classes[0]?.id||''}if(p==='classes')yearFilter='';dirtyForms=false;error=msg=term='';page=p;individual=-1;photo=verified=missingOnly=false;rawScan='';flags=[];queue=[];focusItem=0;if(p!=='quiz'){items=[];bankQuery=''};answer='';pw=again='';rest=undefined;epoch++;window.scrollTo(0,0)}
function lock(){teacher=school=year='';savedDraft=null;saveState='';revision++;clearTimeout(draftTimer);sourceText=schoolYear=newClass=yearFilter='';liveActive=false;clearTimeout(timer);key=null;demo=true;d=samples();name=list=quizkey=draft=mapping=secret='';remote='';go('unlock')}
function idle(){if(key){clearTimeout(timer);timer=setTimeout(lock,600000)}}
onMount(()=>{
 try{if(localStorage.getItem('tsekna.lang')==='fil')language()}catch{}
 try{pins=JSON.parse(localStorage.getItem('tk.pins')||'[]');hits=JSON.parse(localStorage.getItem('tk.usage')||'{}');backupDue=Date.now()-Number(localStorage.getItem('tk.backup'))>604800000}catch{}
 if('serviceWorker' in navigator)navigator.serviceWorker.ready.then(reg=>{
 offline=true
 const notice=()=>{if(reg.waiting&&navigator.serviceWorker.controller){waiting=reg.waiting;updateReady=true}}
 notice();reg.addEventListener('updatefound',()=>reg.installing?.addEventListener('statechange',notice))
 reg.update().catch(()=>{})
 })
 openDB().then(async v=>{db=v;pack=await transact(db,undefined,undefined);reconcileCloudState();if(pack&&page==='home')lock();else if(!pack&&page==='home'){try{if(!localStorage.getItem('tk.seen'))go('welcome')}catch{go('welcome')}}}).catch(()=>db=null).finally(()=>ready=true)
 let authSubscription:any
 if(cloudURL&&cloudKey){
  cloud=createClient(cloudURL,cloudKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}})
  const {data}=cloud.auth.onAuthStateChange((event:any,session:any)=>{
   if(event==='PASSWORD_RECOVERY'){passwordRecovery=true;authReady=true;return}
   if(event==='SIGNED_OUT'){clearTimeout(cloudSyncTimer);pendingCloudData=null;account=email='';loadedAccount='';cloudData=null;cloudVersion=0;cloudLoaded=false;cloudConflict=false;cloudSyncState='off';authReady=true;return}
   if(session){
    account=session.user.id;email=session.user.email||email;authReady=true
    if(event==='SIGNED_IN')setTimeout(()=>void initializeCloudSession(session.user),0)
   }else if(event==='INITIAL_SESSION')authReady=true
  })
  authSubscription=data.subscription
  cloud.auth.getSession().then(({data:state,error:sessionError}:any)=>{
   authReady=true
   if(sessionError){cloudSyncState='error';msg=t('Could not restore the account session. Sign in again.','Hindi maibalik ang account session. Mag-sign in muli.');return}
   if(state.session)void initializeCloudSession(state.session.user)
  }).catch(()=>{
   authReady=true;cloudSyncState='error';msg=t('Could not check the account session. Sign in again.','Hindi masuri ang account session. Mag-sign in muli.')
  })
 }else authReady=true
 return ()=>{clearTimeout(timer);clearTimeout(cloudSyncTimer);authSubscription?.unsubscribe()}
})
async function run(fn:()=>Promise<any>){if(busy)return;busy=true;error=msg='';try{await fn()}catch{error=t('Could not complete this action. Check your entries, passphrase and available storage.','Hindi natuloy. Suriin ang mga sagot, passphrase at storage.')}finally{busy=false}}
async function unlock(restore=false){
 if(!db||pw.length<12)throw Error()
 const prev=pack,token=epoch
 if(restore&&(!rest||rest.size>20000000))throw Error();const next=restore?JSON.parse(await rest!.text()):pack
 if(cloudConflict&&!cloudChoice){error=t('Choose whether to use the cloud or this device before unlocking.','Piliin muna kung cloud o device ang gagamitin.');return}
 const useCloud=!!cloudData&&((!restore&&!prev)||(cloudConflict&&cloudChoice==='cloud'))
 let data:Store,k:any,record:any
 const source=restore?next:prev
 if(source){
  try{const opened=await unseal(source,pw);data=validate(opened.data);k=opened.key;record=source}
  catch{error=t('Wrong passphrase or invalid backup. Saved data unchanged.','Maling passphrase o sirang backup. Hindi nabago ang record.');return}
 }else{
  if(pw!==again){error=t('Passphrases must match.','Hindi magkatugma ang passphrase.');return}
  const salt=b64(rand(16));k=await derive(pw,salt);data=blank();record=await seal(data,k,salt)
 }
 if(useCloud){
  if(!cloudData){error=t('No cloud record is available to restore.','Walang cloud record na maibabalik.');return}
  data=structuredClone(cloudData);record=await seal(data,k,record.salt)
 }else if(!source&&cloudData&&!restore){
  data=structuredClone(cloudData);record=await seal(data,k,record.salt)
 }
 if(token!==epoch)return
 if(restore&&prev&&!cloudData&&!confirm(t('Replace all local records with this backup?','Palitan ang lahat ng lokal na record?')))return
 if(restore&&cloudData&&useCloud&&!confirm(t('Use the cloud version instead of this backup? The backup will not be restored.','Gamitin ang cloud version sa halip na backup? Hindi ibabalik ang backup.')))return
 if(restore&&cloudData&&!useCloud&&!confirm(t('This backup will become the local version and replace cloud records on sync. Continue?','Ito ang magiging lokal na version at papalit sa cloud record kapag nag-sync. Magpatuloy?')))return
 if((restore||useCloud)&&prev)download(restore?'KlaseKo-before-restore.klaseko':'KlaseKo-before-cloud-restore.klaseko',JSON.stringify(prev))
 if(restore||!prev||useCloud)await transact(db,prev,record)
 pack=record;if(token!==epoch)return
 key=k;d=data;cid='';demo=false
 if(account&&cloudData&&!useCloud&&!restore&&JSON.stringify(data)!==JSON.stringify(cloudData)){cloudConflict=true;if(cloudChoice!=='local')cloudChoice='';cloudSyncState='conflict'}
 idle();go('home');void readDraft()
 if(account&&cloudData){
  if(useCloud||!prev&&!restore){cloudConflict=false;pendingCloudData=null;if(!rememberCloudVersion(cloudVersion)){cloudSyncState='error';msg=t('Workspace opened, but the browser could not save the cloud sync marker.','Nabuksan ang workspace pero hindi na-save ng browser ang cloud sync marker.')}else cloudSyncState='synced'}
  else if(cloudConflict&&cloudChoice==='local'||restore){cloudConflict=false;queueCloudSync(d)}
  else if(cloudConflict)msg=t('Local and cloud records differ. Resolve this in Settings before syncing.','Magkaiba ang local at cloud record. Lutasin ito sa Settings bago mag-sync.')
 }else if(account&&cloudLoaded&&!cloudData){
  if(cloudConflict&&cloudChoice==='local')cloudConflict=false
  if(!cloudConflict)queueCloudSync(d)
 }
}
async function commit(next:Store,p:string){
 const token=epoch
 if(!demo){const v=await seal(next,key,pack.salt);if(token!==epoch)return;try{await transact(db,pack,v)}catch{error=t('Save failed. Check free storage or reload changes from another tab.','Hindi na-save. Tingnan ang storage o i-reload ang binago sa ibang tab.');return}pack=v}
 if(token!==epoch)return
 d=next;go(p);if(!demo){msg=t('Saved on this device','Na-save sa device');queueCloudSync(next)}
}
function roster(g?:Group){
 teacher=g?.forms?.adviser??displayName;school=g?.forms?.school??activeClass?.forms?.school??'';year=g?.forms?.year??activeClass?.forms?.year??''
 edit=!!g;cid=g?.id??uid();name=g?.name??'';list=g?.names.join('\n')??'';go('roster')}
async function saveClass(){
 const {codes:names,error:problem,line}=rosterCodes(list)
 if(problem){error=t('Line ','Linya ')+line+' · '+(problem==='duplicate'?t('Duplicate code','Dobleng code'):t('One code only, letters or numbers with spaces, dots, - or _','Isang code lang, letra o numero at espasyo, tuldok, - o _'));return}
 if(!names.length||!name.trim()){error=t('Enter a class and at least one code.','Maglagay ng klase at isang code.');return}
 if(c&&(c.forms||c.tools||d.quizzes.some(v=>v.cid===cid&&Object.keys(v.rows).length))&&c.names.some((x,i)=>x!==names[i])){error=t('Classes with records only allow new codes at the end.','Magdagdag lang sa dulo kapag may tala na.');return}
 await commit({...d,classes:[{...d.classes.find(g=>g.id===cid),id:cid,name:name.trim(),names,...(teacher||school||year||c?.forms?{forms:{...c?.forms,adviser:teacher.trim(),school:school.trim(),year:year.trim()}}:{})},...d.classes.filter(x=>x.id!==cid)]},'classes')
}
function quiz(gid='',v?:Quiz,follow=false,resuming=false){
 if(!v&&!resuming&&savedDraft){
 if(!confirm(t('Discard the saved quiz draft and start over?','Burahin ang draft at magsimulang muli?')))return
 clearDraft()
 }
 if(!d.classes.length)return roster()
 advanced=false;cid=gid||c?.id||d.classes[0].id;edit=!!v&&!follow;name=(v?.name??'')+(follow?' • Post-test':'');parent=follow?v!.id:v?.parent??''
 quizkey=edit?v!.key:'';target=v?.target??75;mapping=v?stats(v).groups.map(a=>a.tag+': '+a.ii.map(i=>i+1).join(',')).join('\n'):''
 items=edit?structuredClone(v?.items??[]):[];questionMode=!!items.length;version=edit?v?.version||1:1
 go('quiz')
}
async function saveQuiz(){
 if(questionMode){
 const bad=items.findIndex(x=>!good(x))
 if(bad>=0){error='#'+(bad+1)+' · '+t('Enter a question, four distinct options and a competency without a colon.','Maglagay ng tanong, apat na magkaibang sagot at kasanayan na walang tutuldok.');window.scrollTo(0,0);return}
 quizkey=items.map(x=>x.key).join('');mapping=mapItems(items)
 }
 const k=quizkey.toUpperCase().replace(/\s/g,'')
 if(!/^[A-D]{1,100}$/.test(k)||!name.trim()){error=t('Enter a title and 1–100 letters A–D.','Ilagay ang pamagat at 1–100 letrang A–D.');return}
 let a:string[]
 try{a=tags(mapping,k.length)}catch{error=t('Use one range per line, e.g. Fractions: 1-5. No overlaps.','Halimbawa, Fractions: 1-5. Huwag ulitin ang bilang.');return}
 if(edit&&s?.n&&(k!==q!.key||JSON.stringify(items)!==JSON.stringify(q!.items??[])||JSON.stringify(a)!==JSON.stringify(q!.tags))){error=t('Scored quiz protected. Duplicate it before changing items or the key.','May iskor na. Kopyahin muna bago baguhin ang tanong o susi.');window.scrollTo(0,0);return}
 const v:Quiz={version,items:questionMode?items.map(x=>({...x,skill:x.skill.trim()})):[],id:edit?selected:uid(),name:name.trim(),cid,key:k,tags:a,target,rows:edit?q!.rows:{},parent,plan:edit?q!.plan:undefined}
 const clean=!demo&&!edit&&!parent&&version===1;selected=v.id;await commit({...d,quizzes:[v,...d.quizzes.filter(x=>x.id!==v.id)]},'detail');if(clean&&d.quizzes.includes(v))clearDraft()
}
function duplicate(v:Quiz){
 quiz(v.cid,v);edit=false;version=(v.version||1)+1;name=v.name+' · V'+version;parent=''
}
function open(v:Quiz,p='detail'){selected=v.id;cid=v.cid;go(p)}
function check(v:Quiz,i=-1){
 const j=i<0?group(v,d).names.findIndex((_,n)=>!v.rows[n]):i
 if(j<0)return open(v)
 open(v,'check');index=j;answer=v.rows[j]??''
}
function replace(v:Quiz,p='detail'){return commit({...d,quizzes:d.quizzes.map(x=>x.id===v.id?v:x)},p)}
async function score(next=false){
 const v=q!,a=answer.toUpperCase().replace(/\s/g,'')
 if(!/^[A-D-]+$/.test(a)||a.length!==v.key.length){error=t('Complete every item. Use - for a blank.','Kumpletuhin ang bawat tanong. Gamitin ang - para sa blanko.');return}
 if(photo&&!verified){error=t('Confirm the paper before saving.','Kumpirmahin muna ang papel.');return}
 if(v.rows[index]&&!confirm(t('Replace this score?','Palitan ang iskor?')))return
 const continuing=liveActive;const pending=queue
 const updated={...v,rows:{...v.rows,[index]:a}};await replace(updated);if(d.quizzes.includes(updated))undoQuiz=v;if(next&&page==='detail'){check(updated);liveActive=continuing;const after=epoch;await tick();if(after!==epoch)return;if(pending.length&&String(page)==='check'){queue=pending;await nextImage()}else if(pending.length)msg=t('All codes scored. Unused photos: ','Kumpleto na. Natirang larawan: ')+pending.length}
}
async function read(f:File){
 const token=epoch;photo=true;verified=false;rawScan=answer=qrStatus='';flags=[];canvas.width=1
 try{const result=await scan(f,q!.key.length,stamp(q!),canvas);if(token===epoch)acceptScan(result)}
 catch(e){if(token!==epoch)return
 const reason=e instanceof Error?e.message:''
 error=reason==='identity'?t('Unmatched QR. Verify learner and quiz before manual entry.','Hindi tugma ang QR. Suriin ang mag-aaral at quiz.'):reason==='version'?t('Wrong quiz, version or orientation. Check the printed ID.','Maling quiz, bersyon o direksyon. Tingnan ang ID.'):reason==='blur'?t('Blurred ID. Refocus and reshoot.','Malabo ang ID. Linawin ang kuha.'):reason==='angle'?t('Move closer and align the page.','Lumapit at ituwid ang papel.'):reason==='light'?t('Increase lighting.','Dagdagan ang ilaw.'):t('Cannot find four markers. Retake or enter manually.','Hindi makita ang mga sulok. Ulitin o i-type ang sagot.')
 }
}
function generate(){
 return s!.groups.filter(g=>g.review.length).map(g=>g.tag+' · '+g.rate.toFixed(1)+'%\n'+g.review.map(i=>c!.names[i]).join(', ')+'\n'+t('Review items ','Balikan ang bilang ')+g.ii.map(i=>i+1).join(', ')+t('. Model one solution, practice in pairs, then try a new item independently.','. Magpakita ng halimbawa, magsanay nang pares at magpasagot nang mag-isa.')).join('\n\n')||t('All checked learners met the target. Assign an extension activity.','Naabot ng lahat ng na-check ang target. Magbigay ng dagdag na pagsasanay.')
}
function compare(v:Quiz,prev:Quiz){
 const ids=Object.keys(v.rows).filter(i=>prev.rows[i])
 const avg=(x:Quiz)=>(100*ids.reduce((a,i)=>a+[...x.key].filter((k,j)=>x.rows[i][j]===k).length,0)/(ids.length*x.key.length)).toFixed(1)
 return ids.length?ids.length+' '+t('matched','magkatugma')+' · '+avg(prev)+'% → '+avg(v)+'%':'—'
}
function exportRows(rows:(number|string)[][],xlsx=false){
 if(xlsx)return download('KlaseKo.xlsx',workbook(rows))
 download('KlaseKo.csv','\ufeff'+rows.map(r=>r.map(x=>'"'+String(x).replace(/^(\s*[=+@-])/,"'$1").replaceAll('"','""')+'"').join(',')).join('\r\n'))
}
function report(xlsx=false){
 const a=s!,v=q!
 exportRows([['Code',t('Score','Iskor'),t('Items','Tanong'),'%'],...c!.names.map((code,i)=>{const score=a.scores[a.ids.indexOf(String(i))];return [code,score??t('Pending','Hindi pa nasusuri'),v.key.length,score==null?'':+(100*score/v.key.length).toFixed(2)]}),[],['MPS',a.n?a.mps.toFixed(2)+'%':'—',a.n,v.key.length],['TOS',t('Items','Tanong'),'Weight %','Correct %'],...a.groups.map(g=>[g.tag,g.ii.length,100*g.ii.length/v.key.length,a.n?g.rate.toFixed(2):'—']),[],['#','Key',t('Skill','Kasanayan'),t('Correct','Tama'),'D index','Suggestion','A','B','C','D','–'],...a.hits.map((h,i)=>[i+1,v.key[i],v.tags[i],h,a.items[i].index??'',a.items[i].action,...[...'ABCD-'].map(k=>a.ids.filter(id=>v.rows[id][i]===k).length)])],xlsx)
}
function confirmDelete(){return confirm(t('Permanently delete this and all related scores?','Burahin ito at lahat ng kaugnay na iskor?'))}
async function auth(create:boolean){
 const token=epoch
 if(!cloud||secret.length<12||!email.includes('@'))throw Error()
 const credentials={email:email.trim(),password:secret}
 const res=create?await cloud.auth.signUp({...credentials,options:{emailRedirectTo:location.origin}}):await cloud.auth.signInWithPassword(credentials)
 secret=''
 if(token!==epoch)return
 if(res.error){error=t('Sign-in failed. Check the email, password or email confirmation.','Hindi nakapasok. Suriin ang email, password o kumpirmasyon.');return}
 if(res.data.session){account=res.data.user.id;await initializeCloudSession(res.data.user);msg=t('Signed in. Cloud record status is shown below.','Naka-sign in. Makikita sa ibaba ang status ng cloud record.')}
 else msg=t('Confirm your email, then return here and sign in.','Kumpirmahin ang email, bumalik dito at mag-sign in.')
}
async function initializeCloudSession(user:any){
 if(!user?.id||!cloud)return
 account=user.id;email=user.email||email
 if(loadedAccount===account&&cloudLoaded)return
 if(loadedAccount!==account){cloudData=null;cloudVersion=0;cloudConflict=false;cloudChoice='';pendingCloudData=null}
 loadedAccount=account;cloudLoaded=false
 await loadCloudRecord()
}
function cloudVersionKey(){return 'tk.cloud.version.'+account}
function reconcileCloudState(){
 if(!cloud||!account||!cloudLoaded)return
 if(cloudData&&pack){
  if(!demo&&key&&JSON.stringify(d)!==JSON.stringify(cloudData)){
   cloudConflict=true;cloudChoice='';cloudSyncState='conflict';return
  }
  if(pendingCloudData){
   if(JSON.stringify(pendingCloudData)===JSON.stringify(cloudData)){
    pendingCloudData=null;cloudConflict=false;cloudSyncState='synced'
    if(!rememberCloudVersion(cloudVersion)){cloudSyncState='error';msg=t('Cloud records match, but the browser could not save the sync marker.','Magkatugma ang cloud record pero hindi na-save ng browser ang sync marker.')}
   }else{cloudConflict=true;cloudChoice='';cloudSyncState='conflict'}
   return
  }
  const savedVersion=readCloudVersion()
  if(savedVersion===null){cloudSyncState='error';msg=t('Browser storage is unavailable; cloud conflict status cannot be checked.','Hindi available ang browser storage kaya hindi masuri ang conflict.');return}
  if(savedVersion===cloudVersion){cloudConflict=false;cloudSyncState='synced'}
  else{cloudConflict=true;cloudChoice='';cloudSyncState='conflict'}
 }else if(!cloudData&&pack){
  const savedVersion=readCloudVersion()
  if(savedVersion===null){cloudSyncState='error';msg=t('Browser storage is unavailable; cloud conflict status cannot be checked.','Hindi available ang browser storage kaya hindi masuri ang conflict.');return}
  if(savedVersion>0){cloudConflict=true;cloudChoice='';cloudSyncState='conflict'}
  else if(!demo)queueCloudSync(d)
 }
}
function readCloudVersion(){
 try{return Number(localStorage.getItem(cloudVersionKey())||0)}
 catch{return null}
}
function rememberCloudVersion(version:number){
 try{localStorage.setItem(cloudVersionKey(),String(version));return true}
 catch{return false}
}
async function loadCloudRecord(){
 if(!cloud||!account)return
 const owner=account
 cloudSyncState='loading'
 const result=await cloud.from('teacher_records').select('payload,version').eq('owner',owner).maybeSingle()
 if(owner!==account)return
 if(result.error){cloudSyncState='error';cloudLoaded=false;msg=t('Could not load cloud records. Check your connection and account settings.','Hindi ma-load ang cloud record. Suriin ang koneksyon at account settings.');return}
 cloudLoaded=true
 if(!result.data){cloudData=null;cloudVersion=0;cloudConflict=false;cloudSyncState='ready';reconcileCloudState();return}
 const remoteVersion=Number(result.data.version)
 if(!Number.isSafeInteger(remoteVersion)||remoteVersion<1){cloudSyncState='error';cloudLoaded=false;msg=t('The cloud record version is invalid. No data was changed.','Hindi wasto ang bersyon ng cloud record. Walang binagong data.');return}
 try{cloudData=validate(result.data.payload)}catch{cloudSyncState='error';cloudLoaded=false;msg=t('The cloud record is invalid. No data was changed.','Hindi wasto ang cloud record. Walang binagong data.');return}
 cloudVersion=remoteVersion
 if(!pack){cloudConflict=false;cloudSyncState='cloud-ready';return}
 reconcileCloudState()
}
function queueCloudSync(snapshot:Store){
 if(!cloud||!account||demo)return
 pendingCloudData=structuredClone(snapshot);clearTimeout(cloudSyncTimer)
 if(!cloudLoaded){cloudSyncState='waiting';return}
 if(cloudConflict){cloudSyncState='conflict';return}
 cloudSyncState='pending'
 cloudSyncTimer=setTimeout(()=>void flushCloudSync(),700)
}
async function flushCloudSync(){
 if(!cloud||!account||demo||!cloudLoaded||cloudConflict||cloudSyncBusy||!pendingCloudData)return
 const owner=account
 cloudSyncBusy=true
 const snapshot=pendingCloudData
 pendingCloudData=null
 cloudSyncState='syncing'
 let syncSucceeded=false
 try{
  const result=await cloud.rpc('save_teacher_records',{p_payload:snapshot,p_expected_version:cloudVersion})
  if(owner!==account)return
  if(result.error)throw result.error
  const saved=Array.isArray(result.data)?result.data[0]:result.data
  if(!saved||saved.saved!==true||!Number.isSafeInteger(Number(saved.version))){
   pendingCloudData=snapshot;cloudConflict=true;cloudSyncState='conflict'
   await loadCloudRecord()
   if(!cloudLoaded){
    cloudConflict=false;cloudSyncState='error'
    msg=t('Could not reload cloud records after a sync conflict. Retry the cloud status check.','Hindi ma-reload ang cloud record matapos ang conflict. Suriin muli ang status ng cloud.')
   }else if(cloudData&&JSON.stringify(snapshot)===JSON.stringify(cloudData)){
    pendingCloudData=null;cloudConflict=false;cloudSyncState='synced';syncSucceeded=true
    msg=t('Cloud sync was confirmed after reconnecting.','Nakumpirma ang cloud sync matapos kumonekta muli.')
   }else{
    cloudConflict=true;cloudSyncState='conflict'
    msg=t('Cloud records changed on another device. Choose which version to keep before syncing.','Nagbago ang cloud record sa ibang device. Piliin muna kung aling bersyon ang pananatilihin.')
   }
   return
  }
  cloudVersion=Number(saved.version);cloudData=snapshot;cloudConflict=false;cloudSyncState='synced'
  if(!rememberCloudVersion(cloudVersion)){cloudSyncState='error';msg=t('Cloud sync completed, but this browser could not save the sync marker. A conflict check will be required next time.','Na-sync sa cloud pero hindi na-save ng browser ang marker. Kailangang suriin ang conflict sa susunod.');return}
  syncSucceeded=true
 }catch{
  pendingCloudData=snapshot;cloudSyncState='error'
  msg=t('Saved on this device, but cloud sync failed. Retry from Settings when online.','Na-save sa device pero pumalya ang cloud sync. Subukang muli sa Settings kapag online.')
 }finally{
  cloudSyncBusy=false
  if(syncSucceeded&&pendingCloudData&&!cloudConflict){cloudSyncState='pending';clearTimeout(cloudSyncTimer);cloudSyncTimer=setTimeout(()=>void flushCloudSync(),0)}
 }
}
async function syncNow(){
 if(!cloud||!account)return
 if(!cloudLoaded)await loadCloudRecord()
 if(!cloudLoaded||cloudConflict)return
 if(!pendingCloudData)queueCloudSync(d)
 await flushCloudSync()
}
async function resolveCloudConflict(choice:'cloud'|'local'){
 if(!cloudConflict)return
 if(!confirm(choice==='cloud'?t('Replace local records with the cloud version? A local backup will be downloaded first.','Palitan ang lokal na record ng cloud version? Magda-download muna ng backup.'):t('Replace the cloud copy with records from this device?','Palitan ang cloud copy ng mga record mula sa device na ito?')))return
 cloudChoice=choice
 if(!key||!pack||demo){msg=t('Unlock your workspace to apply this choice.','Buksan ang workspace para mailapat ang piniling bersyon.');return}
 if(choice==='cloud'){
  if(!cloudData){error=t('There is no cloud copy to restore.','Walang cloud copy na maibabalik.');return}
  download('KlaseKo-before-cloud-restore.klaseko',JSON.stringify(pack))
  const next=structuredClone(cloudData),encrypted=await seal(next,key,pack.salt)
  await transact(db,pack,encrypted);pack=encrypted;d=next
  cloudConflict=false;pendingCloudData=null;cloudSyncState='synced'
  if(!rememberCloudVersion(cloudVersion)){cloudSyncState='error';msg=t('Cloud data was restored, but the browser could not save its sync marker.','Naibalik ang cloud data pero hindi na-save ng browser ang sync marker.');return}
  msg=t('Cloud version restored. A local backup was downloaded first.','Naibalik ang cloud version matapos mag-download ng lokal na backup.')
 }else{
  cloudConflict=false;cloudSyncState='pending';queueCloudSync(d)
  msg=t('This device is selected. Its records will replace the cloud copy after sync.','Pinili ang device na ito. Papalitan ng mga tala nito ang cloud copy kapag nag-sync.')
 }
}
async function requestPasswordReset(){
 if(!cloud||!email.includes('@')){error=t('Enter your account email first.','Ilagay muna ang email ng account.');return}
 const result=await cloud.auth.resetPasswordForEmail(email.trim(),{redirectTo:location.origin})
 if(result.error){error=t('Could not send the password reset email. Check the email and try again.','Hindi maipadala ang reset email. Suriin ang email at subukan muli.');return}
 msg=t('Password reset email sent. Follow its link, then return here to choose a new password.','Naipadala ang reset email. Sundan ang link at bumalik dito para magtakda ng bagong password.')
}
async function updateRecoveredPassword(){
 if(!cloud||secret.length<12){error=t('Use a password with at least 12 characters.','Gumamit ng password na hindi bababa sa 12 character.');return}
 const result=await cloud.auth.updateUser({password:secret})
 secret=''
 if(result.error){error=t('Could not update the account password. Try the reset link again.','Hindi ma-update ang password ng account. Subukan muli ang reset link.');return}
 passwordRecovery=false
 if(result.data.user)await initializeCloudSession(result.data.user)
 msg=t('Account password updated. Your local workspace passphrase is separate.','Na-update ang account password. Iba rito ang local workspace passphrase.')
}
async function sync(upload:boolean){
 if(!cloud||!account||demo)throw Error()
 if(upload){
 if(!confirm(t('Replace your encrypted cloud copy?','Palitan ang naka-encrypt na kopya sa cloud?')))return
 const r=await cloud.from('teacher_backups').upsert({owner:account,ciphertext:pack,updated_at:new Date().toISOString()});if(r.error)throw Error()
 msg=t('Encrypted copy uploaded.','Na-upload ang naka-encrypt na kopya.')
 }else{
 const r=await cloud.from('teacher_backups').select('ciphertext').eq('owner',account).single();if(r.error)throw Error()
 download('KlaseKo-cloud.klaseko',JSON.stringify(r.data.ciphertext))
 }
}
</script>
<svelte:window on:pointerdown={idle} on:keydown={e=>{idle();if(e.key==='Escape'&&profile){profile=false;document.querySelector<HTMLButtonElement>('.avatar')?.focus()}}}/>
<a class="skip" href="#content">{t('Skip to content','Pumunta sa nilalaman')}</a>
<div class="shell" class:gate={!ready||['welcome','unlock','restore'].includes(page)}>
<aside>
<div class="brand"><img class="kkLogo" src="/kk-reverse.svg" alt="KlaseKo"/></div>
<small class="label">{t('Workspace','Workspace')}</small>
<nav aria-label={t('Main navigation','Pangunahing menu')}>{#each nav as [Icon,label,id]}
{@const chosen=page===id||page==='check'&&id==='scan'||['analysis','record'].includes(page)&&id==='reports'||['quiz','detail','sheet','exam'].includes(page)&&id==='quizzes'||['tool','roster','forms'].includes(page)&&id==='classes'}
<button class:active={chosen} aria-current={chosen?'page':undefined} on:click={()=>route(id)}><Icon size={22}/>{label}</button>{/each}</nav>
<div class="foot"><ShieldCheck size={23}/><b>{demo?t('Sample workspace','Demo ng klase'):t('Private workspace','Pribadong workspace')}</b><p>{demo?t('Practice with sample data. Changes are temporary.','Sample data lang. Pansamantala ang pagbabago.'):t('Encrypted on this device.','Naka-encrypt sa device na ito.')}</p>
<button class="soft" on:click={()=>{if(leaveForms()&&(!demo||confirm(t('Leave practice? Temporary changes will be cleared.','Aalis sa demo? Mabubura ang mga pagbabago.'))))lock()}}><LockKeyhole size={16}/>{demo?t('My workspace','Sariling workspace'):t('Lock','I-lock')}</button></div>
</aside>
<div class="body">
<header><b class="desktop">{current}</b><b class="mobile"><img class="kkLogo" src="/klaseko.svg" alt="KlaseKo"/></b><div class="flex items-center gap-3"><span class="status"><i></i>{offline?t('Offline ready','Handa offline'):t('Local mode','Lokal')}</span>
<button class="language" on:click={language}><Globe2 size={17}/>{fil?'English':'Filipino'}</button>
{#if !['welcome','unlock','restore'].includes(page)}<button class="avatar" aria-expanded={profile} aria-label={t('Workspace','Workspace')} on:click={()=>profile=!profile}>{demo?'D':'T'}</button>
{#if profile}<div class="account"><button on:click={()=>route('more')}><Files/>{t('More tools','Iba pang gamit')}</button><button on:click={()=>route('settings')}><Settings2/>{t('Settings & backup','Settings at backup')}</button><button on:click={()=>{if(leaveForms()&&(!demo||confirm(t('Leave practice? Temporary changes will be cleared.','Aalis sa demo? Mabubura ang mga pagbabago.'))))lock()}}><LockKeyhole/>{demo?t('My workspace','Sariling workspace'):t('Lock','I-lock')}</button></div>{/if}{/if}</div></header>
{#if updateReady&&page==='home'}<button class="soft" on:click={()=>{navigator.serviceWorker.addEventListener('controllerchange',()=>location.reload(),{once:true});waiting?.postMessage('activate')}}>{t('Update available · Save your work in all tabs, then reload','May update · I-save ang gawa sa lahat ng tab bago i-reload')}</button>{/if}
{#if undoQuiz&&page==='detail'&&undoQuiz.id===selected}<button class="soft" on:click={async()=>{if(undoQuiz)await replace(undoQuiz)}}>{t('Undo last score','Ibalik ang dating marka')}</button>{/if}
<main id="content" tabindex="-1">
{#if ['analysis','record','worksheet','exam','plan'].includes(page)}<div class="printSignature"><img src="/kk-print.svg" alt="KlaseKo"/></div>{/if}
{#if ready&&!['welcome','unlock','restore'].includes(page)}
<div class="statebar screen"><span role="status">{demo?t('Practice mode · Temporary data','Demo · Pansamantala lang'):dirtyForms?t('Unsaved changes','Hindi pa na-save'):account?t('Private · Account sync','Pribado · naka-sync sa account'):t('Private · Local records','Pribado · Lokal na tala')}</span>
{#if demo}<button on:click={()=>{if(leaveForms()&&confirm(t('Leave practice? Sample changes will be cleared.','Aalis sa demo? Mabubura ang pansamantalang pagbabago.')))lock()}}>{t('My workspace','Sariling workspace')} <ArrowRight size={16}/></button>{:else}<button on:click={()=>route('settings')}>{t('Backup','Backup')} <ShieldCheck size={16}/></button>{/if}</div>
{/if}
{#if error}<div class="warn" role="alert">{error}</div>{/if}
{#if msg}<div class="note" role="status">{msg}</div>{/if}
{#if !ready}<p role="status">{t('Opening KlaseKo…','Binubuksan ang KlaseKo…')}</p>
{:else if page==='welcome'}<Welcome {t} choose={enter}/>
{:else if page==='unlock'||page==='restore'}
<section class="narrow"><ShieldCheck size={36}/><h1>{page==='restore'?t('Restore a backup','Ibalik ang backup'):pack?t('Unlock workspace','Buksan ang workspace'):t('Create workspace','Gumawa ng workspace')}</h1>
<p>{t('Local to this browser. Keep your passphrase safe. It cannot be reset. Use sample codes during testing.','Sa browser lang ito. Itago ang passphrase dahil walang reset. Sample code muna ang gamitin.')}</p>
{#if cloud}
<div class="accountSetup"><h2>{t('Online account & onboarding','Online account at pagsisimula')}</h2>
<p>{t('Cloud sync stores full records, including learner data, in your Supabase project in recoverable form. It is not end-to-end encrypted; authorized project administrators may access it. Use only with school approval. Your local workspace passphrase is separate.','Iniimbak ng cloud sync ang buong record, kasama ang datos ng mag-aaral, sa Supabase at maaaring mabawi sa account. Hindi ito end-to-end encrypted; maaaring makita ito ng awtorisadong project administrator. Gamitin lamang nang may pahintulot ng paaralan. Iba ang local passphrase.')}</p>
{#if account}
<p>{t('Signed in as','Naka-sign in bilang')} <b>{email}</b> · {t('Cloud status','Status ng cloud')} · {cloudSyncState}</p>
{#if cloudConflict}<div class="warn" role="alert">{t('Different local and cloud versions were found. Choose one before opening the workspace. Choosing this device replaces the cloud copy; choosing cloud downloads a local backup before restoring.','Magkaiba ang local at cloud version. Pumili muna. Papalitan ng device na ito ang cloud copy kung ito ang piliin; magda-download muna ng backup bago ibalik ang cloud version.')}</div>
<div class="actions">{#if cloudData}<button class="primary" class:soft={cloudChoice==='cloud'} on:click={()=>cloudChoice='cloud'}>{cloudChoice==='cloud'?'✓ ':''}{t('Use cloud version','Gamitin ang cloud')}</button>{/if}<button class="soft" class:primary={cloudChoice==='local'} on:click={()=>cloudChoice='local'}>{cloudChoice==='local'?'✓ ':''}{t('Keep this device','Panatilihin ang device na ito')}</button></div>{/if}
<button on:click={()=>run(async()=>{await cloud.auth.signOut({scope:'local'})})}>{t('Sign out','Mag-sign out')}</button>
{:else}
{#if !authReady}<p role="status">{t('Checking account session…','Sinusuri ang account session…')}</p>{/if}
<form on:submit|preventDefault={()=>run(()=>auth(false))}>
<label>{t('Account email','Email ng account')}<input type="email" required autocomplete="email" bind:value={email}/></label>
<label>{t('Account password · 12+ characters','Password ng account · 12+ character')}<input required type="password" autocomplete="current-password" minlength="12" bind:value={secret}/></label>
<div class="actions"><button class="primary" disabled={busy||!authReady}>{t('Sign in','Mag-sign in')}</button><button type="button" class="soft" disabled={busy||!authReady} on:click={()=>run(()=>auth(true))}>{t('Create account','Gumawa ng account')}</button></div>
</form>
<button class="soft" disabled={busy||!authReady} on:click={()=>run(requestPasswordReset)}>{t('Forgot account password?','Nakalimutan ang password ng account?')}</button>
{#if passwordRecovery}<form on:submit|preventDefault={()=>run(updateRecoveredPassword)}>
<label>{t('New account password · 12+ characters','Bagong password ng account · 12+ character')}<input required type="password" minlength="12" autocomplete="new-password" bind:value={secret}/></label><button class="primary" disabled={busy}>{t('Update account password','I-update ang password')}</button></form>{/if}
{/if}</div>
{:else}<p class="note">{t('Online accounts are not configured. This deployment is local-only until the administrator configures Supabase.','Hindi naka-configure ang online account. Lokal lamang ang deployment hanggang mai-set up ng administrator ang Supabase.')}</p>{/if}
{#if db}<form on:submit|preventDefault={()=>run(()=>unlock(page==='restore'))}>
{#if page==='restore'}<label>{t('Backup file','Backup file')}<input required type="file" accept=".klaseko,.tsekna" on:change={e=>rest=e.currentTarget.files?.[0]}/></label>{/if}
<label>{t('Passphrase · 12+ characters','Passphrase · 12+ na character')}<input required type="password" minlength="12" bind:value={pw}/></label>
{#if !pack&&page!=='restore'}<label>{t('Repeat passphrase','Ulitin ang passphrase')}<input required type="password" bind:value={again}/></label>{/if}
<button class="primary" disabled={busy||!!(cloud&&account&&!cloudLoaded)}>{page==='restore'?t('Restore workspace','Ibalik ang workspace'):pack?t('Unlock workspace','Buksan ang workspace'):cloudData?t('Create local passphrase & restore cloud','Gumawa ng local passphrase at ibalik ang cloud'):t('Create workspace','Gumawa ng workspace')}<ArrowRight/></button></form>
{#if page!=='restore'&&!pack}<button on:click={()=>go('restore')}>{t('Restore backup','Ibalik ang backup')}</button>{/if}
{:else}<p>{t('Storage unavailable. Use a regular browser over HTTPS.','Hindi available ang storage. Gumamit ng HTTPS.')}</p>{/if}
<button on:click={()=>enter('home')}>{demo?t('Explore demo','Tingnan ang demo'):t('Back','Bumalik')}</button></section>
{:else if ['home','quizzes','reports'].includes(page)}
{#if page==='home'}
<div class="today"><small>{new Date().toLocaleDateString(fil?'fil-PH':'en-PH',{weekday:'long',month:'long',day:'numeric'})}</small>
<h1>{greeting==='morning'?t('Good morning','Magandang umaga'):greeting==='afternoon'?t('Good afternoon','Magandang hapon'):t('Good evening','Magandang gabi')}, Teacher{displayName?' '+displayName:''}!</h1></div>

{#if !d.classes.length}<section><h2>{t('Start with your first class','Gumawa ng unang klase')}</h2><p>{t('Paste a column of learner codes from Excel. Use fictional records for this pilot.','I-paste ang mga sample code mula sa Excel. Gumamit lang ng halimbawang datos.')}</p><button class="primary" on:click={()=>roster()}><Plus/>{t('Add class','Magdagdag ng klase')}</button></section>
{:else}
<div class="launch tasks">
<button on:click={()=>route('classes')}><UsersRound/>{t('My classes','Mga klase')}<small>{t('Attendance and grades','Pagpasok at marka')}</small></button>
<button on:click={()=>quiz()}><Pencil/>{t('Create exam','Gumawa ng pagsusulit')}<small>{t('Enter a key or import','Susi o dokumento')}</small></button>
<button class="primary" on:click={()=>go('scan')}><ScanLine/>{t('Check papers','Mag-check')}<small>{t('Scan or enter answers','I-scan o ilagay ang sagot')}</small></button>
<button on:click={()=>route('reports')}><ChartNoAxesColumn/>{t('Reports','Mga ulat')}<small>{t('Results and forms','Resulta at mga form')}</small></button></div>
<div class="heading"><h2>{t('Today','Ngayong araw')}</h2><select class="pick" aria-label={t("Working class","Klase")} bind:value={cid} on:change={e=>{if(!demo)pref('lastClass',e.currentTarget.value)}}>{#each d.classes as g}<option value={g.id}>{g.name} {g.forms?.year||""}</option>{/each}</select></div>
{#if activeClass}<button class="line attendanceLink" on:click={()=>route('daily',activeClass.id)}><ClipboardCheck/>{t('Attendance','Pagpasok')} · {unmarked?unmarked+' '+t('unmarked','walang marka'):t('Complete','Kumpleto')}<ChevronRight/></button>{/if}
{/if}
{#if !demo&&savedDraft}<button class="line" on:click={resume}><Pencil/>{t('Resume draft','Ituloy ang draft')} · {savedDraft.name||t('New exam','Bagong pagsusulit')}<ChevronRight/></button>{/if}
{#if !demo&&backupDue}<button class="line" on:click={()=>route('settings')}><ShieldCheck/>{t('Keep a backup of your records','Mag-backup ng mga tala')}<ChevronRight/></button>{/if}






{#if todos.length}<section><h2>{t('Upcoming & overdue','Mga gawain')}</h2>{#each todos.slice(0,3) as task}<button class="line" on:click={()=>route('calendar',task.classId)}>{task.date<localDay()?'! ':''}{task.date} · {task.className} · {task.title}</button>{/each}</section>{/if}




{:else if page==='reports'&&reportGroup}
<h1>{t('Reports','Mga ulat')}</h1>
<p class="note">{t('KlaseKo quiz analytics and printable drafts are local reports, not official DepEd forms. Use DepEd LIS for current official records and templates.','Lokal na ulat at draft lamang ang analytics at napi-print mula sa KlaseKo, hindi opisyal na form ng DepEd. Gamitin ang DepEd LIS para sa kasalukuyang opisyal na rekord at template.')} <a href={officialSources[0].url} target="_blank" rel="noreferrer">DepEd LIS</a> · <a href={officialSources[1].url} target="_blank" rel="noreferrer">{t('DO 006, s. 2025','DO 006, s. 2025')}</a></p>
<label>{t('Class','Klase')}<select value={reportGroup.id} on:change={e=>reportClass=e.currentTarget.value}>{#each d.classes as g}<option value={g.id}>{g.name}</option>{/each}</select></label>
<section>{#each [['SF1',t('Class list','Listahan ng klase')],['SF2',t('Daily Attendance','Arawang pagpasok')],['SF9',t('Report cards','Mga kard')]] as form}
<button class="line" on:click={()=>route('form/'+form[0],reportGroup.id)}><Files/>{form[0]} · {form[1]}<ChevronRight/></button>{/each}
<button class="line" on:click={()=>{cid=reportGroup.id;go('record')}}><FileSpreadsheet/>{t('Class scores','Mga iskor')}<ChevronRight/></button>
<small>{t('Draft forms · Verify before printing','Mga draft · Suriin bago i-print')}</small></section>
{/if}
{#if page!=='home'||d.quizzes.some(v=>v.cid===activeClass?.id)}
<div class="heading"><h2>{page==='home'?t('Continue working','Ituloy ang gawain'):page==='reports'?t('Exam results','Resulta ng pagsusulit'):current}</h2>
{#if page==='home'}<button on:click={()=>go('quizzes')}>{t('View all','Tingnan lahat')}<ArrowRight size={16}/></button>{:else if page!=='reports'}<button class="primary" on:click={()=>quiz()}><Plus/>{t('New exam','Bagong pagsusulit')}</button>{/if}</div>
{#if page!=='home'}<input placeholder={t('Search by class or quiz','Hanapin ang klase o quiz')} bind:value={term}/>{/if}
<section class="cards">
{#each (page==='home'?filtered.filter(v=>v.cid===(c?.id||d.classes[0]?.id)).sort((a,b)=>Number(Object.keys(a.rows).length===group(a,d).names.length)-Number(Object.keys(b.rows).length===group(b,d).names.length)).slice(0,2):page==='reports'?filtered.filter(v=>v.cid===reportGroup?.id):filtered) as v,i}
{@const g=group(v,d)}{@const n=Object.keys(v.rows).length}
<div class="quizrow"><button class="title" on:click={()=>open(v,page==='reports'?'analysis':'detail')}><span class={'stamp s'+i%4}><BookOpen size={20}/></span><span><b>{v.name}</b><small>{g.name} · {v.key.length} {t('items','tanong')}</small></span></button>
<div class="progress"><small>{n} / {g.names.length} {t('checked','na-check')}</small><progress max={g.names.length} value={n}></progress></div>
<span class:done={n===g.names.length} class="pill">{n===g.names.length?t('Complete','Tapos'):n?t('In progress','Ginagawa'):t('New','Bago')}</span>
<button class="soft" on:click={()=>page==='reports'||n===g.names.length?open(v,'analysis'):check(v)}>{page==='reports'||n===g.names.length?t('Results','Resulta'):t('Check','I-check')}<ChevronRight size={16}/></button></div>
{:else}{#if d.classes.length}<p>{t('No exams here yet. Try another class or search.','Walang pagsusulit dito. Pumili ng ibang klase o maghanap muli.')}</p>{:else}<div class="empty"><p>{t('No quizzes found. Start by adding a class.','Walang quiz. Magdagdag muna ng klase.')}</p><button class="primary" on:click={()=>roster()}>{t('Add class','Magdagdag ng klase')}</button></div>{/if}{/each}
</section>
{/if}
{:else if page==='more'}
<h1>{t('Teacher tools','Mga gamit ng guro')}</h1>
{#if d.classes.length}<label>{t('Working class','Klase')}<select bind:value={cid}>{#each d.classes as g}<option value={g.id}>{g.name} {g.forms?.year||''}</option>{/each}</select></label>{/if}
<input type="search" aria-label={t('Search tools','Hanapin ang gamit')} placeholder={t('Search tools, class, quiz or SF2','Hanapin ang gamit, klase, quiz o SF2')} bind:value={term}/>
{#if query}
{#each d.classes.filter(g=>g.name.toLowerCase().includes(query)) as g}<button class="line" on:click={()=>route('forms',g.id)}>{g.name} · {t('School forms','Mga form')}</button>{/each}
{#each filtered as v}<button class="line" on:click={()=>open(v)}>{v.name} · {group(v,d).name}</button>{/each}
{/if}
{#each sections as section}
{#if section.rows.length}<h2 class="category">{section.title}</h2>
<div class="catalog">{#each section.rows as a}
<div class="entry"><button on:click={()=>route(a[0])}><svelte:component this={icons[a[0]]||Files} size={19}/>{a[1]}</button>
<button class="pin" aria-label={t('Pin ','I-pin ')+a[1]} aria-pressed={pins.includes(a[0])} on:click={()=>pin(a[0])}>{pins.includes(a[0])?'★':'☆'}</button></div>
{/each}</div>{/if}
{/each}
{#if query&&!sections.some(x=>x.rows.length)&&!filtered.length&&!d.classes.some(g=>g.name.toLowerCase().includes(query))}<p>{t('No matches. Try SF2 or a class name.','Walang tugma. Subukan ang SF2 o pangalan ng klase.')}</p>{/if}
{:else if page==='tool'&&c}
<h1>{actions.find(a=>a[0]===activeTool)?.[1]}</h1>
{#if demo}<p class="screen">{t('Temporary demo. Use private workspace to keep records.','Demo lang. Gamitin ang pribadong workspace para ma-save ang tala.')}</p>{/if}
<Workspace {d} {cid} {t} mode={activeTool} bind:dirty={dirtyForms} save={saveTool} go={route}/>
{:else if page==='scan'}
<h1>{t('Choose an exam','Pumili ng pagsusulit')}</h1>
<p>{t('Print one QR sheet per learner. Review each capture before saving.','Mag-print ng QR sheet bawat mag-aaral. Suriin bago i-save.')}</p>
{#each d.quizzes as v}<section class="heading"><div><b>{v.name}</b><small>{group(v,d).name} · V{v.version||1} · {Object.keys(v.rows).length}/{group(v,d).names.length}</small></div>
<div class="actions"><button class="soft" on:click={()=>open(v,'sheet')}>{t('QR sheets','Mga QR sheet')}</button>{#if Object.keys(v.rows).length<group(v,d).names.length}<button class="primary" on:click={()=>{check(v);liveActive=String(page)==='check'}}>{t('Open scanner','Buksan ang scanner')}</button><button on:click={()=>check(v)}>{t('Enter answers','Ilagay ang sagot')}</button>{:else}<button on:click={()=>open(v)}>{t('Review scores','Suriin ang mga iskor')}</button>{/if}</div></section>
{:else}<button class="primary" on:click={()=>quiz()}>{t('New quiz','Bagong quiz')}</button>{/each}
{:else if page==='years'}
<h1>{t('School years','Taong panuruan')}</h1>
{#if d.classes.length}
<section><label>{t('Copy roster from','Kopyahin ang listahan mula sa')}<select bind:value={cid}>{#each d.classes as g}<option value={g.id}>{g.name} · {g.forms?.year||'—'}</option>{/each}</select></label>
<label>{t('New school year','Bagong taon')}<input bind:value={schoolYear} placeholder="2026-2027"/></label><label>{t('New class','Bagong klase')}<input bind:value={newClass}/></label>
<p>{t('Copies codes and school details only. Old grades and attendance stay in the original class.','Code at detalye ng paaralan lamang. Mananatili ang dating marka at pagpasok sa lumang klase.')}</p><button class="primary" on:click={()=>run(rollover)}>{t('Create next class','Gumawa ng susunod na klase')}</button></section>
{#each d.classes as g}<button class="toolcard" on:click={()=>{cid=g.id;go('record')}}>{g.name} · {g.forms?.year||'—'} · {g.names.length}</button>{/each}
{:else}<button on:click={()=>roster()}>+ {t('Class','Klase')}</button>{/if}
{:else if page==='admin'}
<h1>{t('School dashboard','Buod ng paaralan')}</h1>
<p>{t('This workspace only. Counts are class enrollments, not distinct learners across teachers.','Workspace lang na ito. Bilang ng pagpapatala bawat klase, hindi natatanging mag-aaral sa buong paaralan.')}</p>
<label>{t('Month','Buwan')}<input type="month" bind:value={schoolMonth}/></label>
<label>{t('School year','Taon')}<select bind:value={yearFilter}><option value="">{t('All','Lahat')}</option>{#each [...new Set(d.classes.map(g=>g.forms?.year).filter(Boolean))] as y}<option value={y}>{y}</option>{/each}</select></label>
{#if !demo&&account&&cloud}<School {cloud} {account} month={schoolMonth} groups={visibleClasses} quizzes={d.quizzes} {t}/>{:else}<button class="soft" on:click={()=>go('settings')}>{t('Shared dashboard · sign in via Settings','Ibinahaging dashboard · mag-sign in sa Settings')}</button>{/if}
{#each visibleClasses as g}
{@const qs=d.quizzes.filter(v=>v.cid===g.id)}
{@const checked=qs.reduce((n,v)=>n+Object.keys(v.rows).length,0)}
{@const days=g.names.map((_,i)=>counts(g.forms||{},i,schoolMonth))}
<section><h2>{g.name} · {g.forms?.year||'—'}</h2>
<div class="summary">{g.names.length} {t('enrollments','nakalista')} · {qs.length} {t('assessments','pagtataya')} · {checked}/{qs.length*g.names.length} {t('checked','na-check')}</div>
<p>{t('Recorded learner-days','Tala ng pagpasok')} · P {days.reduce((n,v)=>n+v.present,0)} / A {days.reduce((n,v)=>n+v.A,0)} / ? {days.reduce((n,v)=>n+v.unknown,0)}</p>
<small>{t('Pending intervention drafts','Kulang na draft')} · {qs.filter(x=>!x.plan&&stats(x).groups.some(g=>g.review.length)).length}</small></section>{/each}
<button on:click={()=>window.print()}>{t('Print','I-print')} / PDF</button>

{:else if page==='forms'&&c}
<Forms start={initialForm} group={c} quizzes={d.quizzes} {demo} {t} save={saveForms} bind:dirty={dirtyForms}/>
{:else if page==='classes'}
<div class="heading"><h1>{current}</h1><button class="primary" on:click={()=>roster()}><Plus/>{t('Add class','Bagong klase')}</button></div>
<div class="actions"><button class="soft" on:click={()=>route('years')}>{t('School years','Taong panuruan')}</button></div>
<input type="search" aria-label={t('Find a class','Maghanap ng klase')} placeholder={t('Find a class','Maghanap ng klase')} bind:value={classSearch}/>
{#each d.classes.filter(g=>g.name.toLowerCase().includes(classSearch.trim().toLowerCase())) as g}
<section class="classRow"><div><h2>{g.name}</h2><small>{g.names.length} {t('learners','mag-aaral')} · {g.names.filter((_,i)=>!g.forms?.['att:'+today+':'+i]).length} {t('unmarked today','walang tala ngayon')}</small></div>
<div class="actions"><button class="primary" on:click={()=>route('daily',g.id)}><ClipboardCheck size={19}/>{t('Attendance','Pagpasok')}</button>
<button class="soft" on:click={()=>route('grade',g.id)}>{t('Grades','Mga marka')}</button>
<button class="soft" on:click={()=>roster(g)}>{t('Students','Mga mag-aaral')}</button></div>
<details><summary>{t('More class actions','Iba pang gawain')}</summary><div class="actions">
<button on:click={()=>route('forms',g.id)}>{t('School forms','Mga form')}</button>
<button on:click={()=>{cid=g.id;go('record')}}>{t('Class record','Mga iskor')}</button>
<button on:click={()=>quiz(g.id)}>{t('Create exam','Gumawa ng pagsusulit')}</button></div></details></section>
{:else}<p>{d.classes.length?t('No match. Try a shorter name.','Walang tugma. Paikliin ang pangalan.'):t('Add your first class to take attendance.','Magdagdag muna ng klase.')}</p>{/each}
{:else if page==='record'&&c}
{@const exams=d.quizzes.filter(v=>v.cid===cid)}
{@const rows=[['Code',...exams.map(v=>v.name+' / '+v.key.length)],...c.names.map((x,i)=>[x,...exams.map(v=>v.rows[i]?[...v.key].filter((k,j)=>v.rows[i][j]===k).length:'—')])]}
<h1>{c.name}</h1><button on:click={()=>exportRows(rows)}>CSV</button><button on:click={()=>window.print()}><Printer/>PDF</button>
<section class="scroll"><table><tbody>{#each rows as row}<tr>{#each row as x}<td>{x}</td>{/each}</tr>{/each}</tbody></table></section>
{:else if page==='roster'}
<section class="narrow"><h1>{t('Class and students','Klase at mga mag-aaral')}</h1><form on:submit|preventDefault={()=>run(saveClass)}>
<label>{t('Class name','Pangalan ng klase')}<input required bind:value={name} placeholder="6 • Rizal"/></label>
<details><summary>{t('Teacher and school details (optional)','Guro at paaralan (opsyonal)')}</summary>
<label>{t('Adviser','Tagapayo')}<input maxlength="80" bind:value={teacher}/></label>
<label>{t('School','Paaralan')}<input maxlength="120" bind:value={school}/></label>
<label>{t('School year','Taong panuruan')}<input placeholder="2026-2027" maxlength="9" bind:value={year}/></label></details>
<label>{t('Learner codes · one per line, or paste a column from Excel','Code ng mag-aaral · isang linya bawat code o i-paste mula Excel')}<textarea required rows="7" bind:value={list}></textarea></label>
<RosterUpload bind:list {t}/>
<button class="primary" disabled={busy}>{t('Save class','I-save ang klase')}</button></form>
{#if edit}<button class="danger" on:click={()=>confirmDelete()&&run(()=>commit({classes:d.classes.filter(g=>g.id!==cid),quizzes:d.quizzes.filter(v=>v.cid!==cid)},'classes'))}><Trash2/>{t('Delete class and quizzes','Burahin ang klase at mga quiz')}</button>{/if}</section>
{:else if page==='quiz'}
<section class="narrow"><h1>{edit?t('Edit quiz','I-edit ang quiz'):t('New quiz','Bagong quiz')}</h1>{#if !demo&&!edit&&!parent&&version===1&&saveState}<small role="status">{saveState==="failed"?t("Draft not saved","Hindi na-save"):saveState==="saving"?t("Saving…","Sine-save…"):t("Draft saved on this device","Na-save ang draft sa device")}</small>{/if}<form on:submit|preventDefault={()=>run(saveQuiz)}>
<label>{t('Class','Klase')}<select bind:value={cid} disabled={edit||!!parent}>{#each d.classes as g}<option value={g.id}>{g.name}</option>{/each}</select></label>
<label>{t('Exam title','Pamagat')}<input required bind:value={name}/></label>
{#if !edit&&!questionMode}<div class="modes examModes"><button type="button" aria-pressed={!advanced} on:click={()=>advanced=false}>{t('Quick answer key','Susi lang')}</button><button type="button" aria-pressed={advanced} on:click={()=>advanced=true}>{t('Import exam','Mag-import')}</button><button type="button" on:click={startQuestions}>{t('Write questions','Sumulat ng tanong')}</button></div>{/if}
{#if advanced}{#if !edit}<details open><summary>{t('Import Word or PDF','Mag-import ng Word o PDF')}</summary><p>{t('Number each question. Use A. B. C. D. and an optional Answer key section. Text only, no scanned PDFs.','Lagyan ng bilang at A. B. C. D. Isama ang Answer key kung mayroon. Teksto lang, walang scanned PDF.')}</p><input aria-label="DOCX / PDF" type="file" accept=".docx,.pdf" disabled={importing} on:change={e=>{const f=e.currentTarget.files?.[0];if(f)loadDocument(f)}}/>
<label>{t('Review source text','Suriin ang teksto')}<textarea rows="7" bind:value={sourceText}></textarea></label>
<button type="button" class="soft" disabled={importing||!sourceText.trim()} on:click={()=>{if(!items.length||confirm(t('Replace draft items?','Palitan ang mga tanong?')))convert()}}>{importing?'…':t('Convert questions','I-convert ang tanong')}</button></details>
<label>{t('Import a KlaseKo quiz (.json, includes key)','Mag-import ng quiz (.json, may susi)')}<input type="file" accept=".json" on:change={e=>{const f=e.currentTarget.files?.[0];if(f)importQuiz(f)}}/></label>{/if}{/if}
{#if questionMode}
<h2>{t('Questions','Mga tanong')} · {items.length}/100</h2>
<details><summary>{t('Item bank from saved quizzes','Mga tanong mula sa naka-save na quiz')} ({bank.length})</summary>
<input aria-label={t('Search bank','Maghanap')} bind:value={bankQuery} placeholder={t('Question or competency','Tanong o kasanayan')}/>
{#each bank.slice(0,40) as entry}<button type="button" on:click={()=>addItem(entry)}>+ {entry.skill} · {entry.text}</button>{/each}</details>
{#each items as item,i}
<details class="item" open={i===items.length-1}><summary>{i+1}. {item.text||t('New question','Bagong tanong')} · {item.key}</summary>
<label>{t('Question','Tanong')}<textarea bind:value={item.text}></textarea></label>
<button type="button" class="soft" on:click={()=>{if(item.choices.some(Boolean)&&!confirm(t('Replace choices?','Palitan ang mga pagpipilian?')))return;item.choices=item.choices.length===4?['True','False']:['','','',''];item.key='A'}}>{item.choices.length===4?'True / False':'A–D'}</button>
{#each [...'ABCD'.slice(0,item.choices.length)] as l,j}<label>{l}<input bind:value={item.choices[j]}/></label>{/each}
<label>{t('Correct choice','Tamang sagot')}<select bind:value={item.key}><option value="">—</option>{#each [...'ABCD'.slice(0,item.choices.length)] as l}<option>{l}</option>{/each}</select></label>
<label>{t('Competency','Kasanayan')}<input bind:value={item.skill}/></label>
<div class="actions"><button type="button" on:click={()=>addItem(item)}>{t('Duplicate','Kopyahin')}</button><button type="button" disabled={items.length===1} on:click={()=>items=items.filter((_,j)=>j!==i)}>{t('Remove','Alisin')}</button></div></details>
{/each}
<button type="button" class="soft" disabled={items.length>=100} on:click={()=>addItem(emptyItem())}>+ {t('Add question','Magdagdag ng tanong')}</button>
<p>Key · {items.map(x=>x.key).join('')}</p>
{:else}
{#if advanced||edit}<button type="button" class="soft" on:click={startQuestions}>{t('Write questions or reuse items','Gumawa o gumamit ng dating tanong')}</button>{/if}

<AnswerPad bind:value={quizkey} {t}/>



<label>{t('Target score (%)','Target na iskor (%)')}<input type="number" required min="1" max="100" bind:value={target}/></label>
<details open={!!mapping}><summary>{t('Advanced · Skills','Iba pa · Kasanayan')}</summary><label>{t('Skills by item range · optional','Kasanayan bawat grupo · opsyonal')}<textarea bind:value={mapping} placeholder="Fractions: 1-4"></textarea></label></details>
{/if}

{#if draftKey.length}<details><summary>TOS · {draftKey.length}/100</summary>
{#each blueprint(draftKey,mapping,items,questionMode) as row}<div>{row}</div>{/each}</details>{/if}
<button disabled={busy} class="primary">{t('Save exam','I-save ang pagsusulit')}</button></form></section>
{:else if page==='settings'}
<section><h1>{current}</h1><button class="soft" on:click={language}><Globe2/>{fil?'English':'Filipino'}</button>
<h2>{t('Reading preferences','Pagbasa')}</h2>
<label>{t('Text size','Laki ng teksto')}<select value={size} on:change={e=>{size=e.currentTarget.value;appearance()}}><option value="standard">{t('Standard','Karaniwan')}</option><option value="large">{t('Large','Malaki')}</option><option value="xl">{t('Extra large','Mas malaki')}</option></select></label>
<button class="soft" aria-pressed={contrast} on:click={()=>{contrast=!contrast;appearance()}}>{contrast?'✓ ':''}{t('High contrast','Mataas na contrast')}</button>
<details><summary>{t('Quick help','Gabay')}</summary><p>{t('Add a class first. Open Attendance to mark learners. For paper checking, create an exam and print its QR sheets. Review each scan before saving.','Gumawa ng klase. Itala ang pagpasok. Gumawa ng pagsusulit at i-print ang QR sheet nito. Suriin ang scan bago i-save.')}</p></details>
{#if demo}<p>{t('Demo data only. Create a private workspace to keep records.','Demo lang. Gumawa ng pribadong workspace para ma-save ang record.')}</p><button class="primary" on:click={()=>{if(leaveForms()&&(!demo||confirm(t('Leave practice? Temporary changes will be cleared.','Aalis sa demo? Mabubura ang mga pagbabago.'))))lock()}}>{t('My workspace','Sariling workspace')}</button>
{:else}<p>{t('Your workspace is encrypted on this browser and locks after 10 minutes of inactivity. Keep regular backups.','Naka-encrypt ang workspace sa browser at nagla-lock matapos ang 10 minutong walang gamit. Mag-backup nang regular.')}</p>
<p>{t('Without a signed-in account, records stay on this browser. With account sync enabled, full records are recoverable from Supabase and are not end-to-end encrypted. Clearing browser data can erase local records. CSV, Excel and printouts are not encrypted.','Kung walang account, mananatili ang record sa browser na ito. Kapag naka-enable ang account sync, maaaring mabawi ang buong record mula sa Supabase at hindi ito end-to-end encrypted. Maaaring mawala ang lokal na kopya kapag nilinis ang browser. Walang encryption ang CSV, Excel at printout.')}</p><StorageStatus {t}/>
<div class="actions"><button class="primary" on:click={()=>{download('KlaseKo.klaseko',JSON.stringify(pack));backupDue=false;pref('backup',String(Date.now()))}}><Download/>{t('Backup','I-backup')}</button><button class="soft" on:click={()=>go('restore')}>{t('Restore','Ibalik')}</button><button on:click={()=>{if(leaveForms()&&(!demo||confirm(t('Leave practice? Temporary changes will be cleared.','Aalis sa demo? Mabubura ang mga pagbabago.'))))lock()}}><LockKeyhole/>{t('Lock','I-lock')}</button></div>
{#if cloud}<h2>{t('Account & automatic sync','Account at awtomatikong sync')}</h2>
<p>{t('Recoverable full records are synced automatically after local saves. Supabase project administrators may access these records; this is not end-to-end encryption. Use only with school authorization.','Awtomatikong sini-sync ang buong record pagkatapos mag-save. Maaaring makita ito ng Supabase project administrator; hindi ito end-to-end encryption. Gamitin lamang nang may pahintulot ng paaralan.')}</p>
{#if account}<p>{email} · {t('Cloud status','Status ng cloud')} · {cloudSyncState}</p>
{#if cloudConflict}<div class="warn" role="alert">{t('Local and cloud records differ. Resolve the conflict before syncing.','Magkaiba ang local at cloud record. Lutasin muna ang conflict bago mag-sync.')}</div><div class="actions">{#if cloudData}<button class="primary" on:click={()=>run(()=>resolveCloudConflict('cloud'))}>{t('Restore cloud version','Ibalik ang cloud')}</button>{/if}<button class="soft" on:click={()=>run(()=>resolveCloudConflict('local'))}>{t('Use this device','Gamitin ang device na ito')}</button></div>{/if}
<div class="actions"><button class="soft" on:click={()=>run(loadCloudRecord)}>{t('Refresh cloud status','I-refresh ang status ng cloud')}</button><button class="soft" on:click={()=>run(syncNow)}>{t('Sync now','I-sync ngayon')}</button></div>
<button class="soft" on:click={()=>run(async()=>{await cloud.auth.signOut({scope:'local'})})}>{t('Sign out','Mag-sign out')}</button>
<h3>{t('Optional encrypted snapshot','Opsyonal na encrypted snapshot')}</h3><p>{t('This separate backup remains encrypted with your local workspace passphrase.','Hiwalay ito sa awtomatikong sync at naka-encrypt gamit ang local passphrase.')}</p><button on:click={()=>run(()=>sync(true))}>{t('Upload encrypted snapshot','I-upload ang encrypted snapshot')}</button><button on:click={()=>run(()=>sync(false))}>{t('Download encrypted snapshot','I-download ang encrypted snapshot')}</button>
{:else}
<form on:submit|preventDefault={()=>run(()=>auth(false))}>
<label>Email<input type="email" required autocomplete="email" bind:value={email}/></label>
<label>{t('Cloud password · different from your local passphrase','Password sa cloud · iba sa lokal na passphrase')}<input required type="password" autocomplete="current-password" minlength="12" bind:value={secret}/></label>
<div class="actions"><button class="primary" disabled={busy||!authReady}>{t('Sign in','Mag-sign in')}</button><button type="button" class="soft" disabled={busy||!authReady} on:click={()=>run(()=>auth(true))}>{t('Create cloud account','Gumawa ng cloud account')}</button></div>
</form><button class="soft" disabled={busy||!authReady} on:click={()=>run(requestPasswordReset)}>{t('Forgot account password?','Nakalimutan ang password ng account?')}</button>{#if passwordRecovery}<form on:submit|preventDefault={()=>run(updateRecoveredPassword)}><label>{t('New account password','Bagong password ng account')}<input type="password" required minlength="12" autocomplete="new-password" bind:value={secret}/></label><button class="primary">{t('Update account password','I-update ang password')}</button></form>{/if}{/if}
{:else}<p>{t('Cloud services are not configured. Use an encrypted file to move between devices.','Walang nakakabit na cloud. Gamitin ang encrypted file para lumipat ng device.')}</p>{/if}
<button class="danger" on:click={()=>confirmDelete()&&run(async()=>{await transact(db,pack,null);pack=null;lock()})}><Trash2/>{t('Erase local workspace','Burahin ang lokal na workspace')}</button>{/if}</section>
{:else if q&&c&&s}
{@const prev=d.quizzes.find(x=>x.id===q?.parent)}
<div class="heading"><button on:click={()=>go(page==='detail'?'home':'detail')}><ArrowLeft size={18}/>{page==='detail'?t('Home','Home'):q.name}</button><button on:click={()=>window.print()}><Printer size={18}/>{t('Print / PDF','I-print / PDF')}</button></div>
{#if page==='detail'||page==='analysis'}
<section><small>{c.name} · {q.key.length} {t('items','tanong')}</small><h1>{q.name} · V{q.version||1}</h1>
<div class="summary"><b>{s.n}/{c.names.length} {t('checked','na-check')}</b><b>MPS {s.n?s.mps.toFixed(1)+'%':'—'}</b><b>{t('Target','Target')} {q.target}%</b></div>
<p>{t('MPS uses checked papers only. A blank counts as incorrect.','Na-check lang ang kasama sa MPS. Mali ang blanko.')} {s.n} × {q.key.length} = {s.n*q.key.length} {t('responses','sagot')} · {c.names.length-s.n} {t('pending','hindi pa nasusuri')}</p>
{#if s.n}
<details><summary>{t('What to revisit','Dapat balikan')} · {s.scores.filter(x=>100*x/q!.key.length<q!.target).length} {t('below target','mababa sa target')}</summary>
<p>{t('Items below target','Mga bilang na mababa sa target')} · {s.hits.flatMap((x,i)=>100*x/s!.n<q!.target?[i+1]:[]).join(', ')||'—'}</p>
{#each s.groups as gr}{#if gr.review.length}<p><b>{gr.tag}</b> · {gr.review.map(i=>c!.names[i]).join(', ')}</p>{/if}{/each}</details>{/if}
{#if prev}<p>{compare(q,prev)}</p>{/if}
<div class="actions">
{#if s.n<c.names.length}<button class="primary" on:click={()=>check(q!)}><ScanLine/>{t('Check next','Susunod')}</button>{/if}
<button class="soft" on:click={()=>go('sheet')}>{t('Answer sheet','Sagutang papel')}</button>
<button class="soft" on:click={()=>go(page==='detail'?'analysis':'detail')}>{page==='detail'?t('Item analysis','Pagsusuri'):t('Scores','Mga iskor')}</button>
{#if s.n}<button class="soft" on:click={()=>{draft=q?.plan??generate();go('plan')}}>{t('Intervention','Interbensyon')}</button>{/if}
<button on:click={()=>duplicate(q!)}>{t('Duplicate / new version','Kopya / bagong bersyon')}</button>
<button on:click={()=>exportQuiz(q!)}>Quiz JSON</button>
{#if q.items?.length}<button on:click={()=>go('exam')}>{t('Question paper','Mga tanong')}</button>{/if}
<button on:click={()=>quiz(cid,q)}><Pencil size={16}/>{t('Edit','I-edit')}</button>
<button on:click={()=>report(true)}><FileSpreadsheet size={16}/>Excel</button><button on:click={()=>report()}>CSV</button></div></section>
{#if page==='detail'}{#key q.id}<LinkScores group={c} quiz={q} {t} save={saveTool}/>{/key}<section><h2>{t('Scores','Mga iskor')}</h2><button class="soft" aria-pressed={missingOnly} on:click={()=>missingOnly=!missingOnly}>{missingOnly?t('Show all','Lahat'):t('Pending only','Hindi pa nasusuri')} · {c.names.length-s.n}</button><input bind:value={term} placeholder={t('Find learner code','Hanapin ang code')}/>
{#each c.names as x,i}{#if (!missingOnly||!q.rows[i])&&x.toLowerCase().includes(term.toLowerCase())}<div class="line"><b>{x}</b><span>{q.rows[i]?s.scores[s.ids.indexOf(String(i))]+'/'+q.key.length:'—'}</span>{#if q.rows[i]}<button on:click={()=>individual=individual===i?-1:i}>{t('Details','Detalye')}</button>{/if}<button class="soft" on:click={()=>check(q!,i)}>{q.rows[i]?t('Review','Suriin'):t('Check','I-check')}</button></div>
{#if individual===i&&q.rows[i]}<div class="note">{t('Missed items · response → key','Mga mali · sagot → susi')}<br/>{[...q.key].flatMap((k,j)=>q!.rows[i][j]===k?[]:[(j+1)+'. '+q!.rows[i][j]+' → '+k+' ('+q!.tags[j]+')']).join(' · ')||'✓'}</div>{/if}{/if}{/each}</section>
{#if linkedBook(c,q)}<p>{t('Remove the gradebook link before deleting this quiz.','Alisin muna ang koneksyon sa markahan bago burahin ang quiz.')}</p>{:else}<button class="danger" on:click={()=>confirmDelete()&&run(()=>commit({...d,quizzes:d.quizzes.filter(v=>v.id!==selected)},'home'))}><Trash2/>{t('Delete quiz','Burahin ang quiz')}</button>{/if}
{:else}<section class="scroll"><h2>{t('Skill breakdown · TOS','Buod ng kasanayan · TOS')}</h2>
{#each s.groups as a}<div class="line"><b>{a.tag} · {(100*a.ii.length/q.key.length).toFixed(1)}%</b><span>{a.ii.map(i=>i+1).join(', ')}</span><b>{s.n?a.rate.toFixed(1)+'%':'—'}</b></div>{/each}
<h2>{t('Item analysis','Pagsusuri')}</h2>{#if s.n}<p>Mean {s.mean.toFixed(2)} · Median {s.median} · SD {s.sd.toFixed(2)}</p>{:else}<p>{t('No papers scored.','Wala pang iskor.')}</p>{/if}
<p>{t('D compares the top and bottom 27%. Review manually for fewer than 10 papers or tied cutoffs. Suggestions only.','Ang D ay paghahambing ng mataas at mababang 27%. Suriin kung kulang sa 10 o tabla sa hangganan. Gabay lang ito.')}</p><table><tbody><tr><th>#</th><th>Key</th><th>{t('Correct','Tama')}</th><th>%</th><th>A / B / C / D / –</th></tr>
{#each s.hits as v,i}<tr><td>{i+1}</td><td>{q.key[i]}</td><td>{v}/{s.n}</td><td>{s.n?(100*v/s.n).toFixed(1):'—'}</td><td>{s.items[i].index?.toFixed(2)??'—'}</td><td>{s.items[i].action}</td><td>{[...'ABCD-'].map(k=>s!.ids.filter(id=>q!.rows[id][i]===k).length).join(' / ')}</td></tr>{/each}</tbody></table></section>{/if}
{:else if page==='check'}
<section class="narrow"><small>{c.name} · {q.name}</small><h1>{c.names[index]}</h1>
<p>V{q.version||1} · {stamp(q)} · {t('Keep all four squares in focus, evenly lit, flat and upright. Crop close.','Kunan nang tuwid at malinaw ang apat na sulok. Pantayin ang ilaw at i-crop nang malapit.')}</p>
<Live bind:auto={liveActive} {t} capture={frame} paused={photo||!!answer||busy}/>
{#if scanMsg||qrStatus}<p class="note" role="status">{qrStatus||scanMsg}</p>{/if}
{#if photo}<button class="soft" on:click={()=>{answer=rawScan=error=qrStatus=scanMsg='';photo=verified=false}}>{t('Retake','Kunan muli')}</button>{/if}
<label class="scan"><ScanLine/>{t('Camera or photos · beta','Camera o larawan · beta')}<input type="file" accept="image/*" multiple disabled={busy} on:change={e=>{queue=Array.from(e.currentTarget.files??[]);e.currentTarget.value='';if(queue.length)run(async()=>{await nextImage()})}}/></label>
{#if queue.length}<p>{queue.length} {t('queued · Save & next follows unscored roster order. Check each code.','nakapila · Susundan ang listahang wala pang iskor. Suriin ang code.')}</p>{/if}
<canvas hidden={!photo} bind:this={canvas}></canvas>
{#if photo}
<label>{t('Match the learner code','Itugma ang code')}<select bind:value={index} on:change={()=>{verified=false;qrStatus=t('Manual code selected','Manu-manong pinili')}}>{#each c.names as code,i}<option value={i}>{code} {q.rows[i]?'✓':''}</option>{/each}</select></label>
{#if rawScan}
<p role="status">{t('Unresolved','Suriin')} · {[...answer].filter(v=>v==='?').length}</p>
<div class="marks">{#each [...rawScan] as v,i}<button class:alertmark={answer[i]==='?'} class:chosen={focusItem===i} on:click={()=>focusItem=i}>{i+1}. {answer[i]||'?'} {reason(flags[i])}</button>{/each}</div>
<b>#{focusItem+1} · {t('Read','Nabasa')} {rawScan[focusItem]} → {answer[focusItem]}</b>
<div class="pad">{#each [...'ABCD-'] as l}<button on:click={()=>editMark(focusItem,l)}>{l}</button>{/each}</div>
{/if}
<label class="approve"><input type="checkbox" bind:checked={verified}/>{t('I checked the code, version and every mark.','Nasuri ko ang code, bersyon at bawat sagot.')}</label>
<button on:click={()=>{photo=false;answer=rawScan='';flags=[];error=''}}>{t('Use manual entry','Manu-manong sagot')}</button>
{/if}


{#if !rawScan}
<label>{t('Answers · use – for a blank','Mga sagot · – para sa blanko')}<input class="ans" disabled={busy} value={answer} on:input={e=>answer=e.currentTarget.value.toUpperCase().replace(/\s/g,'').replaceAll('–','-')}/></label>
<div class="pad">{#each [...'ABCD-','⌫'] as k}<button class="soft" on:click={()=>answer=k==='⌫'?answer.slice(0,-1):answer.includes('?')?answer.replace('?',k):answer+k}>{k}</button>{/each}</div>
{/if}
<p>{answer.length}/{q.key.length} · {answer.length===q.key.length&&!answer.includes('?')?t('Score','Iskor')+' '+[...answer].filter((k,j)=>q!.key[j]===k).length+'/'+q.key.length:''}</p>
<div class="actions"><button class="primary" disabled={busy||photo&&(!verified||answer.includes('?'))} on:click={()=>run(()=>score(queue.length>0))}><Check/>{t('Save score','I-save')}</button><button disabled={busy||photo&&(!verified||answer.includes('?'))} on:click={()=>run(()=>score(true))}>{t('Save & next','I-save at susunod')}</button>
{#if q.rows[index]}<button class="danger" on:click={()=>{if(confirmDelete()){const rows={...q!.rows};delete rows[index];run(()=>replace({...q!,rows}))}}}>{t('Clear','Alisin')}</button>{/if}</div></section>
{:else if page==='exam'}<section><h1>{q.name} · V{q.version||1}</h1><p>Code __________________ · {stamp(q)}</p>
{#each q.items??[] as it,i}<article><b>{i+1}. {it.text}</b>{#each it.choices as choice,j}<div>{'ABCD'[j]}. {choice}</div>{/each}</article>{/each}</section>
{:else if page==='sheet'}<Sheet {q} {c} {t}/>
{:else if page==='plan'}
<section><h1>{t('Intervention plan','Plano ng interbensyon')}</h1><p>{t('Review this draft. Refresh after scoring changes.','Suriin ang draft. I-update kapag nagbago ang iskor.')}</p>
<textarea class="screen" rows="10" bind:value={draft}></textarea><div class="print">{draft}</div>
<div class="actions"><button class="primary" on:click={()=>run(()=>replace({...q!,plan:draft}))}>{t('Save','I-save')}</button><button on:click={()=>draft=generate()}>{t('Refresh','I-update')}</button><button on:click={()=>go('worksheet')}>{t('Worksheet','Pagsasanay')}</button><button on:click={()=>quiz(cid,q,true)}>Post-test</button></div></section>
{:else if page==='worksheet'}<section><h1>{q.name}</h1><p>Code ____________________</p>{#each s.groups as a}<h2>{a.tag} · {a.ii.map(i=>i+1).join(', ')}</h2><p>{t('Pick one item. What is the question asking?','Pumili ng isang bilang. Ano ang hinihingi ng tanong?')}</p><hr/><p>{t('Show your solution and explain how to check it.','Ipakita ang solusyon at paano susuriin ang sagot.')}</p><hr/><hr/>{/each}</section>
{/if}
{/if}
</main>
</div></div>



