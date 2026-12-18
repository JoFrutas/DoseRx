import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { useI18n } from '../i18n/I18nContext'
import type { Drug } from '../types/drug'
import { drugHref } from '../lib/routes'
import { hasDocumentedDose } from '../lib/doseAvailability'
import { searchDrugs } from '../lib/search'
import { ValidationBadge } from './ValidationBadge'

const copy = {
  pt:['Favoritos','Por ler','Lidas','Guardar nos favoritos','Nos favoritos','Marcar como lida','Lida','As marcas são pessoais e ficam neste navegador. Não equivalem a validação clínica.','Sem armazenamento local. As marcas duram apenas nesta sessão.','Comparar fichas','Procurar segundo fármaco','Fechar','Confirme separadamente a indicação, a via e o RCM de cada fármaco. A comparação não estabelece equivalência nem verifica interações entre os dois.','Mudar fármaco','Posologia','Segurança','Fontes','Todas','Exportar lista','Fármaco','Favorito','Ligação','Fichas com calculadora'],
  en:['Favourites','Unread','Read','Save to favourites','In favourites','Mark as read','Read','Personal marks stay in this browser. They do not constitute clinical validation.','Local storage unavailable. Marks last only for this session.','Compare records','Find a second medicine','Close','Check the indication, route and SmPC separately for each drug. This view does not establish equivalence or check interactions between the two.','Change medicine','Dosing','Safety','Sources','All','Export list','Medicine','Favourite','Link','Records with a calculator'],
  es:['Favoritos','Sin leer','Leídas','Guardar en favoritos','En favoritos','Marcar como leída','Leída','Las marcas son personales y quedan en este navegador. No equivalen a validación clínica.','Sin almacenamiento local. Las marcas solo duran esta sesión.','Comparar fichas','Buscar segundo fármaco','Cerrar','Confirme por separado la indicación, la vía y la ficha técnica de cada fármaco. La comparación no establece equivalencia ni comprueba interacciones entre ambos.','Cambiar fármaco','Posología','Seguridad','Fuentes','Todas','Exportar lista','Fármaco','Favorito','Enlace','Fichas con calculadora'],
}
const key='doserx.reading.v1'
type Filter='all'|'star'|'unread'|'read'|'calculator'
type Marks={star:string[],read:string[]}
function getMarks():Marks {
  try {
    const m=JSON.parse(localStorage.getItem(key) || 'null')
    if(m && [m.star,m.read].every(a=>Array.isArray(a) && a.every(x=>typeof x==='string')))return m
  } catch { /* allow private browsing */ }
  return {star:[],read:[]}
}
const version=(d:Drug)=>d.id+'@'+(d.lastReviewedAt ?? 'catalog')
function useReadingState(){
  const {language}=useI18n()
  const labels=copy[language??'pt']
  const [marks,setMarks]=useState(getMarks)
  const [temporary,setTemporary]=useState(false)
  const [filter,setFilter]=useState<Filter>('all')
  useEffect(()=>{
    const refresh=(e:StorageEvent)=>{if(e.key===key || !e.key)setMarks(getMarks())}
    window.addEventListener('storage',refresh)
    return ()=>window.removeEventListener('storage',refresh)
  },[])
  const accepts=(d:Drug,f:Filter=filter):boolean=>{
    if(f==='star')return marks.star.includes(d.id)
    if(f==='calculator')return !!d.calculators?.length
    if(f==='all')return true
    return marks.read.includes(version(d))===(f==='read')
  }
  function toggle(d:Drug,f:'star'|'read'){
    const id=f==='star'?d.id:version(d)
    const active=marks[f].includes(id)
    const values=marks[f].filter(x=>x!==id && !x.startsWith(d.id+'@'))
    const updated={...marks,[f]:active?values:[...values,id]}
    setMarks(updated)
    try {localStorage.setItem(key,JSON.stringify(updated));setTemporary(false)}catch{setTemporary(true)}
  }
  return {accepts,filter,setFilter,toggle,labels,temporary}
}
const ReadingContext=createContext<ReturnType<typeof useReadingState>|null>(null)
export function ReadingProvider({children}:{children:ReactNode}){
  const value=useReadingState()
  return <ReadingContext.Provider value={value}>{children}</ReadingContext.Provider>
}
export const useReading=()=>useContext(ReadingContext)!

