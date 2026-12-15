import {test} from 'node:test';
import assert from 'node:assert/strict';
import {defaults,presets,matchPreset,calculate,sanitize,scenario} from '../dist/model.js';

const close=(a,b,eps=1e-6)=>assert.ok(Math.abs(a-b)<eps,`${a} ≠ ${b}`);
// 원본 파이썬 계산과 같은 조건: 새 항목을 끄고 예전 기본값을 넣는다.
const legacy={...defaults,yieldBoost:1,dailyHours:4,laborSaving:0,repairRate:0,yieldPer1000:3000,salePrice:7000,areaPerPlant:.5,seedPackPrice:150,seedPackSize:1,germination:100,
  baseRate:1200,energyRate:60,baseBags:5,basePrice:26500,topBags:3,topPrice:25000,compostBags:0,sprayCount:6,pesticidePrice:25000,
  dryerKw:0,dryerPrice:0,fallowMonths:0};

test('legacy inputs still match the original Python formula',()=>{const r=calculate(legacy);assert.equal(r.investment,120000000);assert.equal(r.seedCount,2000);assert.equal(r.totalYield,3000);close(r.totalCost,8160380,.001);assert.equal(r.revenue,21000000);close(r.annualProfit,25679240,.001);close(r.payback,4.673035494041883,1e-4);assert.equal(r.met,true);});
test('research defaults reproduce the report worked examples',()=>{const r=calculate({...defaults,yieldBoost:1});
  assert.equal(r.plantCount,2778);assert.equal(r.seedCount,2925);assert.equal(r.seedPacks,3);assert.equal(r.costs.seed,360000);
  assert.equal(r.totalYield,239);assert.equal(r.revenue,239*15167);close(r.freshYield,239/.181);
  assert.equal(r.dryingBatches,7);assert.equal(r.dryingKwh,7*8.5*48);close(r.costs.drying,7*8.5*48*65.9*1.14);
  assert.equal(r.costs.fertilizer,5*18500+1*17250);assert.equal(r.costs.compost,0);assert.equal(r.costs.pesticide,13*24800);
  assert.equal(r.investment,122400000);assert.equal(r.cyclesPerYear,1);});
test('germination at the legal minimum buys four seed packs',()=>{assert.equal(calculate({...defaults,germination:65}).seedPacks,4);});
test('loss and zero yield do not produce invalid payback or prices',()=>{const r=calculate({...defaults,salePrice:0,yieldPer1000:0});assert.equal(r.payback,null);assert.equal(r.breakeven,null);assert.equal(r.targetPrice,null);assert.equal(r.met,false);assert.equal(r.costs.drying,0);});
test('fallow time halves crops but the yearly base fee stays',()=>{const base=calculate(legacy),r=calculate({...legacy,fallowMonths:6});close(r.totalCost-r.baseFee,base.totalCost-base.baseFee);close(r.baseFee*r.cyclesPerYear,base.baseFee*base.cyclesPerYear);close(r.annualProfit,(base.annualProfit+base.baseFee*2)/2-base.baseFee*2);assert.equal(r.met,false);});
test('exact target price recovers the investment on time',()=>{const r=calculate(legacy);const adjusted=calculate({...legacy,salePrice:r.targetPrice});close(adjusted.payback,legacy.targetYears,1e-9);});
test('bag calculations round up at each required step',()=>{const r=calculate({...defaults,area:1001});assert.equal(r.costs.fertilizer,ceil(4.5*1.001)*18500+ceil(1.001)*17250);assert.equal(r.costs.pesticide,2*13*24800);});
const ceil=Math.ceil;
test('zero investment is handled separately, including operating losses',()=>{const z={...defaults,construction:0,dryerPrice:0};assert.equal(calculate(z).payback,0);const r=calculate({...z,salePrice:0});assert.equal(r.payback,0);assert.equal(r.met,false);});
test('saved inputs reject invalid numbers and clamp supported ranges',()=>{const s=sanitize({area:-1,months:0,germination:0,salePrice:Infinity,targetYears:'bad',dryerCapacity:0});assert.equal(s.area,100);assert.equal(s.months,1);assert.equal(s.germination,10);assert.equal(s.salePrice,15167);assert.equal(s.targetYears,5);assert.equal(s.dryerCapacity,10);});
test('scenario changes compound and keep operating costs constant',()=>{const base=calculate(legacy),low=scenario(legacy,.8,.8);close(low.revenue,base.revenue*.64,.001);assert.equal(low.totalCost,base.totalCost);assert.ok(low.payback>base.payback);});
test('every preset references real fields within range and defaults match a preset',()=>{for(const preset of presets){for(const option of preset.options){const s=sanitize({...defaults,...option.values});for(const [key,value] of Object.entries(option.values)){assert.ok(key in defaults,key);assert.equal(s[key],value,`${preset.id}.${key}`);}}assert.ok(matchPreset(preset,defaults)>=0,preset.id);}});
import {questions} from '../dist/wizard.js';
test('every wizard answer sets real fields within their ranges',()=>{for(const q of questions){const keys=[...(q.options||[]).flatMap(o=>Object.entries(o.values)),...(q.field?[[q.field.key,defaults[q.field.key]]]:[]),...(q.fields||[]).map(f=>[f.key,defaults[f.key]])];for(const [key,value] of keys){assert.ok(key in defaults,`${q.id}.${key}`);assert.equal(sanitize({...defaults,[key]:value})[key],value,`${q.id}.${key}`);}for(const c of q.chips||[])assert.equal(sanitize({...defaults,[q.field.key]:c.value})[q.field.key],c.value,`${q.id} chip`);}});
test('disease answer means one pepper crop every four years',()=>{const q=questions.find(q=>q.id==='disease');const r=calculate({...defaults,...q.options[0].values});assert.equal(r.cyclesPerYear,.25);});
test('seedlings replace seed packs and land rent is charged once a year',()=>{const r=calculate({...defaults,seedlingPrice:140});assert.equal(r.costs.seed,2778*140);
  const base=calculate(defaults),rent=calculate({...defaults,landRent:1000000});close(rent.annualProfit,base.annualProfit-1000000);
  const rot=calculate({...defaults,landRent:1000000,fallowMonths:42});close(rot.annualProfit,calculate({...defaults,fallowMonths:42}).annualProfit-1000000);
  const legacyRent=calculate({...legacy,landRent:2000000}),target=calculate({...legacy,landRent:2000000,salePrice:legacyRent.targetPrice});close(target.payback,legacy.targetYears,1e-9);});
