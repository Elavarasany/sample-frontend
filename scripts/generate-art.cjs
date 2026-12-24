const fs = require('fs');
const path = require('path');
const out = path.join(__dirname, '../public/art');
const ink='#202326', dark='#414448', orange='#f14b16', blue='#b8d1e7', tan='#c9aa91', cream='#f6e5cc', white='#fafaf8', gray='#d7d9d9';
const p=(d,f='none',w=3.5)=>`<path d="${d}" fill="${f}" stroke-width="${w}"/>`;
const r=(x,y,w,h,f,rx=4)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}"/>`;
const c=(x,y,rad,f,w=3.5)=>`<circle cx="${x}" cy="${y}" r="${rad}" fill="${f}" stroke-width="${w}"/>`;
const wheel=(x,y,rad)=>c(x,y,rad,dark)+c(x,y,rad*.64,white)+c(x,y,rad*.29,tan)+c(x,y,rad*.1,blue,2.5);
const group=(s,transform='')=>`<g${transform ? ` transform="${transform}"` : ''}>${s}</g>`;
const ground=p('M27 252h43m14 0h111m17 0h47m15 0h98','none',4);
const art={};

art.bike =
  wheel(92,209,42)+wheel(310,209,42)+
  p('M51 190q13-37 43-37 29 0 46 29M266 187q14-33 44-34 27 0 44 25')+
  p('M92 209l52-54 54 54H92l34-43m72 43 56-66 56 66M253 143l-20-42-18-6m29 20 19 6','none',5)+
  p('M52 132h87q13 0 20 11l11 13H62q-12-4-10-24Z',dark)+
  p('M151 144q7-25 38-29l39-6q15-1 20 14l5 22Z',orange)+
  p('M147 153h51l-6 22h-33Z',orange)+
  p('M201 150l36 2-9 22-30-8Z',blue)+
  p('M205 158l25 6m-28 1 24 7m-28 0 24 8')+
  c(177,190,17,blue)+r(176,182,29,17,blue,8)+
  p('M73 218h112q9 0 10 7t-9 8H74q-9-1-9-8t8-7Z',blue)+
  p('M251 137l13 19m-11-25 13-7 7 12-12 7Z',orange)+
  p('M262 117l-2-23m0 0q13-1 13 12t-13 11',blue)+
  p('M216 95l-12 5m64 43q11-18 24-15l1 22q-15 2-25-7Z',orange)+
  p('M101 166l-8 28m8-27 9 3-9 29-8-3Z',orange);

art.tractor =
  p('M37 183h51l16 29H48Z',blue)+
  p('M91 167l76-18 32 43-8 27H92Z',orange)+
  p('M155 150V91l16-19h72l18 91-22 21h-60Z',blue)+
  p('M171 72h72l11 13h-87Z',orange)+
  p('M177 90v59l48 13 17-8-12-64Zm30 1 8 64')+
  p('M120 154v-43h8v40m-12-40h16')+
  p('M254 153l69 6q13 3 17 15l4 29h-93Z',orange)+
  p('M272 169h47m-47 9h51m-47 9h48')+
  r(331,171,13,14,cream,2)+
  p('M85 182q7-29 45-33 35-2 54 29l-9 12q-18-26-45-26-24 0-36 23Z',orange)+
  wheel(132,202,49)+wheel(299,215,36)+
  p('M192 204h61m-52 9h43');

art.goods =
  p('M36 120h180v83H36Z',orange)+
  p('M42 112h165l12 9H34Z',blue)+
  p('M55 131v59m34-59v59m35-59v59m35-59v59m34-59v59')+
  p('M215 136h65l40 38 23 6v30H215Z',orange)+
  p('M232 145h43l26 28h-69Z',blue)+
  p('M239 182h19m-29-36v53m70-25 18 2')+
  r(329,186,14,11,cream,2)+
  p('M36 203h309v13H36Z',dark)+
  wheel(91,217,29)+wheel(282,217,29);

