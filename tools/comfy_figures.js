// Figure pictures and 3D models in Kevin's ComfyUI (paste into the ComfyUI page, Dec. 2026).
// 1. card(desc): Qwen prompt for a cardboard sheet (front + back), 1536 x 1152
// 2. pewter(desc): Qwen prompt for a pewter miniature, 1024 x 1024
// 3. cut out on a transparent background, upload to the input folder, then model3d(png, name)
// Needs (Comfy-Org/TRELLIS.2): trellis_2_int8_convrot, trellis_2_shape_vae_bf16,
// trellis_2_texture_vae_bf16, dino_v3_vit_l. About 2-2.5 minutes per model on an RTX 4060 (8 GB).
// Then: python tools/build_cards.py card|pewter <unit> <file> [height] [turn]
const card = d => `character sheet with exactly two full-body figures standing side by side with a wide gap between them: on the left the front view, on the right the back view of the same figure, ${d}. Complete from head to feet, feet and weapons fully visible, compact upright stance, thick clear outer contour line, pure plain white background, no ground, no shadow, no frame, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut, bold black hatching lines on white, strong contrast, readable at small size, no text, no lettering`;
// Things and animals without a human shape: never write "figure", "character" or "upright", the model then draws a person.
const cardObject = d => `two drawings of the same subject side by side with a wide gap between them, on the left seen from the front at a slight angle, on the right seen from behind at a slight angle. The subject: ${d}. Both drawings show it complete with nothing cut off, same size, thick clear outer contour line, pure plain white background, no ground, no shadow, no frame, in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut, bold black hatching lines on white, strong contrast, readable at small size, no text, no lettering`;
// Cut-out for step 3: tools/cut_pewter.py. Leftover background between limbs and soft shadows
// would become solid plates in the 3D model.
const pewter = d => `product photo of a single pewter tabletop miniature, ${d}. Full body from head to feet, compact pose with arms close to the body, chunky slightly exaggerated proportions, thick weapon, three-quarter front view, slightly from above, matte light grey unpainted metal, crisp sculpted details, soft even studio light, pure plain white background, no base, no shadow, no text`;
// The coarse remesh ('lo', resolution 160, inner shell dropped) is essential: without it models with
// many small inner parts (chain mail) fall apart when simplified. Fine detail comes from the normal map.
async function model3d(img, name, { res = 1024, faces = 8000, tex = 1024, seed = 42 } = {}) {
  const N = (class_type, inputs) => ({ class_type, inputs });
  const K = (steps, cfg, scheduler, model, c, latent) => N('KSampler', { seed, steps, cfg, sampler_name: 'euler', scheduler, denoise: 1, model: [model, 0], positive: [c, 0], negative: [c, 1], latent_image: latent });
  const R = (mesh, resolution, smooth_iters, drop) => N('RemeshMesh', { resolution, sign_mode: 'udf', 'sign_mode.qef': false, 'sign_mode.drop_inverted_components': drop, 'sign_mode.drop_enclosed_components': drop, band: 1, project_back: 0, fix_poles: false, smooth_iters, drop_small_components: drop ? 0.03 : 0.01, precluster_max_verts: 20000000, mesh: [mesh, 0] });
  const g = {
    m: N('UNETLoader', { unet_name: 'trellis_2_int8_convrot.safetensors', weight_dtype: 'default' }),
    sv: N('VAELoader', { vae_name: 'trellis_2_shape_vae_bf16.safetensors' }), tv: N('VAELoader', { vae_name: 'trellis_2_texture_vae_bf16.safetensors' }),
    cv: N('CLIPVisionLoader', { clip_name: 'dino_v3_vit_l.safetensors' }),
    li: N('LoadImage', { image: img }), im: N('InvertMask', { mask: ['li', 1] }),
    cr: N('ImageCropToMask', { width: 1024, height: 1024, pad_factor: 1.1, grow_mask: 0, background: '#000000', images: ['li', 0], masks: ['im', 0] }),
    co: N('Trellis2Conditioning', { clip_vision_model: ['cv', 0], image: ['cr', 0] }),
    o1: N('CFGOverride', { cfg: 1, start_percent: 0.667, end_percent: 1, model: ['m', 0] }), r1: N('RescaleCFG', { multiplier: 0.7, model: ['o1', 0] }), s1: N('ModelSamplingSD3', { shift: 5, model: ['r1', 0] }),
    l1: N('EmptyTrellis2LatentStructure', { batch_size: 1 }), k1: K(12, 7.5, 'normal', 's1', 'co', ['l1', 0]),
    vs: N('VaeDecodeStructureTrellis2', { resolution: '32', samples: ['k1', 0], vae: ['sv', 0] }),
    o2: N('CFGOverride', { cfg: 1, start_percent: 0.769, end_percent: 1, model: ['m', 0] }), r2: N('RescaleCFG', { multiplier: 0.5, model: ['o2', 0] }),
    sh: N('Trellis2ShapeStage', { positive: ['co', 0], negative: ['co', 1], voxel: ['vs', 0] }), k2: K(20, 7.5, 'normal', 'r2', 'sh', ['sh', 2]),
    up: N('Trellis2UpsampleStage', { target_resolution: res, positive: ['sh', 0], negative: ['sh', 1], shape_latent: ['k2', 0], vae: ['sv', 0] }), k3: K(12, 7.5, 'simple', 'r2', 'up', ['up', 2]),
    ds: N('VaeDecodeShapeTrellis', { samples: ['k3', 0], vae: ['sv', 0] }),
    ts: N('Trellis2TextureStage', { positive: ['up', 0], negative: ['up', 1], shape_latent: ['k3', 0] }), k4: K(12, 1, 'normal', 'm', 'ts', ['ts', 2]),
    dt: N('VaeDecodeTextureTrellis', { samples: ['k4', 0], vae: ['tv', 0], shape_subdivides: ['ds', 1] }),
    rm: R('ds', 512, 10, false), lo: R('ds', 160, 4, true),
    dc: N('DecimateMesh', { target_face_count: faces, placement_mode: 'midpoint', mesh: ['lo', 0] }), sn: N('MeshSmoothNormals', { crease_angle: 180, mesh: ['dc', 0] }),
    uv: N('UnwrapMesh', { segmenter: 'pec', resolution: tex, padding: 2, weld_distance: 0.0002, mesh: ['sn', 0] }),
    bt: N('BakeTextureFromVoxel', { texture_size: tex, mesh: ['uv', 0], voxel_colors: ['dt', 0], reference_mesh: ['ds', 0] }),
    bn: N('BakeNormalMapFromMesh', { resolution: tex, cage_distance: 0.05, ignore_backfaces: true, low_poly: ['uv', 0], high_poly: ['rm', 0] }),
    ap: N('ApplyTextureToMesh', { mesh: ['uv', 0], base_color: ['bt', 0], metallic: ['bt', 1], roughness: ['bt', 2], normal_map: ['bn', 0] }),
    sg: N('SaveGLB', { mesh: ['ap', 0], filename_prefix: 'Harmbringer/3d_' + name })
  };
  return (await fetch('/prompt', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ prompt: g }) })).json();
}
