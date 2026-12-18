# Credits

Forma is a portfolio demo. The brand, product names, prices and reviews are made up.
The 3D work stands on the open-source projects and models below. Thank you to their authors.

## Code: pmndrs/examples (MIT)

Repository: https://github.com/pmndrs/examples — MIT License, Copyright (c) 2024 Poimandres.

| Part of Forma | Based on | Link |
| --- | --- | --- |
| Home hero: product names you hover, models cross-fade (`src/components/furniture-hero.tsx`, `src/components/three/xfade-hero-scene.tsx`) | `dbismut-furniture` by dbismut | https://github.com/pmndrs/examples/tree/main/examples/dbismut-furniture |
| Product page viewer with baked soft shadows (`src/components/three/product-viewer.tsx`) | `baking-soft-shadows` | https://github.com/pmndrs/examples/tree/main/examples/baking-soft-shadows |

The original MIT licence text:

```
MIT License

Copyright (c) 2024 Poimandres

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## 3D models: Khronos glTF Sample Assets

Repository: https://github.com/KhronosGroup/glTF-Sample-Assets.
Files in `public/models` are these models, compressed with glTF-Transform (meshopt geometry, WebP textures, textures resized to 1024 px).
No other changes were made to them. Forma's product names are invented; the store does not sell these items.

| File | Original model | Author | Owner | Licence |
| --- | --- | --- | --- | --- |
| `velvet-sofa.glb` | [GlamVelvetSofa](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/GlamVelvetSofa) | Eric Chadwick | © 2021 Wayfair, LLC | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| `lounge-chair.glb` | [SheenChair](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/SheenChair) | Eric Chadwick | © 2020 Wayfair, LLC | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `damask-chair.glb` | [ChairDamaskPurplegold](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/ChairDamaskPurplegold) | Eric Chadwick | © 2021 Wayfair | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| `silk-pouf.glb` | [SpecularSilkPouf](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/SpecularSilkPouf) | Eric Chadwick | © 2023 Wayfair, LLC | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| `barn-lamp.glb` | [AnisotropyBarnLamp](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/AnisotropyBarnLamp) | Eric Chadwick | © 2023 Wayfair, LLC | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| `prism-lamp.glb` | [IridescenceLamp](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/IridescenceLamp) | Eric Chadwick | © 2022 Wayfair, LLC | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| `potted-plant.glb` | [DiffuseTransmissionPlant](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/DiffuseTransmissionPlant) | Eric Chadwick; Rico Cilliers | © 2024 Darmstadt Graphics Group GmbH (materials, animation); public domain (original asset) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/); CC0 1.0 |
| `teacup.glb` | [DiffuseTransmissionTeacup](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/DiffuseTransmissionTeacup) | Polyhaven.com and Eric Chadwick | Public domain | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `olive-dish.glb` | [IridescentDishWithOlives](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/IridescentDishWithOlives) | Eric Chadwick | © 2020 Wayfair, LLC | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |

As the Khronos licence files say, the licences exclude logos and trademarks. Some of these models were made from real products; they appear here only as sample 3D data.
In the app the scene's sample label, lights and animated fireflies from the source files are hidden.

## Lighting

Studio HDRI `public/hdri/studio.exr` from [Poly Haven](https://polyhaven.com) (CC0), via `@pmndrs/assets`.
