# ScrapTank

An original top-down tank shooter, inspired by the NES game Iron Tank. The war rusted out years ago. Roads cracked, roofs fell in, and a post-apocalyptic world is being reclaimed by colorful nature: flowers in the wrecks, vines on the brick, water in the old yards. You drive one tank someone patched together from what was left.

Quiet the fires that are still burning. Fight through three levels, break the Steel Fortress, and put the final Furnace boss back to sleep.

## How to play

Download or clone this repository, then open `index.html` in Chrome, Firefox, Edge, or Safari. Double-click the file, or right-click it and choose Open With. No install, no build, and no account.

1. Press **Start driving**. A short story card comes up. Press **Enter**, **Roll out**, or **Skip**.
2. Drive. Aim. Shoot. Pick up scrap.
3. Spend scrap in the garage, then roll into the next screen.

Everything the game needs is in this folder: `index.html`, `css/`, and `js/`. A `.nojekyll` file is included so the same folder can be served later with GitHub Pages.

If a browser will not run the game straight from the folder, try a different browser. You can also upload this folder to any simple web host and open `index.html` from the link.

## The road

You keep your scrap, your upgrades, and your hull when a level ends.

1. **The Green Valley.** Rust, flowers, and cracked roads. Destroy the Kiln in the Foundry. That fire is only the first one.
2. **The Drowned Yard.** A flooded rail yard. The boss is a huge tank that winds up, then charges. Stay out of its path.
3. **The Rogue Foundry.** An overgrown factory city. Break the **Steel Fortress** by destroying every gun on the wall, including the rail gun. The gate opens onto the **Furnace**, the final boss and the heart of the foundry.

Along the way: Rust Gate, Vine Street, Moss Market, Cracked Overpass, Flower Works, Scrap Fields, Watch Ridge, and Convoy Road. Driving off an open edge slides you into the next screen. Some edges are walled off, so each level has a route through it. The little map shows where you are. A star marks the boss screen.

## Controls

| Action | How |
| --- | --- |
| Move | **W A S D** or the arrow keys. The tank goes the way you press. |
| Aim | Point the mouse. A crosshair shows where the gun is aimed. |
| Machine gun | Hold **J** or the **left mouse button**. Best on soldiers on foot. |
| Cannon | Hold **K**, **Space**, or the **right mouse button**. Best on trucks, turrets, and tanks. |
| Garage | **E** or **Tab**. Spend scrap. |
| Pause | **Esc** |
| Music | **M** turns the quiet music off and on. |

Ammo does not run out. The cannon needs a little under three seconds to reload at first, and a bit over a second when the weapon track is maxed. Watch the **Cannon** bar.

A gamepad works if you plug it in before you start.

| Action | Gamepad |
| --- | --- |
| Move | Left stick |
| Aim | Right stick |
| Machine gun | Right trigger |
| Cannon | Right bumper, or the bottom face button (A) |
| Garage | Y |
| Pause | Start |

## Normal and Hard

Choose a pace on the title screen before you roll out.

- **Normal** is the regular game.
- **Hard** makes enemies tougher, their shots hurt more, and scrap scarcer.

Water stops the tank. Shots fly over it. Orange circles on the ground are mortar shells still coming down. On the Steel Fortress, some turrets shoot cannons, some spray bullets, and some lob mortars.

## Scrap, upgrades, and repairs

Glowing gears are scrap. Drive near them and they pull in. Wrecks you destroy drop scrap too.

Open the garage with **E** or **Tab** and spend it on three tracks:

- **Mobility** — you get moving faster, and your top speed goes up.
- **Durability** — a thicker hull, and armor that softens hits.
- **Weapons** — a harder cannon, a shorter reload, and a faster machine gun.

Repairs spend scrap as well. The hull stays dented until you pay to patch it.

- A **patch** restores 25 hull for 4 scrap. In the garage, press **4**.
- A **full repair** fixes the whole hull. The price follows how much hull you are missing. In the garage, press **5**.

If the tank is wrecked, you restart at the entrance of that screen with a dented hull, about 40% health. You keep your scrap and your upgrades.

This browser on this computer remembers your scrap, your upgrades, your difficulty, and which enemies you have already destroyed. **Continue** on the title screen picks up where you left off. **New run** starts fresh.
