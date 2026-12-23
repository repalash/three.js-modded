# three-modded changelog

`three-modded` is three.js with the changes listed here. It is published on npm as
[`three-modded`](https://www.npmjs.com/package/three-modded) and installed in place of `three`
(`npm install three@npm:three-modded`), with the types in
[`three-types-modded`](https://www.npmjs.com/package/three-types-modded).

A version is `0.<three.js revision>.<10000 + n>`: `0.168.10008` is the 8th three-modded build on three.js r168 (the
first three were not published on npm).

For each three.js revision, this file has:
- **Changes over three.js**: what three-modded has that three.js of that revision does not.
- **Upgrading** (from r172 on): what changes for an app that moves to this revision from the one before. This covers
  both upstream and three-modded changes. r168 is the first revision in this file. The upstream changes are listed in full in the three.js
  [Migration Guide](https://github.com/mrdoob/three.js/wiki/Migration-Guide).
- One section per release, newest first. **Breaking** marks a change that can need a change in an app.

## r187

### Changes over three.js r187

All the [changes over three.js r168](#changes-over-threejs-r168), except those that three.js r187 has itself. As on
r182: `Material.allowOverride` and its use with `scene.overrideMaterial`, `LightShadow.copy()` of `normalBias`,
`textureIndex` in `readRenderTargetPixels()` and `readRenderTargetPixelsAsync()`, a PNG from `ImageUtils.getDataURL()`
for images over 2048 pixels, `AnimationClip.userData` and glTF animation `extras` in `GLTFLoader` and `GLTFExporter`.
New in three.js r183–r187:
- `OrbitControls.rotateUp( angle )` and `rotateLeft( angle )` (three.js r183, with `pan()`, `dollyIn()` and
  `dollyOut()`; they also call `update()`), and with `zoomToCursor` a dolly drag zooms to the pointer's `clientY`
  (r187).
- `EXRExporter`: `options.textureIndex` for render targets with several textures, and the ZIP fix of the last, partial
  block and of blocks that do not compress (r187).
- `SVGRenderer` lights with the direction from a directional light to its target (r187).
- `Rhino3dmLoader` keeps the document strings in `userData.strings` (r186).

Changed from the list of r168:
- `renderer.environments`, the `WebGLEnvironments` module of three.js r183, in place of `renderer.cubemaps` and
  `renderer.cubeuvmaps` (`renderer.background` and `renderer.materials` are as before).
- `material.userData.envMapSlotKey` also picks the environment of `MeshLambertMaterial` and `MeshPhongMaterial`, which
  take `scene.environment` since three.js r183.
- `FIX_ENV_DIRECTION` also applies to the environment light of retroreflective materials (three.js r186).
- `BufferGeometryUtils.mergeVertices()` with a negative tolerance merges nothing. With a tolerance of 0 it merges only
  identical vertices, as in three.js r186.
- `GLTFExporter` writes JPEG, PNG and WebP images (WebP with `EXT_texture_webp`, as in three.js r184). A texture with
  another type logs an error and is written with `source: null`.
- `GLTFLoader.ObjectConstructors.MeshPhysicalMaterial` is also used for `KHR_materials_dispersion` and
  `KHR_materials_diffuse_roughness`.

And:
- `ColorManagement`: `RGBM16ColorSpace` is a registered color space, linear sRGB for color management. With
  `NoColorSpace` as the output color space, the canvas stays sRGB: the app encodes the final colors itself, for example
  in a screen pass.
- `GLTFExporter`: the `writeMesh`, `writeNode`, `beforeParse` and `afterParse` hooks of a plugin can return a promise,
  and the writer waits for it, also for the container node of an object with a pivot (three.js r183, #32774).
- `ImageLoader`: a failed download (a 404, a network error) is handled like a failed decode: the cached `image:` entry
  is removed, the callbacks waiting on the same url get `onError`, and the `LoadingManager` item ends, after the
  manager's `onError`. Before, the next load of that url got an empty image in `onLoad` and the manager's `onLoad`
  never ran (with `Cache.enabled`, as threepipe sets it).
- `ImageLoader`: a second load of a url whose image is still loading waits for it. Its `src` is set after the
  asynchronous cache lookup, and an image without a `src` is `complete`, so the second load got the empty image in
  `onLoad` at once.
- `ImageLoader`: a failing cache lookup calls `onError` instead of leaving the load pending. It passes its `priority`
  and `cache` (three.js r187's `Loader.setPriority()` and `setCache()`) to the `FileLoader` that downloads the image.
- `Cache` does not keep `blob:` urls under three-modded's plain url keys either (three.js r183 skips them by the key
  after the `file:` or `image:` prefix).
- `USDLoader`: without a `texCoord2f`, `st` or `UVMap` primvar, the UVs come from a `float2[]` primvar with a value per
  point or per face-vertex, and `primvars:UVMap` uses its own `:indices`, not `primvars:st:indices` (as 0.168.10010).
- `WebGPURenderer` has the background options of `WebGLRenderer`: `scene.background = 'environment'` (with
  `environmentRotation`, and `environmentIntensity` for a cube map, as in WebGL), `scene.backgroundColor` as the fill or
  the tint of a 2D background, and its `userData.flipX` / `flipY`, applied after the texture matrix.

`USDLoader`, with USDC support, and `Loader.setPriority()` / `setCache()` are three.js r187's own now, and the editor
opens USD files as three.js r187 does.

### Upgrading from r182

From three-modded:
- **Breaking** `renderer.cubemaps` and `renderer.cubeuvmaps` are removed: three.js r183 replaced both modules with
  `WebGLEnvironments` (#32792), which three-modded exposes as `renderer.environments`
  (`environments.get( texture, usePMREM )`).
- With `scene.background = 'environment'`, the background is rotated by `scene.environmentRotation` the way three.js
  r184 rotates environment maps (#33077), after `scene.backgroundRotation`: with no background rotation it shows the
  environment as the materials reflect it.
- `BufferGeometryUtils.mergeVertices( geometry, 0 )` merges identical vertices (three.js r186, #34390), where it merged
  none. A negative tolerance, such as the `-1` of `toIndexedGeometry()` in threepipe and webgi, still merges none.
- `GLTFExporter` writes WebP textures as WebP with the required `EXT_texture_webp` extension (three.js r184, #33117),
  where it wrote PNG. A viewer without that extension cannot open such a file.
- `OrbitControls.rotateUp()` and `rotateLeft()` are three.js r183's and call `update()` (three-modded's did not).
- `GLTFLoader` creates the dispersion and diffuse roughness materials with `GLTFLoader.ObjectConstructors`, so an app's
  replacement class is used for them too. In the `ImageBitmapLoader` fallback to `TextureLoader` (for an image that
  `createImageBitmap()` cannot decode), the `TextureLoader` takes the priority, cache and credentials of the parser
  options.
- `Rhino3dmLoader` no longer sets `userData.materials` on the loaded object (three.js r186, #34180). The instance
  references with one object keep three-modded's handling.
- `Cache`: a `blob:` url is no longer cached by `FileLoader`, or its blob by `ImageLoader` and `ImageBitmapLoader`
  (three.js r183, #32989, with three-modded's plain url keys).
- `build/three.cjs` is three.js r186's CommonJS entry, which warns and loads `build/three.module.js` through
  `require(esm)` (Node.js 20.19 or 22.12 and newer), and there are no `build/*.min.js` files (#33891, #33893).

From three.js r183–r187, the changes most likely to need a change in an app (the
[Migration Guide](https://github.com/mrdoob/three.js/wiki/Migration-Guide) has most of them):
- r183: `MeshLambertMaterial` and `MeshPhongMaterial` are lit by `scene.environment`, with `envMapIntensity` and
  `scene.environmentIntensity`, like the standard materials (#32791, #32795): a scene with an environment map looks
  different. `Clock` is deprecated (use `Timer`). `MeshGouraudMaterial` is removed from the addons. With
  `WebGPURenderer`, `PostProcessing` is renamed `RenderPipeline`.
- r184: **Breaking** Environment map and background rotations follow the rotation of 3D objects (#33077): a rotation
  about more than one axis gives another orientation, and shaders no longer have the `flipEnvMap` uniform (the flip is
  in `envMapRotation` and `backgroundRotation`). `ImageBitmap` textures ignore `flipY`, `premultiplyAlpha` and the color
  space conversion at upload (#33073): set them with `ImageBitmapLoader.setOptions()`. Pixel storage parameters are set
  with `renderer.state.pixelStorei()` (#33227). `FBXLoader` rotates Z-up files to Y-up. `FileLoader.load()` and
  `ImageBitmapLoader.load()` return nothing (#33380).
- r185: **Breaking** `Object3D.updateWorldMatrix()` honors `matrixWorldNeedsUpdate` (#33746): with
  `matrixAutoUpdate = false`, set `matrixWorldNeedsUpdate = true` after changing `matrix`. `MaterialLoader.parse()`
  creates the material and calls `material.fromJSON( json, textures )` (#33714), so a material class with its own
  `fromJSON()` (threepipe's take `( data, meta )`) gets that call. The GLSL `inverseTransformDirection()` is deprecated
  (`transformNormalByInverseViewMatrix()` and `transformDirectionByInverseViewMatrix()`, #33351), and the
  `envmap_physical_pars_fragment` chunk uses them. `DRACOLoader.setDecoderConfig()` is deprecated.
- r186: `Object3D.dispose()` (#34141), which dispatches `dispose`: a subclass with its own `dispose()` should call
  `super.dispose()`. `Source` is `TextureSource` (#34202): `Source` still works, deprecated, but the source of a
  texture is a `TextureSource`, which has `isTextureSource` and not `isSource`. Earlier three-modded revisions have
  `TextureSource` and `isTextureSource` too (#24).
  `SimplifyModifier.modify()` is async (#34021). `BufferGeometryUtils.toTrianglesDrawMode()` changes the geometry in
  place. The CommonJS build is deprecated and the minified builds are removed (#33891, #33893).
- r187: **Breaking** PMREMs are cube render targets and `CubeUVReflectionMapping` is removed (#34585): importing it
  fails, shaders sample a `samplerCube` with `textureLod()` under `ENVMAP_TYPE_PMREM` (no `ENVMAP_TYPE_CUBE_UV` or
  `textureCubeUV()`), and materials look slightly different. **Breaking** `setViewport()` and `setScissor()` no
  longer multiply by the pixel ratio while a render target is set (#34460). `iridescenceThicknessRange` is
  `iridescenceThicknessMinimum` and `iridescenceThicknessMaximum` (#35039).

### 0.187.10001-rc.2

The changes of three-modded 0.168.10011 (its section below has the details) on three.js r187:
- `Object3D.drawnBy`, `isDrawProxy` and `proxiedSubtree` (#34), `WebGLRenderer.getOpaqueSort()` and
  `getTransparentSort()` (#37).
- **Breaking** `Cache` keeps typed entries apart from the untyped one (`Cache.add( key, file, type )`), and `FileLoader`
  merges only requests of the same response type (#33). The blob of an image is cached once the image decodes (#41).
- `GLTFExporter` writes a GLB into one `ArrayBuffer`, and a failed read rejects (#38).
- **Breaking** With `scene.background = 'environment'`, the background turns with `scene.environmentRotation` for every
  environment, also a converted (equirectangular or blurred) one (#39), in `WebGPURenderer` too.
  `scene.userData.backgroundFollowsEnvironment = false` keeps the sky as it was.
- `Rhino3dmLoader`: SubD objects load with rhino3dm 8.0.1, which takes one argument in
  `Mesh.createFromSubDControlNet()`, and the worker reads files with rhino3dm 8.x and 9.x (#35). three.js r187's
  `loader.subdivisionLevel` is the highest level: a file with too many SubD faces for the memory of rhino3dm gets a
  lower one. The typed array transfer of three.js r187 is used where rhino3dm has it. **Breaking** The worker no longer
  reads `isClosed`, `isOriented`, `isSolid`, `isManifold`, `isValid` and `isValidWithLog` into
  `userData.attributes.geometry`.

### 0.187.10001-rc.1

The first release candidate of the r187 merge, under the npm dist-tag `three-r187`. It has the `USDLoader` UV fixes of
0.168.10010 (#29, #31), with their unit tests beside three.js r187's.

## r182

### Changes over three.js r182

All the [changes over three.js r168](#changes-over-threejs-r168), except those that three.js r182 has itself:
`Material.allowOverride` and its use with `scene.overrideMaterial` (three.js r182 also copies it in `copy()` and writes
it in `toJSON()`), `LightShadow.copy()` of `normalBias`, `textureIndex` in `readRenderTargetPixels()` and
`readRenderTargetPixelsAsync()`, a PNG from `ImageUtils.getDataURL()` for images over 2048 pixels (three.js r177 has
`getDataURL( image, type = 'image/png' )`), `AnimationClip.userData` (serialized with the clip) and glTF animation
`extras` in `GLTFLoader` and `GLTFExporter`. And:
- `USDLoader` from three.js r187, with USDC (binary) support: `.usdz`, `.usd`, `.usda` and `.usdc` files. The editor
  opens them with it.
- `Loader.setPriority( 'high' | 'low' | 'auto' )` and `Loader.setCache( RequestCache )` from three.js r187. They set
  the `priority` and `cache` of the `fetch()` requests of a loader, and the core loaders pass them to the loaders they
  use.
- `ColorManagement`: `RGBM16ColorSpace` is a registered color space, linear sRGB for color management. With
  `NoColorSpace` as the output color space, the canvas stays sRGB: the app encodes the final colors itself, for example
  in a screen pass.
- `GLTFExporter`: the `writeMesh`, `writeNode`, `beforeParse` and `afterParse` hooks of a plugin can return a promise,
  and the writer waits for it.
- `ImageLoader`: a failing cache lookup calls `onError` instead of leaving the load pending.
- Two fixes of three.js r182's new shadow maps, from three.js r183: `PCFSoftShadowMap` warns and uses `PCFShadowMap`
  (#32593; in three.js r182 it gives basic, hard shadows without the warning), and the shadow map samplers are no longer
  also in the lights uniforms, which uploaded them a second time (#32590).
- `TextureSource`, the name of `Source` from three.js r186: the same class, exported under both names (also from
  `three/webgpu`). A source also has `isTextureSource`, besides `isSource`. Code written for r186 and later, such as
  `three-gpu-pathtracer` 0.0.24 and later, imports it.

### Upgrading from r177

From three-modded:
- `USDLoader` is still the r187 one (USDC support, `parse()` with a callback); three.js r182 has the r179 `USDLoader`.
- `FileLoader` keeps three-modded's cache with plain url keys; three.js r178 prefixes its keys with `file:`.
  `ImageLoader` and `ImageBitmapLoader` store the image and the image bitmap under r178's keys (`image:` and
  `image-bitmap:` before the url), and only the downloaded blob under the plain url, which `FileLoader` shares.
  **Breaking** On r177 the loaded image or image bitmap was under the plain url: `Cache.get( url )` now returns the blob
  (or what `FileLoader` loaded), not the image. Use `Cache.get( 'image:' + url )`.
- `UniformsLib.lights` has no `directionalShadowMap`, `spotShadowMap` or `pointShadowMap` (the r183 fix #32590): the
  renderer sets these samplers itself for each material with `lights: true`.
- With the `outputBufferType` and `setEffects()` of three.js r182, `WebGLRenderer` draws the final image to the canvas
  with another `render()` call, so the `renderer.userData` flags (`sceneRender`, `opaqueRender`, ...) also apply to
  it. When the first effect is a `RenderPass`, it renders the scene, and `render()` does not.

From three.js r178–r182, the changes most likely to need a change in an app (the
[Migration Guide](https://github.com/mrdoob/three.js/wiki/Migration-Guide) has most of them):
- r178: **Breaking** `MultiplyBlending` and `SubtractiveBlending` need `material.premultipliedAlpha = true`, otherwise
  they log an error and set no blend function. `flatShading` is ignored with `wireframe`.
- r179: `Timer` is in the core. `USDZLoader` is deprecated (use `USDLoader`). The `reverseDepthBuffer` parameter of
  `WebGLRenderer` is `reversedDepthBuffer`.
- r180: `RGBELoader` is renamed `HDRLoader` (the old name warns) and `RGBMLoader` is removed. The shader defines
  `USE_LOGDEPTHBUF` and `USE_REVERSEDEPTHBUF` are `USE_LOGARITHMIC_DEPTH_BUFFER` and `USE_REVERSED_DEPTH_BUFFER`.
- r181: Physical materials look different: the indirect specular light uses a DFG lookup table, rough materials keep
  more energy (they are brighter), and PMREM reflections changed. The async methods of `WebGPURenderer`
  (`renderAsync()`, `hasFeatureAsync()`, ...) and `KTX2Loader.detectSupportAsync()` are deprecated: call
  `await renderer.init()`, then the sync ones. Log messages go through `log()`, `warn()` and `error()`, which add the
  `THREE.` prefix and can be redirected with `setConsoleFunction()`.
- r182: **Breaking** `WebGLRenderer` shadow maps are depth textures (a cube depth texture for point lights), sampled
  with a hardware comparison for `PCFShadowMap`: shaders that read packed depth from `shadow.map.texture` need a change.
  `PCFSoftShadowMap` is deprecated, and `PCFShadowMap` is soft (three-modded has the r183 fix that makes
  `PCFSoftShadowMap` use it, #32593). The `onLoad()` result of `VOXLoader.load()` is an object with `chunks` and a
  `scene` (used as an array, it still works and warns), and `VOXMesh` and `VOXData3DTexture` are deprecated (use
  `buildMesh()` and `buildData3DTexture()`). The `colorBufferType` of `WebGPURenderer` is `outputBufferType`, and
  `getColorBufferType()` is `getOutputBufferType()`. `Material.copy()` copies `allowOverride`. `ShaderLib.distanceRGBA`
  and `ShaderChunk.distanceRGBA_vert` / `distanceRGBA_frag` are `distance`, `distance_vert` and `distance_frag`
  (#32303). `WebGLRenderer.capabilities.vertexTextures` is removed (#32455).

### 0.182.10001-rc.1

The first release candidate of the r182 merge, under the npm dist-tag `three-r182`. It also has `TextureSource` from
`master` (#24).

## r177

### Changes over three.js r177

All the [changes over three.js r168](#changes-over-threejs-r168), except those that three.js r177 has itself:
`Material.allowOverride`, `LightShadow.copy()` of `normalBias`, and `textureIndex` in `readRenderTargetPixels()` and
`readRenderTargetPixelsAsync()`. And:
- `USDLoader` from three.js r187, with USDC (binary) support: `.usdz`, `.usd`, `.usda` and `.usdc` files. The editor
  opens them with it.
- `Loader.setPriority( 'high' | 'low' | 'auto' )` and `Loader.setCache( RequestCache )` from three.js r187. They set
  the `priority` and `cache` of the `fetch()` requests of a loader, and the core loaders pass them to the loaders they
  use.
- `ColorManagement`: `RGBM16ColorSpace` is a registered color space, linear sRGB for color management. With
  `NoColorSpace` as the output color space, the canvas stays sRGB: the app encodes the final colors itself, for example
  in a screen pass.
- `GLTFExporter`: the `writeMesh`, `writeNode`, `beforeParse` and `afterParse` hooks of a plugin can return a promise,
  and the writer waits for it.
- `ImageLoader`: a failing cache lookup calls `onError` instead of leaving the load pending.

### Upgrading from r172

From three-modded:
- **Breaking** (also in 0.172.10001-rc.2) `USDZLoader` is no longer exported from `three/addons`, as in three.js r179.
  Use `USDLoader`, which loads `.usdz`, `.usd`, `.usda` and `.usdc` files:
  `import { USDLoader } from 'three/addons/loaders/USDLoader.js'` (or from `three/addons`).
  `three/addons/loaders/USDZLoader.js` is still there as a deprecated subclass of `USDLoader`.
- **Breaking** `ImageUtils.getDataURL( image, forcePng )` is three.js r177's `getDataURL( image, type = 'image/png' )`,
  which no longer switches to JPEG for images over 2048 pixels. Pass a MIME type, or nothing for PNG, in place of
  `forcePng`.
- The JSON of objects, materials, textures and geometries has `metadata.version` 4.7 (three.js r177), in place of
  4.6001 for materials. Files saved with 4.6 or lower are still read as before.

From three.js r173–r177, the changes most likely to need a change in an app (all of them are in the
[Migration Guide](https://github.com/mrdoob/three.js/wiki/Migration-Guide)):
- r173: `MeshGouraudMaterial` is deprecated (use `MeshLambertMaterial`). TSL `varying()` and `vertexStage()` are
  `toVarying()` and `toVertexStage()`.
- r174: **Breaking** `Timer` no longer listens to page visibility by itself: call `timer.connect( document )`.
  `RenderTarget.clone()` clones its textures instead of sharing them.
- r175: **Breaking** `Controls.connect()` needs a DOM element. `ParametricGeometries` is `ParametricFunctions`. The
  constructors of `LUTImageLoader`, `SMAAPass` and `HalftonePass` changed. `AnimationClip.parseAnimation()` is
  deprecated.
- r176: **Breaking** the `length` parameter of `CapsuleGeometry` is `height`. `GLTFLoader` no longer detects WebP and
  AVIF support. `LottieLoader` is deprecated.
- r177: **Breaking** `ColorManagement.fromWorkingColorSpace()` and `toWorkingColorSpace()` are
  `workingToColorSpace()` and `colorSpaceToWorking()`. `GLTFExporter` writes parent nodes before their children.
  `PeppersGhostEffect` is removed.

### 0.177.10001-rc.1

The first release candidate of the r177 merge, under the npm dist-tag `three-r177`. It also has `USDLoader` and
`Loader.setPriority()` / `setCache()` from `master` (#10, #11).

## r168

### Changes over three.js r168

**WebGLRenderer**
- `Object3D.drawnBy` and `Object3D.isDrawProxy`: an object whose `drawnBy` is set (to the batch or instanced mesh
  that draws it) is left out of the render lists and the shadow maps of `WebGLRenderer`; its children are still drawn.
  With `renderer.userData.drawProxiedObjects = true` it is drawn, and the objects with `isDrawProxy` are left out (for
  a pass that needs the objects themselves, such as GPU picking). Neither is copied by `copy()` or saved by `toJSON()`.
- `Object3D.proxiedSubtree`: an object whose whole subtree is drawn by proxies (every mesh in it has `drawnBy`, and no
  light or camera is in it) is not walked for the render lists or the shadow maps, unless
  `renderer.userData.drawProxiedObjects` is set: with tens of thousands of batched objects, the walks cost more than the
  draws. Not copied or saved.
- Parts of `render()` can be switched off in `renderer.userData`: `backgroundRender`, `shadowMapRender`, `sceneRender`,
  `opaqueRender` and `transparentRender` (`false` skips that part).
- Transmission:
  - `userData.transmissionRenderTarget`, when set, is the render target that transmissive materials sample, in place of
    the one of the built-in transmission pass.
  - With `userData.transmissionRender` set (to anything), or `userData.renderTransmissionPass === false`, the built-in
    transmission pass is skipped (except for an `ArrayCamera`). Transmissive objects are still drawn;
    `transmissionRender === false` leaves them out.
  - In that case, `userData.blurTransmissionTarget` generates the mipmaps of `userData.transmissionRenderTarget` before
    the transmissive objects are drawn.
- **Breaking** Transparent objects are drawn before transmissive ones: the order is opaque, transparent, transmissive
  (three.js: opaque, transmissive, transparent), so they can blend differently where they overlap.
- `onContextLost( event )`, `onContextRestore()` and `onContextCreationError( event )` callbacks.
- `readRenderTargetPixels( ..., activeCubeFaceIndex, textureIndex )` reads one texture of a render target with several
  textures.
- `resetCurrentMaterial()`, so the next draw sets up its material again.
- `renderer.background`, `renderer.cubemaps`, `renderer.cubeuvmaps` and `renderer.materials` give access to the
  internal WebGL modules (`materials.refreshTransformUniform` too).
- `useLegacyLights` (removed in three.js r165) is accepted, for old code, and has no effect.
- `scene.overrideMaterial` replaces only materials with `allowOverride === true` (see `Material.allowOverride`), also
  in `WebGPURenderer`. The background materials are never replaced.
- `material.userData.envMapSlotKey` picks the environment map of a material from `scene.textureSlots[ key ]` in place
  of `scene.environment`.
- `material.userData.separateEnvMapIntensity` uses `material.envMapIntensity` in place of `scene.environmentIntensity`.
- `material.extraUniformsToUpload`: uniforms uploaded for each object at each draw (set them in
  `onBeforeRender()`), except those with `needsUpdate === false`.
- `material.onAfterRender()` is called after each draw of the material.
- `geometry.userData.__forceUseTangent` uses the tangent attribute also without a normal map or anisotropy.
- A render target whose texture has a color space other than sRGB (for example `RGBM16ColorSpace`) is written in that
  color space. An sRGB render target is written in linear sRGB, as in three.js.

**Shaders and materials**
- Transmission: a material with `transmission > 0` is not opaque. The transmission render target is decoded by its
  color space (linear sRGB, sRGB or `RGBM16ColorSpace`, from `userData.transmissionRenderTarget`). It is sampled
  without the bicubic filter at roughness 0, and with the roughness from `roughnessMap`. `attenuationDistance` 0 means
  no attenuation. The alpha of transmissive fragments is clamped to 0–1.
- A `ShaderMaterial` with a `transmission` property gets the `transmission`, `transmissionSamplerMap` and
  `transmissionSamplerSize` uniforms filled in.
- Defines:
  - `INVERSE_ALPHAMAP` (with a value of 1 or more): the alpha map is `1 - g`.
  - `FIX_ENV_DIRECTION`: the environment map is sampled with the normal as it is.
  - `USE_ANISOTROPY_BRDF`: the anisotropy BRDF functions without `USE_ANISOTROPY`.
  - `WebGL2Context` in the fragment shaders of non-raw materials.
  - `USE_INSTANCING` and `USE_INSTANCING_COLOR` in fragment shaders too.
- GLSL functions `LinearToLinear`, `LinearTosRGB`, `sRGBToLinear`, `RGBM16ToLinear` and `LinearToRGBM16`.
- `MeshPhysicalMaterial.reflectivity` can go up to 2.5 (for an IOR up to infinity), in place of 1.
- `Material.allowOverride` (default `true`), see `scene.overrideMaterial` above. `copy()` and `toJSON()` do not carry it.
- `Material.copy()` copies `userData` by value: textures, objects, materials, geometries and values with
  `userDataSkipClone` are kept by reference, functions and keys that start with `__` are skipped, and a value with a
  `clone()` method is cloned.
- `Material.setValues()` sets a vector or color property from an array. It does not warn about keys that are not
  properties of the material.
- The JSON of a material has `metadata.version` 4.6001.

**Background**
- `scene.background = 'environment'` shows `scene.environment`, rotated by `scene.environmentRotation`. A PMREM
  environment, or a cube one without `backgroundBlurriness`, also takes `scene.environmentIntensity`; an equirectangular
  one does not. With `scene.userData.backgroundFollowsEnvironment = false`, only the first two are rotated.
- For a 2D background texture: `scene.backgroundColor` multiplies it, or is the background when there is no texture, and
  `texture.userData.flipX` and `flipY` flip it.
- `WebGLBackground.getPlaneMesh()`, `getBoxMesh()` and `getBoxMesh2()`.

**Color spaces and textures**
- `RGBM16ColorSpace` (`'rgbm-16'`): a texture or render target stored as RGBM with a range of 16.
- `LinearEncoding`, `sRGBEncoding` and `Texture.encoding` (removed in three.js r162) are kept, with a warning, for old
  code and files. The JSON of a texture also has `encoding`.
- `Texture.needsUpdate = true` dispatches an `update` event. A texture created with an `ImageData` image is uploaded
  without `needsUpdate`.
- `Texture.copy()` merges into the existing `userData`, and it and `toJSON()` skip the `userData` keys that start with
  `__`, functions, `appliedMaterials` and `uuid`.
- `Source.toJSON()` uses `image.url`, when it is set, for an image that is not an image element, canvas or bitmap and
  has no data. It warns when the data of a large texture cannot be serialized.
- Render targets apply changed texture parameters (for example `generateMipmaps`) when `texture.needsUpdate` is set.

**Core**
- `Object3D` dispatches `beforeRender` and `afterRender` events from `onBeforeRender()` and `onAfterRender()`.
- `Object3D.copy()` keeps textures and objects in `userData` by reference, in place of a JSON copy that fails on them.
- `AnimationClip.userData`, kept in `clone()` and `toJSON()`.
- `BufferGeometry.center( targetOffset )` writes the offset it applied to `targetOffset`.
- `Mesh.copy()` and `InstancedMesh.copy()` copy only the `Object3D` part from an object of another type.
  `InstancedMesh.sourceTrs` holds the instance attributes of a glTF file with `EXT_mesh_gpu_instancing`.
- `LightShadow.copy()` copies `normalBias`. `RenderTarget.copy()` works when `depthTexture` is `undefined`.
- `ImageUtils.getDataURL( image, forcePng )` writes a PNG also for images over 2048 pixels.
- `WebXRManager.onPreAnimationFrameCallback( time, frame )`.

**Loaders**
- `Cache.get( key, type )` returns a promise when `type` is given, so an app can put an asynchronous cache behind
  `Cache`. `Cache.add( key, file, type )` and `Cache.remove( key, type )`: an entry with a `type` is kept under
  `<type>:<key>`, apart from the entry without a type.
- `FileLoader`:
  - `useCache` (default `true`). With `useCache = false` the loading manager is not told about the request
    (`itemStart` / `itemEnd` / `itemError`).
  - `responseType` defaults to `'text'`.
  - `load()` looks in the cache asynchronously, so the request starts a microtask later.
- `ImageLoader` downloads with `FileLoader` and caches the image as a blob:
  - `image.src` is a `blob:` url, not the url that was loaded.
  - The request is a `fetch()` with `credentials: 'same-origin'`: `crossOrigin = 'use-credentials'`, `requestHeader`
    and `withCredentials` do not apply.
  - SVG files without a content type get `image/svg+xml`, and a cached blob of type `text/plain` is not used.
  - `ImageBitmapLoader` caches its blob too.
- `TextureLoader` sets `texture.userData.rootPath` to the url (not for `blob:` urls).
- `LoaderUtils.resolveURL()` returns a url that starts with `/` as it is when the path has no host.
- `MaterialLoader` reads the colors of a material JSON with `metadata.version` 4.5 or lower (saved before three.js
  r152) as linear sRGB. `ObjectLoader` reads the `encoding` of old textures. (It has the same color check, but the
  objects and materials of a scene JSON have no `metadata`, so it does not apply there.)

**Addons**
- `GLTFLoader`
  - `GLTFLoader.ObjectConstructors`: the classes it creates for lights, materials and cameras, which an app can
    replace.
  - `GLTFParser` and `GLTFBinaryExtension` are exported. `parse()` takes a fifth argument, `url`, which is not used yet.
  - It reads the `extras` written by threepipe and webgi:
    - sampler `extras`: `uuid` and `colorSpace` of the texture;
    - image `extras`: `flipY`, `uuid` (of the source), `uri`, `t_uuid` and `t_colorSpace` (of the texture);
    - material `extras.uuid` as the material's uuid;
    - mesh `extras.isGeometryUserData`: the mesh's `extras` and the primitive's extensions go to `geometry.userData`;
    - animation `extras` as `AnimationClip.userData`;
    - `extras.sheenFactor` as `sheen`, for a material with `KHR_materials_sheen`.
  - `KHR_texture_transform` does not clone a texture whose uuid came from the `extras`.
  - An image with both a `bufferView` and a `uri` shows the embedded image first, then the one at the uri
    (`loadImageSource( sourceIndex, loader, preferUri, skipCache )`).
  - `texture.userData.rootPath` and `__sourceBlob`.
  - When `ImageBitmapLoader` fails (for example on an SVG), it loads the image again with `TextureLoader`.
  - For a mesh with several primitives, the mesh's extensions also go to the `userData` of each primitive's mesh.
  - A material with the `WEBGI_material_extras` extension is not cloned for vertex colors or flat shading.
  - An invalid texture or image index warns instead of throwing.
- `GLTFExporter`
  - `parse( input, onDone, onError, options, gltfWriter )` takes a custom writer. The writer class is
    `GLTFExporter.Utils.GLTFWriter`.
  - Options `ignoreInvalidMorphTargetTracks` (an animation that cannot be exported is left out) and
    `ignoreEmptyTextures` (a texture without an image is left out).
  - `GLTFWriter.processBufferViewImageBuffer( buffer )`, and `processImage()` with a `width` and `height`.
  - A compressed texture with `source._canSerialize` is written as it is.
  - Only JPEG and PNG images are written (`image/jpg` is read as `image/jpeg`). A texture with another type logs an
    error and is written with `source: null`.
  - The `userData` of animations goes to their `extras`. `sheen` is written from 0.001 (three.js: when not 0), and
    also to `extras.sheenFactor`.
  - A GLB is written into one `ArrayBuffer` (no `Blob` or `FileReader`), and a failed image or data URL read rejects:
    a large export holds fewer copies and fails with an error instead of never finishing.
- `OrbitControls`
  - **Breaking** `autoPushTarget` and `autoPullTarget` (both `true` by default) move the target when zooming past
    `minDistance` or `maxDistance`, instead of stopping there.
  - `clampMin` and `clampMax` limit the position and the target.
  - `maxZoomSpeed` limits the zoom of the wheel, `zoomIn()` and `zoomOut()`.
  - `dollyZoom` also changes the `zoom` of a perspective camera (0.1 to 20) when dollying.
  - `throttleUpdate` limits the updates per second. It is disabled for now.
  - `minDistance` is `0.00001`.
  - **Breaking** Zoom steps:
    - The mouse wheel on a perspective camera, without `zoomToCursor`, zooms by its `deltaY` (in lines, pages or pixels
      by `event.deltaMode`), damped when `enableDamping` is on.
    - Otherwise each wheel or drag step zooms by `0.95 ^ zoomSpeed`, whatever its size.
    - With `enableDamping` on, a perspective camera without `zoomToCursor` does not dolly with a mouse drag (the
      middle button by default).
    - Touch dolly is 6 times as fast.
  - New methods: `zoomIn( delta )`, `zoomOut( delta )`, `rotateUp( angle )`, `rotateLeft( angle )` and `stopDamping()`.
  - An update with nothing to apply leaves the camera position exactly as it is. While damping, every update
    dispatches `change`.
  - A pointer move without buttons ends the drag. With `zoomToCursor`, a dolly drag zooms to the pointer's `clientY`
    (three.js r168 passes `clientX` twice).
- `EXRExporter`: `options.textureIndex` for render targets with several textures, and `flipY` of a `DataTexture`.
  The last, partial ZIP block is written correctly, and blocks that do not compress are stored as they are.
- `Rhino3dmLoader` (3DM)
  - An instance reference whose definition has one object becomes a clone of that object, with its own material,
    layer visibility and attributes. With several objects it stays a group, with a warning.
  - It keeps `userData.strings` and the geometry names, clears `warnings` after each load, and turns off mipmaps for
    its TextDot textures.
  - It loads SubD objects with rhino3dm 8.0.1, and its worker runs with rhino3dm 8.x and 9.x.
  - **Breaking** Its worker skips the mesh checks `isClosed`, `isOriented`, `isSolid`, `isManifold`, `isValid` and
    `isValidWithLog`.
- `DRACOLoader`, `KTX2Loader` and `Rhino3dmLoader` keep their worker code as a string, so it still works after the
  app is minified (`KTX2Loader.BasisWorker` is a string).
- **Breaking** `KTX2Loader._createTexture()` is `createTexture()`.
- `FBXLoader` releases the parse tree after a load.
- `BufferGeometryUtils.mergeVertices()` with a tolerance of 0 or less merges nothing.
  `mergeBufferGeometries()` and `mergeBufferAttributes()` (renamed in three.js r151) are kept.
- `RenderPass.render( ..., depthRenderBuffer )` renders with an external depth buffer, and does nothing without a scene
  or camera. `ShaderPass.useExistingRenderTarget`, and `ShaderPass` works without a read or write buffer.
- `SVGRenderer` lights with the direction from a directional light to its target.

### 0.168.10011

- `Rhino3dmLoader` (3DM): SubD objects load with rhino3dm 8.0.1. `Mesh.createFromSubDControlNet()` gets a second
  argument only from the builds that take one (8.4 to 8.35); 8.0.1 takes one and failed the whole file with "called
  with 2 arguments".
- `Rhino3dmLoader` (3DM): the SubD objects of a file are subdivided 3 times, as before, or less when all of them together
  would have more than 500,000 faces. Each level has 4 times the faces, and a 23 MB file with 43 SubD objects ran out of
  the 2 GB that rhino3dm can use.
- `Rhino3dmLoader` (3DM): the worker runs with rhino3dm 8.x and 9.x (`setLibraryPath()` to either). 9.x made the
  table and getter functions into properties and returns `{X,Y,Z}`, `{T0,T1}`, `{M00..M33}` and `{R,G,B,A}` values;
  the worker reads both forms and gives the main thread the 8.x shapes: every field the loader reads is the same.
  Some fields it does not read differ on 9.x (in `userData.settings`, `material.pbr` and an instance's `xform`). It uses
  `Mesh.toThreejsBuffers()` when there is one (8.32 and later) in place of the deprecated `toThreejsJSON()`, so
  the index is a `Uint32Array` there. On 9.x it deletes each object's geometry after use: without that the worker's
  memory grew by about 15 MB per 3 MB file.
- **Breaking** `Rhino3dmLoader` (3DM): the worker no longer reads `isClosed`, `isOriented`, `isSolid`, `isManifold`, `isValid` and
  `isValidWithLog` into `userData.attributes.geometry`. The loader does not use them, and each walks the whole mesh: about 1 s on a
  1M-vertex mesh.
- `Cache`: an entry with a `type` (the responses of `FileLoader`, the blobs of `ImageLoader` and `ImageBitmapLoader`) is
  kept under `<type>:<key>`, apart from the entry without a type (a decoded image or bitmap) and from the other types.
  They all used the url before, so with `Cache.enabled` and no asynchronous cache behind `Cache`, a second load of an
  image that was still loading could get its blob, `ImageLoader` threw on a url cached as text or an `ArrayBuffer`, and
  `FileLoader` could return the data of another response type. The blob of an image is kept only
  once the image decodes, so after a broken download the next load downloads it again.
  **Breaking** `Cache.get( url )` without a type no longer returns the response of a `FileLoader`: pass its type
  (`await Cache.get( url, 'text' )`). three.js r183 also moved it, to `file:<url>`.
- `FileLoader`: requests for the same url are merged only when they have the same `responseType` and `mimeType` (a text
  request and the blob request of `ImageLoader` for one url both got the first response). `load()` uses the
  `responseType`, `mimeType` and `useCache` of the loader when it is called; it read them after the asynchronous cache
  lookup.
- `GLTFExporter` writes a GLB into one `ArrayBuffer` and copies each buffer once, instead of merging them through
  `Blob`s and `FileReader`. A large export no longer holds several copies of the file, works past 2 GiB of blob
  data (and past about 1 GiB in a private window, where blobs cannot go to disk), and an error now reaches `onError`
  (`parseAsync` rejects): before, a failed read left the export waiting forever. An image read
  (`processBufferViewImage`) and the data URL of a `.gltf` reject on a read error too.
- `Object3D.drawnBy` and `Object3D.isDrawProxy`: an object whose `drawnBy` is set (to the batch or instanced mesh
  that draws it) is left out of the render lists and the shadow maps of `WebGLRenderer`; its children are still drawn.
  With `renderer.userData.drawProxiedObjects = true` it is drawn, and the objects with `isDrawProxy` are left out (for
  a pass that needs the objects themselves, such as GPU picking). Neither is copied by `copy()` or saved by `toJSON()`.
- **Breaking** `scene.background = 'environment'` turns with `scene.environmentRotation` for every environment. With an
  equirectangular one (an HDR or EXR file), or a blurred background, only the light and the reflections turned and the
  sky stayed. A scene that has such a rotation shows another part of its sky now, the one its reflections show. A texture
  set as both `background` and `environment` is as before: `backgroundRotation` turns it.
  `scene.userData.backgroundFollowsEnvironment = false` keeps the sky as it was.
- `Object3D.proxiedSubtree`: an object whose whole subtree is drawn by proxies (every mesh in it has `drawnBy`, and no
  light or camera is in it) is not walked for the render lists or the shadow maps, unless
  `renderer.userData.drawProxiedObjects` is set: with tens of thousands of batched objects, the walks cost more than the
  draws. Not copied or saved.
- `WebGLRenderer.getOpaqueSort()` and `getTransparentSort()`: the functions given to `setOpaqueSort()` and
  `setTransparentSort()`, `null` for the default ones, so code that sets its own sort for a while (threepipe's
  `TransmissionPlugin`) can put back the one an app set.

### 0.168.10010

- `USDLoader`: without a `texCoord2f`, `st` or `UVMap` primvar, the UVs come from a `float2[]` primvar sized per point
  or per face-vertex (e.g. `primvars:Texture_uv` in the Smithsonian's USDZ files, which loaded without UVs).
- `USDLoader`: `primvars:UVMap` uses its own `:indices`, not `primvars:st:indices`.

### 0.168.10009

- `ImageLoader`: a failed download (a 404, a network error) or a failing cache lookup calls `onError` and ends the
  `LoadingManager` item, after the manager's `onError`. Before, the manager's `onLoad` never ran after such a load,
  and a failing cache lookup left the load pending.
- **Breaking** `USDZLoader` is no longer exported from `three/addons` (`examples/jsm/Addons.js`), as in three.js r179.
  Use `USDLoader`, which loads `.usdz`, `.usd`, `.usda` and `.usdc` files:
  `import { USDLoader } from 'three/addons/loaders/USDLoader.js'` (or from `three/addons`).
  `three/addons/loaders/USDZLoader.js` is still there as a deprecated subclass of `USDLoader`.
- `USDLoader` from three.js r187, with USDC (binary) support: `.usdz`, `.usd`, `.usda` and `.usdc` files. The editor
  opens them with it.
- `Loader.setPriority( 'high' | 'low' | 'auto' )` and `Loader.setCache( RequestCache )` from three.js r187. They set
  the `priority` and `cache` of the `fetch()` requests of a loader, and the core loaders pass them to the loaders they use.
- `TextureSource`, the name of `Source` from three.js r186: the same class, exported under both names (also from
  `three/webgpu`). A source also has `isTextureSource`, besides `isSource`. Code written for r186 and later, such as
  `three-gpu-pathtracer` 0.0.24 and later, imports it.

### 0.168.10008

- `OrbitControls`: an update with nothing to apply leaves the camera position exactly as it was set (#3).
- `EXRExporter`: ZIP compression writes the last, partial block correctly, and stores blocks that do not compress as
  they are (#4).
- `Texture` can be created where `ImageData` is not defined, such as Node.js; it threw a `ReferenceError` (#5).

### 0.168.10007

- `OrbitControls`: a perspective dolly without damping applies the full delta (#1).
- `OrbitControls`: creating the controls no longer moves the camera (#2).

### 0.168.10006

- README only.

### 0.168.10005

- Published from CI. No code change.

### 0.168.10004

The first three-modded release on npm. It has the changes over three.js r168 above, including those of the
0.168.10001–0.168.10003 builds that were not published:
- The merge of three.js r168.
- `WebGLRenderer.resetCurrentMaterial()`.
- `GLTFLoader` reads the color space of a texture from the glTF `extras`. `texture.userData.rootPath` is the image uri
  as it is when the path starts with `/`.
- `EXRExporter` no longer crashes on render targets with several textures.
