"""Crop IGN MDT02 to the precinct and pack Oxford's 1/256 m height grid."""
from heapq import heapify, heappop, heappush
from math import atan2, cos, floor, hypot, radians, sin
from pathlib import Path
from statistics import median
from struct import pack
import sys
from urllib.request import urlopen

# IGN / SCNE, PNOA LiDAR, MDT 2 m, CC BY 4.0. The WCS defaults to
# resampling at 5 m even for the second coverage unless size is explicit.
url = ('https://servicios.idee.es/wcs-inspire/mdt?REQUEST=GetCoverage&SERVICE=WCS'
       '&VERSION=2.0.1&COVERAGEID=Elevacion25830_2&FORMAT=application/asc'
       '&SUBSET=x(234780,235240)&SUBSET=y(4141600,4142120)&SCALESIZE=x(230),y(260)')
response = Path(sys.argv[1]).read_text() if len(sys.argv) > 1 else urlopen(url, timeout=45).read().decode()
lines = response[response.index('ncols'):].splitlines()
if [float(row.split()[1]) for row in lines[:5]] != [230, 260, 234780, 4141600, 2]:
    raise ValueError('Expected the 2 m Seville coverage in ETRS89 / UTM 30N')
grid = [list(map(float, row.split())) for row in lines[5:265]]

# The Oxford photo match and local OSM layout put 37.3862 N, 5.993 W
# at (19,-45). Apply the local meridian convergence and UTM scale.
angle = atan2(.097, .995) - radians(1.81836062)
c, s = 1.000465 * cos(angle), 1.000465 * sin(angle)
datum = 9.50

def sample(x, z):
    x, z = x-19, z+45
    e, n = 235015.61+c*x+s*z, 4141920.75+s*x-c*z
    a, b = (e-234781)/2, (4142119-n)/2
    i, j = floor(a), floor(b)
    u, v = a-i, b-j
    def row(k):
        return grid[k][i]*(1-u) + grid[k][i+1]*u
    return row(j)*(1-v) + row(j+1)*v

def grade(x, z):
    # Reject single-cell spikes near walls and trees. Open ground keeps
    # the survey's rise, with a small smoothing kernel for the roadbed.
    values = [sample(x+i,z+j) for i in (-4,-2,0,2,4) for j in (-4,-2,0,2,4)]
    centre = median(values)
    h = sum(min(centre+.21,max(centre-.21,y)) for y in values)/len(values)

    # Fit a level base under each masonry range. Treat the narrow
    # north and west flights as retaining edges, not as road grades.
    if -64<=x<=56 and -98<=z<=40:
        return 0, True
    if (-50<=x<=68 and 38<=z<=66 or 56<=x<=68 and -52<=z<=40
        or -14<=z<=14 and 68<=x<=78):
        return 0, True
    if x<=-66 and -118<=z<=40 and x>=-94:
        return -1.49+.0068*max(0,z+102)+.003*min(0,x+68), True
    if -118<=z<=-100 and -66<=x<=56:
        return -.777+.01047*x, True

    # A common apron around all four sides of the Lonja. Its height
    # accommodates the short approach from the south cathedral door.
    a=.391
    u=(x-.46)*cos(a)-(z-117.635)*sin(a)
    v=(x-.46)*sin(a)+(z-117.635)*cos(a)
    if max(abs(u),abs(v))<=29.5:
        return .73, True
    if x<-48 and z<=44 and z>=42:
        return -.53+.024*(x+50), False
    # Remove the Alcázar garden from the estimate along the city wall.
    if x>52 and z>62:
        h=min(h,11.14+.016*(x-74.761)+.007*(z-86.091))
    return h-datum, False

root = Path(__file__).resolve().parents[1]/'src'/'data'
west,north,step,width,rows = -160,-176,2,176,188
terrain = [grade(west+i*step,north+j*step) for j in range(rows) for i in range(width)]
samples = [h for h,fixed in terrain]
# Limit the fall of continuous paving, allowing steps only where there
# are actual treads. Extend the envelope in both directions, so isolated
# wall returns cannot pull a hollow into the street or lift it into a hump.
free = [i for i,(_,fixed) in enumerate(terrain) if not fixed]
def envelope(sign):
    dist=[sign*h for h in samples]
    queue=[(h,i) for i,h in enumerate(dist)]
    heapify(queue)
    while queue:
        h,i=heappop(queue)
        if h!=dist[i]:
            continue
        x=i%width
        for dx in range(max(-1,-x),min(2,width-x)):
            for dz in (-1,0,1):
                j=i+dx+width*dz
                if 0<=j<len(dist) and not terrain[j][1]:
                    target=h+.044*step*hypot(dx,dz)
                    if dist[j]>target:
                        dist[j]=target
                        heappush(queue,(target,j))
    return dist

for sign in (1,-1):
    limit=envelope(sign)
    for i in free:
        samples[i]=sign*limit[i]
interior=[i for i in free if width<i<len(samples)-width and 0<i%width<width-1]
for _ in range(18):
    h=samples.copy()
    for i in interior:
        samples[i]=(h[i-width]+h[i+width]+h[i-1]+h[i+1]+2*h[i])/6
(root/'terrain.bin').write_bytes(pack(f'<{len(samples)}H', *(round((h+32)*256) for h in samples)))
(root/'heights.js').write_text(f'export const extent=[{west},{north},{step},{width},{rows}]\n')
