// 기본값 출처: 자료조사팀 변수 조사 보고서(2026.10.29) + 팜인사이트 수정 종합 보고서(2026.11).
// 노지 건고추 농가가 노지형 스마트팜을 들일지 판단하는 도구. 고추 1작기 = 1년 기준.
export const groups = [
  {title:'기본 정보',open:true,fields:[
    ['area','재배 면적',1000,100,60000,10,'㎡','100㎡','60,000㎡','1평 = 3.3058㎡. 1마지기는 아래 마지기당 평수로 환산합니다.'],
    ['pyeongPerMajigi','1마지기 넓이',330,100,1000,10,'평','100평','1,000평','안동 농가 기준 330평(약 1,091㎡). 지역마다 다르니 고쳐 쓰세요.'],
    ['months','재배 기간',6,1,12,.5,'개월','1개월','12개월','노지 건고추는 5월 정식, 8~10월 수확하는 연 1작이 일반적입니다.'],
    ['fallowMonths','재배 사이 휴지 기간',6,0,48,.5,'개월','0개월','48개월','재배 + 휴지 = 12개월이면 연 1작. 풋마름병 밭은 3~4년 돌려짓기가 권장됩니다.'],
    ['targetYears','목표 투자금 회수 기간',5,1,30,.5,'년','1년','30년'],
  ]},
  {title:'노지형 스마트팜',open:true,fields:[
    ['smartFarm','스마트팜 시나리오',2,0,3,1,'','0 없음','3 상한','0 없음 · 1 A 하한(수량 ×1.021, 노동 ×0.897) · 2 B 중간(×1.041, ×0.758) · 3 C 상한(×1.06, ×0.62). 의성 마늘·안동 사과 실증 수치를 빌려 온 계수입니다. 고추 실측 자료는 없습니다.'],
    ['construction','1,000㎡당 노지형 장비비',7300000,0,300000000,100000,'원','0원','3억원','수전 시설 + 점적 라인 + 토양수분 센서 + 자동 제어기 + 비닐 멀칭. 730만원은 2019년 정책브리핑 예측치라 견적 후 고쳐 주세요.'],
    ['subsidyRate','장비비 정부 보조율',70,0,90,5,'%','0%','90%','안동시 보조율은 확인 중입니다.'],
    ['facilityLife','장비 사용 기간',10,3,30,1,'년','3년','30년','스마트팜 투자 회수 기간이 이보다 길면 경고합니다(팀 가정값).'],
  ]},
  {title:'생산과 판매',open:true,fields:[
    ['yieldPer1000','1,000㎡당 생산량(건고추)',239,0,10000,1,'kg','0kg','10,000kg','경북 노지 2025년 통계. 안동 농가 응답(1마지기 600근)은 330kg으로 낙관적인 값입니다.'],
    ['salePrice','건고추 판매 단가',15167,0,50000,1,'원/kg','0원','50,000원','서안동농협 산지가 2025.9 기준(9,100원/600g).'],
    ['fallowIncomePer10a','휴지기 작물 소득(10a당)',0,0,10000000,10000,'원','0원','1,000만원','고추를 쉬는 동안 시금치 등 다른 작물로 버는 소득. 연간 이익에 더합니다.'],
  ]},
  {title:'일손',fields:[
    ['dailyHours','수확기 1,000㎡당 하루 고용 시간',4,0,48,.5,'시간','0시간','48시간','고용한 사람의 시간을 모두 더한 값. 원본 가정값이라 농가 확인이 필요합니다.'],
    ['workdays','월 근무일수',25,0,31,1,'일','0일','31일'],
    ['laborMonths','수확기 고용 기간',1,.5,6,.5,'개월','0.5개월','6개월','안동 고추 농가 청취(2026.11): 수확기에만 고용, 기본 1개월·최소 2주. 나머지는 본인·가족이 일합니다.'],
    ['hourlyWage','고용 시급',11000,0,50000,100,'원','0원','50,000원'],
    ['totalHoursPer10a','10a당 총 노동시간',141.5,0,1000,.5,'시간','0시간','1,000시간','고추 10a당 노동 141.5시간(2024). 본인 노동 = 이 값 × 면적 × 노동 계수 − 고용 시간.'],
    ['minWage','본인 노동 시간 가치',10320,0,50000,10,'원/시간','0원','50,000원','줄어든 본인 노동시간을 돈으로 환산할 때 쓰는 값(2026 최저임금).'],
    ['transplanter','정식기 사용',0,0,1,1,'','0 안 씀','1 씀','쓰면 본인 노동이 10a당 10.8시간 줄어듭니다(정식 12.8 → 2시간).'],
    ['transplanterRent','정식기 임대료',0,0,5000000,10000,'원','0원','500만원','재배 1회 기타 비용에 더합니다. 안동 농기계 임대사업소 확인 중.'],
  ]},
  {title:'전기요금',fields:[
    ['contractKw','1,000㎡당 관수 펌프 계약전력',2,0,50,.5,'kW','0kW','50kW','가정값이라 견적 후 고쳐 주세요. 스마트팜이 없으면 0으로 계산합니다. 건조기 소비전력은 따로 더합니다.'],
    ['seasonKwh','1,000㎡당 작기 전체 전력 사용량',1700,0,20000,10,'kWh','0kWh','20,000kWh','재배 1회 전체 사용량(시설형 자료의 상한). 개월 수를 곱하지 않습니다.'],
    ['baseMonths','기본요금 내는 개월 수',6,0,12,1,'개월','0개월','12개월','한전 전기공급규정 제90조: 휴지를 신청하면 쓰지 않는 달은 기본요금이 없습니다.'],
    ['baseRate','kW당 월 기본요금',1150,0,10000,10,'원','0원','10,000원','한전 농사용(을) 저압, 2025.4.1 적용'],
    ['energyRate','kWh당 사용요금',65.9,0,500,.1,'원','0원','500원','한전 농사용(을) 저압, 2025.4.1 적용'],
    ['electricitySurcharge','전기요금 추가 요금률',12.7,0,50,.1,'%','0%','50%','부가세 10% + 전력산업기반기금 2.7%'],
  ]},
  {title:'고추 건조',fields:[
    ['dryRatio','건조율(생고추→건고추)',18.1,5,40,.1,'%','5%','40%','통계청 18.1%, 안동 농가 25%. 생고추 무게 = 건고추 ÷ 건조율'],
    ['dryerCapacity','건조기 1회 투입량(생고추)',200,10,2000,10,'kg','10kg','2,000kg','제품 예시: 소비전력 8.5kW, 생고추 약 200kg급'],
    ['dryerKw','건조기 소비전력',8.5,0,50,.5,'kW','0kW','50kW'],
    ['dryerHours','건조 1회 시간',48,0,120,1,'시간','0시간','120시간','50~60℃ 열풍 약 48시간(청양군 농업기술센터).'],
    ['dryerPrice','건조기 구입비',2400000,0,50000000,100000,'원','0원','5,000만원','초기 투자금에 더합니다. 이미 있으면 0원으로 두세요.'],
  ]},
  {title:'종자',fields:[
    ['areaPerPlant','포기당 재배 면적',.36,.1,2,.01,'㎡','0.1㎡','2㎡','1줄 120×30cm = 0.36㎡. 2줄(0.30㎡)로 바꿔도 생산량은 면적 기준이라 종자비만 늘어납니다.'],
    ['plantCountInput','실제 포기 수(직접 입력)',0,0,200000,10,'주','0 자동','200,000주','0이면 면적 ÷ 포기당 면적으로 계산합니다.'],
    ['seedPackPrice','종자 1봉 가격',120000,0,500000,1000,'원','0원','50만원'],
    ['seedPackSize','1봉 종자 수',1200,1,10000,1,'립','1립','10,000립'],
    ['germination','종자 발아율',95,10,100,1,'%','10%','100%','10년 저장 후에도 발아율 90% 이상(소은희 외 2014). 남는 종자는 다음 작기로 넘깁니다.'],
    ['carriedSeeds','지난 작기에서 남은 종자',0,0,10000,10,'립','0립','10,000립','첫해 구입 봉수에서 뺍니다. 작기 비용은 실제 쓴 립수로 계산합니다.'],
    ['seedlingPrice','모종 1주 가격',0,0,3000,10,'원','0원','3,000원','모종을 사서 심으면 입력하세요. 0원이면 씨앗부터 키우는 것으로 계산합니다.'],
  ]},
  {title:'비료 · 퇴비',fields:[
    ['baseBags','1,000㎡당 밑거름(21-17-17)',2.4,0,50,.1,'포','0포','50포','질소 권장량 10.2kg ÷ 0.21 ÷ 20kg'],
    ['basePrice','밑거름 1포 가격',18550,0,100000,50,'원','0원','100,000원','보조 후 가격(2026.10.20~). 농협 판매가는 23,100원'],
    ['topBags','1,000㎡당 웃거름(21-17-17)',2.1,0,50,.1,'포','0포','50포','질소 8.8kg ÷ 0.21 ÷ 20kg'],
    ['topPrice','웃거름 1포 가격',18550,0,100000,50,'원','0원','100,000원','보조 후 가격(2026.10.20~)'],
    ['compostBags','1,000㎡당 퇴비',100,0,300,5,'포','0포','300포','권장 2,000kg ÷ 20kg포'],
    ['compostPrice','퇴비 1포 가격',0,0,30000,100,'원','0원','30,000원','안동 지역농협 가격 조사 중이라 0원으로 두었습니다.'],
  ]},
  {title:'농약',fields:[
    ['pesticideUnits','1,000㎡당 1회 농약 단위',1,0,10,1,'개','0개','10개'],
    ['sprayCount','재배 기간 방제 횟수',13,0,30,1,'회','0회','30회','2025 농가 설문 최빈 구간 11~15회(65.9%)의 가운데 값'],
    ['pesticidePrice','1,000㎡당 1회 농약 비용',24800,0,200000,100,'원','0원','200,000원','통계 임시값 24,800원(2024 노지고추 농약비 ÷ 13회). 안동 농가는 66,900원(1마지기 73,000원).'],
  ]},
  {title:'기타 비용',fields:[
    ['otherCost','재배 1회 기타 비용',0,0,50000000,100000,'원','0원','5,000만원','수도·포장·운송 등 별도 지출을 더하세요.'],
    ['landRent','연간 토지 임차료',0,0,50000000,100000,'원','0원','5,000만원','빌린 땅이면 1년에 내는 전체 금액.'],
  ]},
];
export const fields = groups.flatMap(group=>group.fields);
export const defaults = Object.fromEntries(fields.map(([key,,value])=>[key,value]));

