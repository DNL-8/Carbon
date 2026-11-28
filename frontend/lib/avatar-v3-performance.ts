// Local-only performance measurements. Frame intervals include browser scheduling;
// renderer counters are object counts, not GPU memory bytes.
export const AUDIT_MS=30000
export function summarizeFrameTimes(values:readonly number[]){
  const sorted=values.filter(n=>Number.isFinite(n)&&n>0).sort((a,b)=>a-b)
  if(!sorted.length)return null
  const middle=Math.floor(sorted.length/2)
  const median=sorted.length%2?sorted[middle]:(sorted[middle-1]+sorted[middle])/2
  const round=(n:number)=>Math.round(n*10)/10
  return {frames:sorted.length,medianFps:round(1000/median),p95Ms:round(sorted[Math.ceil(sorted.length*.95)-1])}
}
export type FrameAuditResult={
  frames:number;medianFps:number;p95Ms:number;
  width:number;height:number;drawCalls:number;geometries:number;textures:number
}
