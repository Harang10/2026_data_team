// 첫 방문 질문 흐름. 자료조사팀 색 분류(2026.11)를 따른다.
// 초록=농가 직접 입력, 빨강=종자, 파랑=스마트팜 모델, 보라=거름, 하양=농약. 노랑(고정값)은 묻지 않는다.
export const tags = {
  direct:{label:'직접 입력',color:'#4f9a6c'},
  seed:{label:'종자',color:'#d1473b'},
  smart:{label:'스마트팜 모델',color:'#3d6fd1'},
  fert:{label:'거름',color:'#8657c4'},
  pest:{label:'농약',color:'#8b9488'},
};

const M2=3.3058;
const majigi=(area,pm=330)=>area/(pm*M2);

export const questions = [
  {id:'area',tag:'direct',type:'number',title:'고추를 얼마나\n심을 계획인가요?',sub:'㎡로 넣어 주세요. 1평은 약 3.3㎡, 1마지기는 330평(약 1,091㎡)으로 계산해요.',
    field:{key:'area',unit:'㎡',min:100,max:60000,step:10},
    chips:[{label:'300평',value:1000},{label:'1마지기',value:1091},{label:'3마지기',value:3273},{label:'5마지기',value:5455}],
    extra:(v,d)=>`약 ${Math.round(v/M2).toLocaleString('ko-KR')}평 · ${majigi(v,d?.pyeongPerMajigi).toLocaleString('ko-KR',{maximumFractionDigits:1})}마지기`},
  {id:'variety',tag:'seed',type:'choice',title:'어떤 품종을\n심을 건가요?',sub:'품종에 따라 종자 가격이 정해져요.',
    options:[
      {label:'칼라짱',desc:'농우바이오 · 1,200립 120,000원',values:{seedPackPrice:120000,seedPackSize:1200}},
      {label:'초특급',desc:'농우바이오 · 1,200립 135,000원',values:{seedPackPrice:135000,seedPackSize:1200}},
      {label:'트리플탑',desc:'삼성종묘 · 1,200립 150,000원',values:{seedPackPrice:150000,seedPackSize:1200}},
    ],
    note:'품종별 수량 자료는 아직 없어 생산량은 다음 질문에서 따로 골라요.'},
  {id:'yield',tag:'direct',type:'choice',title:'1,000㎡에서 건고추를\n얼마나 거두나요?',sub:'말려서 판매하는 건고추 무게 기준이에요.',
    options:[
      {label:'통계 기준',desc:'239kg · 경북 노지 2025년',values:{yieldPer1000:239}},
      {label:'흉작 해',desc:'221kg · 경북 2023년',values:{yieldPer1000:221}},
      {label:'안동 농가 응답',desc:'330kg · 1마지기 600근 (낙관)',values:{yieldPer1000:330}},
    ],
    note:'330kg은 숙련 농가의 좋은 해 값이라 낙관적인 경우에 써요.'},
  {id:'dry',tag:'direct',type:'choice',title:'생고추를 말리면\n얼마나 남나요?',sub:'건조율이 높을수록 건조기를 덜 돌려요.',
    options:[
      {label:'통계 18.1%',desc:'생고추 100kg → 건고추 18.1kg',values:{dryRatio:18.1}},
      {label:'안동 농가 25%',desc:'생고추 100kg → 건고추 25kg',values:{dryRatio:25}},
    ]},
  {id:'channel',tag:'direct',type:'choice',title:'건고추는 kg당\n얼마에 파나요?',sub:'판매처와 해마다 값이 크게 달라요.',
    options:[
      {label:'공판장·농협 출하',desc:'15,167원/kg · 서안동 산지가 2025.9',values:{salePrice:15167}},
      {label:'최근 저점',desc:'14,000원/kg · 2026.3',values:{salePrice:14000}},
      {label:'최고가 평균',desc:'20,000원/kg · 2024~26 (낙관)',values:{salePrice:20000}},
      {label:'직거래',desc:'25,000원/kg · 1근 15,000원',values:{salePrice:25000}},
    ],
    note:'최고가는 상품의 상단 가격이에요. 직거래는 포장·택배를 직접 해야 해요.'},
  {id:'seedling',tag:'seed',type:'ox',title:'씨앗부터\n직접 키우나요?',sub:'모종을 사서 심으면 포기 수 × 모종 가격으로 계산해요.',
    options:[
      {label:'씨앗부터',mark:'O',desc:'종자 가격으로 계산',values:{seedlingPrice:0}},
      {label:'모종 구입',mark:'X',desc:'모종 1주 가격을 입력할게요',values:{seedlingPrice:140}},
    ]},
  {id:'carried',tag:'seed',type:'number',when:a=>a.seedling!==1,title:'지난해 남은 종자가\n있나요?',sub:'종자는 10년이 지나도 잘 발아해요. 남은 립수만큼 올해 덜 사요.',
    field:{key:'carriedSeeds',unit:'립',min:0,max:10000,step:10},
    chips:[{label:'없어요',value:0},{label:'300립',value:300},{label:'600립',value:600}],
    note:'운영비에는 실제로 쓴 립수만큼만 넣고, 첫해에 봉으로 사는 금액은 결과에 따로 보여 드려요.'},
  {id:'seedlingPrice',tag:'seed',type:'number',when:a=>a.seedling===1,title:'모종 1주는\n얼마인가요?',sub:'1,000㎡에 약 2,778주를 심어요.',
    field:{key:'seedlingPrice',unit:'원',min:10,max:3000,step:10},
    chips:[{label:'140원 · 통계 기준',value:140},{label:'300원',value:300},{label:'500원',value:500}],
    note:'140원은 2024 노지고추 종묘비(1,000㎡당 38.7만원) ÷ 2,778주로 낸 값이에요.'},
  {id:'disease',tag:'seed',type:'ox',title:'이 밭에서 풋마름병이\n난 적이 있나요?',sub:'병이 난 밭은 고추를 쉬고 다른 작물로 3~4년 돌려짓기를 권해요.',
    options:[
      {label:'있어요',mark:'O',desc:'3년 돌려짓기 · 고추는 4년에 1번',values:{fallowMonths:42}},
      {label:'없어요',mark:'X',desc:'매년 고추 1작',values:{fallowMonths:6}},
    ]},
  {id:'smart',tag:'smart',type:'choice',title:'노지형 스마트팜을\n들일 생각인가요?',sub:'점적 관수·토양수분 센서·자동 제어기로 물과 웃거름을 자동으로 줘요. 방제는 사람이 해요.',
    options:[
      {label:'안 들여요',desc:'지금처럼 농사지을 때 계산',values:{smartFarm:0}},
      {label:'효과 작게 (A)',desc:'수량 +2.1% · 노동 −10.3%',values:{smartFarm:1}},
      {label:'효과 중간 (B)',desc:'수량 +4.1% · 노동 −24.2%',values:{smartFarm:2}},
      {label:'효과 크게 (C)',desc:'수량 +6% · 노동 −38%',values:{smartFarm:3}},
    ],
    note:'의성 마늘·안동 사과 실증 수치를 빌려 온 값이에요. 고추 실측 자료는 아직 없어요.'},
  {id:'quote',tag:'smart',type:'number',when:a=>a.smart!==0,title:'1,000㎡당 장비비는\n얼마인가요?',sub:'견적이 없으면 730만원(2019년 예측치)으로 두세요.',
    field:{key:'construction',unit:'원',min:0,max:100000000,step:100000},
    chips:[{label:'500만원',value:5000000},{label:'730만원',value:7300000},{label:'1,000만원',value:10000000}],
    extra:v=>`${Math.round(v/10000).toLocaleString('ko-KR')}만원`},
  {id:'subsidy',tag:'smart',type:'choice',when:a=>a.smart!==0,title:'장비비 보조를\n얼마나 받나요?',sub:'안동시 보조율은 확인 중이에요.',
    options:[
      {label:'70%',desc:'보고서 기본값',values:{subsidyRate:70}},
      {label:'50%',desc:'국비 20% + 지방비 30%',values:{subsidyRate:50}},
      {label:'받지 않아요',desc:'장비비 전액 부담',values:{subsidyRate:0}},
    ]},
  {id:'power',tag:'smart',type:'choice',title:'전기는 어떤 계약으로\n쓸 예정인가요?',sub:'관수 펌프와 건조기는 농사용(을) 대상이에요.',
    options:[
      {label:'농사용(을) 저압',desc:'기본 1,150원/kW · 65.9원/kWh',values:{baseRate:1150,energyRate:65.9}},
      {label:'농사용(을) 고압',desc:'기본 1,210원/kW · 68.6원/kWh',values:{baseRate:1210,energyRate:68.6}},
      {label:'잘 모르겠어요',desc:'소규모 농가에 흔한 저압으로 계산해요',values:{baseRate:1150,energyRate:65.9}},
    ],
    note:'쓰지 않는 달은 휴지를 신청해 기본요금을 내지 않는다고 보고, 6개월만 계산해요.'},
  {id:'dryer',tag:'smart',type:'ox',title:'고추 건조기가\n이미 있나요?',sub:'없다면 구입비 240만원(8.5kW · 생고추 200kg급)을 초기 투자금에 더해요.',
    options:[
      {label:'있어요',mark:'O',desc:'구입비 0원 · 전기료만 계산',values:{dryerPrice:0}},
      {label:'없어요',mark:'X',desc:'새로 구입 240만원',values:{dryerPrice:2400000}},
    ]},
  {id:'compost',tag:'fert',type:'ox',title:'퇴비를\n사서 쓰나요?',sub:'권장량은 1,000㎡당 2,000kg(20kg 100포)이에요. 비료는 21-17-17 권장량으로 계산해요.',
    options:[
      {label:'사서 써요',mark:'O',desc:'1포 가격을 입력할게요',values:{compostBags:100},next:'compostPrice'},
      {label:'안 사요',mark:'X',desc:'직접 만들거나 쓰지 않아요',values:{compostBags:100,compostPrice:0}},
    ]},
  {id:'compostPrice',tag:'fert',type:'number',when:a=>a.compost===0,title:'퇴비 20kg 1포는\n얼마인가요?',sub:'지역농협 판매가를 넣어 주세요.',
    field:{key:'compostPrice',unit:'원',min:0,max:30000,step:100},
    chips:[{label:'3,000원',value:3000},{label:'5,000원',value:5000},{label:'8,000원',value:8000}]},
  {id:'spray',tag:'pest',type:'choice',title:'농약은 몇 번,\n얼마나 쓰나요?',sub:'1,000㎡에 한 번 칠 때 드는 비용 기준이에요.',
    options:[
      {label:'적게 · 8회',desc:'통계 1회 24,800원',values:{sprayCount:8,pesticidePrice:24800,pesticideUnits:1}},
      {label:'보통 · 13회',desc:'통계 1회 24,800원 · 농가 65.9%',values:{sprayCount:13,pesticidePrice:24800,pesticideUnits:1}},
      {label:'많이 · 18회',desc:'통계 1회 24,800원',values:{sprayCount:18,pesticidePrice:24800,pesticideUnits:1}},
      {label:'안동 농가 · 13회',desc:'1회 66,900원 (1마지기 73,000원)',values:{sprayCount:13,pesticidePrice:66900,pesticideUnits:1}},
    ],
    note:'통계값 24,800원은 임시값(2024 노지고추 농약비 ÷ 13회)이에요.'},
  {id:'labor',tag:'direct',type:'multi',title:'수확기에 사람을\n얼마나 쓰나요?',sub:'고용 인건비는 수확기에만 내요. 나머지 일은 본인·가족이 한다고 계산해요.',
    fields:[
      {key:'dailyHours',label:'1,000㎡당 하루 고용 시간',unit:'시간',min:0,max:48,step:.5},
      {key:'workdays',label:'한 달 근무일',unit:'일',min:0,max:31,step:1},
      {key:'laborMonths',label:'고용 기간',unit:'개월',min:.5,max:6,step:.5},
      {key:'hourlyWage',label:'시급',unit:'원',min:0,max:50000,step:100},
    ],
    note:'안동 고추 농가는 수확기 1개월(최소 2주)만 사람을 써요.'},
  {id:'transplanter',tag:'direct',type:'ox',title:'모를 심을 때\n정식기를 빌려 쓰나요?',sub:'정식기를 쓰면 10a당 정식 시간이 12.8시간에서 2시간으로 줄어요.',
    options:[
      {label:'빌려 써요',mark:'O',desc:'임대료를 입력할게요',values:{transplanter:1}},
      {label:'손으로 심어요',mark:'X',desc:'임대료 없음',values:{transplanter:0,transplanterRent:0}},
    ]},
  {id:'transplanterRent',tag:'direct',type:'number',when:a=>a.transplanter===0,title:'정식기 임대료는\n얼마인가요?',sub:'재배 1번에 내는 금액이에요.',
    field:{key:'transplanterRent',unit:'원',min:0,max:5000000,step:10000},
    chips:[{label:'5만원',value:50000},{label:'10만원',value:100000},{label:'20만원',value:200000}],
    extra:v=>`${Math.round(v/10000).toLocaleString('ko-KR')}만원`,
    note:'안동 농기계 임대사업소 보유 여부와 임대료는 확인 중이에요.'},
  {id:'land',tag:'direct',type:'ox',title:'고추를 심을 땅은\n내 땅인가요?',sub:'빌린 땅이면 해마다 나가는 임차료를 비용에 넣어요.',
    options:[
      {label:'내 땅',mark:'O',desc:'임차료 없음',values:{landRent:0}},
      {label:'빌린 땅',mark:'X',desc:'1년 임차료를 입력할게요',values:{landRent:1000000}},
    ]},
  {id:'landRent',tag:'direct',type:'number',when:a=>a.land===1,title:'1년 임차료는\n얼마인가요?',sub:'빌린 땅 전체에 1년 동안 내는 금액이에요.',
    field:{key:'landRent',unit:'원',min:0,max:50000000,step:100000},
    chips:[{label:'50만원',value:500000},{label:'100만원',value:1000000},{label:'200만원',value:2000000}],
    extra:v=>`${Math.round(v/10000).toLocaleString('ko-KR')}만원`},
  {id:'fallowCrop',tag:'direct',type:'number',title:'고추를 쉬는 동안\n다른 작물을 키우나요?',sub:'시금치 같은 휴지기 작물 소득을 10a(1,000㎡)당으로 넣어 주세요. 없으면 0원이에요.',
    field:{key:'fallowIncomePer10a',unit:'원',min:0,max:10000000,step:10000},
    chips:[{label:'안 키워요',value:0},{label:'50만원',value:500000},{label:'100만원',value:1000000}],
    extra:v=>`${Math.round(v/10000).toLocaleString('ko-KR')}만원`},
  {id:'other',tag:'direct',type:'number',title:'포장·운송 같은\n다른 비용이 있나요?',sub:'재배 1번에 드는 비용을 모두 더해 주세요. 없으면 0원이에요.',
    field:{key:'otherCost',unit:'원',min:0,max:50000000,step:100000},
    chips:[{label:'없어요',value:0},{label:'50만원',value:500000},{label:'100만원',value:1000000}],
    extra:v=>`${Math.round(v/10000).toLocaleString('ko-KR')}만원`},
  {id:'target',tag:'direct',type:'number',title:'투자금을 몇 년 안에\n돌려받고 싶나요?',sub:'스마트팜을 들이면 스마트팜 장비비, 아니면 건조기 구입비 기준이에요.',
    field:{key:'targetYears',unit:'년',min:1,max:30,step:.5},
    chips:[{label:'3년',value:3},{label:'5년',value:5},{label:'10년',value:10}]},
];

