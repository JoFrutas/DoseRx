import { useState } from 'react'
import {useI18n} from '../i18n/I18nContext'
import {reversePumpRate} from '../lib/pump'
import {formatCalculatorNumber, formatCalculatorUnit} from '../lib/calculators'
import type {DoseAmountUnit,DoseRateUnit,InfusionRateCalculatorDefinition,InfusionConversionCalculatorDefinition} from '../types/drug'

const texts={
  pt:['Conferência inversa da bomba','Ritmo observado (mL/h)','Dose correspondente','Calcular a dose','Verifique as unidades, o peso e os limites da ficha.','Confirmo a dose ou o ritmo, as unidades e a preparação final. Verifique a via e se o rótulo indica base ou sal.','Conversão matemática. Não confirma a adequação da prescrição.','Apenas K⁺ >2,5 mEq/L. Confirmar via e protocolo. Limites deste rótulo de KCl: 40 mEq/L, 10 mEq/h, 200 mEq/24 h. Verificar aporte acumulado separadamente.','Fora do âmbito da ficha','Concentração','Use noradrenalina base. Não introduza a massa do sal.','Confirmo que se aplica o contexto de K⁺ >2,5 mEq/L e que conferi a via e o aporte acumulado.','Dose abaixo do intervalo da ficha. Rever.'],
  en:['Reverse pump check','Observed rate (mL/h)','Equivalent dose','Calculate dose','Check units, weight and monograph limits.','I confirm the dose or rate, units and final preparation. Check route and whether the label states base or salt.','Mathematical conversion only. Check clinical suitability separately.','Only for K⁺ >2.5 mEq/L. Check route and protocol. This KCl label specifies 40 mEq/L, 10 mEq/h and 200 mEq/24 h as limits. Check cumulative intake separately.','Outside the scope of this record','Concentration','Use noradrenaline base. Do not enter salt mass.','I confirm K⁺ >2.5 mEq/L and have checked route and cumulative intake.','Dose below the documented range. Review.'],
  es:['Comprobación inversa de la bomba','Ritmo observado (mL/h)','Dosis correspondiente','Calcular dosis','Revise unidades, peso y límites de la ficha.','Confirmo la dosis o el ritmo, las unidades y la preparación final. Verifique la vía y si la etiqueta indica base o sal.','Conversión matemática. No confirma la idoneidad de la prescripción.','Solo K⁺ >2,5 mEq/L. Confirme vía y protocolo. Límites de esta ficha de KCl: 40 mEq/L, 10 mEq/h, 200 mEq/24 h. Verifique el aporte acumulado por separado.','Fuera del ámbito de la ficha','Concentración','Use noradrenalina base. No introduzca la masa de la sal.','Confirmo K⁺ >2,5 mEq/L y he comprobado la vía y el aporte acumulado.','Dosis por debajo del intervalo de la ficha. Revisar.'],
}
export function usePumpLabels(){ const {language}=useI18n();return texts[language??'pt'] }

export function PumpCheck({definition:d}:{definition: InfusionRateCalculatorDefinition | InfusionConversionCalculatorDefinition}) {
  const {ui,language}=useI18n(), l=language??'pt', t=texts[l]
  const doses=d.kind==='infusion-rate'?[d.doseRateUnit]:d.doseRateUnits
  const amounts=d.kind==='infusion-rate'?[d.preparation.amountUnit]:d.preparationAmountUnits
  const [du,setDu]=useState(doses[0]),[au,setAu]=useState(amounts[0])
  const [rate,setRate]=useState(''), [amount,setAmount]=useState(''), [vol,setVol]=useState(''), [weight,setWeight]=useState('')
  const [checked,setChecked]=useState(false)
  const [submitted,setSubmitted]=useState(false)
  const requiresWeight=du.includes('/kg/')
  const potassium=d.id==='potassium-infusion'
  const unit=(s:DoseAmountUnit|DoseRateUnit)=>formatCalculatorUnit(s,l)
  const num=(n:number)=>formatCalculatorNumber(n,l)
  const field=(title:string,value:string,set:(s:string)=>void)=><label><span>{title}</span>
    <input type="number" step="any" min="0" inputMode="decimal" required value={value} onChange={e=>set(e.target.value)}/></label>
  let result:number|null=null
  if(submitted&&checked){
    try{result=reversePumpRate(d,{rateMlH:Number(rate),doseRateUnit:du,preparationAmount:Number(amount),preparationAmountUnit:au,preparationVolumeMl:Number(vol),weightKg:requiresWeight?Number(weight):undefined})}
    catch{result=null}
  }
  return <details className="reverse-check"><summary>{t[0]}</summary><p>{t[6]}</p>
    {potassium&&<p className="calculator-warning">{t[7]}</p>}
    {d.id==='norepinephrine-infusion'&&<p className="calculator-warning">{t[10]}</p>}
    <form onChange={e=>{setSubmitted(false);if(!(e.target instanceof HTMLInputElement && e.target.type==='checkbox'))setChecked(false)}} onSubmit={e=>{e.preventDefault();setSubmitted(true)}}>
      <div className="calculator-fields">
        <label><span>{ui.targetDose}</span><select value={du} onChange={e=>{setDu(e.target.value as DoseRateUnit);setWeight('')}}>{doses.map(u=><option key={u} value={u}>{unit(u)}</option>)}</select></label>
        <label><span>{ui.preparationAmount}</span><select value={au} onChange={e=>{setAu(e.target.value as DoseAmountUnit);setAmount('')}}>{amounts.map(u=><option key={u} value={u}>{unit(u)}</option>)}</select></label>
        {field(t[1],rate,setRate)}{requiresWeight&&field(ui.dosingWeight,weight,setWeight)}
        {field(ui.preparationAmount+' ('+unit(au)+')',amount,setAmount)}{field(ui.finalVolume,vol,setVol)}
      </div>
      <label className="pump-confirm"><input type="checkbox" required checked={checked} onChange={e=>setChecked(e.target.checked)}/>{t[5]} {potassium?t[11]:''}</label>
      <button className="primary-button" disabled={!checked}>{t[3]}</button>
      {submitted && (result===null?<p role="alert" className="calculator-warning">{t[8]}. {t[4]}</p>:
        <div className="calculator-result" role="status"><span>{t[2]}</span><strong>{num(result)} {unit(du)}</strong>
          <small>{num(+rate)} mL/h · {num(+amount)} {unit(au)} / {num(+vol)} mL {requiresWeight?' · '+num(+weight)+' kg':''}</small>
          <small>{t[9]} · {num((+amount/+vol)*(potassium?1000:1))} {unit(au)}/{potassium?'L':'mL'}</small>
          {d.kind==='infusion-rate' && d.minimumDoseRate!==undefined && result<d.minimumDoseRate && <p className="calculator-warning">{t[12]}</p>}
        </div>)}
    </form>
  </details>
}
