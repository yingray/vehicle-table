// Data, cost model, car drawings and the car sheet.
export const YEARS=[1,3,5,7,10];
export const POWER={hybrid:'油電',gasoline:'汽油',phev:'插電',bev:'純電',diesel:'柴油'};
export const BODY={suv:'休旅',sedan:'房車',mpv:'七人廂型',hatch:'掀背',coupe:'跑車',wagon:'旅行車',offroad:'越野'};
export const $=(s,r=document)=>r.querySelector(s);
export const $$=(s,r=document)=>[...r.querySelectorAll(s)];
export const esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
export const nf=n=>Math.round(n).toLocaleString('en-US');
export const wan=(n,d=n>=1e6?0:1)=>(n/1e4).toFixed(d);
export const pct=n=>Math.round(n*100);
export const brand=c=>({'Mercedes-Benz':'Benz',Volkswagen:'VW'}[c.b]||c.b);
export const trim=c=>c.t.replace(/\s*\((?:Flagship|Premier|single grade|single-motor RWD|後輪驅動|AWD|Hatchback)\)/gi,'').replace('Single grade','單一車型');
export const label=c=>c.m.startsWith('Range Rover')?c.m:`${brand(c)} ${c.m}`;

// Same formula as the old page: loss of value + service + cost of the sale.
export function cost(c,years){
  const i=YEARS.indexOf(years),dep=c.real-c.val[i],maint=c.maint[i],total=dep+maint+c.sell;
  return{years,dep,maint,sell:c.sell,total,month:total/years/12,resale:c.val[i],trade:c.trade[i],keep:c.val[i]/c.real,conf:c.conf[i]};
}

