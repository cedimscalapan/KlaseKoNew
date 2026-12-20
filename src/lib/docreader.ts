export async function extract(file:File){
 if(file.size>12000000)throw Error()
 const buf=await file.arrayBuffer()
 if(/\.docx$/i.test(file.name)){
 const {default:JSZip}=await import('jszip')
 const doc=(await JSZip.loadAsync(buf)).file('word/document.xml')
 if(!doc||(doc as any)._data.uncompressedSize>8000000)throw Error()
 const xml=new DOMParser().parseFromString(await doc.async('string'),'application/xml')
 return Array.from(xml.getElementsByTagNameNS('*','p')).map(p=>Array.from(p.getElementsByTagNameNS('*','t')).map(t=>t.textContent).join('')).join('\n')
 }
 if(!/\.pdf$/i.test(file.name))throw Error()
 const pdf=await import('pdfjs-dist')
 pdf.GlobalWorkerOptions.workerSrc='/pdf.worker.min.mjs'
 const job=pdf.getDocument({data:buf,isEvalSupported:false,useWorkerFetch:false})
 try{
 const doc=await job.promise
 if(doc.numPages>60)throw Error()
 let result=''
 for(let i=1;i<=doc.numPages;i++){
 const page=await doc.getPage(i),content=await page.getTextContent()
 let last:number|undefined
 for(const el of content.items){
 if(!('str' in el))continue
 if(last!=null&&Math.abs(el.transform[5]-last)>3)result+='\n'
 result+=el.str+(el.hasEOL?'\n':' ');last=el.transform[5]
 }
 page.cleanup();result+='\n'
 }
 return result
 }finally{await job.destroy()}
}
