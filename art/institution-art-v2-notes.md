# Simplified institution paintings — revision 2

The user rejected the earlier detailed architectural illustrations. This revision uses the supplied garden-tram and cozy-shop references directly as image inputs: broad painted color masses, sparse brush marks, simplified windows and muted two-tone materials. The Seattle sample was reviewed by the implementation agent; it is not recorded as user approval.

Generated with the built-in image tool, one image per institution, transparent background. No paid third-party service or image-editing script was used. Assets live in `app/public/birthday/institution-art-v2/`; prior art is retained in `aquarium-art/`. The same asset mapping feeds map landmarks and location cards.

All ten visible locations are covered: seven aquariums and three zoos. The zoo identities use researched gateways or historic landmarks, not invented aquarium houses. Cincinnati colors are artistic interpretation of a historical monochrome source; Toronto depicts the photographed gates, not a verified final renovated entrance. See [zoo sources](zoo-reference-brief.md) and [aquarium sources](aquarium-reference-brief.md).

## Shared original references

- Garden tram: `codex-clipboard-494394be-dd1b-4108-a54a-c470c3b927ca.png`
- Cozy shop: `codex-clipboard-c96790c6-e17e-47d8-8588-dd26a4753ed4.png`

## Seattle simplification

Broad dark-brown waterfront hall; single arched false-front parapet with pale yellow-green edging; blank oval medallion; three large dark teal window masses; short slate roof; one tree in three flat foliage masses and two shrub dabs. Elevated three-quarter view. Approximately eight muted colors, two tones per material, four to eight sparse scumbled strokes. No planks, railings, pilings, window grids, realistic lighting or dense texture.

Source generated image: `/Users/dc/.codex/generated_images/01a06f2e-b0da-7c60-84a4-2c397313b56b/exec-bd8ed9c4-c445-4cbe-baf0-b1c87f7b535e.png`.

## Zoo prompts

### smithsonian-national-zoo

Create ONE small cozy game map landmark asset. First2 images are original STYLE REFERENCES, third is an approved simplification/brushwork anchor. Match their broad irregular flat painted masses, sparse large scumbled brushstrokes, playful chunky silhouette and 2-tone matte shading. At final110pxwidth it must read clearly. 6-8 muted colors only, no more than8 broad dry-brush marks, no dense surfacegrain. Elevated three-quarter front+right view, centered 15%transparent margin, true transparent background. Tiny sandy groundpatch, two foliage dabs. No detailedarchitecture, realisticlight, gradients, glows, shiny3Drender, tinyornaments or realisticfoliage. Smithsonian National Zoo Connecticut Avenue gateway: a low thick sandy-beige sculptural sign spelling ZOO in chunky rounded letters with large rectangular holes, green hedge behind, TWO tall narrow plain muted ochre and sage vertical banners rising above it, a curved planted bed base. This is an OPEN GARDEN GATEWAY, not an enclosed building. One simplifieddark gateframe atleft, one looseflat treeblob at right. Use THREE clearly readable letterforms ZOO only. No addedhouse,roof,animalillustrations,complexflowers,smalllettering.

Final source: `/Users/dc/.codex/generated_images/01a06f2e-b0da-7c60-84a4-2c397313b56b/exec-8c9db2da-1787-4d1e-9595-c915c5ad1882.png`.

### cincinnati-zoo

Create ONE small cozy game map landmark asset. First2 images are original STYLE REFERENCES, third is an approved simplification/brushwork anchor. Match their broad irregular flat painted masses, sparse large scumbled brushstrokes, playful chunky silhouette and 2-tone matte shading. At final110pxwidth it must read clearly. 6-8 muted colors only, no more than8 broad dry-brush marks, no dense surfacegrain. Elevated three-quarter front+right view, centered 15%transparent margin, true transparent background. Tiny sandy groundpatch, two foliage dabs. No detailedarchitecture, realisticlight, gradients, glows, shiny3Drender, tinyornaments or realisticfoliage. Cincinnati Zoo historic Elephant House landmark: low wide rectangular pale ochre base; one large POINTED ONION DOME on central short raised drum, flanked by two low rounded curved roof sections. Four broad dark arched openings total suggest its arched window bays. Dome is muted slate green, walls creamy pale ochre, sidewall warm clay. Historic silhouette with artist-interpreted colors, not current exact survey. Simplify heavily; dome+4arches+lowbase. No towers, manycolumns, ornament,bricks,scrollwork,tinywindows,signs,text,animals.

Final source: `/Users/dc/.codex/generated_images/01a06f2e-b0da-7c60-84a4-2c397313b56b/exec-e19ac948-adb6-405e-93e9-ab2cdec356c7.png`.

### toronto-zoo

Create ONE small cozy game map landmark asset. First2 images are original STYLE REFERENCES, third is an approved simplification/brushwork anchor. Match their broad irregular flat painted masses, sparse large scumbled brushstrokes, playful chunky silhouette and 2-tone matte shading. At final110pxwidth it must read clearly. 6-8 muted colors only, no more than8 broad dry-brush marks, no dense surfacegrain. Elevated three-quarter front+right view, centered 15%transparent margin, true transparent background. Tiny sandy groundpatch, two foliage dabs. No detailedarchitecture, realisticlight, gradients, glows, shiny3Drender, tinyornaments or realisticfoliage. Toronto Zoo photographed admission gates: TWO adjacent low flat-topped open gate frames made from thick muted brown square posts and broad dark horizontal canopy beams, just two chunky diagonal braces. A broad cream sign panel across the top with a single simple green circle emblem and the legible words TORONTO ZOO. Darkgreen gatebars simplified to THREE thick strokes per opening. Lush trees behind in THREE broad sage-and-olive color masses. Tiny graypavingpatch, no visitors. Open entrance, NOT an enclosed house, no gables,domes,triangularroofs,woodgrain,detailedrailings,fences.

Final source: `/Users/dc/.codex/generated_images/01a06f2e-b0da-7c60-84a4-2c397313b56b/exec-c4f7d997-3bf4-4691-b0c0-8aa866d4b520.png`.

The zoo images received a targeted transparent-edge cleanup edit: preserve the existing artwork, remove outer glow/haze, retain opaque painted shapes and transparent surroundings. Final transparency is verified in the running app; generated previews can show RGB color stored behind zero alpha.

The other six aquarium prompts are recorded in [aquarium-v2-prompts.md](aquarium-v2-prompts.md).

