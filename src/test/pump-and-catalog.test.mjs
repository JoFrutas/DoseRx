import test from 'node:test'
import assert from 'node:assert/strict'
import { filterByDoseAvailability } from '../lib/doseAvailability.ts'
import { drugs } from '../data/drugs.ts'
import { catalogSeeds } from '../data/catalog.generated.ts'
import { reversePumpRate } from '../lib/pump.ts'
import { calculateDefinedInfusionRate,calculatePrescriptionInfusionRate } from '../lib/calculators.ts'
import batch from '../data/december.json' with { type:'json' }
import { collectTranslatableStrings } from '../../scripts/translation-data.mjs'
import en from '../i18n/generated/en.json' with { type:'json' }
import es from '../i18n/generated/es.json' with { type:'json' }

test('all published records are unique, link to known seeds and keep missing doses unavailable',()=>{
  assert.equal(drugs.length,553)
  assert.deepEqual(drugs.map(d=>d.id).sort(),catalogSeeds.map(d=>d.id).sort())
  assert.equal(new Set(drugs.map(d=>d.id)).size,drugs.length)
  for(const d of drugs){
    if(d.validationStatus==='catalog-only'){
      assert.ok(d.usualAdultDose.every(a=>a.validationStatus==='catalog-only' && a.sourceIds.length===0 && !/\d/.test(a.recommendation)),d.id)
      assert.equal(d.calculators?.length ?? 0,0,d.id)
      continue
    }
    for (const list of [d.indications,d.routes,d.usualAdultDose,d.therapeuticDrugMonitoring,d.contraindications,d.interactions,d.references]){
      assert.ok(list.length && list.every(v=>typeof v!=='string'||v.trim()),d.id)
    }
    assert.ok(d.renalAdjustment.summary.trim() && d.hepaticAdjustment.summary.trim(),d.id)
    const refs=new Set(d.references.map(r=>r.id))
    for (const item of [...d.usualAdultDose,...d.prescriptionExamples,...d.calculators.filter(c=>c.kind!=='infusion-conversion')]){
      assert.ok(item.sourceIds.length && item.sourceIds.every(id=>refs.has(id)),d.id)
    }
  }
})
test('new entries have directly linked sources with no escalation of evidence status',()=>{
  assert.equal(new Set(batch.map(r=>r.id)).size,batch.length)
  for(const r of batch){
    const d=drugs.find(d=>d.id===r.id)
    assert.equal(d.validationStatus,'source-linked',r.id)
    assert.equal(d.confidence,'low')
    assert.ok(d.references.some(s=>s.url===r.url && s.accessedAt==='2026-12-18'))
    assert.equal(new URL(r.url).protocol,'https:')
    assert.match(r.dose[0],/\d/u)
    for (const key of ['indication','dose','renal','hepatic','monitoring','contraindication','interaction','note']){
      const [pt,a,b]=r[key]
      assert.ok([pt,a,b].every(t=>t.trim().length>0))
      assert.equal(en[pt],a,r.id+' '+key)
      assert.equal(es[pt],b,r.id+' '+key)
      const comparators=t=>t.match(/[<>≤≥±]/gu)
      for (const text of [a,b]) assert.deepEqual(comparators(text),comparators(pt),r.id+' '+key)
    }
  }
  for(const key of collectTranslatableStrings())assert.ok(en[key] && es[key],key)
})
const defs=drugs.flatMap(d=>d.calculators??[]).filter(c=>['infusion-rate','infusion-conversion'].includes(c.kind))
test('48 infusion definitions are covered by reverse checking',()=>assert.equal(defs.length,48))
// Arithmetic fixtures only. These values do not prescribe a dose or preparation.
for (const d of defs) test('pump round trip '+d.id,()=>{
  const fixed=d.kind==='infusion-rate'
  const forward=fixed?calculateDefinedInfusionRate:calculatePrescriptionInfusionRate
  for(const du of fixed?[d.doseRateUnit]:d.doseRateUnits){
    for(const au of fixed?[d.preparation.amountUnit]:d.preparationAmountUnits){
      const params={doseRateUnit:du,preparationAmount:2,preparationVolumeMl:100,preparationAmountUnit:au,weightKg:70}
      const doseRate=Math.min(0.125,(d.maximumDoseRate??1)/2)
      const rateMlH=forward(d,{...params,doseRate})
      const reverse=reversePumpRate(d,{...params,rateMlH})
      assert.ok(Math.abs(reverse/doseRate-1)<1e-10)
      for(const value of [0,-5,Infinity,NaN])assert.throws(()=>reversePumpRate(d,{...params,rateMlH:value}))
      if(du.includes('/kg/'))assert.throws(()=>reversePumpRate(d,{...params,weightKg:0,rateMlH}))
      if(d.maximumDoseRate)assert.throws(()=>reversePumpRate(d,{...params,rateMlH:rateMlH*(d.maximumDoseRate/doseRate)*1.01}))
    }
  }
})
test('the KCl card enforces concentration and rate independently on both paths',()=>{
  const d=defs.find(d=>d.id==='potassium-infusion')
  const good={doseRate:10,doseRateUnit:'mEq/h',preparationAmount:20,preparationAmountUnit:'mEq',preparationVolumeMl:500}
  assert.equal(calculateDefinedInfusionRate(d,good),250)
  assert.equal(reversePumpRate(d,{...good,rateMlH:250}),10)
  assert.throws(()=>reversePumpRate(d,{...good,rateMlH:250.01}))
  for(const change of [{preparationAmount:20.001},{preparationVolumeMl:499.9},{preparationAmount:20,preparationVolumeMl:50},{preparationAmountUnit:'mg'}]){
    assert.throws(()=>calculateDefinedInfusionRate(d,{...good,...change}))
    assert.throws(()=>reversePumpRate(d,{...good,...change,rateMlH:1}))
  }
})
test('independent norepinephrine base unit fixture, minutes versus hours',()=>{
  const d=defs.find(d=>d.id==='norepinephrine-infusion')
  const params={doseRateUnit:'mcg/min',preparationAmount:3,preparationAmountUnit:'mg',preparationVolumeMl:50}
  assert.equal(reversePumpRate(d,{...params,rateMlH:5}),5)
  assert.throws(()=>reversePumpRate(d,{...params,preparationAmountUnit:'g',rateMlH:5}))
})

test('batch and P1 filters match the electronic review register',()=>{
 const added=filterByDoseAvailability(drugs,'new')
 assert.deepEqual(added.map(d=>d.id).sort(),batch.map(r=>r.id).sort())
 const missing=filterByDoseAvailability(drugs,'missing-p1')
 assert.equal(missing.length,12)
 assert.ok(missing.every(d=>d.priority==='P1'&&d.validationStatus==='catalog-only'))
 assert.equal(added.filter(d=>d.priority==='P1').length,137)
})

import limits from '../data/limits.json' with { type: 'json' }
test('each outstanding entry has its own trilingual explanation and no associated dosing',()=>{
  const pending=drugs.filter(d=>d.validationStatus==='catalog-only')
  assert.deepEqual(pending.map(d=>d.id).sort(),limits.map(l=>l.id).sort())
  for(const {id,why} of limits){
    assert.equal(pending.find(d=>d.id===id).reviewNotes[0],why[0])
    assert.equal(en[why[0]],why[1])
    assert.equal(es[why[0]],why[2])
  }
})
