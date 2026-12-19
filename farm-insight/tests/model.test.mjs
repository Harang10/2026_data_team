import {test} from 'node:test';
import assert from 'node:assert/strict';
import {defaults,presets,matchPreset,calculate,sanitize,scenario,SMART} from '../dist/model.js';
import {questions} from '../dist/wizard.js';

const close=(a,b,eps=1e-6)=>assert.ok(Math.abs(a-b)<eps,`${a} ≠ ${b}`);
const man=(a,b,eps=.06)=>close(a/10000,b,eps); // 만원 단위, 보고서 반올림 허용
// 보고서 검증값은 통계 생산량 239kg 기준이다(앱 기본값은 안동 농가 330kg).
const report={...defaults,yieldPer1000:239};
const none={...report,smartFarm:0};

// 원본 파이썬 모델(smartfarm_economics.py)과 같은 조건: 새 입력은 예전 값으로 고정한다(보고서 6-5).
// 수량 계수는 생산량을 계수로 나눠 상쇄하고, 연 2작(재배 6 + 휴지 0)과 기본요금 12개월로 예전 식을 재현한다.
const legacy={...defaults,smartFarm:2,yieldPer1000:3000/1.041,salePrice:7000,construction:120000000,subsidyRate:0,dryerKw:0,dryerPrice:0,
  laborMonths:6,dailyHours:4,workdays:25,hourlyWage:11000,contractKw:10,seasonKwh:2000*6,baseMonths:12,baseRate:1200,energyRate:60,electricitySurcharge:14,
  areaPerPlant:.5,germination:100,seedPackPrice:150,seedPackSize:1,baseBags:5,basePrice:26500,topBags:3,topPrice:25000,compostBags:0,sprayCount:6,pesticidePrice:25000,
  months:6,fallowMonths:0};
