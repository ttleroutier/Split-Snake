"use strict";
/* ═══ BLOC 17 — DÉMARRAGE ═══ */
function boot(){
 bgInit();bgLoop();scheduleFlicker();
 initSkins();loadCustomSkins();applyColors();
 buildMapTiles();buildSpeedTicks();updateMapUI();
 renderAch();renderBoard();
 loadSounds();loadAudioPrefs();playMusic("musicMenu");
 refreshSeedPlaceholder();renderPreview();
 wire();
 fit();}
boot();
