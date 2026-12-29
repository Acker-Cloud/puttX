# Geometry: where everything sits (ACK-610)

The owner's words: buttons, icons and everything "geometrically secure and placed". So placement is measured, not
eyed. These rules hold on every screen, web and iOS, and a check enforces each one that can be measured. Units are
points on iOS and stage px on the web (1200 x 700); where they differ both are given as iOS / web.

## The frame

1. **One grid of 8.** Every box's edge and size is a multiple of 8 from its container's edge; 4 is allowed inside a
   box. The iPhone's side safe area is the one outside number we do not choose: boxes start on it.
2. **Four lines hold a screen.** The left edge, the right edge, the top row's centre line, and the bar's foot.
   Everything that sits at an edge sits on that same edge, on every screen, so nothing jumps when screens change.
   - Top row: 64 / 88 tall, 24 below the top; the wordmark, counts, stars and chips share its centre line.
   - Bar: 80 / 104 tall, 24 above the foot, from the left edge to the right edge.
3. **Two gaps.** 8 between things that belong together, 16 between things that do not. Nothing in between.

## Inside a box

4. **Centred by ink.** An icon, a figure, or an icon with its figure is centred in its cell by what is drawn, not by
   its text box: Barlow leans and has uneven sides. At most 1 off, both ways.
5. **Equal cells.** Segments of one kind on a bar are the same width. Hairlines stand exactly on the boundaries.
6. **One size of icon per row.** Icons are drawn on a 24 grid and shown at 28 in bars and buttons, stroke 2, the same
   optical weight. A figure beside an icon has the icon's height, shares its centre line, and stands 8 away.
7. **Triangles by their middle third.** The play mark is centred on its centroid, not its box. In the slanted end of
   the bar, content is centred on the end's middle width, not on its widest edge.
8. **Radii nest.** Inner radius = outer radius less the inset. The slant is 9 degrees everywhere and never mixed with
   another angle.

## Under a thumb

9. Targets are at least 64 / 88 both ways, never overlap, and stand at least 8 apart unless they share a plate, where
   the hairline divides them with no dead strip.
10. The main action is always in the same corner of the bar for its kind: play at the left on home, next at the right
    everywhere else. Back and home are always top left, settings and shop always top right.

## When things change

11. **Nothing moves when a number grows.** Widths are reserved for the largest value that can happen (coins 9,999,999;
    stars 1,620; strokes 2 figures; the day 31), and columns use `tnum`.
12. The 3D number and the character stand on one ground line, at least 8 clear of the bar and the top row, and never
    cover a control or a count. Confetti stays under the controls.

## The checks

- Web: `tests/layout-check.cjs` opens every screen at 1200 x 700 and measures the drawn page: shared edges, the centre
  line, cell widths, ink centring, gaps, targets and overlaps, with the smallest and the largest values.
- iOS: the `ClubLayout` tests hold the boxes (grid, edges, overlaps, targets, all nine screen sizes), and ink centring
  is measured on simulator pictures.
