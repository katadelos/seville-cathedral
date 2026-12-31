const crowns=[]
export function plant(a,b,radius,high){
  crowns.push({a,b,radius,high,aspect:1,shift:0,c:1,s:0})
}
export const habitatRevision=1
export function nearbyTrees(x,z,r){
  return crowns.filter(t=>Math.hypot(t.a-x,t.b-z)<r+t.radius)
}
