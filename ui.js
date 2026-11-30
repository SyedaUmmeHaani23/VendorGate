// VendorGate design system. Borrowed from the references: Naiade (editorial serif + mono type, preloader, chapter rail, pinned scroll scene),
// Selene (scroll-linked progress, reveals), Fluxora (asymmetric scrims). Palette is ink + trust-green, with amber/red reserved for fraud flags.
export const css = `
:root{--ink:#050a0c;--ink2:#0b1316;--line:#1b2a2e;--bone:#ecf3f1;--mist:#8ea39f;--teal:#2bf0b4;--teal2:#08b98a;--amber:#ffb84d;--bad:#ff5a5f;--ease:cubic-bezier(.2,.7,.1,1);
--disp:'Bodoni Moda','Didot','Playfair Display',Georgia,serif;--sans:'Albert Sans',system-ui,-apple-system,'Segoe UI',sans-serif;--mono:'Martian Mono',ui-monospace,Consolas,monospace}
*{box-sizing:border-box}html{scroll-behavior:smooth;background:var(--ink)}
body{margin:0;font:16px/1.55 var(--sans);background:var(--ink);color:var(--bone);overflow-x:clip;-webkit-font-smoothing:antialiased}
::selection{background:var(--teal);color:var(--ink)}a{color:var(--teal)}
h1,h2,h3{font-family:var(--disp);font-weight:500;line-height:1.02;letter-spacing:-.02em;margin:0 0 .4em}h1 em,h2 em{color:var(--teal);font-weight:400}
.mono{font:500 11px/1.4 var(--mono);letter-spacing:.14em;text-transform:uppercase;color:var(--mist)}
.wrap{max-width:1080px;margin:0 auto;padding:28px 20px}
#bar{position:fixed;top:0;left:0;height:2px;width:0;background:var(--teal);z-index:50;box-shadow:0 0 12px var(--teal)}
#pre{position:fixed;inset:0;z-index:60;background:var(--ink);display:grid;place-items:center;transition:opacity .7s .2s,visibility .7s .2s}
#pre.off{opacity:0;visibility:hidden}#pre b{font:500 28px var(--disp)}#pre b i{color:var(--teal);font-style:normal}
#pre u{display:block;height:2px;margin-top:14px;background:var(--teal);animation:ld 1s var(--ease) forwards;width:0}@keyframes ld{to{width:100%}}
nav,.top{position:fixed;inset:0 0 auto;z-index:40;display:flex;justify-content:space-between;align-items:center;padding:16px 26px;background:linear-gradient(#050a0cf0,#050a0c00)}
.top{position:static;background:none;padding:0 0 18px}nav b,.top b{font:500 22px var(--disp)}nav b i,.top b i{color:var(--teal);font-style:normal}
.btn,button{background:var(--teal);color:var(--ink);font:700 15px var(--sans);border:0;border-radius:99px;padding:13px 24px;cursor:pointer;text-decoration:none;display:inline-block;margin:4px 8px 4px 0;transition:transform .3s var(--ease),box-shadow .3s}
.btn:hover,button:hover{transform:translateY(-2px);box-shadow:0 10px 34px #2bf0b455}
.ghost{background:transparent;color:var(--bone);border:1px solid var(--line)}.red{background:var(--bad);color:#fff}.grey{background:#22302f;color:var(--bone)}
.stage{height:360vh;position:relative}.pin{position:sticky;top:0;height:100svh;overflow:hidden;display:grid;place-items:center}
.pin:before{content:"";position:absolute;inset:0;background:radial-gradient(60% 55% at 50% 50%,#0a2a22 0%,#050a0c 72%),repeating-linear-gradient(90deg,#ffffff06 0 1px,transparent 1px 90px)}
.copy{position:absolute;left:0;top:0;z-index:5;padding:clamp(90px,15vh,140px) clamp(20px,5vw,70px) 0;max-width:780px;will-change:opacity,transform}
.copy h1{font-size:clamp(38px,5.2vw,78px);margin:12px 0 16px}.copy p{color:#c4d3cf;max-width:38ch;font-size:17px;margin:0 0 18px}
.gate{position:absolute;left:50%;top:54%;width:min(250px,42vw);height:min(64vh,500px);transform:translate(-50%,-50%);border:2px solid var(--teal);border-radius:999px 999px 14px 14px;box-shadow:0 0 70px #2bf0b440,inset 0 0 60px #2bf0b41f;background:linear-gradient(#2bf0b410,#2bf0b400)}
.gate i{position:absolute;left:0;right:0;height:2px;background:linear-gradient(90deg,transparent,var(--teal),transparent);animation:sc 3s ease-in-out infinite}@keyframes sc{0%,100%{top:8%}50%{top:92%}}
.gate span{position:absolute;bottom:14px;left:0;right:0;text-align:center}
.vc{position:absolute;left:50%;z-index:4;width:min(250px,60vw);padding:14px 16px;border-radius:14px;background:#0b1316f2;border:1px solid var(--line);transform:translateX(calc(-50% + var(--x,-120vw)));transition:border-color .4s,box-shadow .4s}
.vc b{display:block;font:500 15px var(--mono);margin:4px 0 8px}.vc em{font:700 12px var(--sans);font-style:normal;opacity:0;transition:opacity .4s}
.vc.done em{opacity:1}.vc.ok.done{border-color:var(--teal);box-shadow:0 0 30px #2bf0b440}.vc.ok em{color:var(--teal)}
.vc.no.done{border-color:var(--bad);box-shadow:0 0 30px #ff5a5f44;animation:sh .5s}.vc.no em{color:var(--bad)}.vc.am.done{border-color:var(--amber)}.vc.am em{color:var(--amber)}
@keyframes sh{20%,60%{margin-left:-6px}40%,80%{margin-left:6px}}
.cap{position:absolute;bottom:5vh;left:0;right:0;text-align:center;z-index:5;transition:opacity .3s}.cap b{color:var(--teal)}
.rail{position:fixed;right:18px;top:50%;transform:translateY(-50%);z-index:40;display:flex;flex-direction:column;gap:14px}
.rail a{width:8px;height:8px;border-radius:50%;background:var(--line);display:block;position:relative;transition:.3s}.rail a.on{background:var(--teal);box-shadow:0 0 10px var(--teal)}
.rail a:after{content:attr(data-l);position:absolute;right:18px;top:-4px;font:500 10px var(--mono);letter-spacing:.14em;color:var(--mist);opacity:0;transition:.3s;white-space:nowrap;text-transform:uppercase}.rail a:hover:after{opacity:1}
section.s{padding:110px 0}.grid{display:grid;gap:16px;grid-template-columns:repeat(auto-fit,minmax(240px,1fr))}
.card{background:var(--ink2);border:1px solid var(--line);border-radius:18px;padding:22px;margin:16px 0}
.grid .card{margin:0;transition:transform .4s var(--ease),border-color .4s}.grid .card:hover{transform:translateY(-4px);border-color:var(--teal)}
.big{font:400 clamp(30px,4.4vw,56px)/1 var(--disp)}.num{font:500 12px var(--mono);color:var(--teal);letter-spacing:.14em}
h2.sec{font-size:clamp(34px,5vw,64px);margin-bottom:28px}
[data-reveal]{opacity:0;transform:translateY(28px);transition:opacity .9s var(--ease),transform .9s var(--ease);transition-delay:var(--d,0s)}[data-reveal].is-in{opacity:1;transform:none}
.chk{display:flex;gap:12px;align-items:center;padding:14px 16px;border:1px solid var(--line);border-radius:14px;margin:10px 0;background:var(--ink2)}.chk.good{border-color:#2bf0b455}.chk.bad{border-color:#ff5a5f66}
.mut{color:var(--mist);font-size:14px}.flag{color:var(--bad);font-size:13px;margin:2px 0}.ok{color:var(--teal);font-size:13px}
input,select{width:100%;padding:13px;margin:4px 0 14px;border:1px solid var(--line);border-radius:12px;background:var(--ink2);color:var(--bone);font:inherit}input:focus{outline:2px solid var(--teal);border-color:transparent}
.tw{overflow-x:auto}table{width:100%;border-collapse:collapse}td,th{padding:13px 8px;border-bottom:1px solid var(--line);text-align:left;font-size:14px;vertical-align:top}th{color:var(--mist);font:500 11px var(--mono);letter-spacing:.12em;text-transform:uppercase}
tr.row{transition:background .2s}tr.row:hover{background:#ffffff08}
.b{padding:3px 10px;border-radius:99px;font:500 11px var(--mono);border:1px solid var(--line)}.approved{color:var(--teal)}.rejected{color:var(--bad)}.hold{color:var(--amber)}
.kpi{display:grid;gap:14px;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));margin:20px 0}.kpi .card{margin:0}.kpi b{font:400 44px var(--disp);display:block}
.chips{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0}.chip{background:transparent;color:var(--bone);border:1px solid var(--line);padding:7px 14px;font:500 12px var(--mono);margin:0}.chip.on{background:var(--teal);color:var(--ink)}
.ring{width:46px;height:46px;transform:rotate(-90deg)}.ring circle{fill:none;stroke-width:5}.ring .t{stroke:var(--line)}
.ring .v{stroke-linecap:round;stroke-dasharray:113;stroke-dashoffset:113;transition:stroke-dashoffset 1.2s var(--ease)}.go .ring .v{stroke-dashoffset:var(--o)}.rw{display:flex;align-items:center;gap:8px}.rw small{font:700 13px var(--mono)}
code,pre{word-break:break-all;white-space:pre-wrap;background:var(--ink2);padding:2px 6px;border-radius:6px}

nav .links{display:flex;gap:26px}nav .links a{color:var(--mist);text-decoration:none;font:500 12px var(--mono);letter-spacing:.12em;text-transform:uppercase;transition:color .3s}nav .links a:hover{color:var(--teal)}
nav{padding:18px 28px;backdrop-filter:blur(10px)}
.feed{position:absolute;right:clamp(20px,5vw,70px);top:22%;width:min(310px,27vw);z-index:3;display:flex;flex-direction:column;gap:12px}
.toast{background:#0b1316e6;border:1px solid var(--line);border-left:3px solid var(--teal);border-radius:14px;padding:12px 14px;font-size:13px;backdrop-filter:blur(8px);animation:fl 6s ease-in-out infinite}
.toast.r{border-left-color:var(--bad)}.toast.a{border-left-color:var(--amber)}.toast small{display:block;color:var(--mist);font:500 10px var(--mono);letter-spacing:.1em;margin-bottom:3px;text-transform:uppercase}
.toast:nth-child(2){animation-delay:-2s;margin-left:26px}.toast:nth-child(3){animation-delay:-4s}@keyframes fl{50%{transform:translateY(-7px)}}
.hstats{display:flex;gap:30px;margin-top:26px;flex-wrap:wrap}.hstats b{display:block;font:400 34px var(--disp);color:var(--teal)}.hstats span{font:500 10px var(--mono);letter-spacing:.12em;color:var(--mist);text-transform:uppercase}
.duo{display:grid;gap:22px;grid-template-columns:1fr 1.15fr;align-items:center}
.chat{display:flex;flex-direction:column;gap:12px}.msg{padding:14px 16px;border-radius:16px;font-size:14px;max-width:92%;border:1px solid var(--line)}
.msg.u{background:#12201f;align-self:flex-end;border-bottom-right-radius:4px}.msg.c{background:var(--ink2);border-bottom-left-radius:4px}.msg small{display:block;font:500 10px var(--mono);letter-spacing:.12em;color:var(--teal);margin-bottom:5px;text-transform:uppercase}
.mock{background:var(--ink2);border:1px solid var(--line);border-radius:20px;padding:18px;box-shadow:0 30px 80px #0008,0 0 60px #2bf0b412}
.mock .dots{display:flex;gap:6px;margin-bottom:14px}.mock .dots i{width:9px;height:9px;border-radius:50%;background:var(--line)}
.mrow{display:flex;align-items:center;gap:12px;padding:12px 4px;border-top:1px solid var(--line)}.mrow div{flex:1}.mrow b{display:block;font-size:14px}
.price{display:flex;flex-direction:column;gap:8px}.price.hot{border-color:var(--teal);box-shadow:0 0 50px #2bf0b41c}.price .big{margin:6px 0}.price ul{margin:6px 0 0;padding:0;list-style:none;color:var(--mist);font-size:14px}.price li{padding:5px 0}.price li:before{content:"✓  ";color:var(--teal)}
.soon{font:500 10px var(--mono);color:var(--amber);letter-spacing:.1em}
details{border-top:1px solid var(--line);padding:18px 0}details summary{cursor:pointer;font:500 22px var(--disp);list-style:none}details p{color:var(--mist);margin:10px 0 0;max-width:60ch}
footer{border-top:1px solid var(--line);padding:40px 28px;display:flex;justify-content:space-between;gap:20px;flex-wrap:wrap;color:var(--mist);font-size:14px}footer b{font:500 22px var(--disp);color:var(--bone)}footer b i{color:var(--teal);font-style:normal}
@media(max-width:900px){.duo{grid-template-columns:1fr}.feed,nav .links{display:none}}
.topbar{position:sticky;top:0;z-index:30;display:flex;justify-content:space-between;align-items:center;padding:13px 28px;background:#050a0cee;backdrop-filter:blur(12px);border-bottom:1px solid var(--line)}
.topbar b{font:500 22px var(--disp)}.topbar b i{color:var(--teal);font-style:normal}
.bar2{position:sticky;top:56px;z-index:20;display:flex;gap:12px;align-items:center;flex-wrap:wrap;padding:10px 0;background:#050a0cf5;backdrop-filter:blur(8px)}
.bar2 input{width:260px;margin:0}.bar2 .chips{margin:0}.bar2 .btn{margin:0}
@media(min-width:900px){.tw{overflow:visible}th{position:sticky;top:124px;background:var(--ink);z-index:10}}
@media(max-width:760px){.rail{display:none}.copy{max-width:none}}
@media(prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}[data-reveal]{opacity:1;transform:none}}
`;
export const js = `
(()=>{const rm=matchMedia('(prefers-reduced-motion: reduce)').matches,$=s=>document.querySelector(s),$$=s=>document.querySelectorAll(s);
setTimeout(()=>{const p=$('#pre');p&&p.classList.add('off')},rm?0:1100);
const io=new IntersectionObserver(e=>e.forEach(x=>{if(x.isIntersecting){x.target.classList.add('is-in');io.unobserve(x.target)}}),{rootMargin:'0px 0px -8% 0px'});
$$('[data-reveal]').forEach(e=>io.observe(e));
$$('[data-count]').forEach(e=>{const to=+e.dataset.count,t0=performance.now();const f=t=>{const p=Math.min((t-t0)/900,1);e.textContent=Math.round(to*(1-Math.pow(1-p,3)));if(p<1&&!rm)requestAnimationFrame(f)};rm?e.textContent=to:requestAnimationFrame(f)});
requestAnimationFrame(()=>document.body.classList.add('go'));
const st=$('#stage'),cards=[...$$('.vc')],cap=$('#cap'),copy=$('#copy'),bar=$('#bar');
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ez=t=>1-Math.pow(1-t,3);
const caps=['<b>01</b> &nbsp;Vendor submits their own details','<b>02</b> &nbsp;The gate checks every field','<b>03</b> &nbsp;Only a human can approve'];
function frame(){const y=scrollY,h=innerHeight;if(bar)bar.style.width=(y/Math.max(1,document.body.scrollHeight-h)*100)+'%';
if(!st)return;const p=rm?1:cl(y/(st.offsetHeight-h)),W=innerWidth,gw=Math.min(250,W*.42),cw=Math.min(250,W*.6);
cards.forEach((c,i)=>{const t=ez(cl((p-.06-i*.2)/.32)),pass=c.classList.contains('ok'),start=-(W/2+cw),stop=-(gw/2+cw/2+16),end=W/2+cw;
const x=pass?(t<.5?start+(0-start)*(t/.5):0)+(t>=.5?end*((t-.5)/.5)*.9:0):start+(stop-start)*t;
c.style.setProperty('--x',x+'px');c.style.top=(50+(i-1)*17)+'%';c.classList.toggle('done',t>.55)});
copy.style.opacity=1-cl(p/.16);copy.style.transform='translateY('+(-cl(p/.16)*40)+'px)';const fd=$('#feed');if(fd)fd.style.opacity=1-cl(p/.14);
cap.innerHTML=caps[p<.18?0:p<.82?1:2]}
frame();addEventListener('scroll',frame,{passive:true});addEventListener('resize',frame);
const secs=[...$$('[data-ch]')],rail=[...$$('.rail a')];
const so=new IntersectionObserver(e=>e.forEach(x=>{if(x.isIntersecting)rail.forEach(a=>a.classList.toggle('on',a.dataset.l===x.target.dataset.ch))}),{threshold:.35});secs.forEach(s=>so.observe(s));
const q=$('#q'),chips=$$('.chip');let f='all';
const run=()=>$$('tr.row').forEach(r=>{r.style.display=(f==='all'||r.dataset.st===f||(f==='flagged'&&r.dataset.fl==='1'))&&(!q||r.textContent.toLowerCase().includes(q.value.toLowerCase()))?'':'none'});
chips.forEach(c=>c.onclick=()=>{f=c.dataset.f;chips.forEach(x=>x.classList.toggle('on',x===c));run()});if(q)q.oninput=run})();
`;
const head = t => `<!doctype html><html lang=en><head><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>${t}</title>
<link rel=icon href=/favicon.svg><link rel=preconnect href=https://fonts.googleapis.com><link rel=preconnect href=https://fonts.gstatic.com crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Albert+Sans:wght@400;500;700&family=Bodoni+Moda:ital,wght@0,400;0,500;1,400&family=Martian+Mono:wght@400;500&display=swap" rel=stylesheet><style>${css}</style></head>`;
export const page = (title, body, bare = false) => `${head(title)}<body><div id=bar></div>${bare ? '' : '<div class=topbar><b>Vendor<i>Gate</i></b><span class=mono>Workspace</span></div>'}${body}<script>${js}</script></body></html>`;

