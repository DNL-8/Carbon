export type AvatarQuality = 'ultra'|'high'|'medium'|'economy'
export const QUALITY_BUDGETS:Record<AvatarQuality,number>={ultra:350000,high:200000,medium:100000,economy:50000}
export const QUALITY_LABELS:Record<AvatarQuality,string>={ultra:'Ultra',high:'Alto',medium:'Médio',economy:'Econômico'}
export const QUALITY_ORDER:readonly AvatarQuality[]=['ultra','high','medium','economy']
export function nextLowerQuality(quality:AvatarQuality):AvatarQuality {
  return QUALITY_ORDER[Math.min(QUALITY_ORDER.indexOf(quality)+1,QUALITY_ORDER.length-1)]
}
export function assetURL(style:'murim'|'cacador',quality:AvatarQuality){
  return '/assets/avatar-v3/'+style+(quality==='ultra'?'':'-'+quality)+'.glb'
}
// Slow-frame heuristic only during active animation; never upgrades automatically.
export function slowFrameCount(previous:number,seconds:number){
  if(!Number.isFinite(seconds)||seconds<=0||seconds>.5)return 0
  return seconds>.055?previous+1:Math.max(0,previous-2)
}
