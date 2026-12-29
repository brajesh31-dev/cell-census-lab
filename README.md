# Cell Census Lab

![Original five-by-five cell census plate](site/art/field.svg)

**A digital-topology field notebook.** Explore how a filled cell connects to other cells, when an empty region counts as a hole, and how both quantities determine a discrete Euler characteristic. All five example fields are authored synthetic toy data. This is not a real image-processing application, medical diagnosis, geographical model, 3D geometry tool or surveying aid.

- [Live lab](https://brajesh31-dev.github.io/cell-census-lab/)
- [Mathematical method](site/guide.html)
- [Model semantics](docs/MODEL.md)
- [Art direction](docs/DESIGN.md)
- [Accessibility](docs/ACCESSIBILITY.md)
- [Verification](docs/TESTING.md)
- [Source context](docs/PROVENANCE.md)
- [Security and contribution](SECURITY.md)

## Work with the field

The lab starts with a closed 3×3 ring inside a 5×5 field. Select or toggle any of its 25 native buttons; each announces its row, column, object/hole/exterior label and filled state. The text labels match the rendered color, so neither presence nor topology relies on color alone. All results update synchronously.

| Starting figure | Objects | Holes | Euler | Area | Perimeter |
|---|---:|---:|---:|---:|---:|
| Closed ring (4-neighbor) | 1 | 1 | 0 | 8 | 16 |
| Open ring | 1 | 0 | 1 | 7 | 16 |
| Diagonal seeds (4-neighbor) | 5 | 0 | 5 | 5 | 20 |
| Diagonal seeds (8-neighbor) | 1 | 0 | 1 | 5 | 20 |
| Cross | 1 | 0 | 1 | 9 | 20 |
| Empty | 0 | 0 | 0 | 0 | 0 |

Open the ring with the center cell of its bottom edge, one-based row 4, column 3. Its central empty cell switches from H1 to E because an empty path now reaches the boundary. Undo restores the closed ring. Load Diagonal seeds, then change foreground connectivity from four to eight: the center and four diagonal neighbors merge to one object while the area and perimeter remain constant.

## Model

Four-neighbor cells can join through shared edges. Eight-neighbor cells also join through shared corners. In this finite two-dimensional construction, background connectivity is complementary: 8 when foreground is 4, and 4 when foreground is 8. Flood traversal labels occupied components O1… and empty interior components H1…; any empty component touching the field edge is labelled exterior E. We compute Euler as objects minus holes. Area counts occupied cells. Perimeter counts orthogonal filled-empty or filled-outside boundaries; it does not measure diagonal lengths.

```mermaid
flowchart LR
 A[25 editable binary cells] --> B[Foreground connectivity]
 B --> C[Flood occupied components]
 B --> D[Complementary background flood]
 D --> E[Border test]
 C --> F[Labels and object count]
 E --> G[Hole and exterior count]
 F --> H[Euler and receipt]
 G --> H
 A --> I[Area and orthogonal perimeter]
 I --> H
```

## Local development

The static runtime is dependency-free. Serve the `site` directory with a local HTTP server, then open its homepage. The model suite uses Node 24:

```sh
npm test
npm install --no-save --no-package-lock --ignore-scripts --no-audit --no-fund playwright@1.62.1
CHROMIUM_PATH=/path/to/chromium npm run test:browser
```

The independent test oracle compares pairwise union-find labels, counts and the separate formula for area and perimeter against every 4×4 binary mask at both connectivities. The hosted Chromium contract checks narrow and wide viewports, motion preferences, native buttons, keyboard focus, touch, presets, undo, reset and 404 handling. The Pages and CodeQL workflows pin action revisions. Verified deployment and hosted evidence are recorded below.

## Privacy and scope

No accounts, networking APIs, third-party scripts, analytics or persistence. The optional documentation link leads to the official scikit-image Euler number educational example, used only for the mathematical convention. No package source or illustration has been copied; the actual implementation and visual art are independently authored. This educational demonstration makes no real-world imaging claims, publication affiliation or license grant.

## Verified launch, 2026-12-29 UTC

**[Live educational notebook](https://brajesh31-dev.github.io/cell-census-lab/) · [Interactive field lab](https://brajesh31-dev.github.io/cell-census-lab/lab.html)**

The original complete source commit `680d446185468246d5a039bc5c8c4114aed8670c` had exactly 32 authored files and 46,669 source bytes. Every frozen path, mode, size and Git blob hash matched the actual repository tree.

| Evidence | Completed result |
| --- | --- |
| [Pages workflow](https://github.com/brajesh31-dev/cell-census-lab/actions/runs/52574132773) | Six Node model tests and eight explicit Chromium width/motion journeys passed; deployment completed. |
| [CodeQL workflow](https://github.com/brajesh31-dev/cell-census-lab/actions/runs/52574132150) | JavaScript/TypeScript and Actions passed with all counted JS/workflow files scanned and results uploaded. |
| Source exhaustive oracle | Every 4×4 mask at both connectivities: 131,072 comparisons. |
| Additional independent 5×5 oracle | 83,138 configurations; 415,690 metric assertions and 2,078,450 exact per-cell classification checks. |
| Live field | Native Space toggle retained focus, hole/exterior labels changed, four/eight connectivity changed components, preset loads, Undo, Reset and empty state verified. |
| Repository health | Main only, no open pull requests or issues; no open CodeQL, Dependabot, malware or secret scanning alerts observed. |

### Why topology can change while area does not

In the opening closed ring, the eight filled cells make one connected foreground object and enclose exactly one background hole. Euler is therefore 1−1=0; area8 and orthogonal perimeter16. Opening one cell at the center of the bottom edge makes an actual background connection to the finite boundary. The center's text label changes from H1 to E, and the edited button itself changes from pressed foreground to unpressed exterior while keyboard focus stays on the same cell. The new Euler value1 reflects the disappearing hole; area falls to7, but perimeter remains16. Undo restores the hole and all original cell labels.

The diagonal arrangement demonstrates a different effect. With edge-only foreground neighbors there are five connected objects, but when corners are included they merge into exactly one. Since the actual filled-cell pattern is unchanged, area5 and orthogonal perimeter20 remain identical. The complementary background convention also switches, from eight to four neighbors, so the model never simultaneously treats corner contact as connected in both foreground and background. The empty pattern returns all-zero receipts and 25 exterior labels. Reset restores the opening field and clears history.

These are bounded synthetic digital demonstrations, not real image analysis, geography, medical segmentation or physical measurements. The runtime is entirely local and dependency-free; public source and Pages availability do not imply package releases, registry submission or a distribution license. [Verification details](docs/TESTING.md) records the model coverage and actual hosted/live evidence.
