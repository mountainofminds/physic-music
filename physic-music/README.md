# physic-music

Singers, piano, organ, strings, percussion, brass, woodwinds and a didgeridoo, simulated from physics in a single web page. There are no samples and no oscillators: vocal cords, hammers, bows, sticks, lips, reeds and air jets set simulated strings, heads, metal and air in motion, and the notes emerge.

**Instruments:** 

- Voices: soprano, alto, tenor and bass choir, children's choir, a woman's and a man's solo voice. They sing words, and their bodies can be changed
- Keyboards: grand piano, church organ with eleven stops, organ pedals
- Brass: Flügelhorn, rotary trumpet, French horn, Tenorhorn, Bariton, F tuba, B♭ tuba
- Woodwind: flute, alto recorder, clarinet, oboe, bassoon
- Didgeridoo in D
- Bowed strings: violin, viola, cello, double bass, each also plucked, each alone or as a section of independent players
- Plucked and hammered strings: guitar, harp, Hackbrett
- Percussion: drum kit with sleigh bells, timpani, glockenspiel, xylophone, marimba, cowbells
- Cursed instruments: strangled, hissing and glassy strings, winds without a tone, bowed and scraped drums and cymbals

## Put it online

1. Create a GitHub repository and upload everything in this folder. `index.html` alone is enough to run the page.
2. Open **Settings**, then **Pages**. Choose **Deploy from a branch**, then `main` and `/ (root)`.
3. The page appears at `https://<your-name>.github.io/<repository>/` after a minute or two.

`index.html` loads nothing from other servers. It needs a browser with WebAssembly SIMD (Chrome 91, Firefox 89, Safari 16.4 or later).

## Use it

- **Score:** play the built-in pieces, open a MIDI file, or enter notes. Up to twelve players. Winds and bowed strings play one note at a time, plucked and struck instruments play chords. A note can be marked **Plucked** (bowed strings) or **Roll** (percussion). MIDI drums on channel 10 go to the drum kit.
- **Players:** the switch on each line turns a player on or off. Tap a line to choose who plays it instead, or to hear it solo. For the drum kit, every part in use has its own switch and can be played on another part. The written notes stay as they are.
- **Words:** tap a singer and type the text. Hyphens separate syllables (`Stil-le Nacht`), each syllable takes one note, a note marked **Same syllable goes on** continues it. German and Latin spelling is understood. Anything else can be written as sounds between slashes, for example `/S t I l/`. Lyrics inside a MIDI file are read.
- **Person:** under **Instrument**, a singer has age, height, sex, build of the voice, training, breathiness, roughness, tooth gap, vibrato, moisture of the throat and clarity of the words. For a choir these describe the typical member.
- **Breathing:** singers breathe in audibly at rests, full stops, commas and new lines, and between words when the air runs out. A `|` in the text asks for a breath. The time comes out of the note before.
- **Organ stops and pedal:** tap the organ to pull stops by hand, or leave them to the player, who adds stops as the music gets louder. The pianist changes the pedal with the harmony, which can be switched off.
- **Musician:** who plays, and how: pace, freedom, emphasis, connection, warmth, melody, precision, and the tuning system. For the whole ensemble or for one player. "Nobody" plays exactly what is written. "Play it another time" gives a new take.
- **Climate:** temperature, humidity, altitude, how warm the instrument is, tuning note, room, and how much the player corrects pitch by ear.
- **Instrument:** swap instruments and materials, watch the air, the string under the bow or the drumhead in slow motion, and see the resonances.
- **Render:** a slower, more detailed simulation, saved as a WAV file.

If an iPhone stays silent, switch off silent mode.

## The model

