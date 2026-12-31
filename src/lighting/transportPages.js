// This workshop lives in a single scene. Give the walking light solver
// the full atlas without allocating any streamed city strips.
import {width,grid} from './transportLayout.js'
export const localAtlas={slices:25}
export function transportPages(setup){
  const gpu=setup(new Uint32Array(grid*grid),localAtlas.slices)
  localAtlas.write=data=>gpu.write(data,0,0,width,localAtlas.slices)
}
