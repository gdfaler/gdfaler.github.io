'use strict';
function icon(name,size=20) {
 const paths={
 github:'<path fill="currentColor" stroke="none" d="M12 .75a11.5 11.5 0 0 0-3.64 22.41c.57.11.78-.25.78-.55v-2.15c-3.19.7-3.86-1.36-3.86-1.36-.52-1.32-1.27-1.67-1.27-1.67-1.04-.71.08-.7.08-.7 1.16.08 1.77 1.18 1.77 1.18 1.02 1.76 2.69 1.25 3.35.96.1-.74.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.12-3.05 0 0 .97-.31 3.16 1.18A11 11 0 0 1 12 6.27c.98 0 1.96.13 2.88.39 2.2-1.49 3.16-1.18 3.16-1.18.63 1.59.24 2.76.12 3.05.74.81 1.18 1.83 1.18 3.09 0 4.42-2.69 5.38-5.26 5.67.42.36.78 1.06.78 2.14v3.18c0 .31.21.67.79.55A11.5 11.5 0 0 0 12 .75Z"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="1.7"/><rect x="14" y="3" width="7" height="7" rx="1.7"/><rect x="3" y="14" width="7" height="7" rx="1.7"/><rect x="14" y="14" width="7" height="7" rx="1.7"/>',
 hand:'<path d="M8 12V5a1.6 1.6 0 0 1 3.2 0v6-2a1.6 1.6 0 0 1 3.2 0v2.4-1.2a1.6 1.6 0 0 1 3.2 0V13v-1.2a1.6 1.6 0 0 1 3.2 0v3.7c0 4.3-2.1 6.5-6.2 6.5H13c-2.5 0-4.1-1-5.6-2.8l-4.5-5.7c-1.1-1.4.8-3.3 2.3-2.2L8 14zm-3-8-.5-1M15 4l.8-1"/>',
 play:'<path fill="currentColor" d="M6 4Q6 2 8 3L21 11Q23 12 21 13L8 21Q6 22 6 20Z" stroke="none"/>',
 pause:'<g fill="currentColor" stroke="none"><rect x="5" y="3" width="5" height="18" rx="1.4"/><rect x="14" y="3" width="5" height="18" rx="1.4"/></g>',
 next:'<path fill="currentColor" d="M3 6Q3 4 5 5L13 11V6Q13 4 15 5L23 11Q24 12 23 13L15 19Q13 20 13 18V13L5 19Q3 20 3 18Z" stroke="none"/>',
 timer:'<circle cx="12" cy="14" r="8"/><path d="M10 2h4m-2 0v4m0 4v4l2 1m4-7 1.6-1.6"/>',
 sound:'<path d="M4 15v-4a8 8 0 0 1 16 0v4M4 13h4v8H6q-2 0-2-2zM20 13h-4v8h2q2 0 2-2z"/>',
 wifi:'<path d="M2 8c5.6-5 14.4-5 20 0M5 11c4-3.6 10-3.6 14 0M8 14a6.5 6.5 0 0 1 8 0"/><circle cx="12" cy="17.8" r="1.4" fill="currentColor"/>',
 search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
 check:'<path d="m4 12 5 5L20 6"/>',
 close:'<path d="m6 6 12 12M6 18 18 6"/>',
 full:'<path d="M3 9V3h6m6 0h6v6m0 6v6h-6M9 21H3v-6"/>',
 apple:'<path fill="currentColor" stroke="none" d="M17 1c-.2 2.7-2 4.5-4.8 4.8C12.2 3.4 14 1.5 17 1Zm4.3 16.8c-1.5 3-3 5.1-5 5.1-1.3 0-2-.9-4-.9-1.8 0-2.7.9-4 .9C5 22.8 1.7 16 2.7 11.2 3.5 7.8 6 6.1 8.3 6.1c1.6 0 2.7.9 4 .9 1 0 2.3-1 4.1-1 2.1 0 3.8 1 4.7 2.4-3.8 2.6-3.6 7.2.2 9.4Z"/>',
 person:'<circle cx="12" cy="7" r="3.6"/><path d="M4.5 21a7.5 7.5 0 0 1 15 0z"/>',
 reset:'<path d="M4 4v6h6M4 10a8 8 0 1 1 .6 6"/>'
 };
 return '<svg class="ic" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+paths[name]+'</svg>';
}