const SHAPE={
 suv:{s:'M20 128C16 114 17 98 21 86C24 74 30 64 36 54C42 42 52 35 68 33C112 27 178 27 214 33C240 39 264 57 284 75C320 79 354 85 369 95C379 103 383 115 381 129C380 138 375 142 366 142L32 142C24 141 21 136 20 128Z',
  g:'M50 74C54 60 60 48 74 44C116 38 176 38 208 43C230 49 250 62 266 77Z',p:[116,186],w:[92,306,28],f:'M350 96L374 101L378 111L354 107Z',b:'M19 90L38 88L36 103L17 105Z',l:'M24 92C120 84 250 84 366 98',clad:1},
 sedan:{s:'M14 126C12 114 14 102 20 94C40 86 66 82 84 80C104 64 128 52 156 49C190 45 222 48 244 56C264 64 282 76 296 84C330 87 362 94 376 104C386 112 388 122 386 131C384 139 378 142 370 142L28 142C18 141 15 134 14 126Z',
  g:'M100 82C116 68 136 60 158 57C188 53 216 56 236 62C252 68 266 76 278 85Z',p:[176],w:[90,314,26],f:'M352 100L379 107L382 115L356 110Z',b:'M17 98L44 95L42 105L14 108Z',l:'M20 101C120 92 260 90 374 107'},
 coupe:{s:'M20 126C17 114 18 102 24 92C46 84 70 80 92 77C116 61 146 53 172 53C204 53 232 66 260 84C308 86 350 94 368 104C378 112 380 122 378 131C376 139 370 142 362 142L34 142C24 141 21 134 20 126Z',
  g:'M110 79C130 67 152 61 174 61C200 61 222 71 242 85Z',p:[146],w:[88,308,27],f:'M344 99L371 107L374 115L348 109Z',b:'M22 95L50 91L47 101L19 105Z',l:'M26 99C110 90 250 90 364 107'},
 hatch:{s:'M36 126C32 114 32 100 36 90C42 74 54 58 70 51C104 42 160 42 196 47C222 53 246 70 264 82C304 86 336 92 352 101C364 110 367 120 365 131C363 139 357 142 350 142L48 142C40 141 37 134 36 126Z',
  g:'M62 79C68 66 76 60 86 57C116 51 164 51 190 56C212 61 232 74 246 84Z',p:[112,172],w:[98,294,26],f:'M330 97L355 104L359 113L334 107Z',b:'M35 92L56 89L53 102L32 105Z',l:'M38 97C120 88 240 88 350 104'},
 mpv:{s:'M14 128C11 110 11 70 16 46C20 28 30 20 48 18C110 13 190 14 230 20C258 28 290 58 308 76C340 82 364 90 374 100C384 110 386 122 384 132C382 140 376 143 368 143L26 143C17 142 15 136 14 128Z',
  g:'M27 74C27 50 32 36 48 32C110 27 186 27 222 33C246 40 270 62 286 79Z',p:[104,198],w:[82,314,27],f:'M350 91L377 101L380 113L354 105Z',b:'M13 78L25 77L24 104L12 105Z',l:'M17 96C120 86 270 86 372 104'},
 wagon:{s:'M16 126C14 114 16 102 20 94C28 78 40 62 58 54C110 44 190 44 240 55C262 63 280 75 296 84C330 87 362 94 376 104C386 112 388 122 386 131C384 139 378 142 370 142L28 142C18 141 17 134 16 126Z',
  g:'M44 81C50 70 58 64 70 61C116 53 188 53 232 62C250 68 264 76 278 85Z',p:[110,180],w:[90,314,26],f:'M352 100L379 107L382 115L356 110Z',b:'M20 92L38 90L35 105L16 107Z',l:'M20 101C120 91 260 90 374 107'},
 offroad:{s:'M20 128C17 114 17 96 20 84L28 44C30 34 36 29 48 28L212 27C226 27 232 32 238 40L262 71L346 77C364 79 372 86 374 98L377 130C376 139 370 142 362 142L32 142C24 141 21 136 20 128Z',
  g:'M38 72L44 46C46 41 50 39 56 39L208 38C216 38 220 42 224 48L244 73Z',p:[98,172],w:[90,304,31],f:'M346 86L371 90L374 106L349 103Z',b:'M19 86L32 86L32 108L18 108Z',l:'M22 90C120 84 250 84 370 96',clad:1}
};
const wheel=(x,r)=>`<circle cx="${x}" cy="${160-r}" r="${r}" fill="#17181c"/><circle cx="${x}" cy="${160-r}" r="${r*.68}" fill="#c9cdd3"/><circle cx="${x}" cy="${160-r}" r="${r*.6}" fill="#777d87"/>${[0,72,144,216,288].map(a=>`<path d="M${x-2.6} ${160-r}L${x-4} ${160-r*1.64}H${x+4}L${x+2.6} ${160-r}Z" fill="#e6e8eb" transform="rotate(${a} ${x} ${160-r})"/>`).join('')}<circle cx="${x}" cy="${160-r}" r="${r*.16}" fill="#e6e8eb"/>`;
function sprite(){
  const d=document.createElement('div');d.setAttribute('aria-hidden','true');d.style.cssText='position:absolute;width:0;height:0;overflow:hidden';
  d.innerHTML=`<svg width="0" height="0"><defs>
  <linearGradient id="cg-glass" x1="0" y1="0" x2=".4" y2="1"><stop stop-color="#7d95a8"/><stop offset=".5" stop-color="#34424f"/><stop offset="1" stop-color="#1b232b"/></linearGradient>
  <linearGradient id="cg-lit" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff" stop-opacity=".34"/><stop offset=".42" stop-color="#fff" stop-opacity="0"/><stop offset=".62" stop-color="#000" stop-opacity=".04"/><stop offset="1" stop-color="#000" stop-opacity=".42"/></linearGradient>
  ${Object.entries(SHAPE).map(([k,v])=>`<clipPath id="cc-${k}"><path d="${v.s}"/></clipPath><clipPath id="cw-${k}"><path d="${v.g}"/></clipPath>`).join('')}</defs>
  ${Object.entries(SHAPE).map(([k,v])=>{const[a,b,r]=v.w;return`<symbol id="car-${k}" viewBox="0 0 400 168" overflow="visible">
   <ellipse cx="200" cy="160" rx="188" ry="6" fill="#000" opacity=".28"/>
   <path d="${v.s}" fill="currentColor"/><path d="${v.s}" fill="url(#cg-lit)"/>
   <g clip-path="url(#cc-${k})">${v.clad?'<path d="M0 129H400V150H0Z" fill="#1d1f24" opacity=".9"/>':'<path d="M0 135H400V150H0Z" fill="#1d1f24" opacity=".85"/>'}
    <circle cx="${a}" cy="${160-r}" r="${r+(v.clad?8:5)}" fill="#1d1f24"/><circle cx="${b}" cy="${160-r}" r="${r+(v.clad?8:5)}" fill="#1d1f24"/>
    <path d="${v.b}" fill="#e2352f"/><path d="${v.f}" fill="#f6fbff"/></g>
   <path d="${v.l}" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="2"/>
   <path d="${v.g}" fill="url(#cg-glass)"/>
   <g clip-path="url(#cw-${k})"><path d="M150 20L190 20L140 100L100 100Z" fill="#fff" opacity=".13"/>${v.p.map(x=>`<path d="M${x} 20L${x-3} 100" stroke="currentColor" stroke-width="6"/>`).join('')}</g>
   ${v.p.map(x=>`<path d="M${x-3} 86C${x-6} 104 ${x-5} 118 ${x-2} 130" fill="none" stroke="#000" stroke-opacity=".28" stroke-width="1.6"/><path d="M${x-26} 98h15" stroke="#000" stroke-opacity=".38" stroke-width="3" stroke-linecap="round"/>`).join('')}
   <path d="M${v.g.match(/(\d+) (\d+)Z$/)[1]-22} 78l14-2 3 9-12 2z" fill="currentColor"/><path d="M${v.g.match(/(\d+) (\d+)Z$/)[1]-22} 78l14-2 3 9-12 2z" fill="#000" opacity=".22"/>
   ${wheel(a,r)}${wheel(b,r)}</symbol>`}).join('')}</svg>`;
  document.body.prepend(d);
}
export const car=(c,color,cls='')=>`<svg class="car ${cls}" viewBox="0 0 400 168" style="color:${color}" aria-hidden="true"><use href="#car-${c.body}"/></svg>`;

