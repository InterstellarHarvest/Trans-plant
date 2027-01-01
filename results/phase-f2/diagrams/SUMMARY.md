# Enlarged diagrams

An ENLARGE button under each of the 29 diagrams, or a click on the drawing, opens it larger in a dialog. It starts at the diagram's first box. Where it does not fit, −, FIT and + appear, and the keys +, − and 0.
The page's own drawing moves into the dialog and back, so nothing is copied or loaded, and no identifier appears twice.

Checked for all 29 diagrams at 1366, 1024, 390 and 320 px: 1,943 checks in each of Chromium and Firefox, over HTTP and from disk, 0 failed.
- opens by keyboard, mouse, or a tap on the drawing; CLOSE has the focus; Tab stays inside (tried on three diagrams); Escape, CLOSE, a click beside it and the browser's Back close it
- focus returns to the button, the page to the same place, and the drawing unchanged
- every label, box and arrow is where it was; labels are at least 12 px and never smaller than in the page
- nothing requested from the network; no button or dialog on paper, and none in the PDFs

Found and fixed while checking: on a phone 20 of the 29 opened in their middle instead of at their beginning.

Pictures, each in the page and enlarged: [folder](../../../handbook-revised/screenshots/diagrams) (wide, tall, dense, small, branching; 1366 and 390 px; both browsers).
