# Perfect Video Player

A drop-in replacement for the native `<video>` controls: a polished, glossy,
keyboard-friendly player in two plain files, with no dependencies and no
build step.

![](image.jpg)

---

![deps](https://img.shields.io/badge/dependencies-none-3cb6ff) ![license](https://img.shields.io/badge/license-MIT-72ffa6)

## About

This started as an experiment in fixing seekbars: a big one placed in the
middle of the video, far from the buttons, so you could never seek by
accident. In practice the traditional layout won, and the project became
something simpler: a nice player that sweats the small details.

The name stays, a little tongue in cheek.

## Layout

```
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│                          ( ▶ )                              │  ← play/pause feedback
│                                                             │
├━━━━━━━━━━━━━━━━━━━●─────────────────────────────────────────┤  ← full-width seekbar
│ 2:36 / 10:00         [«] [▶] [»]           [-] 64 [+]  [⛶]  │  ← panel
└─────────────────────────────────────────────────────────────┘
```

## Strengths

### It's still your `<video>`

The player wraps the original element instead of replacing it. Your CSS,
classes, inline styles, event listeners and the native context menu keep
working, and the controls overlay follows the video's rendered box even when
the host page resizes, hides or restyles it. `destroy()` puts the plain
`<video>` back.

### Small and self-contained

One JS file and one CSS file. No framework, no bundler, no network requests
of its own. Drop it into any page, or add `data-perfect-player` to a
`<video>` and you're done.

### Interaction details done right

- **Seekbar:** full width, tall, easy to grab and drag, with a time preview on
  hover. Seeking while dragging is throttled to the decoder, so scrubbing stays
  smooth instead of flooding the browser with seeks.
- **Transport:** a big play/pause button flanked by rewind and forward buttons
  (`10s` on click, `1m` on middle-click by default).
- **Volume:** `-` / `+` buttons (hold to repeat, middle-click for 0 / 100), a
  numeric readout you can click to mute or drag to adjust, mouse wheel support,
  and the level is remembered between visits.
- **Clicks that do what you mean:** a single click on the video plays/pauses,
  a double click toggles fullscreen without flickering playback in between,
  and clicking the panel background does nothing, so a near-miss never pauses
  the video.
- **Controls that get out of the way:** they hide 1 second after the cursor
  leaves, after 3 seconds idle over the video, and right away when entering
  fullscreen. They never hide mid-drag, while hovered, or while a control has
  keyboard focus.
- **Touch:** tapping the video shows and hides the controls instead of
  pausing.

### Distinct look, easy to retheme

Glossy metal and glass inspired by Windows 98/XP, Winamp and FL Studio, kept
clean and minimal: a chrome play button, a VFD-style time display and volume
readout. Every color and size is a CSS custom property, so a new theme is a
handful of lines (see [Theming](#theming)).

### Cheap effects

Sparks on the seekbar, ripples on buttons and a centered play/pause flash.
They only animate `transform` and `opacity`, sparks are capped, the progress
loop only runs while the video plays *and* the controls are visible, and
everything decorative turns off with `prefers-reduced-motion`.

### Scales down gracefully

Buttons and text keep fixed, comfortable sizes at every player width. On
narrow players, secondary controls and details hide (via container queries)
instead of shrinking into tiny targets.

### Accessible

Full keyboard control, a `Tab`-reachable seekbar that announces the time to
screen readers, labeled buttons and visible focus rings.

### Media info

Clicking the time display opens a popup with the file name, resolution,
aspect ratio, duration and format. Size and bitrate show up too when the size
is provided via `data-pvp-size`; nothing is fetched to find it.

## Where it could go

The core is solid enough to build on. Natural next steps:

- Captions / subtitles (`<track>`) with a toggle
- Playback speed control
- Picture-in-picture button
- Thumbnail previews on seekbar hover
- Chapter markers on the seekbar
- An ES module / npm package build

## Usage

Copy these files into your site:

```
css/main/perfect_player.css
js/main/perfect_player.js
```

Include them:

```html
<link rel="stylesheet" href="css/main/perfect_player.css">
<script src="js/main/perfect_player.js"></script>
```

### Automatic

Add `data-perfect-player` to any `<video>`. It gets upgraded when the DOM is
ready:

```html
<video data-perfect-player src="movie.mp4" poster="poster.jpg"></video>
```

Any `controls` attribute is removed (and restored by `destroy()`). Host CSS, inline styles, classes, margins,
hide/show toggles, and event listeners on the `<video>` continue to work as-is
— the controls overlay automatically tracks the `<video>`'s rendered box.

Options can also be set in HTML using `data-pvp-*` attributes:

```html
<video data-perfect-player data-pvp-volume-step="5" data-pvp-keyboard="false" src="movie.mp4"></video>
```

### Manual

```js
let player = PerfectPlayer.upgrade(document.querySelector(`#my_video`), {
  volume_step: 5,
  hide_delay_idle: 2000,
})

// Calling upgrade() again returns the existing instance; get() looks it up
let same = PerfectPlayer.get(`#my_video`)

player.play()
player.pause()
player.toggle_play()
player.seek_to(90)
player.set_volume(50)
player.toggle_mute()
player.toggle_fullscreen()

// The original element is still there, use it for anything else
player.video.addEventListener(`ended`, () => {})

// Put the plain <video> back
player.destroy()
```

Upgrade a custom selection:

```js
PerfectPlayer.upgrade_all(`.article video`)
```

### Options

| Option                  | Default                 | Description                                             |
|-------------------------|-------------------------|---------------------------------------------------------|
| `volume_step`           | `5`                     | Percent per button press or arrow key                   |
| `volume_step_wheel`     | `2`                     | Percent per mouse wheel tick                            |
| `volume_drag_distance`  | `200`                   | Pixels of drag on the volume label for a 0%–100% sweep  |
| `seek_step`             | `10`                    | Seconds for `-10s`/`+10s`, `←`/`→` and `J`/`L`          |
| `seek_step_long`        | `60`                    | Seconds when middle-clicking `-10s`/`+10s`              |
| `hide_delay_leave`      | `1000`                  | ms to hide controls after the cursor leaves             |
| `hide_delay_idle`       | `3000`                  | ms to hide controls after idle on empty video area      |
| `fullscreen_hide_block` | `800`                   | ms to ignore pointer movement after entering fullscreen |
| `click_to_play`         | `true`                  | Single click on empty video space toggles play/pause    |
| `remember_volume`       | `true`                  | Save the volume in `localStorage`                       |
| `storage_key`           | `perfect_player_volume` | `localStorage` key for the volume                       |
| `fullscreen_button`     | `true`                  | Show the compact fullscreen button on the bottom right  |
| `particles`             | `true`                  | Sparks on the seekbar                                   |
| `keyboard`              | `true`                  | Keyboard shortcuts while focused                        |

Global defaults can be changed through `PerfectPlayer.defaults`.

### Keyboard

| Key                  | Action                                 |
|----------------------|----------------------------------------|
| `Space` / `K`        | Play / Pause                           |
| `←` / `→`, `J` / `L` | Seek `seek_step` (10s by default)      |
| `↑` / `↓`            | Volume ± `volume_step` (5% by default) |
| `M`                  | Mute                                   |
| `F`                  | Fullscreen                             |
| `0`–`9`              | Jump to 0%–90%                         |
| `Home` / `End`       | Start / End                            |

The seekbar and buttons can be reached with `Tab` (hidden controls reappear
on the first `Tab`), and the seekbar announces the time to screen readers
(e.g. "2:36 of 10:00"). Controls stay visible while one of them has keyboard
focus; `Esc` or a click hands focus back to the player so they can hide again.

### Theming

Every color and size is a CSS custom property on `.pvp`. For example, an
orange theme instead of the default blue:

```css
.pvp {
  --pvp_accent_top: #ffd9b4;
  --pvp_accent_mid: #ff9a3c;
  --pvp_accent_low: #e06216;
  --pvp_accent_end: #a8420b;
  --pvp_glow: rgba(255, 150, 70, 0.6);
  --pvp_lcd_text: #ffcf5a;
}
```

## Files

| File                          | Purpose                                      |
|-------------------------------|----------------------------------------------|
| `js/main/perfect_player.js`   | The player (`PerfectPlayer` class)           |
| `css/main/perfect_player.css` | Player styles and theme variables            |
| `index.html`                  | Demo page                                    |
| `js/main/demo.js`             | Demo page logic (local file / URL loader)    |
| `css/main/demo.css`           | Demo page styles                             |

## Demo

Open `index.html` in a browser, or serve the folder:

```sh
python -m http.server
```

> Note: seeking needs a server that supports HTTP Range requests (nginx,
> Apache, Caddy, most CDNs). Python's `http.server` doesn't support them, so
> seeking a video served by it jumps back to the start in Chrome. This affects
> any player, not just this one.

## Browser support

Modern evergreen browsers (Chrome, Edge, Firefox, Safari 16+). It relies on
pointer events, container queries and `backdrop-filter`. On iPhone Safari,
fullscreen falls back to the native iOS video player.

## License

[MIT](LICENSE)
