# Blechphysik

Brass instruments typical of Austria and Bavaria, simulated from physics in a single web page. There are no samples and no oscillators: a lip model blows into a simulated air column, and the notes emerge.

**Instruments:** Flügelhorn, rotary trumpet, Tenorhorn, Bariton, F tuba, B♭ tuba

## Put it online

1. Create a GitHub repository and upload everything in this folder. `index.html` alone is enough to run the page.
2. Open **Settings**, then **Pages**. Choose **Deploy from a branch**, then `main` and `/ (root)`.
3. The page appears at `https://<your-name>.github.io/<repository>/` after a minute or two.

`index.html` loads nothing from other servers. It needs a browser with WebAssembly SIMD (Chrome 91, Firefox 89, Safari 16.4 or later).

## Use it

- **Score:** play the built-in pieces, open a MIDI file, or enter notes. Up to eight players, each playing one note at a time.
- **Climate:** temperature, humidity, altitude, how warm the instrument is, tuning note, room, and how much the player corrects pitch by ear.
- **Instrument:** swap instruments and materials, watch the pressure wave in slow motion, see the input impedance.
- **Render:** a slower, more detailed simulation, saved as a WAV file.

If an iPhone stays silent, switch off silent mode.

## The model

| Part | Equation or method |
|---|---|
| Lips | Outward-striking valve, one degree of freedom, jet flow from Bernoulli's law, solved implicitly with the cup pressure |
| Air column | Quasi-1-D isentropic flow along the real bore, staggered finite differences in time, with nonlinear steepening and a shock sensor |
| Wall friction and heat | Boundary-layer √(jω) operators as sums of 2 (live) or 4 (render) relaxation branches |
| Gas | Moist air with breath CO₂: sound speed, density and viscosity from temperature, vapour and pressure, with a temperature gradient along the tube |
| Turbulence | Reduced: jet noise growing with Reynolds number, and a quadratic pressure loss in the mouthpiece throat |
| Bell | Radiation resistance in parallel with radiation mass, monopole far field, low-pass for directivity |
| Valves | The loop is inserted into the running simulation while the ports close and open (about 24 ms) |
| Metal | Wall compliance and thermal expansion |
| Room | Sabine decay per octave band with ISO 9613-1 air absorption, plus early reflections |

### Known simplifications

- One dimension only: bends and sound modes across the tube are missing, so the very top of the spectrum is approximate.
- Turbulence is a noise model, not a flow simulation. Its level is an estimate.
- Real walls change the sound very little, and so do the simulated ones. The exaggeration slider is not realistic.
- Bore and bell sizes are typical values. The taper in between was computed by an optimiser so the resonances line up. No specific model was measured.
- In extreme cold or heat the player can crack a note, or stay flat or sharp.

## Rebuild

Needs Node and, for changes to `engine.c`, clang with `wasm-ld`.

```
sh src/build.sh              # engine.c -> engine.wasm
node src/build.js            # everything -> index.html
node src/pieces.js live reh  # checks that every note of the built-in pieces speaks in tune
```

`src/design/` holds the scripts that shape a new bore and calibrate the player for it. To add an instrument, describe it in `bores-start.js`, run `design-bores.js`, then `calibrate.js`.

## Reading

- [Berjamin et al., Time-domain numerical modeling of brass instruments](https://arxiv.org/pdf/1511.04247)
- [Bilbao and Harrison, Passive time-domain numerical models of viscothermal wave propagation](https://www.pubmed.gov/27475194/)
- [Harrison et al., An environment for physical modeling of articulated brass instruments](https://doi.org/10.1162/COMJ_a_00332)
- [Minimal blowing pressure in a model of bass brass instruments](https://arxiv.org/pdf/2112.08751)
