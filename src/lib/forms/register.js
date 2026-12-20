// Each class owns a flat dictionary of confirmed inputs. Blank is unknown.
export const forms = [
 ['SF1','School Register','Talaan ng klase'],
 ['SF2',"Learner's Daily Class Attendance",'Arawang tala ng pagpasok'],
 ['SF3','Books Issued and Returned','Hiram at balik ng libro'],
 ['SF4','Summary Enrollment and Movement of Learners · school-head summary','Buod ng pagpapatala at paglipat ng mag-aaral · buod para sa school head'],
 ['SF5','Report on Promotion','Ulat sa pag-angat'],
 ['SF5K','Kindergarten assessment worksheet · verify official form ID','Worksheet ng pagsusuri sa Kinder · beripikahin ang opisyal na ID'],
 ['SF5A','SHS semester worksheet · official template not bundled','Worksheet ng semestre sa SHS · wala rito ang opisyal na template'],
 ['SF5B','SHS completion worksheet · official template not bundled','Worksheet ng pagtatapos sa SHS · wala rito ang opisyal na template'],
 ['SF6','Summary Report on Promotion · school-head summary','Buod na ulat sa pag-angat · buod para sa school head'],
 ['SF7','Inventory of School Personnel','Talaan ng mga tauhan ng paaralan'],
 ['SF8','Learner Basic Health Profile','Pangunahing kalusugan ng mag-aaral'],
 ['SF9','Learner Progress Report Card','Kard ng pag-unlad ng mag-aaral'],
 ['SF10',"Learner's Permanent Academic Record",'Permanenteng rekord pang-akademiko ng mag-aaral'],
 ['IR','Local incident worksheet · not an official DepEd form','Lokal na tala ng insidente · hindi opisyal na form ng DepEd'],
 ['RF01','Local LIS support worksheet · use the official portal','Lokal na worksheet para sa LIS · gamitin ang opisyal na portal'],
 ['RF02','Local LIS support worksheet · use the official portal','Lokal na worksheet para sa LIS · gamitin ang opisyal na portal'],
 ['RF03','Local LIS support worksheet · use the official portal','Lokal na worksheet para sa LIS · gamitin ang opisyal na portal'],
 ['RF04','Local LIS support worksheet · use the official portal','Lokal na worksheet para sa LIS · gamitin ang opisyal na portal'],
 ['RF05','Local LIS support worksheet · use the official portal','Lokal na worksheet para sa LIS · gamitin ang opisyal na portal'],
 ['RF06','Local LIS support worksheet · use the official portal','Lokal na worksheet para sa LIS · gamitin ang opisyal na portal'],
 ['RF07','Local LIS support worksheet · use the official portal','Lokal na worksheet para sa LIS · gamitin ang opisyal na portal'],
 ['RF08','Local LIS support worksheet · use the official portal','Lokal na worksheet para sa LIS · gamitin ang opisyal na portal'],
 ['RF09','Local LIS support worksheet · use the official portal','Lokal na worksheet para sa LIS · gamitin ang opisyal na portal'],
 ['RF10','Local LIS support worksheet · use the official portal','Lokal na worksheet para sa LIS · gamitin ang opisyal na portal']
]
export const officialSources=[
 {label:'DepEd LIS · official records and current templates',url:'https://lis.deped.gov.ph/'},
 {label:'DepEd Order No. 006, s. 2025 · streamlining school forms and reports',url:'https://www.deped.gov.ph/2025/03/20/march-20-2025-do-006-s-2025-guidelines-on-the-streamlining-of-school-forms-and-reports-accomplished-by-teachers/'},
 {label:'DepEd Memorandum No. 029, s. 2026 · digitization of school forms',url:'https://www.deped.gov.ph/2026/05/11/may-11-2026-dm-029-s-2026-national-technical-working-group-for-the-digitization-of-school-forms/'},
 {label:'DepEd Order No. 058, s. 2017 · adoption of new school forms and permanent records',url:'https://www.deped.gov.ph/2017/11/27/do-58-s-2017-adoption-of-new-school-forms-for-kindergarten-senior-high-school-alternative-learning-system-health-and-nutrition-and-standardization-of-permanent-records-3/'},
 {label:'DepEd Order No. 011, s. 2018 · preparation and checking of school forms',url:'https://www.deped.gov.ph/2018/03/07/do-11-s-2018-guidelines-on-the-preparation-and-checking-of-school-forms/'},
 {label:'DepEd Order No. 008, s. 2015 · classroom assessment',url:'https://www.deped.gov.ph/2015/04/01/do-8-s-2015-policy-guidelines-on-classroom-assessment-for-the-k-to-12-basic-education-program/'}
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

