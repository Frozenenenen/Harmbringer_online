# Step 3: open the level in a hidden editor, wait for shaders, take one picture per camera, quit
import unreal, os, time
U = unreal; Q = U.Paths.convert_relative_path_to_full(U.Paths.project_dir()) + 'Quellen/'
LOG = open(Q + 'log3.txt', 'w')
def log(*a): LOG.write('%.0f ' % (time.time() - T0) + ' '.join(str(x) for x in a) + '\n'); LOG.flush()
T0 = time.time(); WANT = (os.environ.get('HB_CAMS') or 'Kamera_Spiel,Kamera_Kampf,Kamera_Lich').split(','); W, H = 1920, 1080
U.get_editor_subsystem(U.LevelEditorSubsystem).load_level('/Game/Karten/Heidehof')
cams = {a.get_actor_label(): a for a in U.get_editor_subsystem(U.EditorActorSubsystem).get_all_level_actors() if isinstance(a, U.CameraActor)}
st = dict(i=0, next=time.time() + 25, task=None, idle=0); log('cams', list(cams))
def tick(dt):
    try:
        now = time.time()
        if now - T0 > 1500: log('timeout'); U.unregister_slate_post_tick_callback(HANDLE); U.SystemLibrary.quit_editor(); return
        if now < st['next']: return
        if st['task'] is not None and not st['task'].is_task_done(): return
        if st['task'] is not None: log('shot', WANT[st['i']]); st['task'] = None; st['i'] += 1
        if st['i'] >= len(WANT): log('done'); U.unregister_slate_post_tick_callback(HANDLE); U.SystemLibrary.quit_editor(); return
        c = cams[WANT[st['i']]]; U.EditorLevelLibrary.set_level_viewport_camera_info(c.get_actor_location(), c.get_actor_rotation())
        if not st.get('warm%d' % st['i']): st['warm%d' % st['i']] = 1; st['next'] = now + 12; return
        U.AutomationLibrary.finish_loading_before_screenshot(); f = Q + WANT[st['i']] + '.png'
        if os.path.exists(f): os.remove(f)
        st['task'] = U.AutomationLibrary.take_high_res_screenshot(W, H, f, camera=c, delay=2.0, force_game_view=True)
    except Exception as e: log('ERR', e); st['next'] = time.time() + 5; st['i'] += 1; st['task'] = None
HANDLE = U.register_slate_post_tick_callback(tick)
