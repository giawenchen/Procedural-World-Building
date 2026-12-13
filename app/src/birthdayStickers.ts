import type { DiscoveryId, BirthdaySave } from './birthdayModel'
const artwork:Partial<Record<DiscoveryId,string>>={}
export function registerDiscoveryArt(pictures:Partial<Record<DiscoveryId,string>>){Object.assign(artwork,pictures)}
/** Object portraits come from the same 3D meshes used in the bay. */
export const stickerUrl=(id:DiscoveryId)=>artwork[id]||`${import.meta.env.BASE_URL}birthday/discovery-${id}.png`
export async function downloadBirthdayCard(save:BirthdaySave){
 const { renderBirthdayPostcard } = await import('./birthdayPostcardArt')
 const canvas = await renderBirthdayPostcard(save, stickerUrl)
 const blob=await new Promise<Blob|null>(r=>canvas.toBlob(r,'image/png'));if(!blob)throw Error('Could not export the card.');const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='a-postcard-for-sekiu.png';a.click();setTimeout(()=>URL.revokeObjectURL(url),10000)
}