art.spray =
  p('M53 222q9-45 47-68m-54 68 14 3 14-36-10-5Z',blue)+
  p('M104 153l34 16 12-10-32-19Z',dark)+
  p('M140 165q18 15 37 8l83-35 5 10-85 39q-28 10-46-9Z',blue)+
  p('M257 138l68-30 5 8-67 33Z',dark)+
  p('M324 106l16-5 4 9-15 8Z',orange)+
  p('M348 109l17-5m-14 12 16 2m-23-16 10-10','none',3)+
  p('M80 147q-9-14-3-32 6-16 27-20 23 3 31 23l-8 41-33 7Z',orange)+
  p('M83 120q-5 15 7 29m21-52 10-6 9 8-7 11',blue)+
  p('M79 109l-13-9 5-9 22 8Z',dark)+
  p('M106 166l-5 42 25 27m-39-67-14 43-18 26','none',8)+
  p('M86 151q16-8 38 4l-7 24-35-1Z',blue)+
  c(113,78,17,tan)+p('M95 73q3-19 22-19 13 1 18 17l-42 7Z',orange)+
  p('M119 112l20 22 24 7','none',8);

art.harvester =
  p('M48 174h174l21 32H44Z',orange)+
  p('M66 164h76l16-65 60-10 25 81-30 21H73Z',orange)+
  p('M153 99l58-9 16 63-78 4Z',blue)+
  p('M183 96l5 57m-38 7h76')+
  p('M57 168l12-35h50l16 35Z',blue)+
  p('M239 177l77-12 32 32-9 15-86-10Z',orange)+
  p('M248 199l92 5m-87 8 84 4m-74-31 7 26m9-28 7 29m8-30 8 32m8-30 10 33')+
  wheel(102,214,37)+wheel(216,222,27)+
  p('M51 128h-9V99h10m12 79h58');

art.jcb =
  p('M56 192h186l19 25-14 25H56q-23-2-23-25t23-25Z',dark)+
  p('M59 202h177q14 0 14 15t-14 16H59q-15 0-15-16t15-15Z',blue)+
  c(65,217,10,tan)+c(112,217,10,tan)+c(161,217,10,tan)+c(222,217,10,tan)+
  p('M56 190l10-40h109l31 39Z',orange)+
  p('M105 150V94l17-16h53l16 72Z',orange)+
  p('M119 95h48l12 48h-61Z',blue)+
  p('M180 154l52-94 20 7-27 85 48 34-11 17-72-36Z',orange)+
  p('M236 75l-34 75m29-15 35 41','none',3)+
  c(240,68,6,tan)+c(205,151,6,tan)+
  p('M273 185l39 2 21 26-22 17-48-12Z',dark)+
  p('M312 187l-7 28 28-2');

// A side-facing worker, used at different scales in the trade scenes.
const head = c(0,0,17,tan)+p('M-17-4q-1-18 17-20 17 1 20 16l-37 7Z',orange)+p('M12 2l5 4-7 3m-12 3 8 2','none',2.5);
const body = p('M-15 22q15-11 31 1l10 47-42 3Z',blue)+p('M-13 68l-8 41-13 28h16l23-39 10 39h17l-6-67Z',dark)+
  p('M-35 137h19l2 8h-27Zm49 0h21l10 8H14Z',dark);
const worker=(x,y,scale=1)=>group(head+body,`translate(${x} ${y}) scale(${scale})`);

art.coolie =
  p('M40 237l18-37 22 6 15 32Z',tan)+p('M43 222l35 3m-28-13 30 4')+
  worker(139,87,1.05)+
  p('M146 115l27 22 35-22 5 8-39 31-35-26Z',tan)+
  p('M190 122l39-25 8 10-40 24Z',orange)+
  p('M239 99l34-20 42 20 22 47-19 17-34-27-42-12Z',cream)+
  p('M273 80l13 20 28 4m-70 17 37-6 36 27')+
  p('M195 223l13-35 39-1 12 36-12 13h-42Z',orange)+
  p('M205 196l38 3m-42 11 48 4');

art.mason =
  worker(108,88,1.03)+
  p('M120 115l29 24 44 7 2 10-50-3-34-24Z',tan)+
  p('M190 145l26-9 6 10-26 11Z',orange)+
  p('M215 139l30-15-5 23-19 1Z',blue)+
  p('M190 198h141v40H190Z',orange)+
  p('M182 176h151v22H182Z',orange)+
  p('M188 219h143m-109-42v20m41-20v20m-61 2v20m43-20v20m41-20v20m31-20v20m-95 1v18m42-18v18m42-18v18')+
  p('M183 175q27-11 52-3t45 1l51 2',blue);