export const seg=(id,on,suffix='年')=>`<div class="seg" id="${id}" role="group" aria-label="持有幾年">${YEARS.map(y=>`<button type="button" data-y="${y}" aria-pressed="${y===on}">${y}${suffix}</button>`).join('')}</div>`;
export function onSeg(el,fn){el.addEventListener('click',e=>{const b=e.target.closest('button[data-y]');if(!b)return;$$('button',el).forEach(x=>x.setAttribute('aria-pressed',x===b));fn(+b.dataset.y)})}

export let asOf=[];
let USED={},paint=()=>'#456',dlg;
export async function load(opt={}){
  if(opt.paint)paint=opt.paint;
  const r=await fetch('data.json');if(!r.ok)throw new Error('data '+r.status);
  const d=await r.json();USED=d.used;sprite();asOf=d.as_of;
  dlg=document.createElement('dialog');dlg.className='sheet';dlg.setAttribute('aria-labelledby','sh-title');document.body.append(dlg);
  dlg.addEventListener('click',e=>{if(e.target===dlg||e.target.closest('.sh-x'))dlg.close()});
  dlg.addEventListener('close',()=>document.body.classList.remove('locked'));
  return d.cars;
}
const when=c=>[...new Set(c.asof)].sort().reverse().map((d,_,a)=>a.length>1?`${YEARS.filter((y,i)=>c.asof[i]===d).join('、')} 年的殘值在 ${d} 查價`:`殘值在 ${d} 查價`).join('，')+'。';
const CONF={high:'高：有多筆真實行情',medium:'中：有少量行情佐證',low:'低：用上一代車款推估'};
export function openSheet(c,years=5){
  let km=7000;const col=paint(c),shades=['var(--s-accent)','color-mix(in srgb,var(--s-accent) 50%,var(--s-bg))','color-mix(in srgb,var(--s-ink) 45%,var(--s-bg))'];
  const ud=c.used&&USED[c.used],u=ud&&ud.rows,max=u&&Math.max(...u.map(r=>r[2]));
  dlg.innerHTML=`<div class="sh-top"><div><h2 id="sh-title">${esc(label(c))}</h2><p>${esc(trim(c))}<br>${c.y} 年式，${POWER[c.p]}${BODY[c.body]}${c.off?'，<b>新車已停售</b>':''}</p></div>${car(c,col)}<button class="sh-x" aria-label="關閉">×</button></div>
  <div class="sh-body" tabindex="-1"><h3>打算開幾年？</h3>${seg('sh-seg',years)}<div id="sh-live" aria-live="polite"></div>
  <h3>每個年份的數字</h3><table><thead><tr><th>持有</th><th>自售價</th><th>車商收</th><th>剩幾成</th><th>每月成本</th></tr></thead><tbody id="sh-rows"></tbody></table>
  ${u?`<h3>${esc(c.used)} 中古車開價</h3><div class="sh-used">${u.map(r=>`<div><span>${esc(r[0])}</span><u><i style="left:${r[1]/max*94}%;width:${(r[2]-r[1])/max*94}%"></i></u><span>${r[1]===r[2]?r[1]:r[1]+'–'+r[2]} 萬</span></div>`).join('')}</div><p class="sh-note">車商開價（8891 等網站），${ud.date} 擷取，同車系各版本合計。實際收購價通常再低 10–15%。</p>`:''}
  <h3>每公里成本</h3><label class="sh-km">一年開 <select id="sh-km"><option value="6000">6,000 公里</option><option value="7000" selected>7,000 公里</option><option value="8000">8,000 公里</option></select><b id="sh-kmv"></b></label>
  <p class="sh-note">${c.off?'停售前最後':''}牌價 ${wan(c.list)} 萬，扣折讓、加領牌後實付 ${wan(c.real)} 萬。${when(c)}成本不含稅金與保險，也沒扣貨物稅減免等政府補助，所以實際買價可能更低。車圖是示意插畫。</p></div>`;
  const draw=()=>{const k=cost(c,years),parts=[['折舊',k.dep],['保養',k.maint],['賣車費用',k.sell]];
    $('#sh-live',dlg).innerHTML=`<div class="sh-num"><b>${nf(k.month)}</b><span>元／月，${years} 年共 ${wan(k.total)} 萬</span></div><div class="sh-bar">${parts.map(([,v],i)=>`<div style="flex:${v};background:${shades[i]}"></div>`).join('')}</div><ul class="sh-key">${parts.map(([n,v],i)=>`<li><i style="background:${shades[i]}"></i>${n}<b>${wan(v,1)} 萬</b></li>`).join('')}</ul><p class="sh-note">殘值可信度${CONF[k.conf]}</p>`;
    $('#sh-rows',dlg).innerHTML=YEARS.map(y=>{const q=cost(c,y);return`<tr class="${y===years?'on':''}"><td>${y} 年</td><td>${wan(q.resale)} 萬</td><td>${q.trade?wan(q.trade)+' 萬':'—'}</td><td>${pct(q.keep)}%</td><td>${nf(q.month)}</td></tr>`}).join('');
    $('#sh-kmv',dlg).textContent=(k.total/years/km).toFixed(1)+' 元／公里'};
  draw();onSeg($('#sh-seg',dlg),y=>{years=y;draw()});$('#sh-km',dlg).addEventListener('change',e=>{km=+e.target.value;draw()});
  document.body.classList.add('locked');dlg.showModal();$('.sh-body',dlg).scrollTop=0;
}
