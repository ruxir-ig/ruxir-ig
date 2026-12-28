# The Blood port: paused

The whole site, rewritten from Astro to [Blood](https://github.com/anomalyco/blood) and [blood-web](https://github.com/anomalyco/blood-web). It is finished and works, but it isn't live. `main` still runs Astro. Paused on 28 December 2026, in [PR #6](https://github.com/ruxir-ig/ruxir-ig/pull/6), until the framework matures.

## Why it isn't live

- **The main pages got slower.** This site is mostly text and pictures, and Astro sends almost no script for that. In Blood, any page with something interactive needs a WebAssembly file. The smallest one here is 47 KB (Brotli), for a single slider.
- **blood-web is experimental.** Its README says not to rely on it. It has no releases, so we pin a commit and carry a patch.

## Why we keep it

- It does everything the Astro site does, and the ten main pages looked the same pixel for pixel.
- The Motion Lab is much faster. Much of that probably comes from replacing a big library with only the parts we use, which would also work in Astro.
- No npm packages, one language, and 69 tests instead of 5.

## Numbers

Simulated slow phone: 390 px wide, 1.6 Mbps, 150 ms delay, 4× slower CPU, local server. "Ready" is when the page reacts to taps. Clicks made before that are held and replayed.

| Page | Ready, Astro | Ready, Blood | Script, Astro | Script, Blood |
| --- | --- | --- | --- | --- |
| Home | 0.6 s | 2.2 s | 6 KB | 93 KB |
| About | 0.6 s | 2.1 s | 1 KB | 89 KB |
| Case study | 0.5 s | 1.8 s | 0 KB | 69 KB |
| Motion Lab | 5.3 s | 1.9 s | 546 KB | 124 KB |
| Work, Blog | no change | no change | 0 KB | 0 KB |

Script sizes are gzip. First paint and layout shift are about the same.

| | Astro | Blood |
| --- | --- | --- |
| Vercel build | 9 s | about 80 s, with toolchain install, lint and tests |
| Local rebuild | 0.9 s | 0.3 s |
| npm packages | 305 | 0 |

Ignore "largest paint" on Home: the moving postcards confuse it. Compare frames instead.

## What we learned

- Give each page its own island. One shared file made every page download everything (176 KB).
- Preload the island's file with the page.
- Printing or parsing decimals and JSON pulls in large tables. Use `decimal` in `src/pune/layout.blood`, not `"${x}"` with an `f64`.
- Not worth it: `wasm-opt` (1%), or moving plain text out of the islands (1–3 KB).

## When to look again

- blood-web has a release and no longer calls itself experimental.
- The smallest island is well under 40 KB, or simple interactions like a slider need no WebAssembly.
- [blood-web #11](https://github.com/anomalyco/blood-web/pull/11), our number parser, is merged. Then delete `patches/` and the lines in `build.sh` that apply it.
- [blood-web #6](https://github.com/anomalyco/blood-web/issues/6), our report about "Copied!" showing when nothing was copied, is fixed.

If Home is ready in about 1 s in the same test, it is worth going live.

## Picking it up again

1. Check what changed on `main` since `1f10352`. Those changes have to be ported by hand.
2. Install Blood, `clang`, `wasm-ld` and `typst`. The versions used are in `workspace.blood` and `scripts/vercel-install.sh`.
3. Update `BLOOD_WEB_REV` in `build.sh` and run `./build.sh`. Expect breaking changes.
4. Look at it: `bun .blood-web/js/serve.mjs dist 4321`.
5. Measure again before deciding. Try Firefox and Safari too, which were never tested.
