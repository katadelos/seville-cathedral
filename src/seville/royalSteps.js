// Two parallel flights straddle the grille to the crypt.
export const start=63.2,count=11,tread=.36,riser=.164
export const end=start+count*tread,landing=.12+count*riser
export const royalFloor=x=>.12+riser*Math.max(0,Math.min(count,1+Math.floor((x-start)/tread)))