test('labor and facility power grow with area; the dryer adds to contract power',()=>{const a=calculate(defaults),b=calculate({...defaults,area:3000});close(b.costs.labor,a.costs.labor*3);close(b.energyFee,a.energyFee*3);assert.equal(a.contractTotal,10+8.5);assert.equal(b.contractTotal,30+8.5);});
test('base fee is paid for all 12 months, even in rotation years',()=>{const r=calculate(defaults);close(r.baseFee,18.5*1150*12*1.14);const rot=calculate({...defaults,fallowMonths:42});close(rot.baseFee*rot.cyclesPerYear,18.5*1150*12*1.14);});
test('yield boost multiplies harvest and revenue',()=>{const a=calculate({...defaults,yieldBoost:1}),b=calculate(defaults);close(b.totalYield,a.totalYield*1.4);close(b.revenue,a.revenue*1.4);});
test('labor saving cuts labor cost by its share',()=>{const a=calculate({...defaults,laborSaving:0}),b=calculate(defaults);close(b.costs.labor,a.costs.labor*.7);});
test('fresh green pepper skips drying and sells by fresh weight',()=>{const q=questions.find(q=>q.id==='product');const r=calculate({...defaults,...q.options[1].values});assert.equal(r.costs.drying,0);assert.equal(r.dryingBatches,0);close(r.totalYield,5028);close(r.revenue,5028*4446);assert.equal(r.contractTotal,10);});
test('fresh pepper pays heating per kg',()=>{const q=questions.find(q=>q.id==='product');const r=calculate({...defaults,...q.options[1].values});close(r.costs.heating,5028*400);assert.equal(calculate(defaults).costs.heating,0);});
test('heating statistic replaces the separate power usage fee',()=>{const q=questions.find(q=>q.id==='product');const r=calculate({...defaults,...q.options[1].values});assert.equal(r.energyFee,0);assert.ok(r.baseFee>0);assert.ok(calculate(defaults).energyFee>0);});
test('sales channel and disease questions only apply to dried pepper',()=>{const ch=questions.find(q=>q.id==='channel'),di=questions.find(q=>q.id==='disease');assert.equal(ch.when({product:1}),false);assert.equal(ch.when({product:0}),true);assert.equal(di.when({product:1}),false);});
test('subsidy cuts investment but not repair; long payback flags facility life',()=>{const a=calculate(defaults),b=calculate({...defaults,subsidyRate:50});close(b.investment,a.facility*.5+defaults.dryerPrice);close(b.costs.repair,a.costs.repair);close(a.costs.repair,a.facility*.01);assert.equal(calculate({...defaults,salePrice:25000}).lifeExceeded,true);assert.equal(calculate({...legacy}).lifeExceeded,false);});
test('fresh pepper adds greenhouse materials scaled by area',()=>{const q=questions.find(q=>q.id==='product');const r=calculate({...defaults,...q.options[1].values,area:2000});close(r.costs.facilityMaterials,3940000);});
