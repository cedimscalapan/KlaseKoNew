// Each class owns a flat dictionary of confirmed inputs. Blank is unknown.
export const forms = [
 ['SF1','School register','Talaan ng klase'],
 ['SF2','Daily attendance','Arawang pagpasok'],
 ['SF3','Books issued and returned','Hiram at balik ng libro'],
 ['SF4','Monthly movement and attendance','Paglipat at pagpasok'],
 ['SF5','Promotion and proficiency','Pag-angat at pagkatuto'],
 ['SF5K','Kinder assessment','Pagsusuri sa Kinder'],
 ['SF5A','SHS learner status','Katayuan sa SHS'],
 ['SF5B','SHS completion checklist','Mga kailangan sa SHS'],
 ['SF6','Promotion summary','Buod ng pag-angat'],
 ['SF7','Staff assignments','Gawain ng mga guro'],
 ['SF8','Health and nutrition record','Tala ng kalusugan'],
 ['SF9','Learner progress','Ulat ng pagkatuto'],
 ['SF10','Academic history','Kasaysayan ng pag-aaral'],
 ['IR','Incident notes','Tala ng insidente'],
 ['RF01','LRN merge','Pagsasama ng LRN'],
 ['RF02','LRN reactivation','Muling pag-activate ng LRN'],
 ['RF03','Enrollment issue','Problema sa pagpapatala'],
 ['RF04','LRN unmerge','Paghihiwalay ng LRN'],
 ['RF05','UAMS and school concerns','UAMS at usapin ng paaralan'],
 ['RF06','School ID merge','Pagsasama ng School ID'],
 ['RF07','Reopen enrollment or EOSY','Pagbubukas muli ng enrollment o EOSY'],
 ['RF08','Transfer issue','Usapin sa paglipat'],
 ['RF09','Unenrollment','Pag-alis sa enrollment'],
 ['RF10','Calendar update','Pagbabago ng kalendaryo']
]
export const profile=[
 ['school','School','Paaralan'],['schoolId','School ID','ID ng paaralan'],['year','School year','Taong panuruan'],['adviser','Adviser','Tagapayo'],['grade','Grade level','Baitang'],['section','Section','Seksyon'],['region','Region','Rehiyon'],['division','Division','Dibisyon'],['district','District','Distrito'],['head','School head','Punong guro'],['track','SHS track / strand','Track / strand sa SHS']
]
export function counts(state,index,month){
 const days=Object.keys(state).filter(k=>k.startsWith('day:'+month+'-')&&state[k]==='1').sort()
 const totals={P:0,A:0,L:0,unknown:0}
 for(const k of days){
 const mark=state['att:'+k.slice(4)+':'+index]
 if(['P','A','L'].includes(mark))totals[mark]++
 else totals.unknown++
 }
 return {...totals,days:days.length,present:totals.P+totals.L}
}
export function validateForms(state){
 if(state===undefined)return true
 return state&&typeof state==='object'&&!Array.isArray(state)&&Object.entries(state).every(([k,v])=>k.length<200&&typeof v==='string'&&v.length<=500)
}
export function assignments(id,st,i,opts,t){
 const {date,month,period,subject,book,slot}=opts
 const a=(key,en,fil,type='text',choices=[])=>({key,label:t(en,fil),type,choices})
 const status=a('status:'+i,'Confirmed decision','Kumpirmadong pasya','select',[
 ['promoted',t('Promoted','Umakyat')],['retained',t('Retained','Nanatili')],['conditional',t('Conditional','May kondisyon')],['pending',t('Pending','Naghihintay')]])
 const average=a('average:'+i,'Verified average','Beripikadong average','grade')
 const g=subject+':'+i
 const academic=[a('term:'+period+':'+g,'Period grade','Marka ng yugto','grade'),a('final:'+g,'Final grade','Pinal na marka','grade'),a('comment:'+g,'Remarks','Puna')]
 const key=id+':'+slot+':'+i+':'
 switch(id){
 case 'SF1':return [a('name:'+i,'Display name','Pangalan'),a('lrn:'+i,'LRN (12 digits)','LRN (12 digit)','lrn'),a('sex:'+i,'Sex','Kasarian','select',[['M','M'],['F','F']]),a('dob:'+i,'Birth date','Petsa ng kapanganakan','date'),a('enrol:'+i,'Enrollment date','Petsa ng pagpapatala','date')]
 case 'SF2':return [a('att:'+date+':'+i,'Attendance','Pagpasok','select',[['P',t('Present','Pumasok')],['A',t('Absent','Lumiban')],['L',t('Late','Nahuli')]])]
 case 'SF3':return [a('issued:'+book+':'+i,'Issued','Petsa ng hiram','date'),a('returned:'+book+':'+i,'Returned','Petsa ng balik','date'),a('condition:'+book+':'+i,'Condition / notes','Kondisyon / puna')]
 case 'SF4':return [a('move:'+month+':'+i,'Movement','Pagbabago','select',[['none',t('No change','Walang pagbabago')],['in',t('Transferred in','Lumipat papasok')],['out',t('Transferred out','Lumipat palabas')],['left',t('Left school','Tumigil')]]),a('moveNote:'+month+':'+i,'Date / note','Petsa / tala')]
 case 'SF5':return [average,status,a('proficiency:'+i,'Verified proficiency','Antas ng pagkatuto')]
 case 'SF5K':return [a('kinder:'+i,'Assessment outcome','Resulta ng pagsusuri'),a('kNote:'+i,'Development notes','Tala ng pag-unlad')]
 case 'SF5A':return [a('shs:'+period+':'+i,'Verified term status','Katayuan sa yugto'),a('units:'+period+':'+i,'Completed subjects','Natapos na asignatura')]
 case 'SF5B':return [a('shsComplete:'+i,'Requirements checked','Nasuring kinakailangan','select',[['complete',t('Complete','Kumpleto')],['pending',t('Pending','Kulang')]]),a('shsNeed:'+i,'Outstanding requirements','Kulang na kinakailangan')]
 case 'SF6':return []
 case 'SF7':return [a(key+'staff','Staff name or code','Pangalan o code'),a(key+'role','Position','Posisyon'),a(key+'assignment','Subject / assignment','Asignatura / gawain'),a(key+'hours','Schedule / hours','Iskedyul / oras')]
 case 'SF8':return [a(key+'when','Measured on','Petsa ng pagsukat','date'),a(key+'height','Height (cm)','Taas (cm)','measure'),a(key+'weight','Weight (kg)','Timbang (kg)','measure'),a(key+'record','Verified category','Beripikadong kategorya')]
 case 'SF9':return academic
 case 'SF10':return [academic[1],academic[2],average,status]
 default:return [a(key+'when','Date','Petsa','date'),a(key+'issue',id==='IR'?'Incident summary':'Issue to check',id==='IR'?'Buod ng insidente':'Susuriing problema'),a(key+'action','Action requested','Hinihiling na aksyon'),a(key+'evidence','Reference / documents checked','Sanggunian / nasuring dokumento'),a(key+'follow','Follow-up','Susunod na hakbang')]
 }
}
export function valid(type,value){
 if(!value)return true
 if(type==='lrn')return /^\d{12}$/.test(value)
 if(type==='grade'||type==='measure')return /^\d+(\.\d{1,2})?$/.test(value)&&(type==='grade'?Number(value)<=100:Number(value)>0)
 return true
}
export function markMissing(st,date,size){
 const next={...st,['day:'+date]:'1'}
 for(let i=0;i<size;i++)if(!next['att:'+date+':'+i])next['att:'+date+':'+i]='P'
 return next
}

