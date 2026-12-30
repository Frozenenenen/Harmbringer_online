// One job at a time: waits for each result; before another kind of model (Qwen <-> TRELLIS) the graphics memory is emptied.
window.LAUF = { log: [], stop: false, busy: false };
window.lauf = async (file, from) => {
  const L = window.LAUF; if (L.busy) return 'busy'; L.busy = true; const nap = s => new Promise(r => setTimeout(r, s * 1000)), get = p => fetch(p).then(r => r.json()), free = async () => Math.round((await get('/system_stats')).devices[0].vram_free / 2 ** 20);
  try {
    const jobs = await get('/view?subfolder=Harmbringer%2Fblender_test%2Ffarbe&type=output&filename=' + file + '&t=' + Date.now()); let kind = null;
    for (const j of jobs.slice(from || 0)) {
      if (L.stop) { L.log.push('stopped'); break; }
      while (true) { const q = await get('/queue'); if (!q.queue_running.length && !q.queue_pending.length) break; await nap(3); }
      if (j.kind !== kind) { await fetch('/free', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{"unload_models":true,"free_memory":true}' }); let f = 0; for (let i = 0; i < 20; i++) { await nap(3); f = await free(); if (f > 6000) break; } L.log.push('free ' + f); if (f < 5500) { L.log.push('too little memory, stopped'); break; } await nap(5); kind = j.kind; }
      if (j.upload) { const b = await (await fetch('/view?subfolder=Harmbringer%2Fblender_test%2Ffarbe&type=output&filename=' + j.upload + '&t=' + Date.now())).blob(), f = new FormData(); f.append('image', b, j.upload); f.append('overwrite', 'true'); await fetch('/upload/image', { method: 'POST', body: f }); }
      const t = Date.now(), r = await fetch('/prompt', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ prompt: j.graph }) }).then(r => r.json()); if (!r.prompt_id) { L.log.push(j.name + ' refused ' + JSON.stringify(r).slice(0, 300)); continue; }
      while (true) { await nap(2); const h = (await get('/history/' + r.prompt_id))[r.prompt_id]; if (h && h.status) { const o = Object.values(h.outputs).flatMap(o => Object.values(o).flat()).map(x => x && x.filename).filter(Boolean); L.log.push([j.name, h.status.status_str, Math.round((Date.now() - t) / 1000) + 's', o.join(), h.status.status_str === 'success' ? '' : JSON.stringify(h.status.messages.slice(-1)).slice(0, 300)].join(' ')); break; } }
      await nap(j.kind === 'trellis' ? 12 : 2);
    }
  } catch (e) { L.log.push('error ' + e); } L.busy = false; L.log.push('end');
};
