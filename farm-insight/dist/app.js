import {groups,fields,defaults,presets,matchPreset,sanitize,calculate,scenario,SMART} from './model.js';
import {openWizard} from './wizard.js';

const $=selector=>document.querySelector(selector);
const format=(n,digits=0)=>new Intl.NumberFormat('ko-KR',{maximumFractionDigits:digits,minimumFractionDigits:digits}).format(n);
const won=n=>`${format(n)}원`;
const years=n=>n===null?'회수 불가':`${format(n,2)}년`;
const STORAGE_KEY='farm-insight-v4';
let state={...defaults},horizon=10,spread=20,view='dashboard',saveTimer,toastTimer,storageAvailable=true;
const ANSWERS_KEY='farm-insight-v4-answers';let answers={},firstVisit=true;
try{const saved=JSON.parse(localStorage.getItem(STORAGE_KEY)||'null');if(saved&&typeof saved==='object'){state=sanitize(saved);firstVisit=false;}answers=JSON.parse(localStorage.getItem(ANSWERS_KEY)||'{}')||{};}catch{storageAvailable=false;}

function fieldHTML(field){
  const [key,label,,min,max,step,unit,minLabel,maxLabel,hint]=field;
  const value=key==='scenarioSpread'?spread:state[key];
  return `<div class="slider-field"><div class="slider-heading"><label for="${key}-number">${label}</label><div class="number-wrap"><input id="${key}-number" data-key="${key}" type="number" inputmode="decimal" min="${min}" max="${max}" step="${step}" value="${value}" class="${max>=100000?'wide':''}" ${hint?`aria-describedby="${key}-hint"`:''}><span class="input-unit">${unit}</span></div></div><input class="range" id="${key}-range" data-key="${key}" type="range" min="${min}" max="${max}" step="${step}" value="${value}" aria-label="${label} 슬라이더" aria-valuetext="${format(value,step<1?2:0)} ${unit}" style="--fill:${(value-min)/(max-min)*100}%"><div class="range-limits"><span>${minLabel}</span><span>${maxLabel}</span></div>${hint?`<p class="field-hint" id="${key}-hint">${hint}</p>`:''}</div>`;
}
$('#controls-body').innerHTML=`<div class="wizard-entry"><div><strong>질문에 답해서 설정하기</strong><span>생산량·단가·스마트팜을 고르면 나머지 값이 정해져요.</span></div><button class="wz-open" id="wizard-open">다시 답하기</button></div><details class="preset-panel"><summary id="preset-title">조사 자료 값 바로 바꾸기</summary><p>수정 종합 보고서(2026.11)의 시나리오 A~E와 조사 값을 골라 아래 입력값에 한 번에 넣어요.</p>${presets.map(preset=>`<div class="preset-field"><label for="preset-${preset.id}">${preset.label}</label><select id="preset-${preset.id}" data-preset="${preset.id}"><option value="-1">직접 입력</option>${preset.options.map((option,i)=>`<option value="${i}">${option.label}</option>`).join('')}</select><small id="preset-${preset.id}-note"></small></div>`).join('')}</details>`+groups.map((group,i)=>`<details class="control-section" ${group.open?'open':''}><summary><span class="section-number">${String(i+1).padStart(2,"0")}</span>${group.title}</summary><div class="section-controls">${group.fields.map(fieldHTML).join('')}</div></details>`).join('');
$('#scenario-slider').innerHTML=fieldHTML(['scenarioSpread','가격·생산량 각각의 변동 폭',20,5,40,5,'%','±5%','±40%']);

