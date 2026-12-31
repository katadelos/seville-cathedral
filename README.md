# Sevilla · 1914

A walk through Seville Cathedral, the Giralda, adjoining rooms and the surrounding plazas. The detailed streets end at the first junctions. Invisible boundaries keep walks inside the precinct. Distant roofs provide a skyline from the tower.

## Run

Use a hardware-accelerated browser with WebGPU or WebGL 2, Node.js 24.2 or newer and npm. The renderer, workshop modules, Three.js, terrain and runtime assets are part of this project.

```sh
npm ci
npm run dev
```

Open [the local viewer](http://127.0.0.1:1914/). For a trusted local network, use Python 3.14 or newer and OpenSSL with `make lan LAN_IP=192.168.1.22`, substituting the host's Wi-Fi address. This serves only `dist/` at the printed HTTPS address on port 8914. The local certificate is self-signed. On devices requiring an explicitly trusted certificate for WebGPU, use the local viewer on the host or configure an appropriate certificate for the LAN. Run `npm run build` and refresh to pick up changes on the LAN.

The first build compiles the cathedral and gardens with the Oxford relief compiler and meshoptimizer. The viewer decodes geometry and textures in a worker. Desktop loads finer carvings after the first frame. The compact WebGL viewer opens in the patio and loads the nave in the background. Run `npm run build` after editing the compiled architecture or gardens. The workshop uses the live builders directly.

## Static build and GitHub Pages

Run `npm ci` and `npm run build` from the project directory. Serve the contents of `dist/` over HTTPS. Asset URLs are relative to the viewer, so a project path such as `/seville-cathedral/` works without rewriting the bundle.

[Build Seville for Pages](.github/workflows/pages.yml) builds on pushes to `master` or `main` and publishes successful builds from the default branch automatically. For a manual deployment, run the workflow on the default branch and select **Deploy this build to GitHub Pages**. Leave it unchecked for a build only.

Set the Pages source to GitHub Actions and store the private half of a read-only SSH deploy key in the Actions secret `PAGES_CHECKOUT_KEY`.

## Explore

- Start in the Patio de los Naranjos. Click, tap or press a key to enable sound. M mutes the entire mix.
- Walk with WASD, look with the arrow keys or drag, and hold Shift for speed. On touchscreens, steer with the thumbstick and drag the view to look. Tap the view to hide or restore the controls.
- Desktop prefers WebGPU and switches to WebGL 2 if WebGPU cannot start. iPhones and iPads default to compact WebGL 2. Use **Renderer** in settings or append `?renderer=webgl` or `?renderer=webgpu` to choose an engine. Switching reloads the viewer.
- Choose a destination below or use 1–9. Press 4 to return to the patio. Press 0 for the Giralda passage beside the Pilar chapel. Walk through the arch, turn right into the tower, turn left at the corners and take the final stairs.
- At **Campanario**, choose **? → Ring bells** or press B to start a peal. The bells also swing while muted. **Passers-by** adjusts nearby walkers relative to the main **Footsteps** level.
- Climb the west stair in the belfry to Las Azucenas and the clock chamber. Hold E or Q at the northwest ladder (**Escala del Reloj**) and the central shaft (**Eje del Giraldillo**) to climb and descend. Touch controls appear at the ladders and on the spiral stairs.
- Follow the passage beside the tomb into the San Cristóbal spiral or enter Durango at the east side of the north transept. Walk around the newel or hold E or Q to follow the stair. Release and press again at a landing to continue. At the third landing, follow the interior gallery around the first pier and take the side doorway to the aisle roof. The east stair leads to the high nave roof. The fourth landing reaches the transept roof.
- Open **?** for lighting, weather, detail, volume controls and **Fly**. F switches to the free camera. Follow your gaze with W, use E and Q or the on-screen arrows for height, and press F again to return to the saved walking position. Selecting a destination ends the flight. H hides the controls.

## Workshop

The project uses the Oxford architecture workshop, WebGPU renderer, Gothic ornament, posed figures, vegetation and audio systems. The local build and workshop run independently. Oxford Street View is an optional source of additional panorama metadata.

```sh
npx playwright install chromium
npm run workshop -- --eye 46.65 -24.4 0 14 1.68 -o /tmp/giralda
npm run workshop -- --part fabric,interior --eye 10.5 11 0 61 1.68 -o /tmp/crucero
```

Supply east and south in local metres, bearing and pitch in degrees, then eye height above the floor. Use `--level` after an eye for a particular storey. Use `--path x z X Z` or `--route x,z,X,Z,...` for continuous walking checks. Set `CHROME` to use a local Chromium executable.

For a photo match, set `OXFORD` to the Oxford checkout. The workshop uses the panorama's camera metadata and converts its compass bearing to the cathedral grid.

```sh
"$OXFORD/oxford" streetview --latlon 37.386056 -5.992078 --view apse 226.44 25 69 -o /tmp/apse.jpg
npm run workshop -- --match /tmp/apse.jpg.json#apse -o /tmp/stone
```

## Reconstruction

The footprint and vault geometry follow the Real Academia de Bellas Artes de San Fernando [ground plan](https://www.academiacolecciones.com/arquitectura/pdf/AA-802_02.pdf), [vault survey](https://www.academiacolecciones.com/arquitectura/pdf/AA-802_04.pdf) and [longitudinal section](https://www.academiacolecciones.com/arquitectura/pdf/AA-802_14.pdf). Pier profiles draw on [Rodríguez Estévez and colleagues](https://www.edizionicaracol.it/wordpress/wp-content/uploads/2024/11/2-Rodriguez.pdf). Further references include the [1918 Guía de Sevilla](https://idus.us.es/server/api/core/bitstreams/47a3db54-3dd5-4353-80cc-05a05869ac3a/content#page=111), [Royal Chapel photographs](https://www.upo.es/investigacion/ruinas-expolios-intervenciones-patrimonio-cultural/wp-content/uploads/2016/02/Capilla-Real-Sevilla-ss.-XIX-XX.pdf#page=49), [tower study](https://papiro.unizar.es/ojs/index.php/artigrama/article/download/7895/6598/28085#page=14) and [cathedral bell inventory](https://www.catedraldesevilla.es/comienza-el-gran-mantenimiento-anual-de-campanas/).

The upper Giralda follows the [plans](https://www.academiacolecciones.com/arquitectura/pdf/AA-802_55.pdf) and [section](https://www.academiacolecciones.com/arquitectura/pdf/AA-802_58.pdf) in the San Fernando collection. The four roof stair positions draw on [Francisco Pinto Puerto’s study](https://polipapers.upv.es/index.php/HC/article/view/18971). The [cathedral organ](https://www.catedraldesevilla.es/la-catedral/musica/el-organo/) and [Mélida’s monument to Columbus](https://revistas.ucm.es/index.php/ANHA/es/article/download/ANHA1010220257A/30750/31911#page=13) inform the choir and south transept.

Bay dimensions, staircase turns, gallery connections and ramp rises are regularised. Individual carvings, painted scenes, glass colours, street details and planting are interpretations. Some service rooms and tower chambers remain closed. The bell peal, room ambience, fountain sound and instrumental music are original audio for the reconstruction.

Street layout © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). Terrain adapted from modern [IGN / SCNE PNOA MDT02](https://pnoa.ign.es/pnoa-lidar/modelo-digital-del-terreno) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The two-metre ground grid has level building pads, terraces and stepped approaches. Run `python3 tools/terrain.py` to refresh it from IGN.
