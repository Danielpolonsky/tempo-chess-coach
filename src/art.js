const icons={
 review:'M3 20V4h18v16z M3 9h18M3 15h18M9 4v16M15 4v16',
 games:'M3 5v15M7 5v15M11 5v15M15 5l5 14M3 8h4M3 17h4',
 profile:'M12 13a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9zM4 21a8 6 0 0 1 16 0',
 upload:'M12 16V3m-5 5 5-5 5 5M4 14v5q0 2 2 2h12q2 0 2-2v-5',
 download:'M12 3v13m-5-5 5 5 5-5M4 15v4q0 2 2 2h12q2 0 2-2v-4',
 down:'m6 9 6 6 6-6',prev:'m15 5-7 7 7 7',next:'m9 5 7 7-7 7',first:'M6 5v14m12-14-7 7 7 7',last:'M18 5v14M6 5l7 7-7 7',
 play:'M7 4v16l13-8z',pause:'M8 5v14M16 5v14',
 flip:'M4 10a8 8 0 0 1 14-3l2 2M20 4v5h-5M20 14a8 8 0 0 1-14 3l-2-2M4 20v-5h5',
 retry:'M3 4v6h6M3 10a9 9 0 1 1 1 7',
 coach:'M5 4h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-5 3v-3a2 2 0 0 1-1-2V6a2 2 0 0 1 2-2ZM8 9h8M8 13h5',
 list:'M9 6h12M9 12h12M9 18h12M3 6h1M3 12h1M3 18h1',
 report:'M3 3v18h18M8 16v-5m5 5V5m5 11V8',
 close:'M5 5l14 14M19 5 5 19', info:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 11v5M12 7.5v.3',
 settings:'M3 7h3m4 0h11M3 17h11m4 0h3M6 4h4v6H6zM14 14h4v6h-4z',
 chart:'M3 17l5-6 4 3 8-9M3 21h18',book:'M12 6Q6 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 line:'M5 5v11q0 3 3 3h9M5 11q12 0 12-6 M20 5a3 3 0 1 0-6 0 3 3 0 1 0 6 0M20 19a3 3 0 1 0-6 0 3 3 0 1 0 6 0',
 search:'M18 10.5A7.5 7.5 0 1 1 3 10.5a7.5 7.5 0 1 1 15 0ZM16 16l5 5',
 check:'m5 12 4 4 10-10',target:'M20 12a8 8 0 1 1-8-8m4.5 8A4.5 4.5 0 1 1 12 7.5M12 12l7-7m-2 2V4l3-2v3h3l-3 2z',
 bulb:'M9 18c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9zM10 21h4',
 save:'M5 4h14v17l-7-4-7 4z',
 eye:'M2 12q10-16 20 0-10 16-20 0ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 bolt:'M13 2 4 14h7l-1 8 10-13h-8z'
};
const ic=(k,size=18)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[k]}"/></svg>`;
const logo=`<svg viewBox="0 0 42 46" width="37" height="40" aria-hidden="true"><path fill="#116b55" d="M3 24 13 9l-2-7 9 4C32 4 41 13 39 27l-2 9H12c0-8 12-11 11-19l-12 9-2 5-6-3zM10 39h28l2 5H8z"/><path d="m12 15 5-3-2 4zM23 9q12 5 7 22Q40 14 23 9" fill="#fff"/></svg>`;
function pieceArt(a){
 let fill=a>0?'#fffef8':'#20292b',ink='#172123',hi=a>0?'#252d30':'#e8efea',shade=a>0?'#d3ddd9':'#121b1e';
 let parts={
 1:`<path d="M17 22a9 9 0 1 1 14 0c7 3 9 10 7 15l3 5H7l3-5c-2-5 0-12 7-15Z"/><path d="M11 36h26" stroke="${hi}" stroke-width="1.6"/><path d="M18 16q0-5 5-6" fill="none" stroke="${a>0?'#fff':'#687575'}"/>`,
 2:`<path d="M9 42c0-6 4-10 10-14l5-8-10 5-3 5-7-3 2-7 10-11-1-6 9 4C33 5 43 15 41 33l-1 9z"/><path fill="${shade}" stroke="none" d="M26 9q12 8 7 28h6Q44 14 26 9"/><path d="M15 16l5-3-2 4zM9 24l-2 1" fill="${hi}" stroke="${hi}" stroke-width="1.4"/><path d="M26 9q12 8 7 28M12 37h27" stroke="${hi}" fill="none" stroke-width="1.7"/>`,
 3:`<circle cx="24" cy="6" r="3"/><path d="M15 31C5 20 18 13 24 9c6 4 19 11 9 22l2 4H13z"/><path d="M24 16v9m-4-5h8M15 30h18" stroke="${hi}" fill="none" stroke-width="1.9"/><path d="M4 41c6-5 14 0 20-6 6 6 14 1 20 6l-2 3c-7-3-12 2-18-2-6 4-11-1-18 2z"/>`,
 4:`<path d="M7 6h8v5h5V6h8v5h5V6h8v10l-6 5v13l5 4v5H8v-5l5-4V21l-6-5z"/><path stroke="${hi}" stroke-width="1.7" fill="none" d="M9 16h30m-25 5h20M14 34h20M10 38h28"/>`,
 5:`<path d="M5 15l9 8-1-13 7 12 4-15 4 15 7-12-1 13 9-8-7 16q-1 4 2 7l1 4q-15 3-30 0l1-4q3-3 2-7Z"/><path d="M12 30q12-4 24 0m-23 4q11-4 22 0m-24 4q13-3 26 0" stroke="${hi}" stroke-width="1.55" fill="none"/>${[[5,14],[13,9],[24,6],[35,9],[43,14]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.65"/>`).join('')}`,
 6:`<path d="M24 3v10m-5-6h10" stroke-width="3"/><path d="M24 27C12 12 24 11 24 11s12 1 0 16Z"/><path d="M11 33C-4 13 15 10 24 25c9-15 28-12 13 8l1 8q-14 5-28 0z"/><path d="M11 32q13-5 26 0M11 37q13-5 26 0M24 25v4" stroke="${hi}" stroke-width="1.8" fill="none"/>`
 };
 return `<svg viewBox="0 0 48 48" class="piece" fill="${fill}" stroke="${ink}" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${parts[abs(a)]}</svg>`
}
const art=Object.fromEntries([1,-1,2,-2,3,-3,4,-4,5,-5,6,-6].map(a=>[a,pieceArt(a)]));
