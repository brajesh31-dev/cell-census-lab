# Finite digital cell topology

The pure census function receives a square binary field with side length between one and ten and a foreground connectivity of 4 or 8. It rejects malformed cells, unknown connectivity or length mismatches. The browser field is fixed at five; the test oracle exercises size four.

## Occupied and empty components

Rows and columns are zero-based in the implementation. The flood traversal begins at the first unlabeled cell in row-major order, visits equal-valued neighbors and marks the entire component before assigning its identifier. The occupied and empty traversals use distinct complementary neighbor sets. A background flood reaching any boundary cell is labelled E regardless of other separate border-touching components because the conceptual outside of the finite field is shared. Enclosed empty components receive H followed by their scan-order counter. Objects receive O followed by their own scan-order counter.

## Counts

Area is the sum of ones. Orthogonal perimeter increments for each of the four directions from each occupied cell when the next place is empty or outside the field. Internal filled-to-filled edges do not contribute. It is therefore also equal to four times the area minus twice the number of filled horizontal or vertical adjacent pairs. Euler equals occupied component count less enclosed empty component count, using the stated complementary connectivity. It is an integer, not an estimate from real imagery.

## Editor

Changes preserve a copy of the previous field and connectivity for a bounded history of 32. The editor avoids no-op entries. Toggle creates a fresh array, and preset loading replaces it with the authored pattern. Undo restores connectivity as well as cells; Reset restores the closed ring at 4-neighbor connectivity and clears history. The preset selector represents a proposed loading operation rather than current mask identity when edits occur; Load applies the selected pattern.

The traversal runs in O(n²) time and space for an n×n field because each cell is visited once with a fixed-size neighbor set. The alternative oracle uses independent pairwise union operations to compare counts and equivalence classes. Real raster-scale performance is not claimed.
