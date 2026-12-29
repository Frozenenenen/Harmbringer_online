"""Builds many figures, several Blender processes at once: python queue_build.py <blender.exe> <processes> <unit> ... ; progress in queue.txt."""
import os, subprocess, sys, time
D = os.path.dirname(os.path.abspath(__file__)); exe, n, todo = sys.argv[1], int(sys.argv[2]), sys.argv[3:]; run, done, t0 = {}, [], time.time(); os.makedirs(os.path.join(D, 'log'), exist_ok=True)
while todo or run:
    while todo and len(run) < n:
        u = todo.pop(0); lf = open(os.path.join(D, 'log', u + '.log'), 'w', encoding='utf-8', errors='replace')
        run[u] = (subprocess.Popen([exe, '--background', '--factory-startup', '--python-exit-code', '1', '--python', os.path.join(D, 'build.py')], env=dict(os.environ, FIGUREN=u), cwd=D, stdout=lf, stderr=subprocess.STDOUT, creationflags=0x08004000 if os.name == 'nt' else 0), time.time())
    for u, (p, t) in list(run.items()):
        if p.poll() is not None or time.time() - t > 1500: p.poll() is None and p.kill(); done.append(f"{u}:{'ok' if p.poll() == 0 else 'FEHLER'}:{time.time() - t:.0f}s"); del run[u]
    open(os.path.join(D, 'queue.txt'), 'w').write(f"{time.time() - t0:.0f} s | fertig {' '.join(done)} | läuft {' '.join(run)} | wartet {' '.join(todo)}"); time.sleep(1)
