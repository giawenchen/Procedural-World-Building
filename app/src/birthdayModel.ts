export const months = ['January','February','March','April','May','June','July','August','September','October','November','December']
export type DiscoveryId = 'sekiu'|'crab'|'clam'|'urchin'|'stone'|'kelp'
export const discoveries: {id:DiscoveryId;name:string;tag:string;fact:string;wish:string;source:string}[] = [
 {id:'sekiu',name:'A floating friend',tag:'MEET SEKIU',fact:'Born at Seattle Aquarium on January 14, 2012. Watch the real Sekiu in the aquarium camera; explore a separate illustrative wild habitat for her species.',wish:'May your days be full of little discoveries.',source:'https://www.seattleaquarium.org/stories/get-know-sekiu-sea-otter-caretaker-qa/'},
 {id:'crab',name:'Dungeness crab',tag:'HER FAVORITE',fact:'Sekiu’s caretaker says Dungeness crab is her favorite food.',wish:'May there always be a delicious crab waiting for you.',source:'https://www.seattleaquarium.org/stories/get-know-sekiu-sea-otter-caretaker-qa/'},
 {id:'clam',name:'A little clam',tag:'A MEAL WITH A SHELL',fact:'Clams are one kind of sea otter prey. Some sea otters use a stone to open hard shells; tools are useful for some meals, not every meal.',wish:'May even the toughest shell open for you.',source:'https://www.nps.gov/chis/learn/nature/sea-otter.htm'},
 {id:'urchin',name:'Purple sea urchin',tag:'A SMALL CONNECTION',fact:'Urchins graze on kelp. By eating urchins, sea otters can help protect kelp forests. The effect depends on the local ecosystem.',wish:'May your underwater forest keep growing.',source:'https://www.montereybayaquarium.org/animals/animals-a-to-z/sea-otter'},
 {id:'stone',name:'A smooth stone',tag:'A HANDY TOOL',fact:'A stone can become a tool. This is a species-level observation, not a claim that Sekiu owns this particular stone.',wish:'May you find a trusty little tool for your next adventure.',source:'https://www.nps.gov/chis/learn/nature/sea-otter.htm'},
 {id:'kelp',name:'A kelp canopy',tag:'A PLACE TO REST',fact:'Sea otters sometimes wrap themselves in kelp to keep from drifting while resting. Water movement changes how the fronds sway.',wish:'May you sleep soundly, tucked into a gentle forest.',source:'https://www.montereybayaquarium.org/animals/animals-a-to-z/sea-otter'},
]
export function solarDeclination(month:number) { return 23.44 * Math.sin(2*Math.PI*(30.4375*(month-1)+15-80)/365.25) }
export function daylightHours(latitude:number,month:number) {
 const d=Math.PI/180,cosH=-Math.tan(latitude*d)*Math.tan(solarDeclination(month)*d)
 return cosH<=-1?24:cosH>=1?0:24*Math.acos(cosH)/Math.PI
}
export function seasonalWarmth(latitude:number,month:number) {
 return Math.max(0, Math.min(1, 1-Math.abs(latitude)/95 + Math.sin(latitude*Math.PI/180)*solarDeclination(month)/65))
}
export type Memory = {id:DiscoveryId;photo:string;note:string;habitat?:{region:string;seed:number;exposure:string;month:number;hour:number}}
export type HabitatReading = {flow:number;kelp:number;light:number;meals:number;travel:number}
export type HabitatPostcard={before:string;after:string;region:string;seed:number;days:number;changes:string[];story:string;recordedAt:string;beforeReading:HabitatReading;afterReading:HabitatReading}
export type BirthdaySave = {version:1;memories:Memory[];wish:string;includePortrait:boolean;comparison?:HabitatPostcard}
export function readBirthdaySave(raw:string|null):BirthdaySave {
 const fallback:BirthdaySave={version:1,memories:[],wish:'Happy birthday, Sekiu!\nMay you sleep soundly on gentle water, with a little adventure waiting when you wake.',includePortrait:true}
 try {const p=JSON.parse(raw||'null');if(p?.version!==1||!Array.isArray(p.memories))return fallback;return {...fallback,memories:p.memories.filter((m:Memory)=>discoveries.some(d=>d.id===m.id)&&typeof m.note==='string'&&typeof m.photo==='string'&&m.photo.startsWith('data:image/jpeg')).slice(0,6),comparison:validHabitatCard(p.comparison)?p.comparison:undefined,wish:typeof p.wish==='string'?p.wish.slice(0,1200):fallback.wish,includePortrait:p.includePortrait!==false}}catch{return fallback}
}

function validHabitatCard(v:unknown):v is HabitatPostcard {
 if(!v||typeof v!=='object')return false
 const p=v as HabitatPostcard
 return typeof p.before==='string'&&p.before.startsWith('data:image/jpeg')&&typeof p.after==='string'&&p.after.startsWith('data:image/jpeg')&&typeof p.story==='string'&&typeof p.region==='string'&&Number.isFinite(p.seed)&&Number.isFinite(p.days)&&typeof p.recordedAt==='string'&&Array.isArray(p.changes)&&p.changes.every(x=>typeof x==='string')&&[p.beforeReading,p.afterReading].every(r=>r&&['flow','kelp','light','meals','travel'].every(k=>Number.isFinite(r[k as keyof HabitatReading])))
}
