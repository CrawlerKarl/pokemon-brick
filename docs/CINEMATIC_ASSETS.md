# Cinematic asset register

Original master art and prompts live under art/mockups/cinematic, excluded from public deployment. Production assets belong in art/aetherfall-production/realms. Retain reproducible prompts and decoded size limits. Verify the standalone and its offline precache together.

The [gallery](cinematic/REVIEW.md) shows every realm in the game. The original Belltower preview was preserved alongside the new paintings.

## Illustrated production library

Each name below is the exact master prefix. The preserved -sky.png has a matching -art.txt containing the full built-in imagegen prompt. Run npm run realm-art to rebuild the 768-pixel-wide WebPs. Each file is catalogued in js/realms.js. A separate wide painting avoids stretching the phone composition on desktop.

Greenspell • Belltower • Drowned • Foundry • Chrome • Glass • Atolls • Crucible • Cradle

Wide artwork is now separate for every realm. Each -wide.png has a matching -wide.txt with the full built-in imagegen prompt. The production image is 1536 pixels wide. The cache selects portrait or landscape at runtime and drops the previous orientation. Eighteen WebPs use 1.8 MiB. A missing image uses the previous procedural system. The plainSky query parameter exercises that path.
