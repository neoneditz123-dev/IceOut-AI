import {useState} from 'react'
import jsQR from 'jsqr'
import {Spotlight} from './ui'
import {checkQr} from './logic'
async function decode(file){
  const img=await createImageBitmap(file),k=Math.min(1,1200/Math.max(img.width,img.height)),c=document.createElement('canvas')
  c.width=img.width*k;c.height=img.height*k
  const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(img,0,0,c.width,c.height)
  return jsQR(x.getImageData(0,0,c.width,c.height).data,c.width,c.height)?.data
}
export function QrCheck(){
  const [text,setT]=useState(''),[expected,setE]=useState(''),[shown,setS]=useState(''),[err,setErr]=useState('')
  const r=text&&expected&&checkQr(text,expected,shown)
  return <div className="bento"><Spotlight className="wide"><h2 id="qr">Check a payment QR</h2>
    <p>You never need to scan a QR or enter your PIN to receive money.</p>
    <label>Who are you paying?<input value={expected} onChange={e=>setE(e.target.value)}/></label>
    <label>QR image<input type="file" accept="image/*" onChange={async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;setT('');setS('');setErr('');try{const t=await decode(f);t?setT(t):setErr('No QR found. Try a sharper, closer image.')}catch{setErr('Could not open that image.')}}}/></label>
    <label>Name your UPI app shows before the PIN (do not enter the PIN)<input value={shown} onChange={e=>setS(e.target.value)}/></label>
    {err&&<p className="warn" role="alert">{err}</p>}
    {r&&<div aria-live="polite"><p className={r.flags.length?'warn':''}><b>{r.level}</b></p>{r.upi&&<p>Name in QR: {r.name||'none'}<br/>UPI ID: {r.upi}</p>}<ul>{r.flags.map(f=><li key={f}>{f}</li>)}</ul></div>}
  </Spotlight></div>
}