export const DEMO_EMAIL = 'demo@vendorgate.app';
export const DEMO_PASS = process.env.DEMO_PASSWORD || 'Demo@12345';
export const landing = (demo = false) => page('VendorGate: stop vendor payment fraud', `
<div id=pre><div><b>Vendor<i>Gate</i></b><u></u></div></div>
<nav><b>Vendor<i>Gate</i></b><div class=links><a href="#how">Flow</a><a href="#catch">Checks</a><a href="#why">Why</a><a href="#pricing">Pricing</a><a href="#faq">FAQ</a><a href="/login">Log in</a></div><a class=btn href="#start" style=margin:0>Create workspace</a></nav>
<div class=rail><a href="#top" data-l=Gate></a><a href="#how" data-l=Flow></a><a href="#catch" data-l=Checks></a><a href="#why" data-l=Why></a><a href="#pricing" data-l=Pricing></a><a href="#faq" data-l=FAQ></a><a href="#start" data-l=Start></a></div>
<section class=stage id=stage data-ch=Gate><div class=pin>
<div class=copy id=copy><span class=mono>Vendor payment safety · India</span><h1>Pay vendors.<br><em>Not fraudsters.</em></h1>
<p>Tell Claude to onboard a vendor. We verify GSTIN, PAN, IFSC and bank accounts, and stop bank-detail swaps before money moves.</p>
<a class=btn href="#start">Start free</a><a class="btn ghost" href="#how">How it works</a>
<div class=hstats><div><b>₹0</b><span>AI cost to run</span></div><div><b>4</b><span>automatic checks</span></div><div><b>1 tap</b><span>human approval</span></div></div></div>
<div class=feed id=feed><div class=toast><small>Just now · Verified</small>GSTIN valid · Sharma Packaging</div><div class="toast r"><small>Blocked</small>Bank changed after approval · Zen Traders</div><div class="toast a"><small>Flagged</small>Account reused by another vendor</div></div>
<div class=gate><i></i><span class=mono>The Gate</span></div>
<div class="vc ok"><span class=mono>Acme Foods · GSTIN</span><b>29ABCDE1234F1Z5</b><em>✓ Checksum valid</em></div>
<div class="vc no"><span class=mono>Acme Foods · PAN</span><b>ABCDE9999X</b><em>⚠ Does not match GSTIN</em></div>
<div class="vc am"><span class=mono>Acme Foods · Bank</span><b>5010 •••• 4421</b><em>⚠ Used by another vendor</em></div>
<div class=cap id=cap></div></div></section>
<main class=wrap>
<section class=s id=how data-ch=Flow><span class=mono data-reveal>The flow</span><h2 class=sec data-reveal>Three characters. <em>One safe path.</em></h2><div class=grid>
<div class=card data-reveal style="--d:.05s"><span class=num>01 · FINANCE</span><h3>Asks Claude</h3><p class=mut>"Onboard Sharma Packaging from this email." Claude reads the mess and files it here.</p></div>
<div class=card data-reveal style="--d:.15s"><span class=num>02 · VENDOR</span><h3>Fills a link</h3><p class=mut>No account and no Claude. A wrong GSTIN or IFSC is refused on the spot.</p></div>
<div class=card data-reveal style="--d:.25s"><span class=num>03 · HUMAN</span><h3>Approves</h3><p class=mut>Red flags block approval. Every action lands in an audit trail. Export to CSV.</p></div></div></section>
<section class=s data-ch=Flow><span class=mono data-reveal>Claude → VendorGate</span><h2 class=sec data-reveal>You type. <em>It lands, checked.</em></h2>
<div class=duo><div class=chat data-reveal>
<div class="msg u"><small>You · in Claude</small>Onboard Sharma Packaging from this email. GSTIN 29ABCDE1234F1Z5, accounts@sharma.in.</div>
<div class="msg c"><small>Claude · vendorgate tool</small>Vendor created. I sent the vendor a link to confirm bank details. No red flags yet.</div>
<div class="msg u"><small>You</small>Which vendors are risky?</div>
<div class="msg c"><small>Claude · risk_report</small>Zen Traders: bank account already used by another vendor.</div></div>
<div class=mock data-reveal style="--d:.15s"><div class=dots><i></i><i></i><i></i></div><span class=mono>Vendor safety dashboard</span>
<div class=mrow><svg class=ring viewBox="0 0 44 44"><circle class=t cx=22 cy=22 r=18 /><circle class=v cx=22 cy=22 r=18 stroke="#2bf0b4" style="--o:99" /></svg><div><b>Sharma Packaging</b><span class=mut>Submitted · all checks passed</span></div><span class="b">submitted</span></div>
<div class=mrow><svg class=ring viewBox="0 0 44 44"><circle class=t cx=22 cy=22 r=18 /><circle class=v cx=22 cy=22 r=18 stroke="#ff5a5f" style="--o:40" /></svg><div><b>Zen Traders</b><span class=flag>⚠ Account reused by another vendor</span></div><span class="b hold">hold</span></div>
<div class=mrow><svg class=ring viewBox="0 0 44 44"><circle class=t cx=22 cy=22 r=18 /><circle class=v cx=22 cy=22 r=18 stroke="#2bf0b4" style="--o:113" /></svg><div><b>Acme Foods</b><span class=mut>Approved by Priya</span></div><span class="b approved">approved</span></div></div></div></section>
<section class=s id=catch data-ch=Checks><span class=mono data-reveal>Automatic checks</span><h2 class=sec data-reveal>What the gate <em>catches</em></h2>
<div class="chk good" data-reveal>✅ GSTIN passes the mod-36 checksum</div>
<div class="chk bad" data-reveal style="--d:.08s">🚩 PAN does not match the PAN inside the GSTIN</div>
<div class="chk bad" data-reveal style="--d:.16s">🚩 Bank account already used by another vendor</div>
<div class="chk bad" data-reveal style="--d:.24s">🚩 Bank changed after approval: verify by phone</div></section>
<section class=s id=why data-ch=Why><span class=mono data-reveal>Why not just Claude</span><h2 class=sec data-reveal>Claude thinks. <em>We remember.</em></h2><div class=grid>
<div class=card data-reveal><div class=big>Forgets</div><p class=mut>Claude can't recall last month's bank account to spot a duplicate. We can.</p></div>
<div class=card data-reveal style="--d:.1s"><div class=big>No login</div><p class=mut>Vendors don't have Claude. We host the form they open.</p></div>
<div class=card data-reveal style="--d:.2s"><div class=big>Human gate</div><p class=mut>Approval is deliberately not an AI tool, so an AI mistake can't move money.</p></div></div></section>
<section class=s id=pricing data-ch=Pricing><span class=mono data-reveal>Pricing</span><h2 class=sec data-reveal>One prevented fraud <em>pays for years</em></h2><div class=grid>
<div class="card price" data-reveal><span class=num>STARTER</span><div class=big>₹0</div><ul><li>Up to 10 vendors<li>All 4 automatic checks<li>Claude connector</ul></div>
<div class="card price hot" data-reveal style="--d:.1s"><span class=num>GROWTH</span><div class=big>₹1,999<small class=mut style="font:14px var(--sans)"> /month</small></div><ul><li>Unlimited vendors<li>Audit trail and CSV export<li>Bank-change alerts</ul></div>
<div class="card price" data-reveal style="--d:.2s"><span class=num>SCALE</span><div class=big>Talk to us</div><ul><li>Multiple approvers <span class=soon>SOON</span><li>Payment-rail integration <span class=soon>SOON</span></ul></div></div></section>
<section class=s id=faq data-ch=FAQ><span class=mono data-reveal>FAQ</span><h2 class=sec data-reveal>Questions, <em>answered</em></h2>
<div data-reveal><details><summary>Is there AI inside VendorGate?</summary><p>No. Your own Claude does the reading and writing. VendorGate runs plain, checkable code, so it costs us nothing for AI.</p></details>
<details><summary>Can Claude approve a vendor?</summary><p>No, by design. Claude can prepare and flag vendors. Only a person in the app can approve one.</p></details>
<details><summary>Do my vendors need an account?</summary><p>No. They open a link, enter their details and submit. Wrong GSTIN or IFSC values are refused immediately.</p></details>
<details><summary>What happens if a bank account changes later?</summary><p>The vendor goes back to review with a red flag asking you to verify by phone before approving again.</p></details></div></section>
<section class=s id=start data-ch=Start><div class=card data-reveal><h2 class=sec style=margin-bottom:8px>Create your <em>workspace</em></h2><p class=mut>Free to try. Takes ten seconds.</p>
<form method=post action=/signup>Company name<input name=business required placeholder="Acme Foods Pvt Ltd">Work email<input name=email type=email required placeholder="you@company.com">Password (min 6 characters)<input name=password type=password minlength=6 required><button>Create workspace →</button></form><p class=mut>Already have an account? <a href="/login">Log in</a></p>${demo ? `<p class=mut>Demo login: <code>${DEMO_EMAIL}</code> / <code>${DEMO_PASS}</code></p>` : ''}</div></section></main>
<footer><div><b>Vendor<i>Gate</i></b><br>Stop vendor-payment fraud before money moves.</div><div>Built on MCP · No AI inside<br>© 2026 VendorGate</div></footer>`, true);