import test from 'node:test'
import assert from 'node:assert/strict'
import { daylightHours, seasonalWarmth, readBirthdaySave, discoveries } from '../src/birthdayModel.ts'
import { birthdayInstitutions } from '../src/birthdayData.ts'
test('the year reverses polar day and night, but not equatorial daylight',()=>{
 assert.equal(daylightHours(75,6),24);assert.equal(daylightHours(75,12),0)
 assert.equal(daylightHours(-75,6),0);assert.equal(daylightHours(-75,12),24)
 for(let m=1;m<=12;m++)assert.ok(Math.abs(daylightHours(0,m)-12)<.001)
 assert.ok(seasonalWarmth(65,6)>seasonalWarmth(65,12));assert.ok(seasonalWarmth(-65,6)<seasonalWarmth(-65,12))
})
test('institutions keep uncertain dates uncertain and Sekiu lights in January',()=>{
 assert.equal(new Set(birthdayInstitutions.map(p=>p.id)).size,birthdayInstitutions.length)
 const seattle=birthdayInstitutions.find(p=>p.id==='seattle-aquarium');const sekiu=seattle.animals.find(a=>a.name==='Sekiu')
 assert.equal(sekiu.month,1);assert.equal(sekiu.day,14);assert.equal(sekiu.year,2012)
 for(const p of birthdayInstitutions){assert.ok(Math.abs(p.lat)<=90&&Math.abs(p.lon)<=180);for(const a of p.animals){if(a.month)assert.ok(a.month>=1&&a.month<=12);assert.ok(a.source.startsWith('https://'));if(a.dateKind==='unconfirmed')assert.equal(a.day,undefined)}}
 const pesto=birthdayInstitutions.flatMap(p=>p.animals).find(a=>a.name==='Pesto');assert.equal(pesto.day,undefined)
})
test('damaged saves recover; unsupported stickers never enter a card',()=>{
 assert.equal(readBirthdaySave('{broken').memories.length,0)
 assert.equal(readBirthdaySave(JSON.stringify({version:1,memories:[{id:'invented',photo:'data:image/jpeg;base64,',note:'x'}]})).memories.length,0)
 const state=readBirthdaySave(JSON.stringify({version:1,memories:[{id:'clam',photo:'data:image/jpeg;base64,abc',note:'A tough little shell.'}],wish:'Happy birthday!'}));assert.equal(state.memories[0].note,'A tough little shell.');assert.equal(state.wish,'Happy birthday!')
 assert.equal(new Set(discoveries.map(d=>d.id)).size,6)
})


test('paired habitat postcards retain both real captures and readings, and reject broken data',()=>{
 const reading={flow:.2,kelp:.3,light:.4,meals:2,travel:60}
 const card={before:'data:image/jpeg;base64,before',after:'data:image/jpeg;base64,after',region:'Washington outer coast',seed:4822,days:12,changes:['Bay opening: 50 → 90%'],story:'Two coasts compared.',recordedAt:'2026-12-01',beforeReading:reading,afterReading:{...reading,meals:3}}
 const restore=comparison=>readBirthdaySave(JSON.stringify({version:1,memories:[],wish:'Happy birthday!',comparison}))
 assert.deepEqual(restore(card).comparison,card)
 assert.equal(restore({...card,after:'https://untrusted.example/photo'}).comparison,undefined)
 assert.equal(restore({...card,afterReading:{...reading,travel:null}}).comparison,undefined)
 assert.equal(restore({...card,changes:[{}]}).comparison,undefined)
 assert.equal(restore(card).wish,'Happy birthday!')
})