function compact(n){
  const abs=Math.abs(n);
  if(abs>=100000000)return [format(n/100000000,2).replace(/0$/,'').replace(/\.0$/,''),'억원'];
  if(abs>=10000)return [format(n/10000),'만원'];
  return [format(n),'원'];
}
function metric(label,value,unit,detail,symbol,green=false){return `<article class="metric"><div class="metric-label">${label}<span class="metric-symbol" aria-hidden="true">${symbol}</span></div><div class="metric-value ${green?'green':''}">${value}<small>${unit}</small></div><p class="metric-detail">${detail}</p></article>`;}
function renderVerdict(r){
  const card=$('#verdict-card'),sm=r.smart,pb=sm?sm.payback:r.payback,gain=sm?sm.benefit:r.annualProfit;
  card.className=`verdict-card ${gain<=0?'negative':r.met?'':'caution'}`;
  let title,description,kicker,icon;
  if(sm){
    if(sm.benefit<=0){title='스마트팜으로 늘어나는 이익이 없어요.';description=`스마트팜이 없을 때보다 현금 이익이 ${won(Math.round(-sm.extraProfit))} 적고, 줄어든 본인 노동의 가치로도 메우지 못해요.`;kicker='스마트팜 증분 기준';icon='↘';}
    else if(sm.investment===0){title='스마트팜 장비비가 0원으로 설정되어 있어요.';description='회수할 장비비가 없어요. 견적을 넣으면 회수 기간을 확인할 수 있어요.';kicker='입력 조건 기준';icon='✓';}
    else{const cash=sm.cashPayback===null?'현금만 보면 회수되지 않아요':`현금만 보면 ${format(sm.cashPayback,1)}년`;
      title=r.met?'목표 기간 안에 스마트팜 장비비를 돌려받아요.':'스마트팜 장비비 회수가 목표보다 길어요.';
      description=`장비비 ${won(Math.round(sm.investment))}을 늘어난 현금 이익 ${won(Math.round(sm.extraProfit))}과 줄어든 본인 노동 ${format(sm.savedHours,1)}시간(${won(Math.round(sm.timeValue))})으로 약 ${format(sm.payback,1)}년에 회수해요. ${cash}.`;
      kicker=`스마트팜 증분 기준 · 목표 ${r.met?'충족':'미달'}`;icon='↗';}
  }else{
    if(r.annualProfit<=0){title='지금 조건에서는 운영 수익이 부족해요.';description=`연간 ${won(Math.round(Math.abs(r.annualProfit)))}의 손실이 예상돼요. 판매 단가와 운영비를 다시 살펴보세요.`;kicker='운영 조건 재검토';icon='↘';}
    else{title=`스마트팜 없이 연 ${won(Math.round(r.annualProfit))}을 벌어요.`;description=r.investment>0?`건조기 구입비 ${won(r.investment)}은 약 ${format(r.payback,1)}년에 회수해요. 위에서 스마트팜 시나리오를 고르면 들였을 때의 차이를 보여 드려요.`:'스마트팜 시나리오를 고르면 들였을 때의 차이를 보여 드려요.';kicker='스마트팜 없음 · 연 1작 기준';icon='✓';card.className='verdict-card';}
  }
  if(r.lifeExceeded){description+=` 회수 기간이 장비 사용 기간(${format(state.facilityLife,0)}년)보다 길어요.`;card.className='verdict-card caution';}
  card.innerHTML=`<div class="verdict-icon" aria-hidden="true">${icon}</div><div class="verdict-content"><div class="verdict-kicker">${kicker}</div><h3>${title}</h3><p>${description}</p></div><span class="verdict-stamp">목표 ${format(state.targetYears,1)}년</span>`;
}
function renderMetrics(r){
  const sm=r.smart,annual=compact(r.annualProfit),pb=sm?sm.payback:r.payback,inv=sm?sm.investment:r.investment;
  $('#metric-grid').innerHTML=metric('연간 현금 이익',annual[0],annual[1],`월평균 <strong>${format(r.monthlyProfit/10000,1)}만원</strong> · 소득 ${format((r.income*r.cyclesPerYear+r.fallowIncome)/10000)}만원`,'↗',r.annualProfit>0)
    +metric('본인 노동시간',format(r.ownHours*r.cyclesPerYear),'시간/년',sm?`스마트팜 없으면 ${format(sm.base.ownHours*r.cyclesPerYear)}시간 · 고용 ${format(r.hiredHours)}시간 별도`:`고용 ${format(r.hiredHours)}시간 별도`,'◷')
    +metric(sm?'스마트팜 투자 회수':'건조기 투자 회수',pb===null?'—':format(pb,1),pb===null?'회수 불가':'년',`${sm?'장비비':'건조기'} ${format(inv/10000)}만원 · 목표 <strong>${format(state.targetYears,1)}년</strong>`,'₩',r.met);
  $('#cycle-description').textContent=`연 ${format(r.cyclesPerYear,2).replace(/\.?0+$/,'')}작 기준 · 휴지 ${format(state.fallowMonths,1)}개월`;
  renderSmart(r);
}
function renderSmart(r){
  const sm=r.smart,el=$('#smart-compare');if(!el)return;
  if(!sm){el.innerHTML=`<p class="smart-empty">스마트팜 시나리오가 '없음'이에요. 설정의 노지형 스마트팜에서 A·B·C를 고르면 들였을 때와 비교해 보여 드려요.</p>`;return;}
  const b=sm.base,c=r.cyclesPerYear,m=n=>`${format(n/10000,1)}만원`;
  const rows=[['매출',b.revenue*c,r.revenue*c,m],['운영비',b.totalCost*c,r.totalCost*c,m],['현금 이익',b.annualProfit,r.annualProfit,m],['소득',b.income*c+b.fallowIncome,r.income*c+r.fallowIncome,m],['본인 노동시간',b.ownHours*c,r.ownHours*c,n=>`${format(n,1)}시간`],['손익분기 단가',b.breakeven,r.breakeven,n=>n===null?'—':`${format(Math.ceil(n))}원/kg`]];
  const yrs=n=>n===null?'회수 불가':`${format(n,1)}년`;
  el.innerHTML=`<div class="table-wrap"><table class="smart-table"><thead><tr><th scope="col">연간</th><th scope="col">스마트팜 없음</th><th scope="col">${SMART[state.smartFarm].label}</th><th scope="col">차이</th></tr></thead><tbody>${rows.map(([k,x,y,f])=>`<tr><th scope="row">${k}</th><td>${f(x)}</td><td>${f(y)}</td><td>${x===null||y===null?'—':(y-x>=0?'+':'−')+f(Math.abs(y-x)).replace('원/kg','원')}</td></tr>`).join('')}</tbody></table></div>
  <dl class="smart-summary"><div><dt>늘어난 현금 이익</dt><dd>${m(sm.extraProfit)}</dd></div><div><dt>줄어든 본인 노동 × ${format(state.minWage)}원</dt><dd>${format(sm.savedHours,1)}시간 · ${m(sm.timeValue)}</dd></div><div><dt>스마트팜 투자 회수 (시간 가치 포함)</dt><dd><strong>${yrs(sm.payback)}</strong></dd></div><div><dt>현금만 기준</dt><dd>${yrs(sm.cashPayback)}</dd></div><div><dt>총 투자 회수 (장비비 + 건조기 ÷ 현금 이익)</dt><dd>${yrs(r.payback)}</dd></div></dl>`;
}
function renderChart(r){
  const w=760,h=245,left=65,right=24,top=25,bottom=36,pw=w-left-right,ph=h-top-bottom;
  const inv=r.smart?r.smart.investment:r.investment,gain=r.smart?r.smart.benefit:r.annualProfit;const start=-inv/10000,end=(gain*horizon-inv)/10000;
  const rawMin=Math.min(0,start,end),rawMax=Math.max(Math.max(0,start,end),rawMin+100),span=rawMax-rawMin;
  const min=rawMin-span*.13,max=rawMax+span*.18;
  const x=t=>left+t/horizon*pw,y=v=>top+(max-v)/(max-min)*ph;
  const zeroY=y(0),points=Array.from({length:horizon+1},(_,i)=>[x(i),y((gain*i-inv)/10000)]);
  const line=points.map(p=>p.join(',')).join(' '),area=`${x(0)},${zeroY} ${line} ${x(horizon)},${zeroY}`;
  let markup=`<svg viewBox="0 0 ${w} ${h}" role="img" aria-labelledby="chart-title chart-description"><title id="chart-title">${horizon}년간 누적 현금흐름</title><desc id="chart-description">초기 ${won(-inv)}에서 ${horizon}년 후 ${won(gain*horizon-inv)}. 예상 회수 기간 ${years(r.smart?r.smart.payback:r.payback)}. 연간 수익을 균등 배분한 추정치.</desc><defs><linearGradient id="chart-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stop-color="#9fbd75" stop-opacity=".24"/><stop offset="100%" stop-color="#b9ce9a" stop-opacity=".02"/></linearGradient></defs>`;
  for(let i=0;i<5;i++){
    const v=rawMin+(Math.max(100,rawMax-rawMin))*i/4;
    markup+=`<line x1="${left}" x2="${w-right}" y1="${y(v)}" y2="${y(v)}" stroke="#eff2e9" stroke-dasharray="3 4"/><text x="${left-12}" y="${y(v)+3}" text-anchor="end" fill="#a6b098" font-size="9">${format(v)}</text>`;
  }
  for(let t=0;t<=horizon;t+=horizon/5)markup+=`<text x="${x(t)}" y="${h-13}" text-anchor="middle" fill="#a6b098" font-size="9">${t===0?'시작':`${t}년`}</text>`;
  markup+=`<line x1="${left}" x2="${w-right}" y1="${zeroY}" y2="${zeroY}" stroke="#c3ceb4"/><polygon points="${area}" fill="url(#chart-fill)"/><polyline points="${line}" fill="none" stroke="#718f53" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>`;
  if(state.targetYears<=horizon){const targetX=x(state.targetYears);markup+=`<line x1="${targetX}" x2="${targetX}" y1="${top}" y2="${h-bottom}" stroke="#b2bea0" stroke-dasharray="4 5"/><rect x="${Math.min(w-100,Math.max(left,targetX-37))}" y="3" width="74" height="18" rx="4" fill="#f0f4e9"/><text x="${Math.min(w-63,Math.max(left+37,targetX))}" y="15" text-anchor="middle" fill="#8b9c75" font-size="8">목표 ${format(state.targetYears,1)}년</text>`;}
  const pbk=r.smart?r.smart.payback:r.payback;if(pbk!==null&&pbk<=horizon&&gain>0){const px=x(pbk);const labelX=Math.max(left+4,Math.min(w-100,px-42));markup+=`<circle cx="${px}" cy="${zeroY}" r="6" fill="#eef4e4" stroke="#68874d" stroke-width="2"/><rect x="${labelX}" y="${zeroY-33}" width="88" height="22" rx="5" fill="#3c6446"/><text x="${labelX+44}" y="${zeroY-18}" text-anchor="middle" fill="white" font-size="9">${format(pbk,1)}년 · 투자금 회수</text>`;}
  for(let i=0;i<=horizon;i++){const v=(gain*i-inv)/10000;markup+=`<circle cx="${x(i)}" cy="${y(v)}" r="7" fill="transparent"><title>${i}년: ${won(v*10000)}</title></circle>`;}
  markup+='</svg>';$('#cashflow-chart').innerHTML=markup;
  const targetBalance=gain*state.targetYears-inv;
  $('#chart-title-text')&&($('#chart-title-text').textContent=r.smart?'스마트팜 장비비 회수 흐름':'건조기 구입비 회수 흐름');$('#chart-sub-text')&&($('#chart-sub-text').textContent=r.smart?'장비비를 뺀 뒤 해마다 늘어난 이익(현금 + 시간 가치)을 더한 값':'건조기 구입비를 뺀 뒤 해마다 현금 이익을 더한 값');$('#chart-footer').innerHTML=`<span>목표 ${format(state.targetYears,1)}년 후 <strong>${targetBalance>=0?'회수 후 잔여':'미회수 투자금'} ${format(Math.abs(targetBalance)/10000)}만원</strong></span><span>${horizon}년 후 누적 ${format((gain*horizon-inv)/10000)}만원</span>`;
}
function renderCosts(r){
  const entries=[['labor','수확기 인건비','#55764a'],['electricity','전기요금','#8ea66a'],['drying','건조 전기료','#a7b97e'],['seed','종자','#bbc998'],['fertilizer','비료','#d3ddbb'],['compost','퇴비','#c9b98f'],['pesticide','농약','#e0d6bb'],['land','토지 임차료','#b8a98a'],['other','기타','#e7e9e0']];
  let percent=0;const segments=entries.map(([key,,color])=>{const begin=percent;percent+=r.totalCost>0?r.costs[key]/r.totalCost*100:0;return `${color} ${begin}% ${percent}%`;});
  const background=r.totalCost>0?`conic-gradient(${segments.join(',')})`:'#edf1e7';
  $('#cost-breakdown').innerHTML=`<div class="cost-content"><div class="donut" style="background:${background}" role="img" aria-label="총 운영비 ${won(r.totalCost)}"><div class="donut-center"><small>총 운영비</small><strong>${format(r.totalCost/10000)}</strong><span>만원</span></div></div><div class="cost-legend">${entries.map(([key,label,color])=>`<div class="cost-row"><i class="cost-dot" style="background:${color}"></i><span>${label}</span><strong>${format(r.costs[key]/10000,1)}만원</strong></div>`).join('')}</div></div><div class="cycle-stats"><div><span>재배 1회 매출</span><strong>${format(r.revenue/10000)}만원</strong></div><div><span>재배 1회 현금 이익</span><strong>${format(r.profit/10000)}만원</strong></div><div><span>첫해 종자 구입</span><strong>${state.seedlingPrice>0?`모종 ${format(r.seedPurchase/10000,1)}만원`:`${r.seedPacks}봉 ${format(r.seedPurchase/10000,1)}만원 · ${format(r.leftoverSeeds)}립 남음`}</strong></div></div>`;
  const ceiling=Math.max(state.salePrice,r.targetPrice||0,r.breakeven||0,1)*1.2;
  const margin=r.targetPrice===null?null:state.salePrice-r.targetPrice;
  let message=margin===null?'생산량을 입력하면 손익분기 단가를 계산할 수 있어요.':margin>=0?`현재 단가는 목표 회수 단가보다 <strong>${won(Math.floor(margin))} 높아요.</strong>`:`목표 회수를 위해 현재 단가보다 <strong>${won(Math.ceil(-margin))} 더 필요해요.</strong>`;
  $('#breakeven-content').innerHTML=`<div class="breakeven-content"><div class="breakeven-row"><span>운영 손익분기 단가</span><strong>${r.breakeven===null?'—':format(Math.ceil(r.breakeven))} <small>원/kg</small></strong></div><div class="breakeven-row"><span>목표 ${format(state.targetYears,1)}년 회수에 필요한 단가</span><strong>${r.targetPrice===null?'—':format(Math.ceil(r.targetPrice))} <small>원/kg</small></strong></div><div class="price-gauge" aria-hidden="true"><div class="price-gauge-fill" style="width:${state.salePrice/ceiling*100}%"></div>${r.targetPrice!==null?`<span class="price-mark" style="left:${r.targetPrice/ceiling*100}%"></span>`:''}</div><div class="gauge-labels"><span>0원</span><span>현재 단가 ${won(state.salePrice)}</span></div><div class="breakeven-message">${message}</div></div>`;
}
function renderScenarios(){
  const configs=[['보수적 시나리오',1-spread/100,'cautious',`가격·생산량 각각 −${spread}%`],['기준 시나리오',1,'baseline','현재 입력값'],['낙관적 시나리오',1+spread/100,'optimistic',`가격·생산량 각각 +${spread}%`]];
  $('#scenario-grid').innerHTML=configs.map(([title,factor,className,detail])=>{const r=scenario(state,factor,factor);const pb=r.smart?r.smart.payback:r.payback;return `<article class="scenario ${className}"><div class="scenario-label">${title}</div><h3>${pb===null?'회수 불가':format(pb,1)}${pb!==null?'<small>년</small>':''}</h3><span class="scenario-badge ${r.met?'':'missed'}">${r.met?'목표 기간 충족':(r.smart?r.smart.benefit:r.annualProfit)<=0?'이익 부족':'목표 기간 초과'}</span><dl><div><dt>변동 조건</dt><dd>${detail}</dd></div><div><dt>판매 단가</dt><dd>${won(state.salePrice*factor)}/kg</dd></div><div><dt>1,000㎡당 생산량</dt><dd>${format(state.yieldPer1000*factor)}kg</dd></div><div><dt>연간 현금 이익</dt><dd>${format(r.annualProfit/10000)}만원</dd></div></dl></article>`;}).join('');
  const changes=[-spread,-spread/2,0,spread/2,spread];
  const percent=v=>v===0?'기준':`${v>0?'+':''}${format(v,1).replace(/\.0$/,'')}%`;
  $('#sensitivity-table').innerHTML=`<div class="table-wrap"><table class="sensitivity-table"><caption class="sr-only">행: 생산량 변화, 열: 판매 단가 변화. 각 셀은 투자금 회수 기간입니다.</caption><thead><tr><th scope="col">생산량 ↓ / 가격 →</th>${changes.map(v=>`<th scope="col">${percent(v)}</th>`).join('')}</tr></thead><tbody>${changes.map(y=>`<tr><th scope="row">${percent(y)}</th>${changes.map(p=>{const r=scenario(state,1+p/100,1+y/100);const pb=r.smart?r.smart.payback:r.payback;return `<td class="${r.met?'met':''} ${y===0&&p===0?'current':''}">${pb===null?'회수 불가':`${format(pb,1)}년`}</td>`;}).join('')}</tr>`).join('')}</tbody></table></div>`;
}
function syncPresets(){for(const preset of presets){const index=matchPreset(preset,state);$(`#preset-${preset.id}`).value=String(index);$(`#preset-${preset.id}-note`).textContent=index<0?'아래 입력값을 직접 바꾼 상태예요.':preset.options[index].note;}}
function render(){syncPresets();const result=calculate(state);const areaHint=$('#area-hint');if(areaHint)areaHint.textContent=`약 ${format(state.area/3.3058)}평 · ${format(state.area/(state.pyeongPerMajigi*3.3058),1)}마지기 (1마지기 = ${format(state.pyeongPerMajigi)}평 기준)`;renderVerdict(result);renderMetrics(result);renderChart(result);renderCosts(result);renderScenarios();}
function syncControl(key,value){
  const number=$(`#${key}-number`),range=$(`#${key}-range`);
  number.value=value;range.value=value;
  range.style.setProperty('--fill',`${(value-Number(range.min))/(Number(range.max)-Number(range.min))*100}%`);
  const unit=key==='scenarioSpread'?'%':fields.find(f=>f[0]===key)[6];
  range.setAttribute('aria-valuetext',`${format(value,Number(range.step)<1?2:0)} ${unit}`);
}
function save(){clearTimeout(saveTimer);saveTimer=setTimeout(()=>{try{localStorage.setItem(STORAGE_KEY,JSON.stringify(state));storageAvailable=true;$('#save-status').textContent='이 브라우저에 자동 저장되었어요';}catch{storageAvailable=false;$('#save-status').textContent='현재 브라우저에서는 자동 저장이 제한돼요';}},250);}
document.addEventListener('input',event=>{
  const target=event.target,key=target.dataset.key;if(!key)return;
  const value=target.valueAsNumber;if(!Number.isFinite(value))return;
  const min=Number(target.min),max=Number(target.max);
  if(target.type==='number'&&(value<min||value>max))return;
  if(key==='scenarioSpread'){spread=Math.max(min,Math.min(max,value));syncControl(key,spread);renderScenarios();return;}
  state[key]=Math.max(min,Math.min(max,value));syncControl(key,state[key]);render();save();
});
document.addEventListener('change',event=>{const target=event.target,key=target.dataset.key;if(!key||target.type!=='number')return;let value=target.valueAsNumber;if(!Number.isFinite(value))value=key==='scenarioSpread'?spread:state[key];value=Math.max(Number(target.min),Math.min(Number(target.max),value));if(key==='scenarioSpread')spread=value;else{state[key]=value;save();}syncControl(key,value);render();});
document.addEventListener('change',event=>{const select=event.target.closest('select[data-preset]');if(!select)return;const preset=presets.find(p=>p.id===select.dataset.preset),option=preset.options[Number(select.value)];if(!option){syncPresets();return;}Object.assign(state,option.values);for(const key of Object.keys(option.values))syncControl(key,state[key]);render();save();toast(`${preset.label}: ${option.label} 값을 적용했어요.`);});
function setView(next){view=next;for(const name of ['dashboard','scenarios','method']){$(`#${name}-view`).hidden=name!==next;}document.querySelectorAll('.main-nav [data-view]').forEach(button=>{button.classList.toggle('active',button.dataset.view===next);if(button.dataset.view===next)button.setAttribute('aria-current','page');else button.removeAttribute('aria-current');});if(next!=='dashboard'&&window.innerWidth<681)$('#main').scrollIntoView({behavior:'smooth',block:'start'});}
document.addEventListener('click',event=>{const button=event.target.closest('button[data-view],button[data-horizon]');if(!button)return;if(button.dataset.view)setView(button.dataset.view);else{horizon=Number(button.dataset.horizon);document.querySelectorAll('[data-horizon]').forEach(b=>{b.classList.toggle('active',b===button);b.setAttribute('aria-pressed',String(b===button));});renderChart(calculate(state));}});
function toast(message){clearTimeout(toastTimer);$('#toast').textContent=message;$('#toast').classList.add('visible');toastTimer=setTimeout(()=>$('#toast').classList.remove('visible'),2800);}
$('#reset-button').addEventListener('click',()=>{state={...defaults};for(const field of fields)syncControl(field[0],state[field[0]]);spread=20;syncControl('scenarioSpread',20);render();save();toast('모든 변수를 기본값으로 되돌렸어요.');});
$('#export-button').addEventListener('click',()=>{
  const r=calculate(state);
  const sm=r.smart,yr=n=>n===null?'회수 불가':Number(n.toFixed(2));
  const rows=[['팜인사이트 · 노지 건고추 스마트팜 경제성 분석 (연 1작 기준)'],['안내','입력 조건에 따른 추정치이며 실제 수익을 보장하지 않습니다.'],['생성 일시',new Date().toLocaleString('ko-KR',{timeZone:'Asia/Seoul'})],[],['입력 항목','값','단위'],...fields.map(([key,label,,,,,unit])=>[label,state[key],unit]),[],['결과','값','단위'],['스마트팜 시나리오',SMART[state.smartFarm].label,''],['초기 투자금',Math.round(r.investment),'원'],['필요 포기 수',r.plantCount,'주'],['필요 종자 수',r.seedCount,'립'],['첫해 구입 봉수',r.seedPacks,'봉'],['첫해 종자 구입액',Math.round(r.seedPurchase),'원'],['남는 종자',r.leftoverSeeds,'립'],['재배 1회 생산량(건고추)',Number(r.totalYield.toFixed(1)),'kg'],['생고추 환산량',Math.round(r.freshYield),'kg'],['건조 횟수',r.dryingBatches,'회'],...Object.entries(r.costs).map(([key,value])=>[({labor:'수확기 인건비',electricity:'전기요금',drying:'건조 전기료',seed:'종자',fertilizer:'비료',compost:'퇴비',pesticide:'농약',land:'토지 임차료',other:'기타'})[key],Math.round(value),'원']),['재배 1회 운영비',Math.round(r.totalCost),'원'],['재배 1회 매출',Math.round(r.revenue),'원'],['재배 1회 현금 이익',Math.round(r.profit),'원'],['재배 1회 소득',Math.round(r.income),'원'],['연간 현금 이익',Math.round(r.annualProfit),'원'],['월평균 현금 이익',Math.round(r.monthlyProfit),'원'],['본인 노동시간(재배 1회)',Number(r.ownHours.toFixed(1)),'시간'],['고용 노동시간(재배 1회)',Number(r.hiredHours.toFixed(1)),'시간'],['손익분기 단가',r.breakeven===null?'생산량 없음':Math.ceil(r.breakeven),'원/kg'],['총 투자 회수 기간',yr(r.payback),'년'],
    ...(sm?[['스마트팜 장비비(보조 후)',Math.round(sm.investment),'원'],['늘어난 현금 이익',Math.round(sm.extraProfit),'원/년'],['줄어든 본인 노동',Number(sm.savedHours.toFixed(1)),'시간/년'],['시간 가치',Math.round(sm.timeValue),'원/년'],['스마트팜 투자 회수(시간 가치 포함)',yr(sm.payback),'년'],['스마트팜 투자 회수(현금만)',yr(sm.cashPayback),'년']]:[]),['목표 기간 충족',r.met?'충족':'미충족','']];
  const csv='\uFEFF'+rows.map(row=>row.map(value=>`"${String(value).replaceAll('"','""')}"`).join(',')).join('\r\n');
  const filename='팜인사이트_경제성분석.csv';
  // claude.ai 아티팩트에서는 직접 다운로드가 막혀 있어 downloads 기능으로 저장한다. 일반 웹서버에서는 기존 방식 사용.
  (async()=>{
    const downloads=window.claude?.use?await window.claude.use('downloads'):null;
    if(downloads){try{await downloads.save({filename,data:csv});toast('분석 결과와 입력값을 CSV로 내보냈어요.');}catch(error){toast(error?.code==='declined'?'파일 저장을 취소했어요.':error?.code==='rate_limited'?'저장 창이 이미 열려 있어요.':'이 화면에서는 파일을 저장할 수 없어요.');}return;}
    const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));const link=document.createElement('a');link.href=url;link.download=filename;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('분석 결과와 입력값을 CSV로 내보냈어요.');
  })();
});
function startWizard(){openWizard($('#wizard'),{values:{...state},answers,preview:calculate,
  onFinish:(values,picked)=>{state=sanitize(values);answers=picked;for(const field of fields)syncControl(field[0],state[field[0]]);render();save();try{localStorage.setItem(ANSWERS_KEY,JSON.stringify(answers));}catch{}setView('dashboard');toast('답한 내용으로 분석을 채웠어요.');},
  onSkip:()=>{if(firstVisit){save();firstVisit=false;}$('#wizard-open').focus();}});}
