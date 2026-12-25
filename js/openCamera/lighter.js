// OPEN CAMERA, SPEED: the windmill's three pictures took 122 MB on the graphics card. Two thirds as wide they take 50, and next to it nobody sees it:
// the camera is 6 meters from the wall, where one stone still gets more dots than the screen shows. Done while loading, the file stays as it is.
export async function lighter(gltf, most = 2048, room = 1024) {
  const seen = new Set(); let was = 0, now = 0;
  gltf.scene.traverse(o => { if (o.isMesh) for (const m of [].concat(o.material)) if (m.map) seen.add(m.map).size && (m.map.userData.room ||= /floor|room/i.test(o.name)); });
  await Promise.all([...seen].map(async t => { const i = t.image, w = i?.width, h = i?.height, to = t.userData.room ? room : most; if (!w) return; was += w * h; if (w <= to) { now += w * h; return; } try { const small = await createImageBitmap(i, { resizeWidth: to, resizeHeight: Math.round(h * to / w), resizeQuality: 'high', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); t.image = small; t.source.needsUpdate = true; t.needsUpdate = true; i.close?.(); now += small.width * small.height; } catch { now += w * h; } }));
  return [was * 5.33e-6, now * 5.33e-6];
}
