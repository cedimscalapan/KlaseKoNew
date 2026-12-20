import {detect} from './core.js'
import jsQR from 'jsqr'
self.onmessage=e=>{try{
 const result=detect(e.data)
 const {pixels,w,h}=e.data
 const qr=jsQR(pixels,w,h,{inversionAttempts:'dontInvert'})?.data
 self.postMessage({...result,qr})
}catch(err){self.postMessage({error:err instanceof Error?err.message:'markers'})}}