export function ReadingList({matches,visible}:{matches:Drug[],visible:Drug[]}){
  const {ui,language}=useI18n()
  const {accepts,filter,setFilter,labels:t,temporary}=useReading()
  const options:[Filter,string][]=[['all',t[17]],['star',t[0]],['unread',t[1]],['read',t[2]],['calculator',t[22]]]
  function exportList(){
    const rows=[[t[19],ui.priority,ui.lastReview,t[6],t[20],ui.references,t[21]],...visible.map(d=>[
      d.name,d.priority,d.lastReviewedAt??'',String(Number(accepts(d,'read'))),String(Number(accepts(d,'star'))),
      d.references.find(r=>r.url)?.url??'',location.origin+location.pathname+'?lang='+language+drugHref(d.id),
    ])]
    const csv=rows.map(row=>row.map(v=>'"'+v.replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"').join(';')).join('\r\n')
    const a=document.createElement('a')
    a.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}))
    a.download='DoseRx-'+filter+'.csv'
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),2000)
  }
  return <div className="reading-list">
    <div className="rx-actions">
      {options.map(([id,label])=><button type="button" key={id} data-list={id} aria-pressed={filter===id} onClick={()=>setFilter(id)}>{label} <b>{matches.filter(d=>accepts(d,id)).length}</b></button>)}
      <button className="export-list" type="button" disabled={!visible.length} onClick={exportList}>{t[18]} ↓</button>
    </div>
    {filter!=='all' && <small>{t[7]}</small>}
    {temporary && <p role="status">{t[8]}</p>}
  </div>
}

function Comparison({current}:{current:Drug}){
  const {drugs,categories,ui}=useI18n()
  const {labels:t}=useReading()
  const dialog=useRef<HTMLDialogElement>(null)
  const [query,search]=useState('')
  const [other,select]=useState('')
  const second=drugs.find(d=>d.id===other)
  return <>
    <button type="button" onClick={()=>dialog.current?.showModal()}>{t[9]}</button>
    <dialog className="rx-compare" ref={dialog} aria-label={t[9]} onClose={()=>{select('');search('')}}>
      <header><strong>{t[9]}</strong><button type="button" onClick={()=>dialog.current?.close()}>{t[11]} ×</button></header>
      <p className="safety-banner">{t[12]}</p>
      {!second ? <>
        <strong>{current.name}</strong>
        <label>{t[10]}<input type="search" autoComplete="off" value={query} onChange={e=>search(e.target.value)}/></label>
        {query.trim() && (() => {
          const hits=searchDrugs(drugs,query,categories).filter(d=>d.id!==current.id && hasDocumentedDose(d)).slice(0,10)
          return hits.length?hits.map(d=><button className="compare-pick" key={d.id} type="button" onClick={()=>select(d.id)}>{d.name} · {d.routes.join(' / ')}</button>):<p>{ui.noResults}</p>
        })()}
      </>:<>
        <button type="button" onClick={()=>select('')}>{t[13]}</button>
        <div className="rx-pair">{[current,second].map(d=><article key={d.id}>
          <h2><a href={drugHref(d.id)} onClick={()=>dialog.current?.close()}>{d.name} ↗</a></h2>
          <ValidationBadge status={d.validationStatus} />
          <p>{d.routes.join(' / ')} · {d.indications.join(' · ')}</p>
          <h3>{ui.renalTitle}</h3><p>{d.renalAdjustment.summary}</p>
          <h3>{ui.hepaticTitle}</h3><p>{d.hepaticAdjustment.summary}</p>
          <h3>{ui.monitoringTitle}</h3><p>{d.therapeuticDrugMonitoring.join(' ')}</p>
          <h3>{ui.interactions}</h3><p>{d.interactions.join(' ')}</p>
          <h3>{t[16]}</h3>
          {d.references.filter(r=>r.url).map(r=><p key={r.id}><a href={r.url} target="_blank" rel="noreferrer">{r.title} ↗</a></p>)}
        </article>)}</div>
      </>}
    </dialog>
  </>
}

export function RecordTools({drug}:{drug:Drug}){
  const {ui}=useI18n()
  const {accepts,toggle,labels:t,temporary}=useReading()
  const jumps=[['dose',t[14]],['renal',ui.renalTitle],['hepatic',ui.hepaticTitle],['safety',t[15]],['refs',t[16]]]
  function jump(id:string){
    const node=document.getElementById('rx-'+id)
    node?.focus({preventScroll:true})
    node?.scrollIntoView({block:'start'})
  }
  return <div className="record-tools">
    <div className="rx-actions">
      <button type="button" data-mark="star" aria-pressed={accepts(drug,'star')} onClick={()=>toggle(drug,'star')}>{accepts(drug,'star')?t[4]:t[3]}</button>
      <button type="button" data-mark="read" aria-pressed={accepts(drug,'read')} onClick={()=>toggle(drug,'read')}>{accepts(drug,'read')?t[6]:t[5]}</button>
      {hasDocumentedDose(drug) && <Comparison current={drug}/>}
    </div>
    <small>{t[7]}</small>
    {temporary && <p role="status">{t[8]}</p>}
    {hasDocumentedDose(drug) && <nav className="rx-jumps" aria-label={ui.summary}>{jumps.map(([id,text])=><button key={id} type="button" onClick={()=>jump(id)}>{text}</button>)}</nav>}
  </div>
}
