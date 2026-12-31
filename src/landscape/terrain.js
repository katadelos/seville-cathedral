import survey from '../data/terrain.bin'
import {extent} from '../data/heights.js'
import {gridHeight} from './heightGrid.js'

// One resident sheet, shared by walking, lighting and the WebGPU mesh.
// Use the same NE–SW diagonal and 1/256 metre units as Oxford's atlas.
const [west,north,step,columns,rows]=extent
const east=west+step*(columns-1),south=north+step*(rows-1)
export const field=new Uint16Array(survey.buffer,survey.byteOffset,columns*rows)
const sample=(i,j)=>field[i+j*columns]/256-32
export function heightAt(x,z){
  return gridHeight(Math.min(east,Math.max(west,x)),Math.min(south,Math.max(north,z)),sample)
}
export const surveyPoint=(x,z)=>[x,z,heightAt(x,z)]
