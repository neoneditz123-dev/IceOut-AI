export const mask=s=>s.replace(/\b[\w.-]+@[a-z]+\b/gi,'[UPI/EMAIL]').replace(/(?:\+91[ -]?)?\b[6-9]\d{4}[ -]?\d{5}\b/g,'[PHONE]').replace(/\b\d{4}[ -]?\d{4}[ -]?\d{4}\b/g,'[ID]').replace(/\b\d{9,18}\b/g,'[NUMBER]').replace(/\b[A-Z]{5}\d{4}[A-Z]\b/g,'[PAN]')
const norm=s=>(s||'').toLowerCase().replace(/\s+/g,' ').trim()
export const KINDS={payment:'Payment received',invoice:'Invoice',chat:'Buyer chat',delivery:'Delivery proof'}
export function assess(j,docs){
  const list=v=>(Array.isArray(v)?v:[]).filter(x=>typeof x==='string'&&x.trim()&&!/^(none|n\/a|not stated)\.?$/i.test(x.trim()))
  j={...j,mismatches:list(j.mismatches),missing:list(j.missing)}
  const claims=(Array.isArray(j.claims)?j.claims:[]).map(c=>({...c,state:norm(c.quote)&&norm(docs[c.doc]).includes(norm(c.quote))?'ok':'bad'}))
  const has=k=>claims.some(c=>c.kind===k&&c.state==='ok')
  const score=Math.max(0,Object.keys(KINDS).filter(has).length*25-15*(j.mismatches?.length||0))
  return {...j,claims,score,ready:score>=60&&has('payment')}
}
export function risk(f){
  const flags=[f.over&&'Paid more than the price',f.third&&'Payer name differs from buyer',f.rush&&'Pressure to ship urgently',f.refund&&'Asks you to refund to another account',f.noid&&'Will not share contact or address'].filter(Boolean)
  return {flags,level:f.refund||flags.length>1?'High':flags.length?'Medium':'No warning signs ticked'}
}
export function checkQr(text,expected,shown){
  let u;try{u=new URL(text)}catch{}
  if(!u||u.protocol!=='upi:'||u.host!=='pay'||!u.searchParams.get('pa')) return {level:'Do not pay',flags:['This is not a UPI payment QR.']}
  const upi=u.searchParams.get('pa'),name=u.searchParams.get('pn')||'',amount=u.searchParams.get('am')
  const words=s=>(s||'').toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu)?.sort().join(' ')||''
  const flags=[]
  if(!name) flags.push('The QR carries no name.')
  else if(words(name)!==words(expected)) flags.push('QR name differs from the person you expect.')
  if(shown&&words(shown)!==words(expected)) flags.push('Name shown by your UPI app differs from the person you expect.')
  if(amount) flags.push(`An amount of ₹${amount} is already filled in.`)
  const level=flags.length?'Stop and verify':shown?'Names match, still not a guarantee':'Unconfirmed: check the name in your UPI app'
  return {upi,name,level,flags}
}
export const clean=s=>String(s??'').replace(/<think>[\s\S]*?(<\/think>|$)/g,'').replace(/^\s*\|?[\s:|-]{3,}\|?\s*$/gm,'').replace(/^\s*#{1,6}\s*/gm,'').replace(/^\s*[*+-]\s+/gm,'• ').replace(/\*\*|__|`|\*/g,'').replace(/^\s*\||\|\s*$/gm,'').replace(/\s*\|\s*/g,', ').replace(/\n{3,}/g,'\n\n').trim()
