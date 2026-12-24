function Wheel({ x, y, r }) {
  return <g transform={`translate(${x} ${y})`}>
    <ellipse cx="3" cy="2" rx={r} ry={r} fill="#34352d" />
    <g className="scene-wheel">
      <circle r={r - 1} fill="url(#vs-tire)" stroke="#34352d" strokeWidth="2" />
      {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M-3 ${-r + 1} l5 4`} transform={`rotate(${i * 30})`} stroke="#727263" strokeWidth="2.5" strokeLinecap="round" />)}
      <circle r={r * .57} fill="url(#vs-metal)" stroke="#584b35" strokeWidth="1.7" />
      <circle r={r * .25} fill="#8e663c" stroke="#55412b" strokeWidth="1.5" />
      {Array.from({ length: 6 }, (_, i) => <circle key={i} cx="0" cy={-r * .41} r="1.4" fill="#665339" transform={`rotate(${i * 60})`} />)}
    </g>
  </g>;
}

function Tractor() {
  return <g className="scene-tractor">
    <ellipse cx="103" cy="111" rx="103" ry="9" fill="#543f25" opacity=".28" />
    <path d="M16 83 27 54 83 51 94 40 155 43 185 54 190 76 172 90 28 92Z" fill="url(#vs-red)" stroke="#553926" strokeWidth="2.5" strokeLinejoin="round" />
    <path d="M88 43 94 9 142 9 151 45 137 53 92 52Z" fill="#384b47" stroke="#493e2b" strokeWidth="3" />
    <path d="M98 15 94 43 117 43 117 15Z M122 15 123 43 143 43 136 15Z" fill="url(#vs-glass)" stroke="#394d46" strokeWidth="2" />
    <path d="m99 19 12 0-13 17Z M126 19h7l-8 13Z" fill="#f6e8c1" opacity=".48" />
    <path d="M89 8q2-5 9-5h41q8 1 10 6l-2 4H90Z" fill="url(#vs-red)" stroke="#573925" strokeWidth="2" />
    <path d="M152 45V24q0-4 5-5h3v26" fill="#4d4937" stroke="#413b2c" strokeWidth="2" />
    <path d="m148 48 34 8 4 13-39-7Z" fill="#d76b2f" stroke="#663e27" strokeWidth="1.5" />
    <path d="m158 54 17 4m-18 0 18 4m-17 0 17 4" stroke="#794422" strokeWidth="2" />
    <path d="m184 59 6 2 2 9-6 1Z" fill="#ffdc83" stroke="#604b31" strokeWidth="1.5" />
    <path d="M19 72q10-24 32-25 29 0 41 27l-6 5q-11-19-36-20-17 0-27 17Z" fill="url(#vs-red)" stroke="#613a24" strokeWidth="2" />
    <Wheel x={52} y={84} r={29} /><Wheel x={162} y={91} r={22} />
    <path d="m91 70 20 1-3 14H89" fill="#595340" stroke="#493d29" strokeWidth="2" />
  </g>;
}

function Planter() {
  return <g transform="translate(272 323)">
    <ellipse cx="26" cy="88" rx="41" ry="8" fill="#4e3d24" opacity=".3" />
    <path d="M7 55 1 79l-9 5q-3 4 2 5H9l11-28 8 22 12 4q6 0 3-5l-8-6-7-29Z" fill="#464e43" stroke="#3f3b2c" strokeWidth="2.5" strokeLinejoin="round" />
    <g className="scene-planter-body">
      <path d="M13 27q10-9 22-3l16 15-11 19-24 1-12-7Z" fill="url(#vs-shirt)" stroke="#654830" strokeWidth="2.2" />
      <path d="m13 29 8 22 16 3-5 7-21-5-7-8Z" fill="#795738" />
      <path d="M36 23q-2-12 8-15 12-3 18 8l-1 10-9 9-12-5Z" fill="url(#vs-skin)" stroke="#674831" strokeWidth="2" />
      <path d="M33 17q1-15 15-17 13-1 17 14l5 4q-15 3-29-1Z" fill="#d0a34f" stroke="#725a36" strokeWidth="2" />
      <path d="M37 14q11-6 24 1" fill="none" stroke="#ebc977" strokeWidth="2" />
      <g className="scene-planting-arm">
        <path d="M32 32q7-1 11 6l10 17-4 5-11-8-12-12Z" fill="url(#vs-shirt)" stroke="#654830" strokeWidth="2" />
        <path d="m49 54 8 10 7 4q4 3 1 6l-6-1-7-6-8-10Z" fill="url(#vs-skin)" stroke="#674831" strokeWidth="1.7" />
      </g>
    </g>
    <g transform="translate(66 84)" className="scene-seedling">
      <path d="M0 3q-1-12 3-22M1-8q-9-1-12-10 10 0 13 8M2-13q2-10 12-12-1 10-12 14" fill="#639343" stroke="#416337" strokeWidth="1.8" strokeLinecap="round" />
    </g>
  </g>;
}

export default function VillageScene() {
  return <svg className="village-scene" viewBox="0 0 400 540" preserveAspectRatio="xMidYMid slice" focusable="false">
    <defs>
      <linearGradient id="vs-sky" x2="0" y2="1"><stop stopColor="#9bb4ba"/><stop offset=".38" stopColor="#f4c395"/><stop offset=".72" stopColor="#f8d499"/><stop offset="1" stopColor="#d6ad65"/></linearGradient>
      <radialGradient id="vs-glow"><stop stopColor="#fff3b7" stopOpacity=".95"/><stop offset=".45" stopColor="#ffd889" stopOpacity=".55"/><stop offset="1" stopColor="#ffcf83" stopOpacity="0"/></radialGradient>
      <linearGradient id="vs-land" x2=".2" y2="1"><stop stopColor="#a6a054"/><stop offset=".4" stopColor="#9b8749"/><stop offset="1" stopColor="#745731"/></linearGradient>
      <linearGradient id="vs-red" x2=".3" y2="1"><stop stopColor="#f69c50"/><stop offset=".48" stopColor="#d45b2c"/><stop offset="1" stopColor="#963e22"/></linearGradient>
      <linearGradient id="vs-glass" x2=".8" y2="1"><stop stopColor="#b9d6c7"/><stop offset=".5" stopColor="#75988d"/><stop offset="1" stopColor="#425d58"/></linearGradient>
      <linearGradient id="vs-tire" x2="1" y2="1"><stop stopColor="#5c5c4d"/><stop offset=".55" stopColor="#33382f"/><stop offset="1" stopColor="#22291f"/></linearGradient>
      <linearGradient id="vs-metal" x2="1" y2="1"><stop stopColor="#efd297"/><stop offset="1" stopColor="#ab763c"/></linearGradient>
      <linearGradient id="vs-shirt" x2="1" y2="1"><stop stopColor="#f7cf88"/><stop offset=".55" stopColor="#d68b4d"/><stop offset="1" stopColor="#a25b35"/></linearGradient>
      <linearGradient id="vs-skin" x2="1" y2="1"><stop stopColor="#d99a65"/><stop offset="1" stopColor="#915538"/></linearGradient>
    </defs>
    <path fill="url(#vs-sky)" d="M0 0h400v290H0z" />
    <g className="scene-sun">
      <circle cx="258" cy="143" r="105" fill="url(#vs-glow)" />
      <circle cx="258" cy="143" r="29" fill="#ffe6a4" />
    </g>
    <g fill="none" stroke="#ffe2b8" strokeWidth="4" opacity=".5" strokeLinecap="round">
      <path d="M-10 90q38-9 79-3t67-3M279 73q43-10 85-3t57-2M45 125q43-5 82-2M294 116q44-5 93-2" />
    </g>
    <g className="scene-birds" fill="none" stroke="#554d3c" strokeWidth="2.5" strokeLinecap="round">
      {[0, 1, 2].map((n) => <g key={n} transform={`translate(${n * 24} ${n === 1 ? -13 : n * 4})`}><path className="scene-wing" d="M-9 0q5-3 9 3 4-6 9-5" /></g>)}
    </g>
    <path d="M0 192q34-22 66-13t63-6q29-16 60 2t58 5q41-21 77-5t76-3v65H0Z" fill="#a88e69" />
    <path d="M0 207q49-21 92-7t76-4q30-15 67 1t74-7q44-14 91 2v55H0Z" fill="#827d51" />
    <g fill="#626843">
      {Array.from({ length: 21 }, (_, i) => <path key={i} d={`M${i * 21 - 8} 220q2-14 5-17 4 6 6 17Z`} />)}
    </g>
    <path d="M0 218q96-10 200 4t200-7v325H0Z" fill="url(#vs-land)" />
    <g fill="none" strokeLinecap="round">
      {[0,1,2,3,4,5,6,7,8].map(n => <path key={n} d={`M${150 + n * 12} 227 Q${40 + n * 34} 310 ${-240 + n * 95} 540`} stroke="#62502d" strokeWidth={4 + n * .7} opacity=".5" />)}
      {[0,1,2,3,4,5,6,7,8].map(n => <path key={n} d={`M${150 + n * 12} 225 Q${40 + n * 34} 306 ${-240 + n * 95} 536`} stroke="#c7a966" strokeWidth={3 + n * .4} opacity=".66" />)}
    </g>
    <Tractor />
    <Planter />
    <g stroke="#77864a" strokeWidth="2" strokeLinecap="round" opacity=".8">
      {Array.from({ length: 16 }, (_, i) => <path key={i} d={`M${i * 29 - 8} ${405 + (i % 3) * 12}q-3-8-6-10m6 10q2-10 6-13`} />)}
    </g>
  </svg>;
}