// 스마트팜 시나리오 계수(수정 종합 보고서 2026.11). 의성 마늘·안동 사과 실증 수치를 빌려 왔다.
export const SMART=[
  {label:'없음',yieldFactor:1,laborFactor:1},
  {label:'A 하한',yieldFactor:1.021,laborFactor:.897},
  {label:'B 중간',yieldFactor:1.041,laborFactor:.758},
  {label:'C 상한',yieldFactor:1.06,laborFactor:.62},
];
const ANDONG={pyeongPerMajigi:330,dryRatio:25,yieldPer1000:330,pesticidePrice:66900,sprayCount:13,pesticideUnits:1};
const M1=1091;
// 조사 자료에서 고를 수 있는 값 묶음. 선택하면 해당 입력값을 한 번에 바꾼다.
export const presets = [
  {id:'bundle',label:'시나리오 묶음',options:[
    {label:'A 통계 기본',values:{area:1000,yieldPer1000:239,dryRatio:18.1,salePrice:15167,smartFarm:0,pesticidePrice:24800},note:'1,000㎡ · 239kg · 건조율 18.1% · 15,167원 · 스마트팜 없음'},
    {label:'B 안동 1마지기',values:{...ANDONG,area:M1,salePrice:15167,smartFarm:0},note:'1,091㎡ · 330kg · 건조율 25% · 스마트팜 없음'},
    {label:'C 안동 + 스마트팜',values:{...ANDONG,area:M1,salePrice:15167,smartFarm:2},note:'B에 스마트팜 B 적용'},
    {label:'D′ 주업(단가 그대로)',values:{...ANDONG,area:5375,salePrice:15167,smartFarm:0},note:'5,375㎡ · 15,167원 · 스마트팜 없음'},
    {label:'D0 주업 + 최고가',values:{...ANDONG,area:5375,salePrice:20000,smartFarm:0},note:'5,375㎡ · 20,000원(낙관) · 스마트팜 없음'},
    {label:'D 주업 + 최고가 + 스마트팜',values:{...ANDONG,area:5375,salePrice:20000,smartFarm:2},note:'D0에 스마트팜 B 적용'},
    {label:'E 불리한 해',values:{...ANDONG,area:M1,yieldPer1000:305,salePrice:14000,smartFarm:0},note:'1,091㎡ · 305kg · 14,000원'},
  ]},
  {id:'smart',label:'스마트팜 시나리오',options:SMART.map((o,i)=>({label:o.label,values:{smartFarm:i},note:i?`수량 ×${o.yieldFactor} · 노동 ×${o.laborFactor}`:'장비비·펌프 전기 없음'}))},
  {id:'variety',label:'품종(종자)',options:[
    {label:'칼라짱 · 농우바이오',values:{seedPackPrice:120000,seedPackSize:1200},note:'1,200립 120,000원 (1립 100원)'},
    {label:'초특급 · 농우바이오',values:{seedPackPrice:135000,seedPackSize:1200},note:'1,200립 135,000원 (1립 112.5원)'},
    {label:'트리플탑 · 삼성종묘',values:{seedPackPrice:150000,seedPackSize:1200},note:'1,200립 150,000원 (1립 125원)'},
  ]},
  {id:'planting',label:'재식 방식',options:[
    {label:'1줄 120×30cm',values:{areaPerPlant:.36},note:'포기당 0.36㎡ · 1,000㎡당 2,778주'},
    {label:'2줄 150×40cm',values:{areaPerPlant:.3},note:'포기당 0.30㎡ · 생산량은 면적 기준이라 종자비만 늘어나요'},
  ]},
  {id:'yield',label:'생산량 기준',options:[
    {label:'경북 2025년',values:{yieldPer1000:239},note:'239kg/1,000㎡ (통계청)'},
    {label:'경북 3년 평균',values:{yieldPer1000:237},note:'2023~2025 평균 237kg'},
    {label:'경북 2023년(흉작)',values:{yieldPer1000:221},note:'221kg · 보수적 기준'},
    {label:'안동 2022년',values:{yieldPer1000:258},note:'258kg (안동시 농업기술센터)'},
    {label:'안동 농가 응답(낙관)',values:{yieldPer1000:330},note:'330kg · 1마지기 600근, 숙련 농가의 좋은 해'},
  ]},
  {id:'price',label:'판매 단가 기준',options:[
    {label:'서안동 산지가 2025.9',values:{salePrice:15167},note:'9,100원/600g'},
    {label:'서안동 산지가 2026.3',values:{salePrice:14000},note:'8,400원/600g · 최근 저점'},
    {label:'서안동 산지가 2024.7',values:{salePrice:17500},note:'10,500원/600g'},
    {label:'2024~26 최고가 평균(낙관)',values:{salePrice:20000},note:'12,000원/근 · 상품의 상단 가격'},
    {label:'직거래 (농가 판매가)',values:{salePrice:25000},note:'1근 15,000원 · 2025~2026 농가 판매글'},
  ]},
  {id:'dry',label:'건조율',options:[
    {label:'통계 18.1%',values:{dryRatio:18.1},note:'통계청 기준'},
    {label:'안동 농가 25%',values:{dryRatio:25},note:'안동 고추 농가 청취(2026.11)'},
  ]},
  {id:'pesticide',label:'농약 비용',options:[
    {label:'통계 임시값',values:{pesticidePrice:24800},note:'1,000㎡당 1회 24,800원'},
    {label:'안동 농가',values:{pesticidePrice:66900},note:'1,000㎡당 1회 66,900원 (1마지기 73,000원)'},
  ]},
  {id:'power',label:'전기 계약종별',options:[
    {label:'농사용(을) 저압',values:{baseRate:1150,energyRate:65.9},note:'기본 1,150원/kW · 65.9원/kWh'},
    {label:'농사용(을) 고압',values:{baseRate:1210,energyRate:68.6},note:'기본 1,210원/kW · 여름·겨울 68.6원/kWh (봄·가을 66.6원)'},
  ]},
];
export function matchPreset(preset,values){
  return preset.options.findIndex(option=>Object.entries(option.values).every(([key,value])=>Math.abs(values[key]-value)<1e-9));
}

