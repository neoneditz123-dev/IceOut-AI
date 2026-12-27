import {createWorker} from 'tesseract.js'
import * as pdfjs from 'pdfjs-dist'
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
pdfjs.GlobalWorkerOptions.workerSrc=workerUrl
export async function readFile(file,lang,say){
  let w
  const ocr=async src=>{w??=await createWorker(lang);return (await w.recognize(src)).data.text}
  try{
    if(file.type!=='application/pdf') return await ocr(file)
    const pdf=await pdfjs.getDocument({data:await file.arrayBuffer()}).promise,out=[]
    for(let n=1;n<=Math.min(pdf.numPages,5);n++){
      say(`Reading ${file.name}, page ${n}`)
      const page=await pdf.getPage(n)
      let t=(await page.getTextContent()).items.map(i=>i.str+(i.hasEOL?'\n':' ')).join('')
      if(t.trim().length<20){const v=page.getViewport({scale:2}),c=document.createElement('canvas');c.width=v.width;c.height=v.height;await page.render({canvasContext:c.getContext('2d'),viewport:v}).promise;t=await ocr(c)}
      out.push(t)
    }
    if(pdf.numPages>5) out.push('[Only the first 5 pages were read]')
    return out.join('\n')
  }finally{await w?.terminate()}
}
