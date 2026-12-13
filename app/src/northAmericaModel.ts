/** Art-directed regional fields, not observed climate or a terrain survey. */
export type Region='tundra'|'boreal'|'pacific'|'desert'|'prairie'|'woodland'|'tropical'
export function regionAt(lon:number,lat:number):Region{
 if(lat>64)return 'tundra'
 if(lat>53)return 'boreal'
 if(lon<-120&&lat>39)return 'pacific'
 if(lat<25||lon>-84&&lat<30)return 'tropical'
 if(lon<-104&&lat<40)return 'desert'
 if(lon<-95)return 'prairie'
 return 'woodland'
}
export function mapElevation(lon:number,lat:number){
 const rockyLongitude=-109-(lat-38)*.66
 const rockies=Math.exp(-Math.pow((lon-rockyLongitude)/3.7,2))*Math.exp(-Math.pow((lat-49)/18,2))
 const appalachians=Math.exp(-Math.pow((lon+81+(lat-37)*.48)/2.3,2))*Math.exp(-Math.pow((lat-38)/7,2))
 const alaska=Math.exp(-Math.pow((lon+147)/9,2)-Math.pow((lat-63)/4.5,2))
 const ridges=.64+.36*Math.sin(lon*1.2+Math.sin(lat*.8)*2)*Math.cos(lat*1.1)
 return .16+rockies*ridges*1.45+appalachians*.45+alaska*.95+.055*Math.sin(lon*.7)*Math.cos(lat*.9)
}
export function regionalSeason(lat:number,elevation:number,month:number,region?:Region){
 const summer=Math.cos((month-7)*Math.PI/6)
 const maritime=region==='pacific'?(1-summer)*4.5:0
 const temperature=34-lat*.53+summer*(3+lat*.15)-elevation*8+maritime
 const snow=Math.max(0,Math.min(1,(-temperature+2)/9))
 const autumn=Math.max(0,1-Math.abs(month-10)/2)*Math.max(0,Math.min(1,(lat-28)/12))
 return {temperature,snow,autumn}
}
export function mapPoint(lon:number,lat:number){return {x:(lon+108)*.16,z:(46-lat)*.205}}
export function mapCoordinates(x:number,z:number){return {lon:x/.16-108,lat:46-z/.205}}
export function seededMapRandom(n:number){const v=Math.sin(n*127.1+71.7)*43758.5453;return v-Math.floor(v)}