export function sanitize(values={}) {
  return Object.fromEntries(fields.map(([key,,value,min,max])=>{
    const input=values[key];
    return [key,typeof input==='number'&&Number.isFinite(input)?Math.min(max,Math.max(min,input)):value];
  }));
}
function core(s){
  const sf=SMART[s.smartFarm]||SMART[0],on=s.smartFarm>0;
  const scale=s.area/1000;
  const facility=on?scale*s.construction:0;
  const smartInvestment=facility*(1-s.subsidyRate/100);
  const investment=smartInvestment+s.dryerPrice;
  const plantCount=s.plantCountInput>0?Math.round(s.plantCountInput):Math.ceil(s.area/s.areaPerPlant);
  const seedCount=Math.ceil(plantCount/(s.germination/100));
  // 작기 비용은 실제 쓴 립수만큼. 봉 단위 구매와 남는 립수는 첫해 구입액으로 따로 보여 준다.
  const buySeeds=Math.max(0,seedCount-s.carriedSeeds);
  const seedPacks=s.seedlingPrice>0?0:Math.ceil(buySeeds/s.seedPackSize);
  const seedPurchase=s.seedlingPrice>0?plantCount*s.seedlingPrice:seedPacks*s.seedPackPrice;
  const leftoverSeeds=s.seedlingPrice>0?0:seedPacks*s.seedPackSize-buySeeds;
  const seed=s.seedlingPrice>0?plantCount*s.seedlingPrice:seedCount*s.seedPackPrice/s.seedPackSize;
  // 수확기 고용 기간에만 인건비를 낸다.
  const hiredHours=s.dailyHours*scale*s.workdays*s.laborMonths;
  const labor=hiredHours*s.hourlyWage;
  const rateFactor=1+s.electricitySurcharge/100;
  const cyclesPerYear=12/(s.months+s.fallowMonths);
  // 계약전력 = 관수 펌프(스마트팜일 때만) + 건조기. 기본요금은 휴지 신청 전제로 계약 유지 개월만 낸다.
  const contractTotal=(on?s.contractKw*scale:0)+s.dryerKw;
  const baseFee=contractTotal*s.baseRate*s.baseMonths*rateFactor/cyclesPerYear;
  const energyFee=on?s.seasonKwh*scale*s.energyRate*rateFactor:0;
  const electricity=baseFee+energyFee;
  const totalYield=scale*s.yieldPer1000*sf.yieldFactor;
  const freshYield=totalYield/(s.dryRatio/100);
  const dryingBatches=totalYield>0&&s.dryerKw>0?Math.ceil(freshYield/s.dryerCapacity):0;
  const dryingKwh=dryingBatches*s.dryerKw*s.dryerHours;
  const drying=dryingKwh*s.energyRate*rateFactor;
  const fertilizer=Math.ceil(s.baseBags*scale)*s.basePrice+Math.ceil(s.topBags*scale)*s.topPrice;
  const compost=Math.ceil(s.compostBags*scale)*s.compostPrice;
  const pesticide=PEST(s,scale);
  const land=s.landRent/cyclesPerYear;
  const other=s.otherCost+(s.transplanter?s.transplanterRent:0);
  const costs={labor,electricity,drying,seed,fertilizer,compost,pesticide,land,other};
  const totalCost=Object.values(costs).reduce((a,b)=>a+b,0);
  const revenue=totalYield*s.salePrice;
  const profit=revenue-totalCost;
  const income=revenue-(totalCost-labor);
  const fallowIncome=s.fallowIncomePer10a*scale;
  const annualProfit=profit*cyclesPerYear+fallowIncome;
  const ownHours=Math.max(0,s.totalHoursPer10a*scale*sf.laborFactor-(s.transplanter?10.8*scale:0)-hiredHours);
  const payback=investment===0?0:annualProfit>0?investment/annualProfit:null;
  const breakeven=totalYield>0?totalCost/totalYield:null;
  const targetPrice=totalYield>0?(totalCost+(investment/s.targetYears-fallowIncome)/cyclesPerYear)/totalYield:null;
  return {sf,facility,smartInvestment,investment,plantCount,seedCount,seedPacks,seedPurchase,leftoverSeeds,hiredHours,contractTotal,baseFee,energyFee,freshYield,dryingBatches,dryingKwh,costs,totalCost,totalYield,revenue,profit,income,fallowIncome,cyclesPerYear,annualProfit,monthlyProfit:annualProfit/12,ownHours,payback,breakeven,targetPrice};
}
// 농약은 면적에 비례해 넣는다(보고서 시나리오 B~E 기준).
const PEST=(s,scale)=>s.pesticideUnits*scale*s.sprayCount*s.pesticidePrice;
function evaluate(s){
  const r=core(s);
  let smart=null;
  if(s.smartFarm>0){
    const b=core({...s,smartFarm:0});
    const extraProfit=r.annualProfit-b.annualProfit;
    const savedHours=(b.ownHours-r.ownHours)*r.cyclesPerYear;
    const timeValue=savedHours*s.minWage;
    const benefit=extraProfit+timeValue;
    smart={base:b,extraProfit,savedHours,timeValue,benefit,investment:r.smartInvestment,
      payback:r.smartInvestment===0?0:benefit>0?r.smartInvestment/benefit:null,
      cashPayback:r.smartInvestment===0?0:extraProfit>0?r.smartInvestment/extraProfit:null};
  }
  const judged=smart?smart.payback:r.payback;
  const met=judged!==null&&judged<=s.targetYears&&(smart?smart.benefit>0:r.annualProfit>0);
  return {...r,smart,met,lifeExceeded:smart!==null&&smart.payback!==null&&smart.payback>s.facilityLife};
}
export function calculate(input){return evaluate(sanitize(input));}
// 시나리오는 입력 범위를 넘을 수 있어 범위 검사 없이 단가·생산량만 바꿔 다시 계산한다(건조 횟수도 함께 바뀐다).
export function scenario(input,priceFactor,yieldFactor){
  const s=sanitize(input);
  return evaluate({...s,salePrice:s.salePrice*priceFactor,yieldPer1000:s.yieldPer1000*yieldFactor});
}
