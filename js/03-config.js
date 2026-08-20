"use strict";
/* ═══ BLOC 3 — CONSTANTES DE GAMEPLAY ═══
   3.1 vitesses · 3.2 règles · 3.3 rendu du mouvement
   3.4 terrains · 3.5 catalogue des cartes */

/* 3.1 */
const SPD =[0,460,400,350,305,265,230,200,180,160,145];
const SPDL=["","Débutant","Très lent","Lent","Tranquille","Normal","Soutenu","Rapide","Très rapide","Intense","Extrême"];
/* 3.2 */
const SLOW=4,MINSPLIT=10,SURV=120000,FMAX=10000,FREG=1/3,FMIN=1000;
const BOOST_MS=5000,UPDR_MIN=2000,UPDR_MAX=4000,AERO_MIN=.10,AERO_MAX=.20,SUN_EVERY=7000,SUN_MS=300;
/* 3.3 */
const CORNER=.55,ARCSEG=8,HEAD_EASE=.6;
/* 3.4 */
const NONE=0,WALL=1,SAND=2,LAVA=3,ICE=4,BOOST=5,POIS=6,UPDR=7,WATER=8;
const TN={0:"Roche nue",1:"Mur",2:"Sable",3:"Lave",4:"Glace",5:"Trampoline",6:"Poison",7:"Courant",8:"Eau"};
/* 3.5 */
const MAPS=[
 {id:"duo",     ic:"🤝",nm:"Duo",       ds:"Plaine libre, deux serpents séparés",c:"#22d3ee"},
 {id:"volcano", ic:"🌋",nm:"Volcan",    ds:"Survivre 2 minutes à l'éruption",    c:"#f97316"},
 {id:"cave",    ic:"🪨",nm:"Cavernes",  ds:"Galeries organiques et pièges",      c:"#94a3b8"},
 {id:"islands", ic:"🏝️",nm:"Îles",      ds:"Archipel séparé par l'océan",        c:"#38bdf8"},
 {id:"maze",    ic:"🧩",nm:"Labyrinthe",ds:"Couloirs parfaits, zéro pardon",     c:"#a855f7"},
 {id:"open",    ic:"🌿",nm:"Plaine",    ds:"Prairie ouverte, pur scoring",       c:"#34d399"}];
const MN=Object.fromEntries(MAPS.map(m=>[m.id,m.nm]));
