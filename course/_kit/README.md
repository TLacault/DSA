# Animation kit

`kit.css` (tokens, primitives) and `kit.js` (`window.DSA`) shared by every composition in `course/*/anim/`.
Compositions load them by relative path (`../../_kit/`). HyperFrames only checks and snapshots a project's
`index.html`, so `./dsa check|snapshot|render <node>[/name]` stages each composition as a throwaway project
with `_kit/` copied beside it. Outputs land in `course/<node>/anim/out/` (gitignored).