| Part | Equation or method |
|---|---|
| Lips | Outward-striking valve, one degree of freedom, jet flow from Bernoulli's law, solved implicitly with the cup pressure |
| Reeds | Damped spring blade pushed shut by the breath, stopping at the lay or the other blade |
| Air jet | Jet-drive model: travel time from slit to edge, growing ripples with an upper frequency limit, saturating flow across the edge, vortex loss |
| Mouth cavity | For the didgeridoo: a second tube between glottis and lips. Tongue height reshapes it, a pulsating glottis adds the voice |
| Tone holes | One per semitone plus octave vents: air mass, quadratic loss and radiation for each. Finger pads open and close within milliseconds |
| Air column | Quasi-1-D isentropic flow along the real bore, staggered finite differences in time, with nonlinear steepening and a shock sensor |
| Wall friction and heat | Boundary-layer √(jω) operators as sums of 2 (live) or 4 (render) relaxation branches |
| Gas | Moist air with breath CO₂: sound speed, density and viscosity from temperature, vapour and pressure, with a temperature gradient along the tube |
| Turbulence | Reduced: jet noise growing with Reynolds number, and a quadratic pressure loss in the mouthpiece throat |
| Bow | Friction that falls with sliding speed, sticking and slipping solved at every step, with the twist of the string under the hair |
| Strings | Stiff string with two loss terms, finite differences in time. Fingers, picks and hammers act at a point; hammers and sticks are solved implicitly |
| Techniques | Natural harmonics (finger touches without stopping), bow at the bridge, damped string, excess pressure, col legno, toneless breath, bowed and rubbed cymbals and heads |
| Vocal cords | Two coupled masses per cord, driven by lung pressure through Bernoulli's law, with a leak and a gap that closes like a zip. The wet surfaces meet gradually, contact grows from the first touch to full closure. High notes use a thinner vibrating edge (head voice). Pitch comes from stretching the cords, corrected by ear |
| Moisture | Sets the viscosity of the cords, the pressure needed to start them, how softly they close and how much period and loudness waver |
| Throat and mouth | Kelly-Lochbaum tube of 20 to 50 slices whose areas follow tongue, jaw, teeth and lips sample by sample, with a nose branch behind the soft palate, soft walls (about 1.4 cm of tissue, resonance 22 Hz), two pockets beside the voice box, hiss at the tightest place, and lip radiation |
| Breathing in | Negative lung pressure through wide open cords, turbulence at the cords, coloured by the same throat with the mouth half open |
| Person | Tube length from height, age and sex. Cord length and thickness from age, sex and build. Narrow tube above the cords and the throat behind it from training, which gives the ring near 3 kHz |
| Words | Spelling rules and a list of about 150 exceptions to sounds, 16 vowels and 20 consonants as targets for the tongue and lips, consonants before the beat, double consonants once, late glide in double vowels, longer and released consonants at the end of a line |
| Piano strings | One to three stiff strings per key as sums of up to 84 (live) or 160 (render) partials, coupled through the bridge, which gives the quick first fall and the long after-ring |
| Hammers | Mass and felt with F = K·x^p, solved implicitly against the moving string |
| Piano body | 120 (live) or 248 (render) soundboard patterns fed at eight places of the bridge, up to 440 free strings that answer when the pedal is down, stretching waves in the bass strings |
| Organ pipes | One waveguide per pipe with a jet across the mouth, or a beating brass tongue and a conical or cylindrical resonator. Diameters follow Töpfer's normal scale |
| Wind | A shared chest with a regulator that sags and swings, pallets that open within milliseconds, a tremulant, a swell box |
| Wooden bodies | Resonances at the bridge: 3 to 5 named ones, up to 60 (live) or 93 (render) in total. Radiation per frequency band calibrated against recorded spectra. Wood moisture shifts pitch, damping and mass |
| Sections | Several full instruments with their own bodies, bows and players |
| Drumheads | Circular membrane modes with air load and radiation, tension that rises with amplitude, enclosed air between two heads, ten snare wires with contact |
| Cymbals | Modes of a shallow shell, with point stiffening that passes energy to high modes |
| Bars, bells | Tuned beam modes with resonator tubes (xylophone, marimba), lists of partials (cowbells, triangle, wood block) |
| Climate on strings and heads | Thermal expansion against string strain, moisture in gut and calfskin, stiffness of metal and wood |
| Bell | Radiation resistance in parallel with radiation mass, monopole far field, low-pass for directivity |
| Valves | The loop is inserted into the running simulation while the ports close and open (about 24 ms) |
| Metal | Wall compliance and thermal expansion |
| Two ears | Every opening of a woodwind and every body resonance radiates to two directions with its own delay or sign |
| Room | Image sources up to fourth order for the first 90 ms, seen from six zones of the stage, then Sabine decay per octave band with ISO 9613-1 air absorption |

### Known simplifications

