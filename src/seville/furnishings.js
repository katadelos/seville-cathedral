import {columbus} from './sepulcro.js'
import {royalChapel} from './royal.js'
import {sideChapels} from './chapels.js'
import {cristobal} from './cristobal.js'
import {frame,pi} from './metalwork.js'
import {benches} from './pews.js'
import {choir} from './choir.js'
import {sanctuary} from './sanctuary.js'

export function furnish(s){
  sideChapels(s)
  benches(s)
  choir(s)
  sanctuary(s)
  royalChapel(s)
  columbus(frame(s,10.5,30.37,pi))
  cristobal(frame(s,18.122,34.123,-pi/2))
}