const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fmt=(n,step=1)=>Number(n).toLocaleString('ko-KR',{maximumFractionDigits:step<1?1:0});

export function openWizard(root,{values,answers={},preview,onFinish,onSkip}){
  let draft={...values},picked={...answers},path=[],index=0;
  const visible=()=>questions.filter(q=>!q.when||q.when(picked));
  const current=()=>visible()[index];
  root.hidden=false;document.body.classList.add('wizard-open');

  function apply(q,optionIndex){picked[q.id]=optionIndex;Object.assign(draft,q.options[optionIndex].values);}
  function canNext(q){return q.type==='number'||q.type==='multi'||picked[q.id]!==undefined;}
  function next(){const list=visible();if(index<list.length-1){index++;draw();}else drawResult();}
  function back(){if(index>0){index--;draw();}else drawIntro();}

  function shell(inner,{progress=null,backLabel='이전'}={}){
    root.innerHTML=`<div class="wz" role="dialog" aria-modal="true" aria-labelledby="wz-title"><div class="wz-top">${progress===null?'<span></span>':`<button class="wz-back" data-act="back" aria-label="${backLabel}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><div class="wz-progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(progress*100)}"><i style="width:${progress*100}%"></i></div>`}<button class="wz-skip" data-act="skip">건너뛰기</button></div><div class="wz-body">${inner}</div></div>`;
    root.querySelector('h2,[data-focus]')?.focus({preventScroll:true});
  }
  function drawIntro(){
    shell(`<div class="wz-intro"><div class="wz-hero" aria-hidden="true"><span>🌶</span></div><h2 id="wz-title" tabindex="-1">노지 건고추에 스마트팜,<br>들일 만한지 계산해요</h2><p>질문 ${questions.filter(q=>!q.when).length}개에 답하면 현금 이익, 본인 노동시간, 스마트팜을 들였을 때의 차이를 바로 보여 드려요. 연 1작 기준이에요. 답은 나중에 언제든 바꿀 수 있어요.</p><ul class="wz-legend">${Object.values(tags).map(t=>`<li><i style="background:${t.color}"></i>${t.label}</li>`).join('')}</ul></div><div class="wz-cta"><button class="wz-primary" data-act="start">시작하기</button></div>`);
  }
  function draw(){
    const q=current(),list=visible(),tag=tags[q.tag];
    let body='';
    if(q.type==='choice')body=`<div class="wz-options" role="radiogroup" aria-labelledby="wz-title">${q.options.map((o,i)=>`<button class="wz-option ${picked[q.id]===i?'on':''}" role="radio" aria-checked="${picked[q.id]===i}" data-pick="${i}"><strong>${esc(o.label)}</strong><span>${esc(o.desc)}</span></button>`).join('')}</div>`;
    else if(q.type==='ox')body=`<div class="wz-ox" role="radiogroup" aria-labelledby="wz-title">${q.options.map((o,i)=>`<button class="wz-oxbtn ${o.mark==='O'?'o':'x'} ${picked[q.id]===i?'on':''}" role="radio" aria-checked="${picked[q.id]===i}" data-pick="${i}"><b aria-hidden="true">${o.mark}</b><strong>${esc(o.label)}</strong><span>${esc(o.desc)}</span></button>`).join('')}</div>`;
    else if(q.type==='number'){const f=q.field,v=draft[f.key];body=`<label class="wz-number"><span class="sr-only">${esc(q.title)}</span><input id="wz-${f.key}" data-field="${f.key}" type="number" inputmode="decimal" min="${f.min}" max="${f.max}" step="${f.step}" value="${v}" data-focus><em>${f.unit}</em></label><p class="wz-extra" id="wz-extra">${q.extra?esc(q.extra(v,draft)):''}</p><div class="wz-chips">${q.chips.map(c=>`<button class="wz-chip ${Number(v)===c.value?'on':''}" data-chip="${c.value}">${esc(c.label)}</button>`).join('')}</div>`;}
    else if(q.type==='multi')body=`<div class="wz-multi">${q.fields.map(f=>`<label class="wz-row"><span>${esc(f.label)}</span><span class="wz-rowinput"><input id="wz-${f.key}" data-field="${f.key}" type="number" inputmode="decimal" min="${f.min}" max="${f.max}" step="${f.step}" value="${draft[f.key]}"><em>${f.unit}</em></span></label>`).join('')}</div><p class="wz-extra" id="wz-extra"></p>`;
    shell(`<div class="wz-q"><span class="wz-tag"><i style="background:${tag.color}"></i>${tag.label}</span><h2 id="wz-title" tabindex="-1">${esc(q.title).replace(/\n/g,'<br>')}</h2><p class="wz-sub">${esc(q.sub)}</p>${body}${q.note?`<p class="wz-note">${esc(q.note)}</p>`:''}</div><div class="wz-cta"><button class="wz-primary" data-act="next" ${canNext(q)?'':'disabled'}>${index===list.length-1?'결과 보기':'다음'}</button></div>`,{progress:(index+1)/(list.length+1)});
    if(q.type==='multi')updateLabor();
  }
  function updateLabor(){const el=root.querySelector('#wz-extra');if(!el)return;const hours=draft.dailyHours*draft.area/1000*draft.workdays*draft.laborMonths;el.textContent=`수확기 ${fmt(draft.laborMonths,.5)}개월 고용 ${fmt(Math.round(hours))}시간 · 인건비 약 ${fmt(Math.round(hours*draft.hourlyWage/10000))}만원`;}
  function drawResult(){
    const r=preview(draft),man=n=>`${fmt(Math.round(n/10000))}만원`,sm=r.smart;
    const pb=sm?sm.payback:r.payback,loss=sm?sm.benefit<=0:r.annualProfit<=0,ok=r.met;
    const head=loss?(sm?'스마트팜으로 늘어나는<br>이익이 없어요':'지금 조건으로는<br>운영 수익이 부족해요'):pb===0?'회수할<br>투자금이 없어요':ok?`약 ${fmt(pb.toFixed(1),.5)}년이면<br>${sm?'스마트팜 장비비를':'투자금을'} 돌려받아요`:`회수까지 약 ${fmt(pb.toFixed(1),.5)}년,<br>목표보다 길어요`;
    const rows=[['연간 현금 이익',`${man(r.annualProfit)}`,r.annualProfit<0],['소득 (본인 노동 미포함)',man(r.income*r.cyclesPerYear+r.fallowIncome),false],['본인 노동시간',`연 ${fmt(Math.round(r.ownHours*r.cyclesPerYear))}시간`,false],
      ...(sm?[['스마트팜 장비비',man(sm.investment),false],['늘어난 현금 이익',man(sm.extraProfit),sm.extraProfit<0],['줄어든 본인 노동',`${fmt(Math.round(sm.savedHours))}시간`,false]]:[['초기 투자금(건조기)',man(r.investment),false],['손익분기 단가',r.breakeven===null?'—':`${fmt(Math.ceil(r.breakeven))}원/kg`,false]])];
    shell(`<div class="wz-q wz-result"><span class="wz-tag"><i style="background:${ok?'#4f9a6c':loss?'#b36150':'#a87827'}"></i>계산 완료 · 연 1작 기준</span><h2 id="wz-title" tabindex="-1">${head}</h2><dl class="wz-summary">${rows.map(([k,v,neg])=>`<div><dt>${k}</dt><dd class="${neg?'neg':''}">${v}</dd></div>`).join('')}</dl><p class="wz-note">${sm?'회수 기간은 스마트팜 장비비 ÷ (늘어난 현금 이익 + 줄어든 본인 노동 × 최저임금)이에요. ':''}입력한 답과 조사 자료로 낸 추정치예요.</p></div><div class="wz-cta"><button class="wz-secondary" data-act="back">답 고치기</button><button class="wz-primary" data-act="finish">대시보드에서 자세히 보기</button></div>`,{progress:1});
    index=visible().length;
  }
  function close(){root.hidden=true;root.innerHTML='';document.body.classList.remove('wizard-open');root.removeEventListener('click',onClick);root.removeEventListener('input',onInput);root.removeEventListener('keydown',onKey);}
  function onClick(e){
    const b=e.target.closest('button');if(!b)return;
    if(b.dataset.act==='start'){index=0;draw();}
    else if(b.dataset.act==='skip'){close();onSkip?.();}
    else if(b.dataset.act==='back'){if(index>=visible().length){index=visible().length-1;draw();}else back();}
    else if(b.dataset.act==='next'){if(!b.disabled)next();}
    else if(b.dataset.act==='finish'){close();onFinish(draft,picked);}
    else if(b.dataset.pick!==undefined){const q=current();apply(q,Number(b.dataset.pick));draw();root.querySelector(`[data-pick="${b.dataset.pick}"]`)?.focus();}
    else if(b.dataset.chip!==undefined){const q=current();draft[q.field.key]=Number(b.dataset.chip);draw();}
  }
  function onInput(e){
    const input=e.target.closest('input[data-field]');if(!input)return;
    const v=input.valueAsNumber;if(!Number.isFinite(v))return;
    draft[input.dataset.field]=Math.min(Number(input.max),Math.max(Number(input.min),v));
    const q=current();
    if(q?.type==='number'){root.querySelector('#wz-extra').textContent=q.extra?q.extra(draft[q.field.key],draft):'';root.querySelectorAll('.wz-chip').forEach(c=>c.classList.toggle('on',Number(c.dataset.chip)===draft[q.field.key]));}
    else updateLabor();
  }
  function onKey(e){if(e.key==='Enter'&&e.target.matches('input')){e.preventDefault();next();}if(e.key==='Escape'){close();onSkip?.();}}
  root.addEventListener('click',onClick);root.addEventListener('input',onInput);root.addEventListener('keydown',onKey);
  drawIntro();
}