- One dimension only: bends and sound modes across the tube are missing, so the very top of the spectrum is approximate.
- Turbulence is a noise model, not a flow simulation. Its level is an estimate.
- Real walls change the sound very little, and so do the simulated ones. The exaggeration slider is not realistic.
- Bore and bell sizes are typical values. The taper in between was computed by an optimiser so the resonances line up. No specific model was measured.
- The vocal cords have two masses each, real ones have layers and a wave running over them. Vocal fry is not modelled. The change to head voice is a simple rule by pitch, not the result of muscle forces. The links from body to voice are averages, and nobody's real voice was copied.
- The throat is a straight tube in the model, and tongue and jaw move by rules, not by simulated muscles.
- Singers do not understand what they sing. Stress inside a word and across a sentence follows the notes only.
- Words follow spelling rules plus a short list of exceptions. A few words will be mispronounced.
- The piano's soundboard, felt and dampers use typical values from the literature. Its overall colour was compared with recorded notes, not with one real instrument.
- An organ pipe's jet is reduced to one moving line of air. The breathy start of real pipes is only hinted at.
- Strings of violins, guitars and harps move in one plane only. Real ones also swing sideways and stretch, which adds the faint inharmonic start of a loud piano or guitar note.
- The musician follows general rules. It does not know a style from hearing it, and it cannot hear the result.
- Flute E6 is the highest flute note.
- The bow has no width. In fast, soft or very high passages a note can start with a whistle an octave up, as it does for real players, but a little more often.
- Instrument bodies, drums and cymbals are typical ones. Their high resonances are statistical, not measured. Cymbals use a shortcut for the energy flow instead of the von Kármán plate equations.
- Quiet instruments get a more sensitive microphone, so that a level of 100 % means about the same for all. Otherwise the drum kit would drown the strings.
- Flutes and reeds change their loudness very little here. In "Jingle Bells" and "Schneefrei" the mixer follows the written dynamics of the winds (`ride` in the score, in decibels).
- Woodwind key systems are simplified to one hole per semitone. The highest notes of the oboe, bassoon, clarinet and flute are missing.
- Woodwind and didgeridoo tubes do not absorb moisture or swell.
- The didgeridoo is 1.65 m long for a D, a little longer than many real ones, because its bore is simplified. It plays the drone and six overblown notes. Other pitches would need a different tube.
- In extreme cold or heat the player can crack a note, or stay flat or sharp.

## The musician

`src/perform.js` sits between the score and the instruments. It never changes the written notes.

1. **Reading:** it looks for phrases (rests, long notes, leaps, groups of bars), the player who has the tune in each bar, and the chord and key at each moment.
2. **Common tempo:** slower into and out of every phrase, faster towards its peak, a short breath in between, a ritardando at the end.
3. **Every note:** weight from phrase, height, beat, dissonance and role. Connected notes are slurred or parted. Slips happen when precision is low.
4. **Gestures:** softness of the attack, length of the release, slide into the next note, vibrato depth, rate and onset, loudness at the start, middle and end of the note, cents of intonation. The players turn these into breath, bow speed, bow force, pads and fingers.

Tunings: pure chords (bowed strings and winds adjust to the chord that sounds), Werckmeister III, or equal temperament.

In a saved score, `mus` holds the style and the sliders, for the piece and optionally per track. `phrases` (beats) and `leads` (per track, `[[from,to],…]` in beats) overrule the automatic reading.

## Calibration against recordings

Flute, oboe, clarinet, bassoon and the bowed strings were compared with the harmonic spectra of recorded notes from a free General MIDI sound bank (TimGM6mb). Lip position, slit, reed and body radiation were then adjusted until the spectra came close, on average within 5 to 8 dB per harmonic. The piano's colour and the choir's balance of low and high tones were compared with the same sound bank. The recordings served only as a yardstick. No recorded sound is part of this page.

## Rebuild

Needs Node and, for changes to `engine.c` (winds), `rig.c` (strings and percussion), `voice.c` (singers) or `keys.c` (piano and organ), clang with `wasm-ld`.

```
sh src/build.sh              # engine.c, rig.c, voice.c, keys.c -> engine.wasm
node src/vowels.js write     # searches tongue and lip positions for every vowel
node src/pipes.js            # tunes and voices every organ stop, takes a few minutes
node src/build.js            # everything -> index.html
node src/pieces.js live reh  # checks that every note of the built-in pieces speaks in tune
node src/scale.js all live   # plays a scale on every instrument at three loudness levels
node src/alone.js floete live # every wind note on its own, out of silence
node src/mixdown.js ros out.wav high singer  # renders a piece without a browser
```

`src/design/` holds the scripts that shape instruments and calibrate the player.

- Brass: describe it in `bores-start.js`, run `design-bores.js`, then `calibrate.js`.
- Woodwind: describe it in `woodwinds-start.js`, run `design-woodwinds.js`, then `trim.js` in `src`.

### Adding other instruments

- Cursed ones: one line in `cursed.js`.
- Bowed, plucked or hammered: add an entry to `STRINGS` in `rig.js` with string lengths, tensions and stiffness, and a body to `BODY`.
- Drums, cymbals, bars, bells: add an entry in `perc.js`.
- Singers: one line in `CHOIR` in `voice.js`. Organ stops: one line in `STOPS` in `keys.js`, then `pipes.js`.
- A new class: give it a player with `block`, `seek`, `halt`, `strobe` and `snap`, and return it from `makePlayer` in `rig.js`. The score, transport, room, mixer and render need no change.

## Pieces

