import limits from '../src/data/limits.json' with { type: 'json' }
import { zerbaxaText } from '../src/data/zerbaxa.ts'
import { drugs } from '../src/data/drugs.ts'
const names = Object.fromEntries(drugs.map(d => [d.id, [d.name]]))
import { readFileSync, writeFileSync } from 'node:fs'
import { collectTranslatableStrings } from './translation-data.mjs'
import entries from '../src/data/december.json' with { type:'json' }
import { reviewNotice, scopedClasses } from '../src/data/december.ts'
const all = collectTranslatableStrings()
for (const [locale,index] of [['en',1],['es',2]]) {
  const path = new URL('../src/i18n/generated/'+locale+'.json',import.meta.url)
  const dict = JSON.parse(readFileSync(path,'utf8'))
  const next = new Map()
  for (const t of [reviewNotice, ...limits.map(r=>r.why), ...zerbaxaText, ...Object.values(scopedClasses), ...entries.flatMap(r=>Object.values(r).filter(Array.isArray))]) {
    if(t.length !== 3 || !t.every(v=>v.trim())) throw Error('Incomplete entry '+t)
    if(next.has(t[0]) && next.get(t[0]) !== t[index]) console.warn('Shared key, verify: '+ t[0])
    next.set(t[0],t[index])
  }
  for(const [key,val] of next) dict[key] = val
  dict.Inalatória=locale==='en'?'Inhaled':'Inhalatoria'
  dict.Epidural='Epidural'
  dict.Intracateter=locale==='en'?'Intraluminal (catheter)':'Intraluminal (catéter)'
  dict.Xacduro='Xacduro'
  dict['Sulbactam/durlobactam']='Sulbactam/durlobactam'
  dict['Sulbactam com inibidor de beta-lactamases']=locale==='en'?'Sulbactam with beta-lactamase inhibitor':'Sulbactam con inhibidor de betalactamasas'
  dict.Proveblue='Proveblue'
  dict['cloreto de metiltionínio']=locale==='en'?'methylthioninium chloride':'cloruro de metiltioninio'
  dict['methylene blue']=locale==='en'?'methylene blue':'azul de metileno'
  dict.CRRT='CRRT'
  dict['Infiltração local']=locale==='en'?'Local infiltration':'Infiltración local'
  dict['Nebulização']=locale==='en'?'Nebulisation':'Nebulización'
  dict.Oral='Oral'
  dict.IV='IV'
  dict.SC='SC'
  dict.IM='IM'
  dict.Retal=locale==='en'?'Rectal':'Rectal'
  dict.Sublingual='Sublingual'
  const out={}
  for (const key of all) {
    if(!dict[key]) throw Error('Missing translation: '+key)
    out[key]=dict[key]
  }
  for (const drug of drugs) names[drug.id].push(out[drug.name] || drug.name)
  writeFileSync(path,JSON.stringify(out,null,2)+'\n')
}
writeFileSync(new URL('../src/data/internationalNames.json',import.meta.url),JSON.stringify(names,null,2)+'\n')
