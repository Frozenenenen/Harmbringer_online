import * as THREE from 'three';
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// =============================================================================
// CONFIG
// Reads the two data objects provided by the classic <script> tags. Every game
// number used below comes from HARMBRINGER_DATA; nothing is duplicated here.
// =============================================================================
const DATA = window.HARMBRINGER_DATA;
const HM = window.HARMBRINGER_HEIGHTMAP;
if (!DATA || !HM) {
  // Most common cause: index.html opened alone (chat preview, or directly inside the ZIP without extracting).
  const missing = [!HM && 'data/heightmap.js', !DATA && 'data/world_data.js'].filter(Boolean).join(' und ');
  document.getElementById('loadingText').innerHTML =
    `<b>${missing} nicht gefunden.</b><br><br>index.html braucht den Ordner <b>data/</b> direkt daneben.<br>` +
    `• ZIP zuerst entpacken (Rechtsklick → „Alle extrahieren“), nicht nur im Explorer öffnen.<br>` +
    `• Dann im entpackten Ordner <b>harmbringer/index.html</b> doppelklicken.`;
  throw new Error('Harmbringer data files missing');
}
if (HM.format !== 'u16' || !DATA.map.metersPerStep) {
  // Cached old data next to a new index.html (or the other way round) gives a gray world without places.
  document.getElementById('loadingText').innerHTML =
    '<b>Spieldaten passen nicht zu dieser Version.</b><br><br>Der Browser hat vermutlich alte Dateien zwischengespeichert. ' +
    'Bitte mit <b>Strg + F5</b> (Mac: Cmd + Shift + R) neu laden.';
  throw new Error('Harmbringer data version mismatch');
}
