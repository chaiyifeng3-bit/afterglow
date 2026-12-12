const $=s=>document.querySelector(s), esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const usd=n=>'$'+n.toLocaleString('en-US',{notation:'compact',maximumFractionDigits:2}),pct=n=>(n>0?'+':'')+n.toFixed(2);
const base=report.sol.usd_24h_change, stamp=t=>new Date(t*1000).toISOString().slice(0,16).replace('T',' ')+' UTC';
const pools=report.rows.filter(r=>r[7]&&Date.parse(r[7])<=report.start*1000-86400000).map(([name,dex,v,h,l,d,id,date,u])=>{
 const m=h*23/(v-h),e=d-base;
 return {name,dex,v,h,l,d,id,date,u,m,e,g:(e>0?0:2)+(m>=1?0:1)}
});
const colors=['#182537','#54d5ac','#ff8458','#af9ef1','#a4b5c6'],labels=['All pools','Beat SOL · kept pace','Beat SOL · slowed','At or below SOL · kept pace','At or below SOL · slowed'];
let active=0,shown=[];
const total=i=>pools.filter(x=>!i||x.g===i-1).length;
$('#stamp').textContent='SOLANA   /   '+stamp(report.end)+'   /   FIXED SNAPSHOT';
$('#lead').textContent='Across '+pools.length+' Solana pools, '+total(1)+' beat SOL’s '+pct(base)+'% daily return and sustained their trading pace.';
$('#ratio').textContent=total(2)+' of '+(total(1)+total(2));
$('#story').textContent='pools that outperformed SOL traded less in the last hour than their hourly average over the preceding 23. Among the rest, '+total(4)+' of '+(total(3)+total(4))+' slowed.';
function draw(){
 $('#choices').innerHTML=labels.map((t,i)=>'<button class="pick '+(active===i?'on':'')+'" aria-pressed="'+(active===i)+'"><em style="background:'+colors[i]+'"></em>'+t+'<b>'+total(i)+'</b></button>').join('');
 document.querySelectorAll('.pick').forEach((b,i)=>b.onclick=()=>{active=i;$('#q').value='';draw()});
 $('#grid').innerHTML=[...pools].sort((a,b)=>a.g-b.g).map(x=>'<b style="background:'+colors[x.g+1]+';opacity:'+(!active||active===x.g+1?1:.16)+'"></b>').join('');
 const k=$('#sort').value;
 shown=pools.filter(x=>(!active||active===x.g+1)&&(x.name+' '+x.dex).toLowerCase().includes($('#q').value.toLowerCase())).sort((a,b)=>b[k]-a[k]);
 $('#count').textContent=shown.length+' pools';
 $('#rows').innerHTML=shown.map(x=>'<tr><td><button>'+esc(x.name)+' ›</button><small>'+esc(x.dex)+' · '+x.id.slice(0,5)+'</small><td>'+usd(x.v)+'<td>'+usd(x.h)+'<td class="'+(x.m>=1?'up':'down')+'">'+(x.m>0&&x.m<.01?'&lt;0.01':x.m.toFixed(2))+'×<td class="'+(x.e>0?'up':'down')+'">'+pct(x.e)+' pp<td>'+usd(x.l)+'</tr>').join('');
 document.querySelectorAll('td button').forEach((b,i)=>b.onclick=()=>{
 const x=shown[i];
 openPanel(esc(x.name),'<p>'+esc(x.dex)+' · '+labels[x.g+1]+'</p><p>Last hour <b>'+usd(x.h)+'</b> across '+x.u+' unique traders. The prior hourly average was ('+usd(x.v)+' − '+usd(x.h)+') ÷ 23 = <b>'+usd((x.v-x.h)/23)+'</b>.</p><p>Base token '+pct(x.d)+'% minus SOL ('+pct(base)+'%) = <b>'+pct(x.e)+' percentage points</b>. Reserve was '+usd(x.l)+'. Small reserves can distort prices.</p><a href="https://www.geckoterminal.com/solana/pools/'+x.id+'" target="_blank" rel="noreferrer">'+x.id+'</a>')});
}
function openPanel(title,html){$('#detail').innerHTML='<h3>'+title+'</h3>'+html+'<small>CoinGecko API × GeckoTerminal · '+stamp(report.end)+'</small>';$('dialog').showModal()}
$('#how').onclick=()=>openPanel('Methodology','<p>We sampled five pages of GeckoTerminal’s Solana pools. '+report.rows.length+' distinct addresses had a daily return, reserve data and positive prior volume. We kept '+pools.length+' with at least 24 hours of recorded history.</p><p>Hourly pace = latest hour’s USD volume divided by the average hour in the prior 23. At least 1× means activity held up. Price leaders beat the CoinGecko SOL/USD 24h change as of '+stamp(report.sol.last_updated_at)+'. Differences are percentage points.</p><p>Pairs can repeat across venues. Listings favor active pools. Windows can differ by provider cache and fetch time. A single hour cannot prove persistent demand. No trading recommendation.</p>');
$('#q').oninput=$('#sort').onchange=draw;
$('#save').onclick=()=>{const a=document.createElement('a');a.download='afterglow.csv';a.href=URL.createObjectURL(new Blob([['Pool address,24h USD,1h USD,Pace,Vs SOL pp,Reserve USD,Source,Date',...shown.map(x=>[x.id,x.v,x.h,x.m,x.e,x.l,'CoinGecko + GeckoTerminal',stamp(report.end)].join(','))].join('\n')],{type:'text/csv'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)};
draw();