test('legacy inputs match the original Python model (smartfarm_economics.py)',()=>{
  const r=calculate(legacy);assert.equal(r.investment,120000000);assert.equal(r.seedCount,2000);close(r.totalYield,3000,1e-9);
  close(r.costs.seed,300000);close(r.costs.labor,6600000);close(r.costs.electricity,902880,.001);assert.equal(r.costs.fertilizer,207500);close(r.costs.pesticide,150000);
  close(r.totalCost,8160380,.001);close(r.revenue,21000000,1e-6);close(r.profit,12839620,.001);close(r.payback,4.673035494041883,1e-6);
});
test('report defaults (1,000㎡, smart farm B) match the verification values',()=>{
  const r=calculate(report);
  man(r.investment,459);man(r.revenue,377.4);man(r.costs.labor,110);man(r.costs.electricity,20.8);man(r.costs.drying,21.2);
  man(r.costs.seed,29.25);man(r.costs.fertilizer,11.13);man(r.costs.pesticide,32.24);
  man(r.totalCost,224.6);man(r.profit,152.7);man(r.income,262.7);close(r.breakeven,9027,2);close(r.ownHours,7.3,.1);
  assert.equal(r.cyclesPerYear,1);man(r.monthlyProfit,12.7,.05);
});
test('no smart farm: cash profit 152.1만원 and electricity 6.6만원',()=>{
  const r=calculate(none);man(r.profit,152.1);man(r.costs.electricity,6.6);man(r.investment,240);close(r.breakeven,8803,3);close(r.ownHours,41.5,.1);assert.equal(r.smart,null);
});
test('smart farm increment: 34.2 hours saved and about 6.1 years payback',()=>{
  const sm=calculate(report).smart;man(sm.extraProfit,.7,.1);close(sm.savedHours,34.2,.1);man(sm.timeValue,35.3);man(sm.investment,219);close(sm.payback,6.1,.05);
  assert.ok(sm.cashPayback>100,'cash alone barely recovers');
});
const bundle=label=>calculate({...defaults,...presets.find(p=>p.id==='bundle').options.find(o=>o.label.startsWith(label)).values});
test('report scenario table A–E is reproduced',()=>{
  const rows={'A ':[362.5,152.1,262.1,8805],'B ':[546.1,257.3,377.3,8022],'C ':[568.4,264.2,384.2,8118],'D′':[2690.2,1312.2,1903.5,7769],'D0':[3547.5,2169.5,2760.7,7769],'D ':[3692.9,2235.7,2826.9,7892],'E ':[465.9,180.1,300.1,8588]};
  for(const [label,[rev,cash,income,be]] of Object.entries(rows)){const r=bundle(label);man(r.revenue,rev,.1);man(r.profit,cash,.15);man(r.income,income,.15);close(r.breakeven,be,2);}
});
test('scenario increments: B→C 5.3 years, D0→D 4.6 years',()=>{
  const c=bundle('C ').smart,d=bundle('D ').smart;man(c.extraProfit,6.9,.1);close(c.savedHours,37,.5);man(c.benefit,45.5,.1);close(c.payback,5.3,.05);
  man(d.extraProfit,66.2,.1);close(d.savedHours,184,.5);man(d.benefit,256.1,.1);close(d.payback,4.6,.05);
});
test('hired labor is paid only for the harvest months',()=>{
  const a=calculate(report),b=calculate({...report,laborMonths:.5});close(b.costs.labor,a.costs.labor/2);close(a.costs.labor,4*25*11000);
  assert.equal(calculate({...report,months:12,fallowMonths:0}).costs.labor,a.costs.labor);
});
test('electricity: pump only with smart farm, season kWh not multiplied by months, base fee for kept months',()=>{
  const r=calculate(report);close(r.contractTotal,2+8.5);close(r.energyFee,1700*65.9*1.127);close(r.baseFee,10.5*1150*6*1.127);
  assert.equal(calculate({...report,months:3,fallowMonths:9}).energyFee,r.energyFee);
  const n=calculate(none);assert.equal(n.contractTotal,8.5);assert.equal(n.energyFee,0);
  close(calculate({...report,baseMonths:12}).baseFee,r.baseFee*2);
});
test('seed cost counts seeds used; carried seeds cut first-year packs',()=>{
  const r=calculate(report);assert.equal(r.plantCount,2778);assert.equal(r.seedCount,2925);close(r.costs.seed,2925*100);assert.equal(r.seedPacks,3);assert.equal(r.leftoverSeeds,3600-2925);
  const c=calculate({...report,carriedSeeds:600});assert.equal(c.seedPacks,2);close(c.costs.seed,r.costs.seed);
  assert.equal(calculate({...report,plantCountInput:3000}).plantCount,3000);
  close(calculate({...report,seedlingPrice:140}).costs.seed,2778*140);
});
test('fertilizer rounds bags up, pesticide scales with area',()=>{
  const r=calculate({...report,area:1091});assert.equal(r.costs.fertilizer,ceil(2.4*1.091)*18550+ceil(2.1*1.091)*18550);close(r.costs.pesticide,1.091*13*24800);
});
const ceil=Math.ceil;
test('smart farm factors change yield and own labor only',()=>{
  for(const [i,f] of SMART.entries()){const r=calculate({...report,smartFarm:i});close(r.totalYield,239*f.yieldFactor);close(r.hiredHours,100);}
  assert.equal(calculate({...report,smartFarm:3}).ownHours,0);close(calculate({...report,smartFarm:3,dailyHours:2}).ownHours,141.5*.62-50);
});
test('transplanter cuts own labor and its rent is another cost; fallow crop income adds to the year',()=>{
  const a=calculate(none),b=calculate({...none,transplanter:1,transplanterRent:100000});close(b.ownHours,a.ownHours-10.8);close(b.costs.other,100000);
  const c=calculate({...none,fallowIncomePer10a:500000});close(c.annualProfit,a.annualProfit+500000);
});
test('zero yield and losses do not produce invalid paybacks',()=>{
  const r=calculate({...report,salePrice:0,yieldPer1000:0});assert.equal(r.breakeven,null);assert.equal(r.costs.drying,0);assert.equal(r.met,false);assert.equal(calculate({...none,salePrice:0}).payback,null);
  assert.equal(calculate({...report,construction:0}).smart.payback,0);
});
test('disease answer means one pepper crop every four years',()=>{const q=questions.find(q=>q.id==='disease');assert.equal(calculate({...report,...q.options[0].values}).cyclesPerYear,.25);});
test('saved inputs reject invalid numbers and clamp supported ranges',()=>{const s=sanitize({area:-1,months:0,germination:0,salePrice:Infinity,targetYears:'bad',smartFarm:9});assert.equal(s.area,100);assert.equal(s.months,1);assert.equal(s.germination,10);assert.equal(s.salePrice,15167);assert.equal(s.targetYears,5);assert.equal(s.smartFarm,3);});
test('scenario changes revenue and recomputes drying',()=>{const base=calculate(report),low=scenario(report,.8,.8);close(low.revenue,base.revenue*.64,.01);assert.ok(low.totalCost<=base.totalCost);assert.ok(low.smart.payback>base.smart.payback);});
test('every preset references real fields within range and defaults match a preset',()=>{
  for(const preset of presets){for(const option of preset.options){const s=sanitize({...defaults,...option.values});for(const [key,value] of Object.entries(option.values)){assert.ok(key in defaults,key);assert.equal(s[key],value,`${preset.id}.${key}`);}}
    if(preset.id!=='bundle')assert.ok(matchPreset(preset,defaults)>=0,preset.id);}
});
test('every wizard answer sets real fields within their ranges',()=>{for(const q of questions){const keys=[...(q.options||[]).flatMap(o=>Object.entries(o.values)),...(q.field?[[q.field.key,defaults[q.field.key]]]:[]),...(q.fields||[]).map(f=>[f.key,defaults[f.key]])];for(const [key,value] of keys){assert.ok(key in defaults,`${q.id}.${key}`);assert.equal(sanitize({...defaults,[key]:value})[key],value,`${q.id}.${key}`);}for(const c of q.chips||[])assert.equal(sanitize({...defaults,[q.field.key]:c.value})[q.field.key],c.value,`${q.id} chip`);}});
