const shapes={
book:'M5 3h14v18H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2M8 3v18m4-12h4',
chart:'M3 20V10h4v10zM10 20V4h4v16zM17 20v-7h4v7z',
wallet:'M3 7l14-4v4M3 7h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM21 12h-5a2 2 0 0 0 0 4h5',
me:'M12 3a4 4 0 1 0 .01 0M4 21v-2a7 6 0 0 1 16 0v2z',
find:'M10 3a7 7 0 1 0 .01 0M15 15l6 6',
calendar:'M4 5h16v16H4zM8 3v4m8-4v4M4 10h16m-12 5h2m4 0h2',
plus:'M5 12h14M12 5v14',x:'M6 6l12 12M6 18L18 6',right:'M9 6l6 6-6 6',left:'M15 6l-6 6 6 6',down:'M7 10l5 5 5-5',
food:'M4 3v6q0 3 4 3t4-3V3M8 3v18M20 3q-5 3-5 11h5m0-11v18',
car:'M3 17V11l3-6h12l3 6v6zM3 11h18M6 17v3m12-3v3M7 14h1m8 0h1',
bag:'M5 7h14l2 14H3zM9 10V6a3 3 0 0 1 6 0v4',
home:'M2 11l10-8 10 8M5 9v12h5v-7h4v7h5V9',
fun:'M8 7h8q4 0 5 10t-6-1H9q-7 9-6 1T8 7M6 12h5m-2.5-2.5v5M15 12h.5m2.5-2h.5',
bus:'M4 5q0-2 8-2t8 2v13H4zM4 12h16M7 18v3m10-3v3M7 15h1m8 0h1',
health:'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z',
gift:'M4 12h16v9H4zM3 8h18v4H3zM12 8v13M12 8Q3 9 6 4t6 4q3-9 6-4t-6 4',
phone:'M7 3h10a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1M11 18h2',
cup:'M4 9h13v6a6 5 0 0 1-6 5h-1a6 5 0 0 1-6-5zM17 10q7-1 3 5l-3 1M7 3l1 3m4-3 1 3',
more:'M12 3A9 9 0 1 0 12.01 3M7 12h.5m4.25 0h.5m4.25 0h.5',
coin:'M12 2a10 10 0 1 0 .01 0M8 7l4 5 4-5m-8 5h8m-8 3h8m-4-3v6',
work:'M3 7h18v13H3zM9 7V4h6v3M3 11q9 4 18 0m-9 1v3',
up:'M4 16l6-6 4 4 7-8M15 6h6v6',sell:'M4 8l6 6 4-4 7 8m-6 0h6v-6',
save:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',open:'M12 15V3m-5 5 5-5 5 5M4 15v5h16v-5',
info:'M12 3a9 9 0 1 0 .01 0M12 11v5m0-9v.5',edit:'M4 20l5-1L21 7l-4-4L5 15zM14 6l4 4',
trash:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
shield:'M12 3l8 3v6q0 6-8 10-8-4-8-10V6zM8 12l3 3 5-6'
};
function icon(name,size=22){return '<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+(shapes[name]||shapes.more)+'"/></svg>'}
const shark=`<svg viewBox="0 0 164 118" aria-hidden="true" class="shark">
<g fill="#fff" opacity=".79"><circle cx="26" cy="31" r="4"/><circle cx="37" cy="17" r="2.5"/><circle cx="139" cy="34" r="3.5"/><path d="M16 55h12m-6-6v12M114 18h12m-6-6v12" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g>
<ellipse cx="82" cy="100" rx="61" ry="7" fill="#e4ad31" opacity=".42"/>
<g stroke="#192f44" stroke-linecap="round" stroke-linejoin="round" stroke-width="3">
<path fill="#80cdf8" d="M26 80Q12 48 68 37Q76 23 91 13Q97 10 96 18L93 37Q116 42 126 62Q139 65 144 50Q153 58 146 72Q152 80 147 91Q136 81 123 83Q97 104 49 94Q31 91 26 80Z"/>
<path fill="#fffcf2" stroke="none" d="M25 72Q67 56 100 92Q61 99 37 87Q27 83 25 72"/>
<path fill="#192f44" d="M38 73Q51 79 65 69Q53 95 38 73Z"/>
<path fill="white" stroke="none" d="M45 75l5 5 4-5 4 2 3-5"/>
<circle cx="51" cy="56" r="4.7" fill="#192f44"/><circle cx="50" cy="54" r="1.8" fill="white" stroke="none"/>
<ellipse cx="62" cy="64" rx="6" ry="3" fill="#ff9792" stroke="none"/>
<path d="M92 54l-3 8m11-6-3 8M73 80q3 11 18 18 6 3 5-4l-4-14" fill="#80cdf8"/>
</g></svg>`;