art.electrician =
  p('M228 79l-21 157h12l24-157Zm39 0 21 157h-12L254 79Z',blue)+
  p('M227 108h34m-38 27h42m-46 27h49m-53 27h56m-61 28h65')+
  worker(133,90,.94)+
  p('M143 113l32-26 29-18 6 8-27 25-32 24Z',tan)+
  p('M106 115l-20 35 8 32 10-3-2-27 19-25Z',tan)+
  p('M196 69l15-16 8 7-14 18Z',orange)+
  p('M236 48q-17 0-19 16-2 10 9 21l1 9h19l1-9q12-11 10-22-3-15-21-15Z',cream)+
  p('M227 86h20m-20 8h18m-13-22 5 9 5-9','none',2.5)+
  p('M237 38v-9m-24 19-8-7m53 7 8-7','none',3);

art.plumber =
  worker(105,88,.99)+
  p('M116 116l36 22 28-10 5 9-34 17-43-26Z',tan)+
  p('M179 126l25-13 6 10-25 14Z',orange)+
  p('M211 85v85q0 21 22 21h59v31h-68q-43 0-43-42V93Z',blue)+
  r(176,81,40,13,orange,3)+r(284,184,14,43,orange,3)+
  p('M189 109h17m-17 13h17m-17 14h17')+
  p('M246 102v-12h29v12m-15-11V71m-14 0h30','none',5)+
  r(240,101,40,15,orange,4)+
  p('M303 227q-10 13 0 17 10-4 0-17Z',blue,3);

art.carpenter =
  p('M48 173h288v16H48Z',orange)+
  p('M69 190l-8 48h14l13-48m201 0 9 48h15l-7-48',tan)+
  p('M81 215h213m-207 0 7-25m190 25-7-25')+
  worker(139,79,.83)+
  p('M148 101l28 28 32 23-6 9-37-20-29-24Z',tan)+
  p('M119 104l-12 28 33 24 7-8-23-22 9-15Z',tan)+
  p('M165 151h102v17H165Z',cream)+
  p('M203 142l47-29 11 14-44 31-7-4Z',blue)+
  p('M247 115l10-8 12 13-9 9Z',orange)+
  p('M205 143l6 7 5-4 4 4 5-8 4 3 5-9 4 3 7-8','none',2.5)+
  p('M56 162h50v9H56Zm224-7h44v15h-44Z',tan);

art.mechanic =
  wheel(110,188,48)+
  worker(235,81,.98)+
  p('M221 109l-25 31-30 12 4 12 39-12 29-31Z',tan)+
  p('M170 149l-23 9 5 12 24-10Z',orange)+
  p('M146 156l-23 9-16-8-12 10 12 16 20 1 27-16Z',blue)+
  p('M100 162l13 11 12-5','none',3)+
  p('M250 118l18 27 18-4 5 10-29 9-23-31Z',tan)+
  r(282,179,47,49,orange,5)+p('M293 179v-10h23v10','none',4)+
  p('M290 193h31m-31 10h31m-31 10h31','none',3);

if (Object.keys(art).length !== 12) throw new Error('Expected twelve illustrations');
// Primary paint, secondary paint, and a subtle backdrop for each category.
const palettes = {
  coolie:      ['#b87545', '#d3b893', '#f4ece0'],
  tractor:     ['#39864b', '#b8d1e7', '#e8f1e5'],
  goods:       ['#317bb9', '#9fc6df', '#e6eff5'],
  spray:       ['#25877b', '#a9d4c4', '#e3f1e9'],
  harvester:   ['#c94b36', '#e8b955', '#f5e9da'],
  jcb:         ['#f2bd23', '#b8d1e7', '#f7efd5'],
  mason:       ['#b94f38', '#ddb68d', '#f4e7db'],
  electrician:['#397ac1', '#edc44c', '#e7edf7'],
  plumber:     ['#218a9b', '#a8d6dd', '#e2f0f1'],
  carpenter:   ['#97633d', '#d5b38c', '#f2e9dc'],
  mechanic:    ['#69578e', '#aebdcc', '#ece8f3'],
  bike:        ['#f14b16', '#b8d1e7', '#f2eee5'],
};
for (const [name, shapes] of Object.entries(art)) {
  const [primary, secondary, backdropColor] = palettes[name];
  const painted = shapes.replaceAll(orange, primary).replaceAll(blue, secondary);
  const backdrop = `<path d="M38 173q-8-51 44-84 42-29 91-18 53-25 111-1 61 24 74 81 10 45-27 73-37 24-94 14L97 242q-48-4-59-69Z" fill="${backdropColor}" stroke="none"/>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" role="img"><title>${name}</title><rect width="400" height="300" fill="${white}"/>${backdrop}<g stroke="${ink}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">${painted}${ground}</g></svg>\n`;
  fs.writeFileSync(path.join(out, name+'.svg'),svg);
}

