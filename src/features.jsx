import {useEffect,useState} from 'react'
import {Spotlight,Shimmer} from './ui'
import {risk} from './logic'
function useSaved(key){const [v,set]=useState(()=>{try{return JSON.parse(localStorage.getItem(key))||[]}catch{return []}})
  useEffect(()=>{try{localStorage.setItem(key,JSON.stringify(v))}catch{}},[key,v]);return [v,set]}
const today=()=>new Date().toLocaleDateString('en-CA')
function ics(t){const d=t.due.replaceAll('-','');const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//IceOut//EN','BEGIN:VEVENT',`UID:${t.id}@iceout`,`DTSTAMP:${d}T000000Z`,`DTSTART;VALUE=DATE:${d}`,`SUMMARY:IceOut: ${t.text.replace(/[,;\\]/g,' ')}`,'BEGIN:VALARM','TRIGGER:-P1D','ACTION:DISPLAY','DESCRIPTION:Due tomorrow','END:VALARM','END:VEVENT','END:VCALENDAR'].join('\r\n')],{type:'text/calendar'}));a.download='reminder.ics';a.click()}
function List({id,title,hint,fields,children}){
  const [items,set]=useSaved('iceout-'+id),[f,setF]=useState({})
  return <Spotlight><h2 id={id}>{title}</h2>
    {fields.map(([k,label,type])=><label key={k}>{label}<input type={type} value={f[k]||''} onChange={e=>setF({...f,[k]:e.target.value})}/></label>)}
    <Shimmer disabled={fields.some(([k])=>!f[k])} onClick={()=>{set([...items,{...f,id:Date.now()}]);setF({})}}>Save</Shimmer>
    {!items.length&&<p>{hint}</p>}
    <ul>{items.map(i=><li key={i.id}>{children(i,p=>set(items.map(x=>x.id===i.id?{...x,...p}:x)))} <button className="plain" onClick={()=>set(items.filter(x=>x.id!==i.id))}>Delete</button></li>)}</ul></Spotlight>
}
export function Tools({view}){
  const [f,setF]=useState({}),r=risk(f)
  return <>
    <div className="bento" hidden={view!=='tracker'}><List id="tracker" title="Request tracker" hint="Add your request and its follow-up date." fields={[['text','Request or next step','text'],['due','Due date','date']]}>
      {(t,up)=><><b>{t.text}</b> ({t.due}) {t.status!=='Closed'&&t.due<=today()&&<span className="warn">Follow up now</span>}
        <select value={t.status||'To send'} onChange={e=>up({status:e.target.value})}>{['To send','Sent','Waiting','Closed'].map(s=><option key={s}>{s}</option>)}</select>
        <button className="plain" onClick={()=>ics(t)}>Add to calendar</button></>}</List>
    </div><div className="bento" hidden={view!=='ledger'}><List id="ledger" title="Sales ledger" hint="Record each sale with its proof." fields={[['date','Date','date'],['buyer','Buyer','text'],['amount','Amount (₹)','number'],['proof','Invoice or courier reference','text']]}>
      {s=><>{s.date}: {s.buyer}, ₹{s.amount} ({s.proof})</>}</List>
    </div><div className="bento" hidden={view!=='risk'}><Spotlight><h2 id="risk">Check before you accept</h2>
      {[['over','They paid more than the price'],['third','Payer name differs from buyer'],['rush','They are rushing me to ship'],['refund','They want a refund to another account'],['noid','They will not share contact or address']].map(([k,l])=><label key={k}><input type="checkbox" checked={!!f[k]} onChange={e=>setF({...f,[k]:e.target.checked})}/> {l}</label>)}
      <p className={r.flags.length?'warn':''}><b>Risk: {r.level}</b></p><p>This checks only what you tick. It cannot verify the payer.</p></Spotlight></div>
  </>
}
export const Trail=({out})=><Spotlight className="wide"><h2>Money trail</h2><div className="trail">
  {[['payment','Buyer paid '+out.amount],['invoice','You billed it'],['delivery','Goods delivered']].map(([k,l])=>{const ok=out.claims.some(c=>c.kind===k&&c.state==='ok');return <div key={k} className={ok?'ok':'gap'}>{l}<small>{ok?'Found in your records':'Not proven'}</small></div>})}
  <div className="gap">Held by bank<small>Disputed: {out.amount}</small></div></div></Spotlight>