- **Stille Nacht, choir, organ and piano**: Franz Xaver Gruber and Joseph Mohr, 1818, newly set for this page for a solo voice, four-part choir, organ and grand piano
- **Für Manfred**: a birthday song in slow swing for flugelhorn, clarinet, guitar, double bass and drums, written for this page
- **Es ist ein Ros, fantasy for orchestra**: on the melody of the Speyer hymnal (1599) and the setting by Michael Praetorius (1609), newly composed for this page
- **Prelude in C, BWV 846**: Johann Sebastian Bach, 1722, on the harp, as a test piece for musicians
- **Schneefrei**: Christmas shuffle, written for this page
- **Jingle Bells**: James Lord Pierpont, 1857, arranged as variations for flute, clarinet and bassoon
- **Vier Zündhölzer**: study after Andersen's "The Little Match Girl" (1845), in the manner of Helmut Lachmann, with no material from his works
- Almrausch, Montagem Eucalipto, Lichterkette, Kleiner Marsch: written for this page
- Stille Nacht (Gruber, 1818), O du lieber Augustin (traditional)

## Reading

- [Vorperian et al., Anatomic development of the vocal tract](https://pmc.ncbi.nlm.nih.gov/articles/PMC2669667)
- [Birkholz, Kröger and Neuschaefer-Rube, a modified two-mass model of the vocal folds](https://tu-dresden.de/ing/elektrotechnik/ias/stks/ressourcen/dateien/forschung/publikationen/birkholz-2011-p3s.pdf?lang=en)
- [Hanna, Smith and Wolfe, Frequencies, bandwidths and magnitudes of vocal tract resonances](https://www.phys.unsw.edu.au/jw/reprints/HannaBandwidth.pdf)
- [Roubeau, Henrich and Castellengo, Laryngeal vibratory mechanisms](https://www.phys.unsw.edu.au/jw/reprints/m1m2.pdf)
- [Review of vocal fold hydration](https://pmc.ncbi.nlm.nih.gov/articles/PMC2925668)
- [Werner et al., Acoustics of breath noises in human speech](https://www.coli.uni-saarland.de/~moebius/documents/werner_etal_jslhr2023.pdf)
- [Nakano et al., Breath sounds in singing](https://staff.aist.go.jp/t.nakano/Breath/)
- [Assaneo and Trevisan, Revisiting the two-mass model of the vocal folds](https://arxiv.org/pdf/1312.2950v1)
- [Chaigne and Askenfelt, Numerical simulations of piano strings](https://web.phys.ntnu.no/~stovneng/TFY4160_2007/oving8/numerical_simulations_of_pianostrings_I.pdf)
- [Bensa et al., The simulation of piano string vibration](https://core.ac.uk/download/28975049.pdf)
- [Russell, The piano hammer as a nonlinear spring](https://www.acs.psu.edu/drussell/piano/nonlinearhammer.html)
- [Organ flue pipe scaling, Töpfer's Normalmensur](https://en.wikipedia.org/wiki/Organ_flue_pipe_scaling)
- [Friberg, Bresin and Sundberg, Overview of the KTH rule system for musical performance](https://doaj.org/article/b9777deda14d4bfd918b6112f9f21c85)
- [Auvray et al., time-domain simulation of flute-like instruments](https://hal.archives-ouvertes.fr/hal-01426971)
- [Wolfe, A review of didjeridu acoustics](https://www.phys.unsw.edu.au/jw/reprints/didjeridu_review.pdf)
- [Almeida et al., Quasi-static non-linear characteristics of double-reed instruments](https://arxiv.org/pdf/physics/0607011)
- [Wolfe, Double reed acoustics](https://newt.phys.unsw.edu.au/jw/double-reed-acoustics.html)
- [Berjamin et al., Time-domain numerical modeling of brass instruments](https://arxiv.org/pdf/1511.04247)
- [Bilbao and Harrison, Passive time-domain numerical models of viscothermal wave propagation](https://www.pubmed.gov/27475194/)
- [Harrison et al., An environment for physical modeling of articulated brass instruments](https://doi.org/10.1162/COMJ_a_00332)
- [Minimal blowing pressure in a model of bass brass instruments](https://arxiv.org/pdf/2112.08751)
- [Mansour, Woodhouse and Scavone, Enhanced wave-based modelling of musical strings, part 1](https://core.ac.uk/download/83938784.pdf) and [part 2, bowed strings](https://core.ac.uk/download/83938783.pdf)
- [Serafin et al., bowed string models with torsional waves](https://ccrma.stanford.edu/~serafin/SerafinEtAl.pdf)
- [Schelleng's bow force limits, revisited](https://core.ac.uk/download/81513019.pdf)
- [Woodhouse and Lynch-Aird, string materials](https://www.repository.cam.ac.uk/handle/1810/294170)
- [Torin and Bilbao, double membrane drums](https://core.ac.uk/download/28972192.pdf)
- [Physical modelling of the snare drum, DAFx 2014](https://www.pure.ed.ac.uk/ws/files/17485699/dafx14_submission_56_3.pdf)
- [Bilbao and Webb, timpani](https://core.ac.uk/download/28972197.pdf)
