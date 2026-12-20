export async function scan(f:File,n:number,code:string,canvas:HTMLCanvasElement):Promise<{answer:string,flags:string[],qr?:string}>{
 const image=await createImageBitmap(f),w=Math.min(1200,image.width),h=Math.round(image.height*w/image.width)
 if(w<220||h<w||h>w*2.4){image.close();throw Error()}
 canvas.width=w;canvas.height=h
 const ctx=canvas.getContext('2d')!;ctx.drawImage(image,0,0,w,h);image.close()
 const pixels=ctx.getImageData(0,0,w,h).data,gray=new Uint8Array(w*h)
 for(let i=0;i<gray.length;i++)gray[i]=(pixels[i*4]+pixels[i*4+1]+pixels[i*4+2])/3
 const worker=new Worker(new URL('./reader.ts',import.meta.url),{type:'module'})
 try{return await new Promise<{answer:string,flags:string[],qr?:string}>((ok,no)=>{worker.onmessage=m=>m.data.error?no(Error(m.data.error)):ok(m.data);worker.onerror=no;worker.postMessage({w,h,data:gray,n,code,pixels},[gray.buffer,pixels.buffer])})}
 finally{worker.terminate()}
}
