import test from 'node:test'
import assert from 'node:assert'
import {mask,assess,risk,checkQr} from './src/logic.js'
const docs={proof:'Paid Rs 500. Invoice 9. Chat ok. Delivered Monday.'}
const c=(kind,quote)=>({kind,quote,doc:'proof'})
const all=[c('payment','Paid Rs 500'),c('invoice','Invoice 9'),c('chat','Chat ok'),c('delivery','Delivered Monday')]
const run=(claims,m=[])=>assess({claims,mismatches:m},docs)
const cases=[
 ['full proof',run(all).score,100],['ready',run(all).ready,true],['empty',run([]).score,0],
 ['fake quote',run([c('payment','Paid Rs 900')]).score,0],['blank quote',run([c('payment','')]).score,0],
 ['case and spacing',run([c('payment','paid   rs 500')]).score,25],['duplicate kind',run([all[0],all[0]]).score,25],
 ['unknown doc',run([{...all[0],doc:'image'}]).score,0],['one mismatch',run(all,['x']).score,85],
 ['score floor',run([],['a','b']).score,0],['no payment, no letter',run(all.slice(1)).ready,false],
 ['too weak',run(all.slice(0,2)).ready,false],['UPI masked',mask('ravi@okaxis'),'[UPI/EMAIL]'],
 ['phone masked',mask('98765 43210'),'[PHONE]'],['ID masked',mask('1234 5678 9012'),'[ID]'],
 ['account masked',mask('123456789012345'),'[NUMBER]'],['PAN masked',mask('ABCDE1234F'),'[PAN]'],
 ['amount and date kept',mask('Rs 4,500 on 12-12-2026'),'Rs 4,500 on 12-12-2026'],
 ['refund is high risk',risk({refund:true}).level,'High'],['one flag',risk({rush:true}).level,'Medium']]
for(const [name,got,want] of cases) test(name,()=>assert.strictEqual(got,want))
const q='upi://pay?pa=ravi@okaxis&pn=Ravi%20Kumar'
test('QR without app name is unconfirmed',()=>assert.match(checkQr(q,'ravi kumar').level,/Unconfirmed/))
test('QR name mismatch',()=>assert.strictEqual(checkQr(q,'Suresh').level,'Stop and verify'))
test('app name mismatch',()=>assert.strictEqual(checkQr(q,'Ravi Kumar','Mohan').level,'Stop and verify'))
test('non-UPI QR',()=>assert.strictEqual(checkQr('https://x.com','Ravi').level,'Do not pay'))
import {clean} from './src/logic.js'
test('AI symbols removed, dates kept',()=>assert.strictEqual(clean('## Next\n**Send** it by 12/12/2026\n* call bank'),'Next\nSend it by 12/12/2026\n• call bank'))
