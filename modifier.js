// Mode modification du site Fiches RP : formulaire, lecture et réécriture du code des fiches, enregistrement sur GitHub.
// Chargé par index.html seulement quand Nono appuie sur « Modifier ». Aucune clé ici : le dépôt est public.
// Tests : node dev/tests/modifier.js (voir CLAUDE.md).
(() => {
'use strict';
// Dessins et noms repris d'Iloh Khurdan (FP_SVG et FP_ICONS dans dev/apercu.html) : garder les mêmes tracés des deux côtés,
// sinon « Reprendre ma fiche RP » ne reconnaît plus l'icône.
const SVG = {
  coeur: '<svg class="fp-coeur" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21 3.4 12.6C1 10.2 1.4 6.3 4.3 4.7 6.9 3.3 10 4.2 12 6.6c2-2.4 5.1-3.3 7.7-1.9 2.9 1.6 3.3 5.5.9 7.9Z"/></svg>',
  brise: '<svg class="fp-coeur" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21 3.4 12.6C1 10.2 1.4 6.3 4.3 4.7 6.9 3.3 10 4.2 12 6.6c2-2.4 5.1-3.3 7.7-1.9 2.9 1.6 3.3 5.5.9 7.9Z"/><path d="M12 6.4 10.4 10l2.6 2.6-2 3.4 1 5" fill="none" style="stroke:var(--stone-2,#261a17)" stroke-width="1.5" stroke-linejoin="round"/></svg>',
  yourte: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.6 20.4v-5.2c0-.8.4-1.5 1.1-1.9L12 8.4l8.3 4.9c.7.4 1.1 1.1 1.1 1.9v5.2Z" fill="currentColor"/><path d="M10.6 8.8 12 6.2l1.4 2.6Z" fill="currentColor"/><path d="M12 6.2V3.6" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/><path d="M2.6 15.6h18.8" style="stroke:var(--stone-2,#261a17)" stroke-width=".8"/><path d="M10.3 20.4v-3.1a1.7 1.7 0 0 1 3.4 0v3.1Z" style="fill:var(--stone-2,#261a17)"/></svg>',
  etal: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.4 9.6 5 5.4h14l2.6 4.2Z" fill="currentColor"/><path d="M2.4 9.6c0 1 .8 1.6 1.6 1.6s1.6-.6 1.6-1.6c0 1 .8 1.6 1.6 1.6s1.6-.6 1.6-1.6c0 1 .8 1.6 1.6 1.6s1.6-.6 1.6-1.6c0 1 .8 1.6 1.6 1.6s1.6-.6 1.6-1.6c0 1 .8 1.6 1.6 1.6s1.6-.6 1.6-1.6c0 1 .8 1.6 1.6 1.6s1.6-.6 1.6-1.6Z" fill="currentColor"/><path d="M8.4 5.4 7.8 9.6M12 5.4v4.2M15.6 5.4l.6 4.2" style="stroke:var(--stone-2,#261a17)" stroke-width="1"/><path d="M4 11.2v9.4M20 11.2v9.4" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/><rect x="5.8" y="15.6" width="12.4" height="2.2" rx=".4" fill="currentColor"/><circle cx="8.6" cy="14.4" r="1.2" fill="currentColor"/><circle cx="12" cy="14.2" r="1.4" fill="currentColor"/><path d="M14.6 15.6l1.2-2.6 1.2 2.6Z" fill="currentColor"/><path d="M1.6 20.6h20.8" stroke="currentColor" stroke-width=".8" opacity=".5"/></svg>',
  temple: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M1.6 19 7 8.6l3.2 5.4L14.4 6l8 13Z" fill="currentColor" opacity=".45"/><path d="M8.6 13.2c2 .4 4.6.4 6.8 0-.4.8-1.2 1.3-2 1.5h-2.8c-.8-.2-1.6-.7-2-1.5Z" fill="currentColor"/><path d="M12 10.6l1.4 2.4h-2.8Z" fill="currentColor"/><rect x="10" y="14.6" width="4" height="2.4" fill="currentColor"/><path d="M7.6 17c2.6.5 6.2.5 8.8 0-.5 1-1.4 1.6-2.4 1.8H10c-1-.2-1.9-.8-2.4-1.8Z" fill="currentColor"/><rect x="9.4" y="18.6" width="5.2" height="2.6" fill="currentColor"/><rect x="11.2" y="19.4" width="1.6" height="1.8" style="fill:var(--stone-2,#261a17)"/></svg>',
  rapace: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 9.4 1.6 6.6c.9 3 3.1 4.8 6 5.3l-3 1.2c2 1.5 4.4 1.8 6.4.9l-.6 3.4-1.7 3h6.6l-1.7-3-.6-3.4c2 .9 4.4.6 6.4-.9l-3-1.2c2.9-.5 5.1-2.3 6-5.3Z"/><circle cx="12" cy="7.6" r="2.1"/><path d="M13.6 7.2l2 .9-2 .7Z"/></svg>',
  cheval: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.2 21.6c-.2-3.6.6-6.4 2-8.6l-4.4.5C4.3 13.6 3.2 12.8 3.3 11.5c0-.8.5-1.4 1.1-1.8l5.9-4.6.5-2.6 2.1 1.9c3.9.3 6.9 3.6 6.9 8.4 0 3.4-.9 6.3-1.6 8.8Z"/><circle cx="10.4" cy="8.6" r=".9" style="fill:var(--stone-2,#261a17)"/><path d="M13.6 4.6c2 .6 3.6 2.4 4.2 4.8M15 4.2c2.4.9 3.9 3.1 4.2 5.6" fill="none" style="stroke:var(--stone-2,#261a17)" stroke-width=".8" stroke-linecap="round"/></svg>',
  patte: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 11.5c2.7 0 5.2 2.8 5.2 5.4 0 2-1.4 3-3 3-1 0-1.500-.5-2.200-.5s-1.200.5-2.200.5c-1.600 0-3-1-3-3 0-2.600 2.500-5.400 5.200-5.400Z"/><ellipse cx="5.200" cy="11.600" rx="1.700" ry="2.200"/><ellipse cx="9.200" cy="7.200" rx="1.800" ry="2.400"/><ellipse cx="14.800" cy="7.200" rx="1.800" ry="2.400"/><ellipse cx="18.800" cy="11.600" rx="1.700" ry="2.200"/></svg>',
  arc: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3c8.5 4 8.5 14 0 18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M7 3v18" stroke="currentColor" stroke-width=".9"/><path d="M3.5 12h15M15.8 9.4 18.6 12l-2.8 2.6M5.5 10.4 3.5 12l2 1.6" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  lame: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17.3C11 13.6 15 9 20.6 3c.4 5.6-4.6 11.3-11.8 16.2Z" fill="currentColor"/><path d="M4.6 15.6l4 4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M6.3 18.3 3 21.6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
  bouclier: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.6" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="5.4" fill="none" stroke="currentColor" stroke-width=".8"/><circle cx="12" cy="12" r="2.1" fill="currentColor"/></svg>',
  autre: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M4 20 19 5M20 20 5 5M4.500 16.500l3 3M19.500 16.500l-3 3"/></svg>',
  maison: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8 2.4 10.6h2.4V21h14.4V10.6h2.4Z" fill="currentColor"/><path d="M12 18.6l-3.3-3.2c-1-1-1-2.6 0-3.5.9-.8 2.3-.7 3.3.4 1-1.1 2.4-1.2 3.3-.4 1 .9 1 2.5 0 3.5Z" style="fill:var(--stone-2,#261a17)"/></svg>',
  arbre: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6c3 0 5.2 2 5.4 4.6 2 .6 3.3 2.4 3.3 4.4 0 2.6-2.2 4.6-4.9 4.6H8.2c-2.7 0-4.9-2-4.9-4.6 0-2 1.3-3.8 3.3-4.4.2-2.6 2.4-4.6 5.4-4.6Z" fill="currentColor"/><path d="M12 21.4v-8.6M12 15.6l-2.6-2M12 14.2l2.4-1.8" fill="none" style="stroke:var(--stone-2,#261a17)" stroke-width="1.4" stroke-linecap="round"/><path d="M10.8 16.2h2.4v5.2h-2.4Z" fill="currentColor"/><path d="M8.6 21.4h6.8" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>',
  cle: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="7.4" cy="12" r="4.4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M11.8 12H21.2M18.4 12v3.4M15.4 12v2.6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  demicoeur: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.6 3.6 12.4C1.2 10 1.6 6.2 4.4 4.6 6.9 3.2 10 4 12 6.4Z" fill="currentColor"/><path d="M12 20.6l8.4-8.2c2.4-2.4 2-6.2-.8-7.8-2.5-1.4-5.6-.6-7.6 1.8" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>',
  moto: '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="5.2" cy="16.4" r="3.3"/><circle cx="18.8" cy="16.4" r="3.3"/><path d="M5.2 16.4 9 12.6M18.8 16.4 15.6 9.2M14.4 8.8h2.6"/></g><path d="M8.2 11.6h6.4l1.8 3.6H11.2l-1.6 1.6H8.4Z" fill="currentColor"/><path d="M8.8 10.2h4.6l.8 1H8.4Z" fill="currentColor"/></svg>',
  haltere: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="10.6" width="10" height="2.8" rx="1" fill="currentColor"/><rect x="3.4" y="6.5" width="3.6" height="11" rx="1.2" fill="currentColor"/><rect x="17" y="6.5" width="3.6" height="11" rx="1.2" fill="currentColor"/><rect x="1.4" y="9" width="2" height="6" rx=".8" fill="currentColor"/><rect x="20.6" y="9" width="2" height="6" rx=".8" fill="currentColor"/></svg>',
  meditation: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="4.3" r="2.4" fill="currentColor"/><path d="M8.8 8.2h6.4l-.6 8.4H9.4Z" fill="currentColor"/><path d="M9.4 8.8C7.6 10.6 6.5 13.2 5.6 15.9M14.6 8.8c1.8 1.8 2.9 4.4 3.8 7.1" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M2.2 17.4c3.6-2.6 7.7-2.3 11.6.6-4 1.9-8 1.8-11.6-.6Z" fill="currentColor"/><path d="M21.8 17.4c-3.6-2.6-7.7-2.3-11.6.6 4 1.9 8 1.8 11.6-.6Z" fill="currentColor" style="stroke:var(--stone-2,#261a17);stroke-width:.9"/><circle cx="5.5" cy="16.2" r="1.15" fill="currentColor"/><circle cx="18.5" cy="16.2" r="1.15" fill="currentColor"/></svg>',
  engrenage: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="10.6" y="1.6" width="2.8" height="4.2" rx=".6" fill="currentColor" transform="rotate(0 12 12)"/><rect x="10.6" y="1.6" width="2.8" height="4.2" rx=".6" fill="currentColor" transform="rotate(45 12 12)"/><rect x="10.6" y="1.6" width="2.8" height="4.2" rx=".6" fill="currentColor" transform="rotate(90 12 12)"/><rect x="10.6" y="1.6" width="2.8" height="4.2" rx=".6" fill="currentColor" transform="rotate(135 12 12)"/><rect x="10.6" y="1.6" width="2.8" height="4.2" rx=".6" fill="currentColor" transform="rotate(180 12 12)"/><rect x="10.6" y="1.6" width="2.8" height="4.2" rx=".6" fill="currentColor" transform="rotate(225 12 12)"/><rect x="10.6" y="1.6" width="2.8" height="4.2" rx=".6" fill="currentColor" transform="rotate(270 12 12)"/><rect x="10.6" y="1.6" width="2.8" height="4.2" rx=".6" fill="currentColor" transform="rotate(315 12 12)"/><circle cx="12" cy="12" r="7" fill="currentColor"/><circle cx="12" cy="12" r="2.8" style="fill:var(--stone-2,#261a17)"/></svg>',
  pieces: '<svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="9.5" cy="18.4" rx="6.5" ry="2.4" fill="currentColor"/><ellipse cx="9.5" cy="15.2" rx="6.5" ry="2.4" fill="currentColor" style="stroke:var(--stone-2,#261a17)" stroke-width=".9"/><ellipse cx="9.5" cy="12" rx="6.5" ry="2.4" fill="currentColor" style="stroke:var(--stone-2,#261a17)" stroke-width=".9"/><circle cx="17.6" cy="7.4" r="4.6" fill="currentColor" style="stroke:var(--stone-2,#261a17)" stroke-width=".9"/><circle cx="17.6" cy="7.4" r="2.4" fill="none" style="stroke:var(--stone-2,#261a17)" stroke-width=".8"/></svg>',
  marmite: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 11h15v5.5a4 4 0 0 1-4 4h-7a4 4 0 0 1-4-4Z" fill="currentColor"/><path d="M3.6 9.4h16.8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M4.5 12.5H2.2M19.5 12.5h2.3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M9 7c-.8-1.2.8-2-.1-3.4M12 7c-.8-1.2.8-2-.1-3.4M15 7c-.8-1.2.8-2-.1-3.4" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round"/></svg>',
  poing: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 9.6a2.1 2.1 0 0 1 2.1-2.1h8.2a2.7 2.7 0 0 1 2.7 2.7v4.6a5 5 0 0 1-5 5H10.6a4.1 4.1 0 0 1-4.1-4.1Z" fill="currentColor"/><path d="M10.3 7.8v3.6M13.2 7.8v3.6M16.1 7.8v3.6M6.8 13.2h5.6" fill="none" style="stroke:var(--stone-2,#261a17)" stroke-width="1" stroke-linecap="round"/><path d="M9.6 19.6h5.6v2.6H9.6Z" fill="currentColor"/></svg>',
  pied: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12.4 9.2c2.9-.1 4.3 2.1 4 5.2-.3 2.9-1.2 4.3-1.3 6-.1 1.4-1.1 2.3-2.6 2.3-1.9 0-2.8-1.3-2.8-3.1 0-2 .9-3.3.8-5.3-.2-2.8.6-5.1 1.9-5.1Z" fill="currentColor"/><circle cx="10.4" cy="6.6" r="1.45" fill="currentColor"/><circle cx="12.9" cy="5.3" r="1.25" fill="currentColor"/><circle cx="15.1" cy="5.6" r="1.05" fill="currentColor"/><circle cx="16.8" cy="6.9" r=".9" fill="currentColor"/><circle cx="17.9" cy="8.7" r=".75" fill="currentColor"/></svg>',
  tonfa: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9.6" y="2.2" width="3.2" height="19.6" rx="1.4" fill="currentColor"/><path d="M12.6 7.4h4.6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><rect x="15.6" y="7.4" width="2.4" height="5.2" rx="1.1" fill="currentColor"/></svg>',
  armepoing: '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="5.6" cy="9" r="2.2"/><circle cx="10" cy="9" r="2.2"/><circle cx="14.4" cy="9" r="2.2"/><circle cx="18.8" cy="9" r="2.2"/></g><path d="M3.6 12.4h17.2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M5.2 12.6c.6 4 3.3 6.4 6.8 6.4s6.2-2.4 6.8-6.4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  hache: '<svg viewBox="0 0 24 24" aria-hidden="true"><g transform="rotate(-30 12 12)"><rect x="8.6" y="5" width="3" height="18" rx="1.5"/><path d="M6.8 3.4h5.4l3.4-2.2c2.4 2 3.6 4.4 3.6 7.1s-1.2 5.1-3.6 7.1l-3.4-2.2H9.6V7.4H6.8Z"/></g></svg>',
  lettre: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="5.5" width="19" height="13" rx="1.6"/><path d="m3.4 6.6 8.6 6.6 8.6-6.6" fill="none" style="stroke:var(--stone-2,#261a17)" stroke-width="1.6" stroke-linejoin="round"/></svg>',
  ours: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.8 15c0-3.1 2.5-4.9 5.2-4.9s5.2 1.8 5.2 4.9c0 2.9-2.1 5.4-5.2 5.4S6.8 17.9 6.8 15Z"/><circle cx="4.9" cy="10.2" r="1.6"/><circle cx="7.6" cy="6.9" r="1.7"/><circle cx="12" cy="5.5" r="1.8"/><circle cx="16.4" cy="6.9" r="1.7"/><circle cx="19.1" cy="10.2" r="1.6"/><path d="M4.2 8.3l.4-1.3.7 1.2M7 4.9l.5-1.4.8 1.3M11.5 3.4l.5-1.4.5 1.4M15.7 4.8l.8-1.3.5 1.4M18.7 8.2l.7-1.2.4 1.3"/></svg>',
  fer: '<svg viewBox="0 0 24 24" aria-hidden="true"><g transform="rotate(180 12 12)"><path d="M5.2 4.2v8.3a6.8 6.8 0 0 0 13.6 0V4.2" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round"/><g style="fill:var(--stone-2,#261a17)"><circle cx="5.2" cy="7" r=".7"/><circle cx="5.2" cy="10.6" r=".7"/><circle cx="18.8" cy="7" r=".7"/><circle cx="18.8" cy="10.6" r=".7"/><circle cx="7.4" cy="16.6" r=".7"/><circle cx="16.6" cy="16.6" r=".7"/></g></g></svg>',
  parole: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.4 3.5h15.2a2 2 0 0 1 2 2v9.2a2 2 0 0 1-2 2H11l-5 4.3v-4.3H4.4a2 2 0 0 1-2-2V5.5a2 2 0 0 1 2-2Z" fill="currentColor"/><path d="M12 6.4v4.6" style="stroke:var(--stone-2,#261a17)" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="13.6" r="1.1" style="fill:var(--stone-2,#261a17)"/></svg>',
  drapeau: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.4 2.6v19" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M6.3 3.6h12.9l-3 4.2 3 4.2H6.3Z" fill="currentColor"/><circle cx="5.4" cy="2.2" r="1.2" fill="currentColor"/></svg>',
  livre: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6.2C9.4 4.4 6 4 2.6 4.6v13.6c3.4-.6 6.8-.2 9.4 1.6Z" fill="currentColor"/><path d="M12 6.2c2.6-1.8 6-2.2 9.4-1.6v13.6c-3.4-.6-6.8-.2-9.4 1.6Z" fill="currentColor"/><path d="M12 6.2v13.6" style="stroke:var(--stone-2,#261a17)" stroke-width="1"/><path d="M5 8.4c1.6-.2 3.1 0 4.6.6M5 11.4c1.6-.2 3.1 0 4.6.6M14.4 9c1.5-.6 3-.8 4.6-.6M14.4 12c1.5-.6 3-.8 4.6-.6" fill="none" style="stroke:var(--stone-2,#261a17)" stroke-width=".8" stroke-linecap="round"/></svg>',
  hachette: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.4 21.2 15.6 5.4" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M12.4 6.2 15.4 2l2 1.3c2.8.1 4.6 2.3 4.2 5.5-2.3-.5-4 0-5.1.9Z" fill="currentColor"/></svg>',
  oeil: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M1.8 12C4.4 7.4 8 5.2 12 5.2s7.6 2.2 10.2 6.8c-2.6 4.6-6.2 6.8-10.2 6.8S4.4 16.6 1.8 12Z" fill="currentColor"/><circle cx="12" cy="12" r="3.9" style="fill:var(--stone-2,#261a17)"/><circle cx="12" cy="12" r="1.9" fill="currentColor"/></svg>',
  fleches: '<svg viewBox="0 0 24 24" aria-hidden="true"><g stroke="currentColor" stroke-width="1.6" stroke-linecap="round" fill="none"><path d="M4 20 19.5 4.5M20 20 4.5 4.5"/><path d="M15.6 4.2h4.2v4.2M8.4 4.2H4.2v4.2"/><path d="M4 20l2.6-.4M4 20l.4-2.6M6.2 21.2l1.8-1.8M2.8 17.8l1.8-1.8M20 20l-2.6-.4M20 20l-.4-2.6M17.8 21.2 16 19.4M21.2 17.8l-1.8-1.8"/></g></svg>',
  lance: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.6 20.4 16.4 7.6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M15.6 8.4c.3-2.9 2.3-5.3 5.8-5.8-.5 3.5-2.9 5.5-5.8 5.8Z" fill="currentColor"/><path d="M14.2 8.2l1.6 1.6" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M14 10.6l-1.6 3M15.4 11.2l-.9 2.6" stroke="currentColor" stroke-width=".9" stroke-linecap="round"/><circle cx="3.6" cy="20.4" r="1.3" fill="currentColor"/></svg>',
  balbuzard: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 10.2C10.2 8.6 8.1 7.4 5.6 7.6L1.2 5.4c.6 2.9 2.5 4.8 5 5.4 2 .5 4 1.2 5.8 2.9 1.8-1.7 3.8-2.4 5.8-2.9 2.5-.6 4.4-2.5 5-5.4l-4.4 2.2c-2.5-.2-4.6 1-6.4 2.6Z"/><circle cx="12" cy="8.4" r="1.7"/><path d="M10.6 11.6h2.8l-.3 3.4 1 1.6h-4.2l1-1.6Z"/><path d="M11 16.2v1.4M13 16.2v1.4" fill="none" stroke="currentColor" stroke-width=".9" stroke-linecap="round"/><path d="M7.4 19.6c1.9-1.6 5.3-1.6 7.2 0-1.9 1.6-5.3 1.6-7.2 0Z"/><path d="M14.2 19.6l2.4-1.5v3Z"/></svg>',
  eclair: '<svg class="fp-coeur" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21 3.4 12.6C1 10.2 1.4 6.3 4.3 4.7 6.9 3.3 10 4.2 12 6.6c2-2.4 5.1-3.3 7.7-1.9 2.9 1.6 3.3 5.5.9 7.9Z"/><path d="M13.2 6.4 9.6 12.6h2.8l-1.4 5.2 4-7h-2.8Z" style="fill:var(--stone-2,#261a17)"/></svg>',
  boule: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1v4.2" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/><circle cx="12" cy="13.6" r="8.4"/><g fill="none" style="stroke:var(--stone-2,#261a17)" stroke-width="1.1"><path d="M4 11h16M3.8 16.2h16.4M5.6 7.8h12.8M6 19.4h12"/><ellipse cx="12" cy="13.6" rx="3.6" ry="8.4"/><path d="M12 5.2v16.8"/></g><path d="M20.6 2.4l.6 1.5 1.5.6-1.5.6-.6 1.5-.6-1.5-1.5-.6 1.5-.6Z"/></svg>',
  gourmand: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.2 14.8C6.6 12 7 7.4 10.2 4.6c3.2-2.8 7.6-2.7 9.8-.4.5.5.9 1.2 1.1 1.9-1.3-.2-2.4.7-2.3 2-1.3.1-2 1.3-1.5 2.5-1.1.5-1.3 1.8-.6 2.7-2.3 2.2-5.2 3.2-7.5 1.5Z" fill="currentColor"/><path d="M9.8 14.2 5.6 18.4" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><circle cx="3.9" cy="18.3" r="1.7" fill="currentColor"/><circle cx="5.7" cy="20.1" r="1.7" fill="currentColor"/><path d="M10 10.4c.1-1.8 1-3.2 2.4-4.1" fill="none" style="stroke:var(--stone-2,#261a17)" stroke-width="1.1" stroke-linecap="round"/></svg>',
  placide: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16.6C8.8 13 8.9 7.6 12 3.6c3.1 4 3.2 9.4 0 13Z" fill="currentColor"/><path d="M10.7 16.7C6.9 15.3 5 11.7 5.5 7.3c1.2.5 2.2 1.2 3 2-.3 2.7.4 5.3 2.2 7.4ZM13.3 16.7c3.8-1.4 5.7-5 5.2-9.4-1.2.5-2.2 1.2-3 2 .3 2.7-.4 5.3-2.2 7.4Z" fill="currentColor"/><path d="M9 16.9c-3.5.3-6.2-1.6-7.4-4.9 1.1-.2 2.2-.2 3.2.1.8 2.2 2.2 3.9 4.2 4.8ZM15 16.9c3.5.3 6.2-1.6 7.4-4.9-1.1-.2-2.2-.2-3.2.1-.8 2.2-2.2 3.9-4.2 4.8Z" fill="currentColor"/><path d="M4.4 19.2h15.2M8 21.6h8" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>',
  fier: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="4" r="2.5"/><path d="M8 7.6h8l-1.5 7H9.5Z"/><path d="M8.6 8.5 4.2 11.4l4.9 3M15.4 8.5l4.4 2.9-4.9 3" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><path d="M9.5 14.2h5l1.9 7.6h-2.7L12 17.4l-1.7 4.4H7.6Z"/></svg>',
  courageux: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.8c2.7 1.7 5.6 2.6 8.8 2.7v7c0 5-3.3 8.7-8.8 10.9-5.5-2.2-8.8-5.9-8.8-10.9v-7c3.2-.1 6.1-1 8.8-2.7Z" fill="currentColor"/><path d="M12 17.2 7.3 12.5c-1.3-1.3-1.2-3.4.3-4.3 1.5-.9 3.2-.4 4.4 1 1.2-1.4 2.9-1.9 4.4-1 1.5.9 1.6 3 .3 4.3Z" style="fill:var(--stone-2,#261a17)"/></svg>',
  leader: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="11.2" r="2.1"/><circle cx="19" cy="11.2" r="2.1"/><path d="M1.4 20.6v-2.8c0-2.2 1.5-3.6 3.6-3.6s3.6 1.4 3.6 3.6v2.8ZM15.4 20.6v-2.8c0-2.2 1.5-3.6 3.6-3.6s3.6 1.4 3.6 3.6v2.8Z"/><path d="M6.6 22v-5.2c0-3.2 2.2-5.2 5.4-5.2s5.4 2 5.4 5.2V22Z" style="stroke:var(--stone-2,#261a17)" stroke-width="1.2"/><circle cx="12" cy="8.7" r="2.5"/><path d="M12 .8l.8 1.7 1.8.2-1.3 1.2.3 1.8-1.6-.9-1.6.9.3-1.8-1.3-1.2 1.8-.2Z"/></svg>',
  lecture: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="5" r="3.2" fill="currentColor"/><path d="M12 12.8C9.4 10.8 6 10 2.4 10.2v9.4c3.6-.2 7 .5 9.6 2.4Z" fill="currentColor"/><path d="M12 12.8c2.6-2 6-2.8 9.6-2.6v9.4c-3.6-.2-7 .5-9.6 2.4Z" fill="currentColor"/><path d="M12 12.8V22" style="stroke:var(--stone-2,#261a17)" stroke-width="1.1"/></svg>',
  feuille: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 3.2C11.4 2.8 4.6 6.4 4.2 12.6c-.2 2.6 1 4.8 3 6 6.6 1.2 13.4-4.2 13.6-15.4Z" fill="currentColor"/><path d="M16.6 7.4C11.8 10.2 8.4 14 6.6 18.6M12.2 10.6l-.4-3.4M9.4 13.6l-.6-3.2M11.4 11.4l4 .8M9 14.4l3.8.8" fill="none" style="stroke:var(--stone-2,#261a17)" stroke-width="1.1" stroke-linecap="round"/><path d="M6.8 18 4 22" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  traces: '<svg viewBox="0 0 24 24" aria-hidden="true"><g transform="translate(6.6 17.8) rotate(-8) scale(1.12)"><path d="M-.5-4.2C-2.9-3.4-3.7.2-3 3.4c.8.9 2 .7 2.5-.2Z" fill="currentColor"/><path d="M.5-4.2C2.9-3.4 3.7.2 3 3.4 2.2 4.3 1 4.1.5 3.2Z" fill="currentColor"/></g><g transform="translate(16.6 12.4) rotate(12) scale(1.12)"><path d="M-.5-4.2C-2.9-3.4-3.7.2-3 3.4c.8.9 2 .7 2.5-.2Z" fill="currentColor"/><path d="M.5-4.2C2.9-3.4 3.7.2 3 3.4 2.2 4.3 1 4.1.5 3.2Z" fill="currentColor"/></g><g transform="translate(7.8 6) rotate(-8) scale(1.12)"><path d="M-.5-4.2C-2.9-3.4-3.7.2-3 3.4c.8.9 2 .7 2.5-.2Z" fill="currentColor"/><path d="M.5-4.2C2.9-3.4 3.7.2 3 3.4 2.2 4.3 1 4.1.5 3.2Z" fill="currentColor"/></g></svg>',
  main: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 12.6V5.4M11.2 11.6V3.4M14.4 11.6V4.2M17.4 12.6V6.8" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/><path d="M6.7 11.4h12v4.2c0 3.8-2.5 6.4-6 6.4-2.8 0-4.5-1.2-5.9-3.4l-3.7-5.2c-.6-.9-.4-1.9.3-2.4.8-.5 1.7-.3 2.3.4l1 1.2Z" fill="currentColor"/><path d="M9.6 17.6c1.8-2 4-2.8 6.6-2.6" fill="none" style="stroke:var(--stone-2,#261a17)" stroke-width="1.1" stroke-linecap="round"/></svg>',
  soinbete: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21.6 3 12.8C.6 10.4 1 6.2 4 4.5 6.7 3 9.9 3.9 12 6.4c2.1-2.5 5.3-3.4 8-1.9 3 1.7 3.4 5.9 1 8.3Z" fill="currentColor"/><g style="fill:var(--stone-2,#261a17)"><path d="M12 11.4c1.7 0 3.2 1.7 3.2 3.2 0 1.2-.9 1.7-1.8 1.7-.6 0-.9-.3-1.4-.3s-.8.3-1.4.3c-.9 0-1.8-.5-1.8-1.7 0-1.5 1.5-3.2 3.2-3.2Z"/><ellipse cx="7.7" cy="11.3" rx="1.1" ry="1.4"/><ellipse cx="10.4" cy="9" rx="1.1" ry="1.5"/><ellipse cx="13.6" cy="9" rx="1.1" ry="1.5"/><ellipse cx="16.3" cy="11.3" rx="1.1" ry="1.4"/></g></svg>',
  plume: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21.4 2.4C13.4 2.6 7.6 6.6 6.2 15.4l2 1.8c7.6-.6 12.4-5.6 13.2-14.8Z" fill="currentColor"/><path d="M17.4 6.4C12.8 9.2 9.4 12.8 7 17.4M13.2 14.4l-2.4-1.6" fill="none" style="stroke:var(--stone-2,#261a17)" stroke-width="1.1" stroke-linecap="round"/><path d="M7.2 16.2 3.8 21.2" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M8.4 21.4h11.8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
  percearmure: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 3.4c2.4 1.5 5 2.3 8 2.4v6.2c0 4.5-3 7.9-8 9.9-5-2-8-5.4-8-9.9V5.8c3-.1 5.6-.9 8-2.4Z" fill="currentColor"/><path d="M8.8 13.6 5.4 12.2M9.4 14.8l-1.8 3.4M11 15.2l1.4 3M8.9 12.4 7.6 9" fill="none" style="stroke:var(--stone-2,#261a17)" stroke-width="1.1" stroke-linecap="round"/><path d="M22 1.8 12.6 11.2" style="stroke:var(--stone-2,#261a17)" stroke-width="4.2"/><path d="M8.6 15.2c.3-2.9 1.5-4.7 4-5.5l1.6 1.6c-.8 2.5-2.7 3.6-5.6 3.9Z" fill="currentColor" style="stroke:var(--stone-2,#261a17)" stroke-width="1.1"/><path d="M22.2 1.6 13.4 10.4" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>',
  javelot: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.8 17.2 15 5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M13.6 4.6 19 1.6 15.6 6.8Z" fill="currentColor" stroke="currentColor" stroke-width=".8" stroke-linejoin="round"/><path d="M7 21.2 18.4 9.8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M17 9.4l5.4-3-3.4 5.2Z" fill="currentColor" stroke="currentColor" stroke-width=".8" stroke-linejoin="round"/><path d="M7.2 10.8l2 2M11.2 15l2 2" stroke="currentColor" stroke-width="2.6"/></svg>',
  baton: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20 20 4" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/><path d="M9 12.6l2.4 2.4M10.8 10.8l2.4 2.4M12.6 9l2.4 2.4" style="stroke:var(--stone-2,#261a17)" stroke-width="1"/><path d="M4.6 17l2.4 2.4M17 4.6 19.4 7" style="stroke:var(--stone-2,#261a17)" stroke-width="1"/></svg>',
  desordre: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.4 18.6c3.6 2.6 6.4-1 5.2-5.2C6.4 9 9 4.4 13.2 4.8c4.4.4 5.8 5.8 2.6 8.4-3 2.4-7.4.6-6.8-3 .5-3.2 5.4-4.6 8.4-1.4 3.2 3.4 1.6 9.2-2.8 10.2-3.4.8-5.8-1.8-4.4-4.2 1.8-3 7.6-1.4 11.2 2.6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  couronne: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.8 16.8 2.4 7.2l5 3.8L12 4l4.6 7 5-3.8-1.4 9.6Z" fill="currentColor" stroke="currentColor" stroke-width=".8" stroke-linejoin="round"/><circle cx="2.5" cy="6" r="1.4" fill="currentColor"/><circle cx="12" cy="2.9" r="1.5" fill="currentColor"/><circle cx="21.5" cy="6" r="1.4" fill="currentColor"/><rect x="3.6" y="18.6" width="16.8" height="2.8" rx=".8" fill="currentColor"/></svg>',
  gemme: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.2 3.6h11.6l4.4 5.8L12 21.8 1.8 9.4Z" fill="currentColor" stroke="currentColor" stroke-width=".8" stroke-linejoin="round"/><path d="M2.4 9.4h19.2M8 9.4l4 11.6 4-11.6M8 9.4l2-5.6M16 9.4l-2-5.6" fill="none" style="stroke:var(--stone-2,#261a17)" stroke-width="1" stroke-linejoin="round"/></svg>',
  arbalete: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.4 11.4C4.6 6.6 8 4.8 12 4.8s7.4 1.8 9.6 6.6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M2.4 11.4 12 14.6l9.6-3.2" fill="none" stroke="currentColor" stroke-width=".9" stroke-linejoin="round"/><path d="M10.4 6h3.2v13.4l-1 2.6h-1.2l-1-2.6Z" fill="currentColor"/><path d="M12 7.4v6.8" style="stroke:var(--stone-2,#261a17)" stroke-width=".9" stroke-linecap="round"/><path d="M12 .8l2 3.4h-4Z" fill="currentColor"/><path d="M13.4 17.2h2.4v1.6" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  flamme: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12.6 1.8c.6 3.6 6.6 6 6.6 12.4 0 4.6-3.2 7.8-7.2 7.8s-7.2-3-7.2-7.4c0-3 1.6-5 3-6.6.2 1.6.8 2.6 1.8 3.2-.2-3.6.6-7 3-9.4Z" fill="currentColor"/><path d="M12.2 12.6c.4 1.8 2.8 2.8 2.8 5.2 0 1.7-1.3 2.9-3 2.9s-3-1.2-3-2.9c0-1.3.7-2.1 1.4-2.8.1.7.4 1.1.8 1.3-.1-1.4.2-2.7 1-3.7Z" style="fill:var(--stone-2,#261a17)"/></svg>',
};
// Icônes proposées, par famille : [clé, nom].
const ICONS = [
  ['Liens', [['coeur', 'Cœur'], ['brise', 'Cœur brisé'], ['eclair', 'Coup de foudre'], ['demicoeur', 'Demi-cœur'], ['maison', 'Foyer'], ['arbre', 'Arbre'], ['cle', 'Clé'], ['fleches', 'Flèches croisées'], ['lettre', 'Lettre']]],
  ['Compagnons', [['patte', 'Patte'], ['ours', 'Patte d\'ours'], ['cheval', 'Cheval'], ['rapace', 'Rapace'], ['balbuzard', 'Balbuzard']]],
  ['Lieux', [['yourte', 'Yourte'], ['etal', 'Étal'], ['temple', 'Temple']]],
  ['Savoir-faire', [['fer', 'Fer à cheval'], ['oeil', 'Œil'], ['parole', 'Parole'], ['drapeau', 'Drapeau'], ['livre', 'Livre'], ['lecture', 'Lecture'], ['hache', 'Hache'], ['hachette', 'Hachette'], ['meditation', 'Méditation'], ['haltere', 'Haltère'], ['marmite', 'Marmite'], ['pieces', 'Pièces'], ['engrenage', 'Engrenage'], ['moto', 'Moto'], ['boule', 'Boule de danse'], ['feuille', 'Feuille'], ['traces', 'Traces de sabots'], ['main', 'Main'], ['soinbete', 'Soin des bêtes'], ['plume', 'Plume'], ['percearmure', 'Perce-armure']]],
  ['Armes', [['arc', 'Arc'], ['arbalete', 'Arbalète'], ['lame', 'Lame'], ['bouclier', 'Bouclier'], ['lance', 'Lance'], ['javelot', 'Javelot'], ['baton', 'Bâton'], ['poing', 'Poing'], ['pied', 'Pied'], ['tonfa', 'Tonfa'], ['armepoing', 'Arme de poing'], ['autre', 'Armes croisées']]],
  ['Caractère', [['gourmand', 'Gourmand'], ['placide', 'Placide'], ['fier', 'Fier'], ['courageux', 'Courageux'], ['leader', 'Leader'], ['desordre', 'Désordre'], ['couronne', 'Couronne'], ['gemme', 'Gemme'], ['flamme', 'Flamme']]],
];
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]).replace(/\u00a0/g, '&nbsp;');
const str = v => typeof v === 'string' ? v : '';
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// ==================== Lecture et écriture du code de la page ====================
// Une fiche est lue rubrique par rubrique dans index.html, et seules les rubriques modifiées sont réécrites :
// le reste du fichier ne bouge pas d'un caractère. La structure doit rester lisible par « Reprendre ma fiche RP » (Iloh Khurdan).
const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const LUNES = ['de la brebis', 'de la louve', "de l'irbis", "de l'aigle", 'de la jument', 'de la luciole', "de l'abeille", 'de la loutre', "de l'ours", "de l'écureuil", 'de la mésange', 'de la chouette'];
const STATS = ['Constitution', 'Force', 'Dextérité', 'Agilité', 'Intelligence', 'Érudisme', 'Charisme'];
const VITALS = { pv: 'PV', destin: 'Points de destin', equip: 'Équipement' };
const NOM = ['n', 'Nom', ''], D = (l, p) => ['d', l, p];
// kind : forme de la liste dans la page ; ic : famille d'icônes montrée en premier ; ic0 : icône d'une nouvelle ligne.
const LISTS = {
  passions: { t: 'Passions et engagements', add: 'une passion', ic: 'Savoir-faire', cols: [['n', 'Passion', 'Ex. : Travail du bois'], D('Précision', 'Facultatif')] },
  lieux: { t: 'Lieux fréquentés', add: 'un lieu', ic: 'Lieux', cols: [['n', 'Lieu', 'Ex. : Le Grand Bazar'], D('Précision', 'Ex. : Tous les jours')] },
  rumeurs: { t: "Ce qu'on raconte", add: 'une rumeur', kind: 'rumeur', cols: [D('Rumeur', 'Ce qui se dit…')] },
  aime: { t: 'Aime', add: 'une chose aimée', cols: [['n', 'Aime', '']] },
  aimepas: { t: "N'aime pas", add: 'une chose détestée', cols: [['n', "N'aime pas", '']] },
  amours: { t: 'Amours', add: 'un amour', ic: 'Liens', ic0: 'coeur', cols: [NOM, D('Précision', 'Ex. : Partenaire')] },
  famille: { t: 'Famille', add: 'un proche', ic: 'Liens', cols: [NOM, D('Lien', 'Ex. : Père · chasseur')] },
  amities: { t: 'Amitiés', add: 'une amitié', ic: 'Liens', cols: [NOM, D('Lien', "Ex. : Ami d'enfance")] },
  pro: { t: 'Professionnelles', add: 'une relation', ic: 'Liens', cols: [NOM, D('Lien', 'Ex. : Collègue')] },
  froid: { t: 'En froid', add: 'une personne en froid', ic: 'Liens', cols: [NOM, D('Raison', 'Ex. : Dispute au marché')] },
  compagnons: { t: 'Compagnons', add: 'un compagnon', ic: 'Compagnons', ic0: 'patte', cols: [NOM, D('Espèce', 'Ex. : Aigle royal')] },
  comp: { t: 'Compétences', add: 'une compétence', kind: 'stat', ic: 'Savoir-faire', cols: [['n', 'Compétence', 'Ex. : Pistage'], D('Niveau', 'Ex. : Spécialiste · 3 pts'), ['v', 'Valeur', '+500']] },
  armes: { t: "Maîtrises d'arme", add: 'une arme', kind: 'stat', ic: 'Armes', ic0: 'autre', cols: [['n', 'Arme', 'Ex. : Arc'], ['v', 'Valeur', '+300']] },
  inv: { t: 'Inventaire', add: 'un objet', kind: 'inv', cols: [['n', 'Objet', 'Ex. : Potion de soin'], ['v', 'Quantité', '1']] },
  bonus: { t: 'Bonus de combat', h3: '<h3 class="plus">', add: 'un bonus', kind: 'tag', cols: [['v', 'Valeur', '+1'], D('Bonus', 'Ex. : Entraînement régulier')] },
  malus: { t: 'Malus', h3: '<h3 class="minus">', add: 'un malus', kind: 'tag', ic: 'Caractère', cols: [['v', 'Valeur', '−300'], ['n', 'Nom', 'Facultatif. Ex. : Colérique'], D('Explication', '')] },
};
const NOMS = { epithet: 'accroche', music: 'mood musical', race: 'race', naissance: 'âge et naissance', origine: 'origine', metier: 'métier ou fonction', apparence: 'apparence', caractere: 'caractère', portrait: 'portrait', credit: "crédit de l'image", vitals: 'PV, destin, équipement', stats: 'statistiques', gallery: 'galerie',
  ...Object.fromEntries(Object.entries(LISTS).map(([k, L]) => [k, L.t.toLowerCase()])) };
const TODO_LI = '<ul class="people"><li class="todo">À compléter</li></ul>';
// Images de couple déjà en ligne, écartées par Iloh Khurdan (FP_RP_NOIMG) ; les suivantes portent data-iloh="non".
const NO_ILOH = ['galerie/tamachag-2.jpg', 'galerie/tamachag-4.jpg'], KHURDANS = ['tamachag', 'khokkutsai', 'ankhbayar', 'tengis', 'davaajav'];

const frag = html => { const t = document.createElement('template'); t.innerHTML = html; return t.content; };
const text = (e, br = ' ') => { if (!e) return ''; const c = e.cloneNode(true);
  c.querySelectorAll?.('.todo, .sr, .heart, .die, svg').forEach(x => x.remove()); c.querySelectorAll?.('br').forEach(x => x.replaceWith('\u0001'));
  const s = c.textContent.replace(/[ \t\r\n]+/g, ' ').replace(/ ?\u0001 ?/g, br).trim(); return s === '—' ? '' : s; };
const sansPetit = (e, sel = 'small, .tag, .mod-name') => { if (!e) return ''; const c = e.cloneNode(true); c.querySelectorAll(sel).forEach(x => x.remove()); return text(c); };
const sig = svg => svg ? $$('path,circle,rect,ellipse', svg).map(x => ['d', 'cx', 'cy', 'r', 'x', 'y', 'width'].map(a => x.getAttribute(a) || '').join(',')).join('|') : '';
const SIGS = Object.fromEntries(Object.entries(SVG).map(([k, h]) => [sig(frag(h).querySelector('svg')), k]));

const ficheSpan = (src, id) => { const a = src.indexOf(`<div class="fiche" data-char="${id}"`); if (a < 0) throw new Error('structure');
  const ends = [src.indexOf('<div class="fiche" ', a + 10), src.indexOf('<dialog id="lightbox"', a)].filter(x => x > 0); if (!ends.length) throw new Error('structure'); return [a, Math.min(...ends)]; };
const find = (c, re, from = 0) => { const r = new RegExp(re.source, 'g'); r.lastIndex = from; const m = r.exec(c); return m ? [m.index, m.index + m[0].length] : null; };
// Place d'une rubrique dans le code d'une fiche : [début, fin].
const span = (c, k) => {
  const fact = l => find(c, new RegExp(`(?<=<div><dt>(?:${l})</dt>)<dd[^>]*>[\\s\\S]*?</dd>`));
  if (LISTS[k]) { const L = LISTS[k], h = L.h3 || `<h3>${L.t}</h3>`, a = c.indexOf(h); if (a < 0) return null;
    const m = /<\/h3>\s*(<(ul|dl|p)[ >][\s\S]*?<\/\2>)/.exec(c.slice(a)); return m ? [a + m.index + m[0].length - m[1].length, a + m.index + m[0].length] : null; }
  if (k === 'gallery') { const o = find(c, /<div class="gallery"[^>]*>/), e = o && find(c, /\s*<\/div>\s*<div class="car-ctrl">/, o[1]); return e ? [o[1], e[0]] : null; }
  if (k === 'apparence' || k === 'caractere') { const o = find(c, new RegExp(`<section id="(?:\\w+-)?${k}">\\s*<h2>[^<]*</h2>\\s*`)), e = o && find(c, /\s*<\/section>/, o[1]); return e ? [o[1], e[0]] : null; }
  if (k === 'credit') { const f = find(c, /<\/figure>/); if (!f) return null; const m = /^\s*<p class="credit">[\s\S]*?<\/p>/.exec(c.slice(f[1])); return [f[1], f[1] + (m ? m[0].length : 0)]; }
  return { epithet: () => find(c, /<p class="epithet[^>]*>[\s\S]*?<\/p>/), music: () => find(c, /<(a|span) class="music-link[^>]*>[\s\S]*?<\/\1>/),
    race: () => fact('Race'), naissance: () => fact('Âge'), origine: () => fact('Origine'), metier: () => fact('Métier|Fonction'),
    portrait: () => find(c, /<figure class="portrait[^>]*>[\s\S]*?<\/figure>/), vitals: () => find(c, /<ul class="vitals">[\s\S]*?<\/ul>/), stats: () => find(c, /<dl class="stats">[\s\S]*?<\/dl>/) }[k]?.() || null; };
const KEYS = Object.keys(NOMS);

const rowOf = (L, e, raw) => { const st = e.querySelector('strong, dt'), svg = e.querySelector('svg'), o = {};
  if (L.kind === 'rumeur') o.d = text(e);
  else if (L.kind === 'tag') { o.v = text(e.querySelector('.tag')); if (L.cols.some(x => x[0] === 'n')) o.n = text(e.querySelector('.mod-name')).replace(/\.$/, ''); o.d = L.cols.some(x => x[0] === 'n') ? sansPetit(e) : sansPetit(e, '.tag'); if (L.ic) o.ic = svg ? SIGS[sig(svg)] || 'autrement' : ''; }
  else { o.n = sansPetit(st || e); const d = text(e.querySelector('small')), v = text(e.querySelector('dd')); if (L.cols.some(x => x[0] === 'd')) o.d = d; if (L.cols.some(x => x[0] === 'v')) o.v = L.kind === 'inv' ? (v || d).replace(/^[×x]\s*/i, '') : v;
    if (L.ic) o.ic = e.querySelector('.heart') ? 'coeur' : e.querySelector('.die') ? 'de' : svg ? SIGS[sig(svg)] || 'autrement' : ''; }
  o._raw = raw; o._o = JSON.stringify(pub(o)); return o; };
const pub = r => Object.fromEntries(Object.keys(r).filter(k => k[0] !== '_').sort().map(k => [k, r[k]]));   // sans les repères internes
const ageDe = (y, m, d) => { const n = new Date(); return n.getFullYear() - y - (n.getMonth() + 1 < m || n.getMonth() + 1 === m && n.getDate() < Math.min(d || 1, new Date(n.getFullYear(), m, 0).getDate()) ? 1 : 0); };

const read = (c, k) => { const s = span(c, k); if (!s) return undefined; const raw = c.slice(...s), F = frag(raw), e = F.firstElementChild;
  if (LISTS[k]) { const re = LISTS[k].kind === 'stat' || LISTS[k].kind === 'inv' ? /<div class="stat">[\s\S]*?<\/div>|<li>[\s\S]*?<\/li>/g : /<li>[\s\S]*?<\/li>/g;
    return [...raw.matchAll(re)].map(m => rowOf(LISTS[k], frag(m[0]).firstElementChild, m[0])); }
  if (k === 'epithet') return e.classList.contains('todo') ? '' : text(e).replace(/^«\s*|\s*»$/g, '');
  if (k === 'music') return e.getAttribute('href') || '';
  if (k === 'apparence' || k === 'caractere') return [...F.children].filter(x => !x.classList.contains('todo')).map(x => text(x, '\n')).filter(Boolean).join('\n\n');
  if (k === 'naissance') { const b = /^(\d+)-(\d+)-(\d*)$/.exec(e.querySelector('.age')?.dataset.born || ''); if (b) return { j: +b[3] ? String(+b[3]) : '', m: String(+b[2]), a: String(ageDe(+b[1], +b[2], +b[3])) };
    const t = text(e.querySelector('small')), l = /(\d+)(?:er|re|e) lune (astrale|ombrale)/.exec(t), j = /(\d+)(?:er|e) soleil/.exec(t); return { j: j ? j[1] : '', m: l ? String(l[1] * 2 - (l[2] === 'astrale' ? 1 : 0)) : '', a: sansPetit(e).replace(/^(\d+) ans?$/, '$1') }; }
  if (k === 'race' || k === 'origine' || k === 'metier') return e.classList.contains('todo') ? '' : text(e, '\n');
  if (k === 'portrait') return e.querySelector('img')?.getAttribute('src') || '';
  if (k === 'credit') { const a = F.querySelector('a'); return { n: a ? text(a) : text(F.querySelector('.credit')).replace(/^Illustration (by|de|par)\s*/i, ''), u: a?.getAttribute('href') || '' }; }
  if (k === 'vitals') return Object.fromEntries(Object.entries(VITALS).map(([v, l]) => [v, text($$('li', F).find(x => text(x.querySelector('span')) === l)?.querySelector('b'))]));
  if (k === 'stats') return STATS.map(l => { const d = $$('.stat', F).find(x => text(x.querySelector('dt')) === l)?.querySelector('dd'); return { v: d ? sansPetit(d) : '', p: text(d?.querySelector('small')) }; });
  if (k === 'gallery') return $$('img', F).map(i => { const u = i.getAttribute('src'); return { u, alt: i.getAttribute('alt') || '', prive: i.closest('a')?.dataset.iloh === 'non' || NO_ILOH.includes(u) }; });
};
const readAll = c => { const o = {}; for (const k of KEYS) { const v = read(c, k); if (v === undefined) throw new Error('structure'); o[k] = v; } return o; };

const moins = v => str(v).trim().replace(/^-\s*/, '−');
const iconHtml = (r, cls) => { const k = r.ic; if (!k) return '';
  if (k === 'autrement') return /<svg[\s\S]*?<\/svg>/.exec(r._raw || '')?.[0] || '';
  if (cls === 'monk') { if (k === 'coeur') return '<span class="heart" aria-hidden="true">♥</span>'; if (k === 'de') return '<span class="die" aria-hidden="true">⚄</span>'; if (k === 'brise' || k === 'eclair') cls = 'broken'; }
  if (k === 'de') return ''; const h = SVG[k]; if (!h) return '';
  return h.replace(/^<svg(?: class="[^"]*")?/, `<svg class="${cls}"${cls === 'wicon' && !/^<svg[^>]* fill=/.test(h) ? ' fill="currentColor"' : ''}`); };
const nomHtml = r => { const n = str(r.n).trim(), m = /^(.*?)\s*†$/.exec(n); if (!m) return esc(n);
  return `${esc(m[1])} ${/<span class="dead"[\s\S]*?<\/span><\/span>/.exec(r._raw || '')?.[0] || '<span class="dead" title="Décès">†<span class="sr">décès</span></span>'}`; };
const plein = (L, r) => L.cols.some(([c]) => str(r[c]).trim());
const icCls = L => L.kind === 'stat' || L.kind === 'tag' ? 'wicon' : 'monk';
const rowHtml = (k, r) => { const L = LISTS[k]; if (r._raw && r._o === JSON.stringify(pub(r))) return r._raw; const d = esc(str(r.d).trim()), i = iconHtml(r, icCls(L));
  if (L.kind === 'rumeur') return `<li>${d}</li>`;
  if (L.kind === 'tag') { const n = str(r.n).trim().replace(/\.$/, ''); return `<li><span class="tag ${k === 'bonus' ? 'plus' : 'minus'}-tag">${esc(moins(r.v))}</span><span>${i}${n ? `<b class="mod-name">${esc(n)}.</b> ` : ''}${d}</span></li>`; }
  if (L.kind === 'inv') return `<div class="stat"><dt>${esc(str(r.n).trim())}</dt><dd>× ${esc(str(r.v).trim().replace(/^[×x]\s*/i, '') || '1')}</dd></div>`;
  if (L.kind === 'stat') return `<div class="stat"><dt>${i}${esc(str(r.n).trim())}${d ? `<small>${d}</small>` : ''}</dt><dd>${esc(moins(r.v)) || '—'}</dd></div>`;
  return `<li><strong>${i ? i + ' ' : ''}${nomHtml(r)}</strong>${d ? `<small>${d}</small>` : ''}</li>`; };
const paras = v => str(v).trim().split(/\n\s*\n/).filter(x => x.trim()).map(p => `<p>${esc(p.trim()).replace(/\s*\n\s*/g, '<br>')}</p>`).join('\n    ');
const lune = m => `${Math.ceil(m / 2)}<sup>${m < 3 ? 're' : 'e'}</sup> lune ${m % 2 ? 'astrale' : 'ombrale'}`;
const url = v => { try { const u = new URL(str(v).trim()); return /^https?:$/.test(u.protocol) ? u : null; } catch { return null; } };

const write = (c, k, v, nom) => { const s = span(c, k); if (!s) throw new Error('structure'); const old = c.slice(...s), de = /^[AEIOUYÉÈ]/.test(nom) ? `d'${nom}` : `de ${nom}`;
  const dd = (x, br) => str(x).trim() ? `<dd>${br ? str(x).trim().split(/\s*\n\s*/).map(esc).join('<br>') : esc(str(x).trim())}</dd>` : '<dd class="todo">À compléter</dd>';
  const make = {
    epithet: () => { const t = str(v).trim().replace(/^[«"“]\s*|\s*[»"”]$/g, ''); return t ? `<p class="epithet">« ${esc(t).replace(/\s*\n\s*/g, '<br>')} »</p>` : `<p class="epithet todo">Une phrase d'accroche ou une citation ${de} viendra ici.</p>`; },
    music: () => { const u = url(v); return u ? `<a class="music-link" href="${esc(u.href)}" target="_blank" rel="noopener">Écouter${/(^|\.)(youtube\.com|youtu\.be)$/.test(u.hostname) ? ' sur YouTube' : ''}</a>` : '<span class="music-link todo">Lien à venir</span>'; },
    race: () => dd(v), origine: () => dd(v), metier: () => dd(v, true),
    naissance: () => { const j = +v.j || 0, m = +v.m || 0, a = str(v.a).trim(), n = /^\d{1,4}(\s*ans?)?$/i.test(a) ? parseInt(a, 10) : null; if (!a && !m) return '<dd class="todo">À compléter</dd>';
      const ne = /\bNée\b/.test(old) ? 'Née' : 'Né', p = m && /\(Lune /.test(old) ? ` (Lune ${LUNES[m - 1]})` : '', ans = n === null ? esc(a) : `${n} an${n > 1 ? 's' : ''}`;
      const y = n !== null && n < 1900 && m ? new Date().getFullYear() - n - (ageDe(new Date().getFullYear() - n, m, j) < n ? 1 : 0) : null, pad = (x, l = 2) => String(x).padStart(l, '0');
      const age = y !== null ? `<span class="age" data-born="${pad(y, 4)}-${pad(m)}-${j ? pad(j) : ''}">${n}</span> an${n > 1 ? 's' : ''}` : ans || '<span class="todo">À compléter</span>';
      return `<dd>${age}${m ? `<small>${ne} ${j ? `le ${j}<sup>${j === 1 ? 'er' : 'e'}</sup> soleil de` : 'pendant'} la ${lune(m)}${p}</small>` : ''}</dd>`; },
    apparence: () => paras(v) || '<p class="todo">À compléter.</p>', caractere: () => paras(v) || '<p class="todo">À compléter.</p>',
    portrait: () => v ? `<figure class="portrait bare">\n        <img src="${esc(v)}" alt="Portrait ${esc(de)}">\n      </figure>`
      : `<figure class="portrait">\n        <div class="portrait-empty">\n          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v14H4z M4 15l4-4 4 4 3-3 5 5" fill="none" stroke="currentColor" stroke-width="1.3"/><circle cx="15.5" cy="8.5" r="1.5" fill="currentColor"/></svg>\n          <span>Capture d'écran ${esc(de)}</span>\n        </div>\n      </figure>`,
    credit: () => { const n = esc(str(v.n).trim()), u = url(v.u); return n ? `\n      <p class="credit"><em>Illustration by ${u ? `<a href="${esc(u.href)}" target="_blank" rel="noopener">${n}</a>` : n}</em></p>` : ''; },
    vitals: () => `<ul class="vitals">\n${Object.entries(VITALS).map(([x, l]) => `      <li><span>${l}</span>${str(v[x]).trim() ? `<b>${esc(str(v[x]).trim())}</b>` : '<b class="todo">—</b>'}</li>\n`).join('')}    </ul>`,
    stats: () => { let i = 0; return old.replace(/<dd[^>]*>[\s\S]*?<\/dd>/g, () => { const x = v[i++] || {}, p = str(x.p).trim(); return str(x.v).trim() ? `<dd>${esc(moins(x.v))}${p ? `<small>${esc(p)}</small>` : ''}</dd>` : '<dd class="todo">—</dd>'; }); },
    gallery: () => { const h = v.map(g => `<a href="${esc(g.u)}"${g.prive ? ' data-iloh="non"' : ''}><img src="${esc(g.u)}" alt="${esc(str(g.alt).trim())}" loading="lazy"></a>`); while (h.length < 3) h.push('<div class="shot-empty">Image à venir</div>'); return h.map(x => '\n      ' + x).join(''); },
  };
  let out;
  if (LISTS[k]) { const L = LISTS[k], rows = v.filter(r => plein(L, r)).map(r => rowHtml(k, r));
    out = !rows.length ? TODO_LI : L.kind === 'stat' || L.kind === 'inv' ? `<dl class="stats rows">\n        ${rows.join('\n        ')}\n      </dl>`
      : L.kind === 'tag' ? `<ul class="tagged">\n          ${rows.join('\n          ')}\n        </ul>` : `<ul class="people${k === 'compagnons' ? ' companions' : k === 'rumeurs' ? ' rumors' : ''}">${rows.join('\n          ')}</ul>`; }
  else out = make[k]();
  return c.slice(0, s[0]) + out + c.slice(s[1]); };
// Ce que l'on compare pour savoir si une rubrique a changé.
const plain = (k, v) => LISTS[k] ? v.filter(r => plein(LISTS[k], r)).map(pub) : v;
const apply = (src, id, changes) => { const [a, b] = ficheSpan(src, id); let c = src.slice(a, b); const nom = text(frag(/<h1>([\s\S]*?)(?:<span|<\/h1>)/.exec(c)[1]));
  for (const [k, v] of Object.entries(changes)) c = write(c, k, v, nom);
  return src.slice(0, a) + c + src.slice(b); };

// ==================== Enregistrement dans le dépôt du site (GitHub) ====================
// La clé est créée par Nono, limitée à ce seul dépôt, et gardée seulement dans le navigateur de l'appareil. Jamais dans le dépôt.
const REPO = 'https://api.github.com/repos/Nonomisu/fiches-rp', KEY = 'fiches-rp-cle';
const AUTEUR = { name: 'Nono', email: '328089643+Nonomisu@users.noreply.github.com' };   // adresse masquée de GitHub : jamais la vraie
const cle = { get: () => { try { return localStorage.getItem(KEY) || ''; } catch { return ''; } }, set: v => { try { v ? localStorage.setItem(KEY, v) : localStorage.removeItem(KEY); } catch {} } };
class Err extends Error { constructor(m, s) { super(m); this.status = s; } }
const api = async (path, body, method, key = cle.get()) => { let r;
  try { r = await fetch(REPO + path, { method: method || (body ? 'POST' : 'GET'), cache: 'no-store', headers: { Accept: 'application/vnd.github+json', Authorization: 'Bearer ' + key, ...(body ? { 'Content-Type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined }); }
  catch { throw new Err('Pas de connexion. Rien n\'est perdu : réessaie dans un instant.', 0); }
  if (r.ok) return r.json();
  throw new Err(r.status === 401 ? "La clé n'est plus valable (expirée ou supprimée). Il faut en créer une nouvelle." : r.status === 403 || r.status === 404 ? "La clé n'a pas le droit de modifier ce site. Vérifie le dépôt « fiches-rp » et l'autorisation « Contents : Read and write »." : `GitHub n'a pas accepté l'envoi (erreur ${r.status}). Réessaie dans un instant.`, r.status); };
const b64 = s => { const u = new TextEncoder().encode(s); let o = ''; for (let i = 0; i < u.length; i += 8192) o += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(o); };
const unb64 = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g, '')), c => c.charCodeAt(0)));
const latest = async () => { const head = (await api('/git/ref/heads/main')).object.sha, tree = (await api('/git/commits/' + head)).tree.sha, files = (await api('/git/trees/' + tree)).tree, f = files.find(x => x.path === 'index.html');
  if (!f) throw new Error('structure'); return { head, tree, src: unb64((await api('/git/blobs/' + f.sha)).content) }; };
const build = () => new Date().toISOString().replace(/\D/g, '').slice(0, 14);
const refsOf = src => new Set([...src.matchAll(/(?:src|href)="([\w./-]+\.(?:jpe?g|png|webp))"/g)].map(m => m[1]));
// Tout part en une seule fois : textes et images, ou rien. Si le site a changé entre-temps, on repart de sa dernière version.
const publish = async (id, changes, pics, nom, check) => {
  const blobs = {}; for (const [p, d] of Object.entries(pics)) blobs[p] = (await api('/git/blobs', { content: d.split(',')[1], encoding: 'base64' })).sha;
  for (let n = 0; ; n++) { const L = await latest(); check(L.src);
    const b = build(), src = apply(L.src, id, changes).replace(/(<meta name="build" content=")[^"]*/, (_, x) => x + b), now = refsOf(src);
    const drop = [...refsOf(L.src)].filter(p => !now.has(p) && /^(galerie\/|[\w-]+-portrait)/.test(p));
    const blob = (await api('/git/blobs', { content: b64(src), encoding: 'base64' })).sha, e = (path, sha) => ({ path, mode: '100644', type: 'blob', sha });
    const tree = (await api('/git/trees', { base_tree: L.tree, tree: [e('index.html', blob), ...Object.entries(blobs).map(x => e(...x)), ...drop.map(p => e(p, null))] })).sha;
    const commit = (await api('/git/commits', { message: `${nom} : ${Object.keys(changes).map(k => NOMS[k]).join(', ')} (modifié sur le site)`, tree, parents: [L.head], author: AUTEUR, committer: AUTEUR })).sha;
    try { await api('/git/refs/heads/main', { sha: commit, force: false }, 'PATCH'); return { src, build: b }; } catch (x) { if (![409, 422].includes(x.status) || n > 2) throw x; } } };
const reduire = (file, side, max) => new Promise((ok, ko) => { const u = URL.createObjectURL(file), im = new Image();
  im.onload = () => { URL.revokeObjectURL(u); let s = side, q = .85, out = '';
    for (let i = 0; i < 8; i++) { const k = Math.min(1, s / Math.max(im.width, im.height)), cv = document.createElement('canvas'); cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k); cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height);
      out = cv.toDataURL('image/jpeg', q); if (out.length < max) break; s *= .85; q = Math.max(.6, q - .06); } ok(out); };
  im.onerror = () => { URL.revokeObjectURL(u); ko(new Error('image')); }; im.src = u; });

// ==================== Formulaire ====================
const box = document.createElement('div'); box.id = 'editeur'; box.hidden = true; $('footer').before(box);
let id = null, nom = '', base = null, F = null, pics = {}, open = new Set(), busy = false, arme = '';
const ficheEl = i => $(`.fiche[data-char="${i}"]`);
const BR = i => 'fiches-rp-brouillon-' + i;
const changes = () => Object.fromEntries(KEYS.filter(k => !same(plain(k, F[k]), plain(k, base[k]))).map(k => [k, F[k]]));
const recentes = {};   // images tout juste publiées, pas encore servies par le site : affichées depuis l'appareil
const nouvelle = u => Object.hasOwn(pics, u);
let timer;
const garder = () => { clearTimeout(timer); if (!F) return; const ch = changes(); if (ch.gallery) ch.gallery = ch.gallery.filter(g => !nouvelle(g.u)); if (nouvelle(ch.portrait)) delete ch.portrait;
  try { Object.keys(ch).length ? localStorage.setItem(BR(id), JSON.stringify({ ch, base: Object.fromEntries(Object.keys(ch).map(k => [k, plain(k, base[k])])) })) : localStorage.removeItem(BR(id)); } catch {} };
const dire = (t, err) => { const s = $('.ed-dit', box); if (s) { s.textContent = t; s.classList.toggle('err', !!err); } };
const etat = () => { const n = Object.keys(changes()).length, p = $('[data-ed-pub]', box); if (p) p.disabled = busy || !n; if (!busy) dire(n ? `${n} rubrique${n > 1 ? 's' : ''} à publier.` : 'Aucune modification.'); desarmer(); };
const desarmer = () => { arme = ''; const b = $('[data-ed-annuler]', box); if (b) { b.textContent = 'Tout annuler'; b.hidden = !F || !Object.keys(changes()).length; } };
const touche = () => { etat(); clearTimeout(timer); timer = setTimeout(garder, 400); };

const connecter = (msg = '') => { const lien = 'https://github.com/settings/personal-access-tokens/new?name=' + encodeURIComponent('Fiches RP') + '&description=' + encodeURIComponent('Modifier mes fiches depuis le site') + '&target_name=Nonomisu&expires_in=365&contents=write';
  box.className = 'ed'; box.innerHTML = `<h1>Modifier mes fiches</h1><p>Réservé à Nono. À faire une seule fois par appareil : GitHub te donne une clé, qui permet à cet appareil d'enregistrer sur le site.</p>
    <ol class="ed-pas"><li><a href="${esc(lien)}" target="_blank" rel="noopener">Ouvre la page de création de la clé</a> et connecte-toi à GitHub. Le nom, la durée d'un an et l'autorisation « Contents » sont déjà remplis.</li>
    <li>Dans « Repository access », choisis « Only select repositories », puis « fiches-rp ».</li><li>Appuie sur « Generate token » en bas, puis copie la clé affichée. Elle commence par « github_pat_ ».</li><li>Colle-la ici :</li></ol>
    <label class="ed-f"><span>Clé</span><input type="password" id="ed-cle" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="github_pat_…"></label>
    <p class="ed-note">La clé reste sur cet appareil. Elle ne donne accès qu'aux fiches, et tu peux la supprimer à tout moment dans GitHub.</p>
    <div class="ed-bar"><p class="ed-dit${msg ? ' err' : ''}" role="status">${esc(msg)}</p><button type="button" data-ed-fermer>Fermer</button><button type="button" class="ed-go" data-ed-connexion>Connecter cet appareil</button></div>`; };
const essayer = async () => { const k = $('#ed-cle').value.trim(); if (busy) return;
  if (!/^github_pat_\w{20,}$/.test(k)) return dire(/^gh[a-z]_/.test(k) ? "Cette clé ouvre trop de choses : il faut une clé « fine-grained », celle de l'étape 1." : 'La clé doit commencer par « github_pat_ ». Copie-la en entier.', true);
  busy = true; dire('Vérification…');
  try { await api('/git/blobs', { content: 'essai', encoding: 'utf-8' }, 'POST', k); cle.set(k); barre(); busy = false; await editer(id); } catch (e) { busy = false; dire(e.message, true); } };

const champ = (k, l, ph = '', extra = '') => `<label class="ed-f"><span>${l}</span><input type="text" id="ed-${k}" data-ed="${k}" value="${esc(F[k])}" placeholder="${esc(ph)}" ${extra}></label>`;
const zone = (k, l, rows, ph = '') => `<label class="ed-f"><span>${l}</span><textarea id="ed-${k}" data-ed="${k}" rows="${rows}" placeholder="${esc(ph)}">${esc(F[k])}</textarea></label>`;
const sous = (k, c, l, v, ph = '', extra = '') => `<label class="ed-f"><span>${l}</span><input type="text" data-ed-o="${k}" data-ed-c="${c}" value="${esc(v)}" placeholder="${esc(ph)}" ${extra}></label>`;
const outils = (k, i) => `<span class="ed-outils"><button type="button" data-ed-haut="${k}" data-ed-i="${i}" aria-label="Monter"${i ? '' : ' disabled'}>↑</button><button type="button" data-ed-ote="${k}" data-ed-i="${i}" aria-label="Retirer">×</button></span>`;
const titre = k => k === 'bonus' ? text($('h3.plus', ficheEl(id))) || LISTS[k].t : LISTS[k].t;
const liste = k => { const L = LISTS[k]; return `<fieldset class="ed-liste" data-ed-liste="${k}"><legend>${titre(k)}</legend>${F[k].map((r, i) => `<div class="ed-ligne">
  ${L.ic ? `<button type="button" class="ed-ic" data-ed-ic="${k}" data-ed-i="${i}" aria-label="Choisir l'icône">${iconHtml(r, icCls(L)) || '<span aria-hidden="true">+</span>'}</button>` : ''}
  <div class="ed-cols">${L.cols.map(([c, l, ph]) => `<label class="ed-f${c === 'v' ? ' court' : ''}"><span>${l}</span>${c === 'd' && (L.kind === 'tag' || L.kind === 'rumeur') ? `<textarea rows="2" data-ed-l="${k}" data-ed-i="${i}" data-ed-c="${c}" placeholder="${esc(ph)}">${esc(r[c])}</textarea>` : `<input type="text" data-ed-l="${k}" data-ed-i="${i}" data-ed-c="${c}" value="${esc(r[c])}" placeholder="${esc(ph)}">`}</label>`).join('')}</div>${outils(k, i)}</div>`).join('')}
  <button type="button" class="ed-plus" data-ed-plus="${k}">+ Ajouter ${L.add}</button></fieldset>`; };
const image = (u, alt = '') => `<img src="${esc(pics[u] || recentes[u] || u)}" alt="${esc(alt)}">`;
const part = (k, t, html) => `<details class="sheet" data-ed-pli="${k}"${open.has(k) ? ' open' : ''}><summary><span class="summary-title">${t}</span></summary><div class="sheet-body">${html}</div></details>`;
const galerie = () => `<div class="ed-liste" data-ed-liste="gallery">${F.gallery.map((g, i) => `<div class="ed-ligne ed-img">${image(g.u)}<div class="ed-cols"><label class="ed-f"><span>Description</span><input type="text" data-ed-l="gallery" data-ed-i="${i}" data-ed-c="alt" value="${esc(g.alt)}" placeholder="Facultatif"></label>
  ${KHURDANS.includes(id) ? `<label class="ed-coche"><input type="checkbox" data-ed-prive="${i}"${g.prive ? ' checked' : ''}> Moment de couple : ne pas reprendre dans Iloh Khurdan</label>` : ''}</div>${outils('gallery', i)}</div>`).join('')}
  <label class="ed-plus">+ Ajouter des images<input type="file" accept="image/*" multiple id="ed-galerie"></label></div>`;
const dessiner = () => { const n = F.naissance;
  box.className = 'ed'; box.innerHTML = `<h1>${esc(nom)}</h1><p class="ed-note">Le site est public : tout le monde peut lire ce que tu publies. Une rubrique vide s'affiche « À compléter ».</p>
  ${part('tete', 'Accroche', zone('epithet', "Phrase d'accroche ou citation", 2) + champ('music', 'Mood musical (lien)', 'https://www.youtube.com/…', 'inputmode="url" autocapitalize="off"'))}
  ${part('id', 'Identité', `<div class="ed-f"><span>Portrait</span><div class="ed-portrait">${F.portrait ? image(F.portrait, 'Portrait') : ''}<label class="ed-plus">${F.portrait ? 'Changer' : 'Choisir une image'}<input type="file" accept="image/*" id="ed-portrait"></label>${F.portrait ? '<button type="button" class="ed-plus" data-ed-sansportrait>Retirer</button>' : ''}</div></div>
    <div class="ed-duo">${sous('credit', 'n', "Crédit de l'image", F.credit.n, 'Facultatif')}${sous('credit', 'u', 'Lien du crédit', F.credit.u, 'https://…', 'inputmode="url" autocapitalize="off"')}</div>${champ('race', 'Race', 'Ex. : Xaela')}
    <div class="ed-trio">${sous('naissance', 'j', 'Jour', n.j, '1 à 31', 'inputmode="numeric" maxlength="2"')}<label class="ed-f"><span>Mois de naissance</span><select data-ed-o="naissance" data-ed-c="m"><option value="">Inconnu</option>${MOIS.map((m, i) => `<option value="${i + 1}"${+n.m === i + 1 ? ' selected' : ''}>${m} · ${Math.ceil((i + 1) / 2)}${i < 2 ? 're' : 'e'} lune ${i % 2 ? 'ombrale' : 'astrale'}</option>`).join('')}</select></label>${sous('naissance', 'a', 'Âge', n.a, 'Ex. : 36')}</div>
    <p class="ed-note">Avec un mois de naissance et un âge en chiffres, l'âge avance tout seul à chaque anniversaire. Âge incertain : écris par exemple « Environ 55 ans ».</p>
    ${champ('origine', 'Origine')}${zone('metier', 'Métier ou fonction (une par ligne)', 3)}`)}
  ${part('app', 'Apparence et caractère', zone('apparence', 'Apparence', 7) + zone('caractere', 'Caractère', 7) + '<p class="ed-note">Laisse une ligne vide pour commencer un nouveau paragraphe.</p>')}
  ${part('act', 'Activités', ['passions', 'lieux', 'rumeurs'].map(liste).join(''))}${part('gout', 'Goûts', ['aime', 'aimepas'].map(liste).join(''))}
  ${part('rel', 'Relations', '<p class="ed-note">Pour une personne décédée, termine son nom par †.</p>' + ['amours', 'famille', 'amities', 'pro', 'froid', 'compagnons'].map(liste).join(''))}
  ${part('jeu', 'Fiche de jeu', `<div class="ed-trio">${Object.entries(VITALS).map(([k, l]) => sous('vitals', k, l, F.vitals[k])).join('')}</div><fieldset class="ed-liste"><legend>Statistiques</legend>${STATS.map((l, i) => `<div class="ed-stat"><span>${l}</span><input type="text" data-ed-l="stats" data-ed-i="${i}" data-ed-c="v" value="${esc(F.stats[i].v)}" placeholder="+100" aria-label="${l} : valeur"><input type="text" data-ed-l="stats" data-ed-i="${i}" data-ed-c="p" value="${esc(F.stats[i].p)}" placeholder="2 pts" aria-label="${l} : points"></div>`).join('')}</fieldset>${['comp', 'armes', 'inv', 'bonus', 'malus'].map(liste).join('')}`)}
  ${part('gal', 'Galerie', galerie())}
  <p class="ed-note"><button type="button" class="ed-lien" data-ed-oublier>Retirer la clé de cet appareil</button></p>
  <div class="ed-bar"><p class="ed-dit" role="status"></p><button type="button" class="ed-lien" data-ed-annuler hidden>Tout annuler</button><button type="button" data-ed-fermer>Fermer</button><button type="button" class="ed-go" data-ed-pub>Publier</button></div>`; etat(); };
const redessiner = () => { const y = scrollY; dessiner(); scrollTo(0, y); };

const montrer = on => { box.hidden = !on; const f = id && ficheEl(id); if (f) f.hidden = on; document.documentElement.classList.toggle('en-edition', on); };
const fermer = () => { if (busy) return; garder(); montrer(false); F = base = null; box.innerHTML = ''; };
const editer = async i => { if (busy) return; if (F) fermer(); id = i; nom = $(`.cast a[data-char="${i}"]`).lastChild.textContent.trim(); pics = {}; montrer(true); scrollTo(0, 0);
  if (!cle.get()) return connecter();
  box.className = 'ed'; box.innerHTML = `<h1>${esc(nom)}</h1><p class="ed-dit" role="status">Chargement de la fiche…</p><div class="ed-bar"><button type="button" data-ed-fermer>Fermer</button></div>`;
  try { const { src } = await latest(); if (id !== i || box.hidden) return; base = readAll(src.slice(...ficheSpan(src, i))); }
  catch (e) { if (id !== i || box.hidden) return; if ([401, 403, 404].includes(e.status)) { if (e.status === 401) cle.set(''); barre(); return connecter(e.message); } return dire(e.status === undefined ? "La page a changé de forme et ne peut plus être modifiée d'ici. Rien n'a été touché : demande à Claude de regarder." : e.message, true); }
  F = structuredClone(base); open = new Set(['tete', 'id']); let suite = '';
  try { const b = JSON.parse(localStorage.getItem(BR(i)) || 'null'); if (b) { for (const k of KEYS) if (b.ch[k] !== undefined) F[k] = b.ch[k];
    const autre = Object.keys(b.ch).filter(k => !same(b.base[k], plain(k, base[k]))); suite = 'Modifications non publiées retrouvées.' + (autre.length ? ` Attention, le site a changé depuis pour : ${autre.map(k => NOMS[k]).join(', ')}. Publier remplacera ces rubriques.` : ''); } } catch { F = structuredClone(base); }
  dessiner(); if (suite) dire(suite); };

const publier = async () => { if (busy || !F) return; const ch = changes(); if (!Object.keys(ch).length) return;
  if (ch.music && !url(ch.music)) { open.add('tete'); redessiner(); return dire('Le lien du mood musical doit commencer par https://', true); }
  if (ch.naissance && (() => { const { j, m } = F.naissance; return j && (!m || !/^\d+$/.test(j) || +j < 1 || +j > new Date(2000, +m, 0).getDate()); })()) { open.add('id'); redessiner(); return dire("Le jour de naissance ne va pas avec le mois choisi.", true); }
  if (ch.credit && F.credit.u && !url(F.credit.u)) { open.add('id'); redessiner(); return dire("Le lien du crédit doit commencer par https://", true); }
  garder(); busy = true; $$('button, input, textarea, select', box).forEach(x => { x.disabled = true; }); dire('Publication en cours…');
  const garde = new Set([F.portrait, ...F.gallery.map(g => g.u)]), envoi = Object.fromEntries(Object.entries(pics).filter(([u]) => garde.has(u)));
  // Même rubrique modifiée ailleurs entre-temps (autre appareil, Claude) : on prévient avant de remplacer.
  const check = src => { const now = readAll(src.slice(...ficheSpan(src, id))), autre = Object.keys(ch).filter(k => !same(plain(k, now[k]), plain(k, base[k])) && !same(plain(k, now[k]), plain(k, F[k])));
    if (autre.length) { for (const k of autre) base[k] = now[k]; throw new Err(`Entre-temps, le site a changé pour : ${autre.map(k => NOMS[k]).join(', ')}. Appuie encore sur « Publier » pour garder ta version, ou sur « Tout annuler » pour garder celle du site.`, -1); } };
  try { const { src, build: b } = await publish(id, ch, envoi, nom, check); busy = false; try { localStorage.removeItem(BR(id)); } catch {}
    Object.assign(recentes, envoi); const [a, z] = ficheSpan(src, id), neuf = frag(src.slice(a, z)).querySelector('.fiche'), vieux = ficheEl(id);
    $$('img', neuf).forEach(m => { const u = m.getAttribute('src'); if (recentes[u]) { m.src = recentes[u]; m.closest('a')?.setAttribute('href', recentes[u]); } });   // pas encore en ligne : image de l'appareil
    vieux.replaceWith(neuf); $('meta[name="build"]').content = b; window.brancherFiche?.(neuf); F = base = null; const la = !box.hidden; if (la) montrer(false); else neuf.hidden = vieux.hidden; box.innerHTML = ''; barre(); if (la) scrollTo(0, 0);
    annonce('Publié. Le site sera à jour pour tout le monde dans une à deux minutes.'); }
  catch (e) { busy = false; if (box.hidden) { garder(); F = base = null; box.innerHTML = ''; return annonce(`${nom} : rien n'a été publié. ${e.message}`); } redessiner(); if (e.status === 401) { cle.set(''); garder(); F = base = null; barre(); return connecter(e.message + ' Tes textes sont gardés ; les nouvelles images seront à remettre.'); }
    dire(e.status === undefined ? "La page a changé de forme : rien n'a été publié. Demande à Claude de regarder." : e.message, true); } };
let annonceT; const annonce = t => { let a = $('#ed-annonce'); if (!a) { a = document.createElement('p'); a.id = 'ed-annonce'; a.setAttribute('role', 'status'); document.body.append(a); } a.textContent = t; a.hidden = false; clearTimeout(annonceT); annonceT = setTimeout(() => { a.hidden = true; }, 9000); };

// Choix de l'icône
let icBox = null, icAt = null;
const icones = (k, i) => { const L = LISTS[k], r = F[k][i], cls = icCls(L); icAt = [k, i];
  if (!icBox) { icBox = document.createElement('dialog'); icBox.id = 'ed-icones'; icBox.setAttribute('aria-label', "Choisir l'icône"); document.body.append(icBox);
    icBox.addEventListener('click', e => { const b = e.target.closest('[data-ed-pose]'); if (b) { const [k, i] = icAt; F[k][i].ic = b.dataset.edPose; icBox.close(); redessiner(); touche(); $(`[data-ed-ic="${k}"][data-ed-i="${i}"]`, box)?.focus({ preventScroll: true }); } else if (e.target === icBox || e.target.closest('[data-ed-x]')) icBox.close(); }); }
  const cell = (x, l, h) => `<button type="button" data-ed-pose="${x}" aria-pressed="${str(r.ic) === x}">${h}<span>${l}</span></button>`, fam = ICONS.map(([t, g]) => [t, t === 'Liens' && cls === 'monk' ? [...g, ['de', 'Dé']] : g]).sort((a, b) => (b[0] === L.ic) - (a[0] === L.ic));
  icBox.innerHTML = `<div class="ed-ic-tete"><h2>Icône</h2><button type="button" data-ed-x aria-label="Fermer">×</button></div><div class="ed-ic-corps">${fam.map(([t, g], n) => `<h3>${t}</h3><div class="ed-ic-grille">${n ? '' : cell('', 'Sans icône', '<b aria-hidden="true">–</b>') + (r.ic === 'autrement' ? cell('autrement', 'Actuelle', iconHtml(r, cls)) : '')}${g.map(([x, l]) => cell(x, l, iconHtml({ ic: x }, cls))).join('')}</div>`).join('')}</div>`;
  icBox.showModal(); };

box.addEventListener('input', e => { const t = e.target, d = t.dataset; if (!F) return;
  if (d.ed) F[d.ed] = t.value; else if (d.edO) F[d.edO][d.edC] = t.value; else if (d.edL) F[d.edL][+d.edI][d.edC] = t.value; else if (d.edPrive) F.gallery[+d.edPrive].prive = t.checked; else return; touche(); });
box.addEventListener('toggle', e => { const k = e.target.dataset?.edPli; if (k) e.target.open ? open.add(k) : open.delete(k); }, true);
box.addEventListener('change', async e => { const t = e.target; if (t.type !== 'file' || !F) return; const files = [...t.files], f0 = F; let rate = 0; if (!files.length) return; dire("Préparation de l'image…");
  const ajoute = async (file, u, side, max) => { const d = await reduire(file, side, max); if (F !== f0) throw new Error('fermé'); pics[u] = d; };
  const cle1 = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  for (const file of t.id === 'ed-portrait' ? files.slice(0, 1) : files) try {
    if (t.id === 'ed-portrait') { const u = `${id}-portrait-${cle1()}.jpg`; await ajoute(file, u, 1300, 600e3); F.portrait = u; F.credit = { n: '', u: '' }; }
    else { const u = `galerie/${id}-${cle1()}.jpg`; await ajoute(file, u, 1800, 900e3); F.gallery.push({ u, alt: '', prive: false }); } } catch { rate++; }
  if (F !== f0) return; redessiner(); touche(); if (rate) dire(rate > 1 ? `${rate} images n'ont pas pu être lues : essaie en JPEG ou PNG.` : "Une image n'a pas pu être lue : essaie en JPEG ou PNG.", true); });
box.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || busy) return; const d = b.dataset, i = +d.edI;
  if ('edFermer' in d) { fermer(); return scrollTo(0, 0); }
  if ('edConnexion' in d) return essayer();
  if (!F) return;
  if ('edPub' in d) return publier();
  if ('edOublier' in d) { garder(); F = base = null; cle.set(''); barre(); return connecter(); }
  if ('edAnnuler' in d) { if (!arme) { arme = '1'; b.textContent = 'Confirmer : tout annuler'; return; } F = structuredClone(base); pics = {}; garder(); return redessiner(); }
  if (d.edIc) return icones(d.edIc, i);
  if ('edSansportrait' in d) { F.portrait = ''; F.credit = { n: '', u: '' }; redessiner(); return touche(); }
  if (d.edPlus) { const L = LISTS[d.edPlus]; F[d.edPlus].push({ ...Object.fromEntries(L.cols.map(c => [c[0], ''])), ...(L.ic ? { ic: L.ic0 || '' } : {}) }); redessiner(); touche(); return $(`[data-ed-l="${d.edPlus}"][data-ed-i="${F[d.edPlus].length - 1}"]`, box)?.focus({ preventScroll: true }); }
  if (d.edOte) { F[d.edOte].splice(i, 1); redessiner(); return touche(); }
  if (d.edHaut && i) { const l = F[d.edHaut]; [l[i - 1], l[i]] = [l[i], l[i - 1]]; redessiner(); return touche(); } });
document.addEventListener('visibilitychange', () => { if (document.hidden) garder(); });
addEventListener('beforeunload', e => { if (busy || F && Object.keys(pics).length) e.preventDefault(); });
document.addEventListener('fiche', () => { if (busy) { box.hidden = true; document.documentElement.classList.remove('en-edition'); } else if (F || !box.hidden) { garder(); F = base = null; box.hidden = true; box.innerHTML = ''; document.documentElement.classList.remove('en-edition'); } });
const barre = () => document.documentElement.classList.toggle('cle-ici', !!cle.get());

window.editerFiche = editer;
window.EDITEUR = { readAll, apply, ficheSpan, span, SVG, ICONS, KEYS, plain };   // pour dev/tests
})();
