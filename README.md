<div align="center">

**English** · [简体中文](./README.zh-CN.md) · [Русский](./README.ru.md) · [日本語](./README.ja.md)

<img src="./docs/images/world-hud.png" alt="Dafeng Roam" width="880" />

# Dafeng Roam

**Offline desktop 3D urban exploration & roaming experience set in Dafeng**

[![Platform](https://img.shields.io/badge/Platform-Desktop%20Browser-0ea5e9)](#quick-start)
[![Offline](https://img.shields.io/badge/Mode-100%25%20Offline-10b981)](#introduction)
[![Release](https://img.shields.io/badge/Release-v2.6.9-2563eb)](https://github.com/Z7Y-CCCCC/dafeng-roam/releases/tag/v2.6.9)
[![Map Data](https://img.shields.io/badge/Map%20Data-OpenStreetMap%20ODbL-6366f1)](#notices--licenses)

[Download single-file build](https://github.com/Z7Y-CCCCC/dafeng-roam/releases/download/v2.6.9/index.html) · [Screenshots](#screenshots) · [Quick start](#quick-start) · [Controls](#controls) · [Terrain & landmarks](#terrain--landmarks) · [Notices](#notices--licenses)

</div>

---

## Introduction

**Dafeng Roam (大丰漫游)** is an offline first-person and third-person desktop city roaming game inspired by Dafeng District. The public edition is strictly privacy-clean: it contains no personal names, personal years, residential door numbers, private routes, photo caches, or live network map tiles.

- **First-person & third-person roaming** — Switch seamlessly between first-person (`I`), third-person anime-styled MToon characters, and visible hands/body (`U`).
- **Desktop phone HUD (`F2`)** — Central hub for vehicle summoning, bus routes, photo postcards & group shots, avatar customization, procedural music, time of day, seasons, weather, and map access.
- **Open-world city map (`M`)** — Unified dark modern directory with instant teleportation and walking, cycling, driving, or bus navigation—plus a desktop elevation overlay sampled from public coastal DEM data.
- **Multi-modal transit & vehicles** — Summon bicycles (`1`), cars (`2`), roadside rides (`X`), wait for real physical city buses at bus stops, or board open-top scenic tour shuttles inside attractions. Features drifting (`Shift`), boost (`Ctrl`/`N`), wheelies (`R`), and autonomous route cruising (`Y`).
- **Verified scenic attractions & landmarks** — Includes core urban zones, campus exterior with three anonymous classroom Easter eggs (`B`), and curated independent scenic areas (Dafeng Port, Zoo, Ocean World, Milu National Reserve, Yellow Sea Wild Deer Marsh, Dutch Flower Sea, Meihua Bay, and more).

> [!IMPORTANT]
> **Artistic roaming simulation, not a survey or navigation tool.** Schools, malls, shops, and parks feature procedural reconstruction and artistic simplification. Elevation data is smoothed strictly for visual feel and vehicle posture—never for real-world surveying or navigation.

## Screenshots

<table>
  <tr>
    <td align="center" width="50%">
      <img src="./docs/images/third-person.png" alt="Third-person exploration" width="100%" /><br />
      <sub>Third-person exploration & street HUD</sub>
    </td>
    <td align="center" width="50%">
      <img src="./docs/images/phone-home.png" alt="Desktop in-game phone apps" width="100%" /><br />
      <sub>In-game phone apps: Transit, Bus, Camera, Avatar, Weather, Map</sub>
    </td>
  </tr>
  <tr>
    <td align="center" colspan="2">
      <img src="./docs/images/city-map.png" alt="Modern dark open-world city map" width="88%" /><br />
      <sub>Unified open-world city map with teleportation, route modes, and elevation overlay</sub>
    </td>
  </tr>
</table>

## Quick start

### Option 1: Zero-install single-file HTML (recommended)

Download [`index.html` (GitHub Release v2.6.9)](https://github.com/Z7Y-CCCCC/dafeng-roam/releases/download/v2.6.9/index.html) and open it directly in a modern desktop browser.

### Option 2: Build & run locally from source

```powershell
npm ci --no-audit --no-fund
npm run build
npm start
```

Then open `http://127.0.0.1:4173/` in your desktop browser (or open the generated `dist/index.html` directly). Mobile browsers are outside the scope of this release.

## Controls

| Input | Action |
| --- | --- |
| `W A S D` / Drag mouse | Move / Look around |
| `I` / `U` | Toggle first-person & third-person view / Toggle body & hands |
| `F2` (or bottom-right phone icon) | Open desktop phone (vehicles, buses, photo share, avatar, music, time/season/weather, map) |
| `M` | Open city map (teleport or navigate by walk / bike / car / bus; desktop elevation overlay) |
| `X` / `1` / `2` | Roadside hail / Summon bicycle / Summon car |
| `E` / `Space` / `Z` | Board nearby vehicle or bus / Brake / Dismount after stopping (vehicle stays parked) |
| `Shift` / `Ctrl` or `N` / `R` | Drift or lean / Nitro boost / Wheelie (bicycle & motorcycle) |
| `Y` / `N` | Start or take over route cruise / Cancel navigation |
| `E` / `Q` (inside bus) | Switch cabin view / Exit bus (scenic shuttle: `E` board/view, `Y` start/stop, `Z` exit) |
| `B` | Open Dafeng High School classroom index (3 anonymous classrooms: G1-5, G2-7, G3-7) |

## Terrain & landmarks

- **Smoothed coastal elevation**: Urban terrain incorporates smoothed game-scale elevation sampled from the public **DeltaDTM v1.1** coastal digital terrain model (`https://doi.org/10.4121/21997565.v3`, CC BY 4.0). Building plots, campuses, and hardened landmarks retain flat pads.
- **Public landmark shells**: Verifiable public schools, malls, hospitals/clinics, libraries, museums, banks, post offices, and convention centers use building footprint and height data for exterior shells only (interiors are closed). Unverified objects remain basic schematic blocks.
- **Attraction inclusion criteria**: Independent attractions are included only when verifiable public name, coordinates, and area/planning boundaries exist (recorded in `areaM2` / `areaLabel`). Verified attractions: Dafeng Port, Dafeng Port Zoo, Ocean World, Shanghai Educated Youth Memorial, Chinese Milu Park, Fields of Hope, Yellow Sea Wild Deer Marsh, Dream Maze, Chinese Water Margin Park, Riyue Lake, Hengbei Pear Blossom Village, and Milu Town (plus urban/northern Meihua Bay and Dutch Flower Sea). Unverified candidates (Jiangshang Park, Doulong Manor, Fengshou Dadi, Sunrise Bay, Dafeng Forest Farm) are held pending verifiable boundaries.

## Notices & licenses

Application code, original geometry, and audio ship with this repository without an additional open-source relicensing grant—downloading, inspecting, or running does not grant redistribution or relicensing rights. Third-party data and model attributions are documented in [`NOTICE.txt`](./NOTICE.txt) and in-game Help. Map data: OpenStreetMap (ODbL). Terrain source: DeltaDTM v1.1 (CC BY 4.0). Building footprint research data is not downloaded at runtime.