$('#wizard-open').addEventListener('click',startWizard);
if(firstVisit)startWizard();
if(!storageAvailable)$('#save-status').textContent='현재 브라우저에서는 자동 저장이 제한돼요';
render();

// 홈 화면 설치(PWA). 서비스 워커가 등록되는 곳(GitHub Pages 등)에서만 설치 버튼을 보여 준다.
const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const isIOS=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
let installPrompt=null;
window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();installPrompt=event;if(!standalone)$('#install-button').hidden=false;});
window.addEventListener('appinstalled',()=>{$('#install-button').hidden=true;toast('홈 화면에 팜인사이트를 추가했어요.');});
if('serviceWorker' in navigator&&location.protocol==='https:'){
  navigator.serviceWorker.register('./sw.js').then(()=>{if(isIOS&&!standalone)$('#install-button').hidden=false;}).catch(()=>{});
}
$('#install-button').addEventListener('click',async()=>{
  if(installPrompt){installPrompt.prompt();const choice=await installPrompt.userChoice.catch(()=>null);if(choice?.outcome==='accepted')$('#install-button').hidden=true;installPrompt=null;return;}
  $('#install-hint').hidden=false;$('#install-hint-close').focus();
});
$('#install-hint-close').addEventListener('click',()=>{$('#install-hint').hidden=true;$('#install-button').focus();});
