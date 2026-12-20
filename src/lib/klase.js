export const presets=[{"name":"English, Filipino, Math, Science, AP, GMRC/VE (Grades 4-10)","weights":[20,50,30],"split":true,"scale":"table2026"},{"name":"EPP/TLE, MAPEH (Grades 4-10)","weights":[20,60,20],"split":true,"scale":"table2026"},{"name":"Makabansa (Grades 2-3)","weights":[20,50,30],"split":true,"scale":"table2026"},{"name":"SHS Core / Other Academic Electives","weights":[20,50,30],"split":true,"scale":"table2026"},{"name":"SHS Field Exposure, Arts Apprenticeship, Creative Production","weights":[15,70,15],"split":false,"scale":"table2026"},{"name":"SHS Arts, Sports, Health and Wellness Electives","weights":[20,60,20],"split":true,"scale":"table2026"},{"name":"SHS Research Electives, Design and Innovation","weights":[40,60,0],"split":false,"scale":"table2026"},{"name":"SHS TechPro Electives","weights":[15,65,20],"split":true,"scale":"table2026"},{"name":"SHS Work Immersion","weights":[20,80,0],"split":false,"scale":"table2026"},{"name":"Languages, AP, EsP (old curriculum)","weights":[30,50,20],"split":false,"scale":"do8"},{"name":"Math, Science (old curriculum)","weights":[40,40,20],"split":false,"scale":"do8"},{"name":"MAPEH, EPP/TLE (old curriculum)","weights":[20,60,20],"split":false,"scale":"do8"},{"name":"SHS Core (Grade 12 old curriculum)","weights":[25,50,25],"split":false,"scale":"do8"},{"name":"Custom weights","weights":[20,50,30],"split":true,"scale":"table2026"}]
const cutoffs=[99.5,98.32,97.14,95.96,94.78,93.6,92.42,91.24,90.06,88.88,87.7,86.52,85.34,84.16,82.98,81.8,80.62,79.44,78.26,77.08,75.9,74.72,73.54,72.36,71.18,70,65.34,60.67,56.01,51.34,46.67,42.01,37.34,32.68,28.01,23.35,18.68,14.01,9.35,4.68,0]
export function convert(x,scale){
 if(x==null)return null
 const n=Math.round(x*100)/100
 if(scale==='table2026')return 100-cutoffs.findIndex(v=>n>=v)
 if(scale==='do8')return n>=60?75+Math.floor((n-60)/1.6+1e-9):60+Math.floor(n/4)
 if(scale==='none')return Math.max(60,Math.round(n))
 return n
}
export function letter(n){return n==null?'':n>=90?'A':n>=80?'B':n>=75?'C':n>=65?'D':'E'}
export function splitExam(book,quizzes,i,grade){
 const parts=[0,1,2].map(slot=>grade({weights:[0,0,100],entries:book.entries.filter(e=>e.group===2&&(e.slot??0)===slot)},quizzes,i).parts[2])
 const pct=parts.some(p=>p.pct==null)?null:parts.reduce((v,p,k)=>v+p.pct*[.3,.3,.4][k],0)
 return {pct,pending:pct==null,raw:pct,max:100}
}
