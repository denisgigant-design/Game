# Mulhuddart Village 3D — reference notes

This 455 m course is a hand-authored, approximate historical/stylised reconstruction, not an exact survey or a current Street View capture. The historic pub signage is interpretive. The earlier generated concepts are visual targets rather than imported 3D geometry.

## Reference photographs
- Village junction, curved glass corner, SPAR and welcome planter: https://commons.wikimedia.org/wiki/File:Mulhuddart_village.jpg
- Former Páidí Óg’s pub frontage: https://www.irishtimes.com/business/commercial-property/mercantile-group-selling-pubs-in-finglas-and-mulhuddart-1.2667348
- Actual modern concrete bridge: https://www.johncradock.ie/projects/mulhuddart-bridge-road-drainage-works
- Former pub site: https://www.myhome.ie/commercial/brochure/former-paidi-ogs-public-house-mulhuddart-dublin-15-county-dublin/4946562

## Implementation
- materials.js: generated surface maps and physically based materials.
- assets.js: independent reusable mesh factories; no image billboards for architecture.
- game.js: street geometry, scene assembly, animation, lighting, river and gameplay.
- index.html: launcher and asset inspector.

Requires network access to the pinned Three.js CDN and a WebGL-capable browser. Runtime rendering has not been verified. No photographic textures or survey-grade positions are included.
