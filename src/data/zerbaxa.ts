import type { ExpandedClinicalDrug } from './expandedClinicalDrugs'
import type { DoseAdjustment } from '../types/drug'

export const zerbaxaText:string[][]=[]
function tr(pt:string,en:string,es:string){
  zerbaxaText.push([pt,en,es])
  return pt
}
const sourceIds=['zerbaxa-ema','zerbaxa-uk']
const status='source-linked' as const
const dose=(context:string,recommendation:string):DoseAdjustment=>({context,recommendation,sourceIds,validationStatus:status})
const lung=tr('Pneumonia hospitalar, incluindo a associada à ventilação (PAV)','Hospital-acquired pneumonia, including ventilator-associated pneumonia (VAP)','Neumonía nosocomial, incluida la asociada a ventilación mecánica (NAV)')
const abdomen=tr('Infeção intra-abdominal complicada','Complicated intra-abdominal infection','Infección intraabdominal complicada')
const uti=tr('Infeção urinária complicada ou pielonefrite aguda','Complicated urinary tract infection or acute pyelonephritis','Infección urinaria complicada o pielonefritis aguda')
function renal(range:string,ab:string,pn:string){
  return dose(tr('ClCr '+range+' mL/min','CrCl '+range+' mL/min','ClCr '+range+' mL/min'),
    tr('Pneumonia hospitalar → '+pn+' mg. Urinária ou intra-abdominal → '+ab+' mg. IV em 1 h a cada 8 h.',
      'Hospital-acquired pneumonia → '+pn+' mg. Urinary or intra-abdominal → '+ab+' mg. IV over 1 h every 8 h.',
      'Neumonía nosocomial → '+pn+' mg. Urinaria o intraabdominal → '+ab+' mg. IV en 1 h cada 8 h.'))
}
export const zerbaxa:ExpandedClinicalDrug={
 id:'ceftolozane-tazobactam',name:'Ceftolozano + tazobactam',
 aliases:['ceftolozane-tazobactam','zerbaxa'],
 drugClass:'Cefalosporina anti-Pseudomonas + inibidor de beta-lactamase',
 categoryIds:['antibiotics','sepsis','renal-dialysis'],routes:['IV'],
 indications:[lung,abdomen,uti],
 usualAdultDose:[
  dose(lung,tr('ClCr >50 mL/min. Ceftolozano 2 g + tazobactam 1 g IV em 1 h a cada 8 h, durante 8–14 dias. Associar cobertura de Gram-positivos quando implicados ou suspeitos.',
  'CrCl >50 mL/min. Ceftolozane 2 g + tazobactam 1 g IV over 1 h every 8 h for 8–14 days. Add Gram-positive cover if indicated or suspected.',
  'ClCr >50 mL/min. Ceftolozano 2 g + tazobactam 1 g IV en 1 h cada 8 h durante 8–14 días. Añadir cobertura frente a grampositivos si se confirman o sospechan.')),
  dose(abdomen,tr('ClCr >50 mL/min. Ceftolozano 1 g + tazobactam 0,5 g IV em 1 h a cada 8 h, durante 4–14 dias. Associar metronidazol se houver suspeita de anaeróbios.',
  'CrCl >50 mL/min. Ceftolozane 1 g + tazobactam 0.5 g IV over 1 h every 8 h for 4–14 days. Add metronidazole if anaerobes are suspected.',
  'ClCr >50 mL/min. Ceftolozano 1 g + tazobactam 0,5 g IV en 1 h cada 8 h durante 4–14 días. Añadir metronidazol si se sospechan anaerobios.')),
  dose(uti,tr('ClCr >50 mL/min. Ceftolozano 1 g + tazobactam 0,5 g IV em 1 h a cada 8 h, durante 7 dias.',
  'CrCl >50 mL/min. Ceftolozane 1 g + tazobactam 0.5 g IV over 1 h every 8 h for 7 days.',
  'ClCr >50 mL/min. Ceftolozano 1 g + tazobactam 0,5 g IV en 1 h cada 8 h durante 7 días.')),
 ],
 prescriptionExamples:[],
 renalAdjustment:{
  validationStatus:status, monitoring:[],
  summary:tr('Adultos. Cockcroft–Gault em mL/min. Pares em mg de ceftolozano + tazobactam, por esta ordem. Se ClCr <15 sem hemodiálise, não extrapolar a pauta de hemodiálise.',
   'Adults. Cockcroft–Gault in mL/min. Values are mg of ceftolozane + tazobactam in that order. For CrCl <15 without haemodialysis do not extrapolate the haemodialysis regimen.',
   'Adultos. Cockcroft–Gault en mL/min. Valores en mg de ceftolozano + tazobactam en ese orden. Con ClCr <15 sin hemodiálisis no extrapolar la pauta de hemodiálisis.'),
  byKidneyFunction:[renal('30–50','500 + 250','1000 + 500'),renal('15–29','250 + 125','500 + 250')],
  intermittentHemodialysis:dose(tr('Doença renal terminal em hemodiálise','End-stage renal disease on haemodialysis','Enfermedad renal terminal en hemodiálisis'),
   tr('Pneumonia hospitalar → carga de 1500 + 750 mg, depois 300 + 150 mg. Urinária ou intra-abdominal → carga de 500 + 250 mg, depois 100 + 50 mg. Perfusão IV em 1 h. Iniciar manutenção 8 h após a carga e repetir a cada 8 h. Nos dias de diálise, dar logo após a sessão.',
   'Hospital-acquired pneumonia → load 1500 + 750 mg, then 300 + 150 mg. Urinary or intra-abdominal → load 500 + 250 mg, then 100 + 50 mg. Infuse IV over 1 h. Start maintenance 8 h after the load and repeat every 8 h. Give promptly after dialysis on dialysis days.',
   'Neumonía nosocomial → carga de 1500 + 750 mg, después 300 + 150 mg. Urinaria o intraabdominal → carga de 500 + 250 mg, después 100 + 50 mg. Perfusión IV en 1 h. Iniciar mantenimiento 8 h después de la carga y repetir cada 8 h. En días de diálisis, administrar justo tras la sesión.')),
  continuousKidneyReplacement:dose('CRRT',tr('O RCM não define um esquema para técnicas contínuas. Rever a modalidade, o efluente efetivo e a função residual com Farmácia e Infecciologia.',
  'The SmPC gives no regimen for continuous therapies. Review modality, delivered effluent and residual function with pharmacy and infection specialists.',
  'La ficha técnica no define pauta para técnicas continuas. Revisar la modalidad, el efluente efectivo y la función residual con farmacia e infecciosas.')),
 },
 hepaticAdjustment:{validationStatus:status,bySeverity:[],monitoring:[],summary:tr('Não é necessário ajuste por disfunção hepática isolada.','Isolated hepatic impairment does not require dose adjustment.','No se requiere ajuste por disfunción hepática aislada.')},
 therapeuticDrugMonitoring:[tr('Reavaliar a depuração da creatinina, sobretudo se a função renal estiver a mudar. Vigiar a resposta e a diarreia associada a antibióticos.','Reassess creatinine clearance, particularly when renal function is changing. Monitor response and antibiotic-associated diarrhoea.','Reevaluar el aclaramiento de creatinina, sobre todo si cambia la función renal. Vigilar la respuesta y la diarrea asociada a antibióticos.')],
 contraindications:[tr('Hipersensibilidade a componentes ou cefalosporinas, ou reação grave a outros beta-lactâmicos.','Hypersensitivity to ingredients or cephalosporins, or severe reaction to other beta-lactams.','Hipersensibilidad a componentes o cefalosporinas, o reacción grave a otros betalactámicos.')],
 interactions:[tr('A probenecida pode aumentar a exposição ao tazobactam.','Probenecid may increase exposure to tazobactam.','El probenecid puede aumentar la exposición a tazobactam.')],
 practicalNotes:[tr('Zerbaxa. Cada frasco contém 1 g de ceftolozano e 0,5 g de tazobactam. Confirmar a preparação na secção 6.6 e a sensibilidade microbiológica.',
 'Zerbaxa. Each vial contains 1 g ceftolozane and 0.5 g tazobactam. Check preparation in section 6.6 and microbiological susceptibility.',
 'Zerbaxa. Cada vial contiene 1 g de ceftolozano y 0,5 g de tazobactam. Verificar la preparación en la sección 6.6 y la sensibilidad microbiológica.')],
 references:[
  {id:sourceIds[0],source:'EMA · Zerbaxa',title:'Zerbaxa · RCM §§ 4.1–4.5, 6.6 · Tabelas 1 e 3',url:'https://www.ema.europa.eu/en/documents/product-information/zerbaxa-epar-product-information_en.pdf',accessedAt:'2026-12-18'},
  {id:sourceIds[1],source:'eMC · Zerbaxa',title:'Zerbaxa 1 g/0.5 g · UK SmPC §§ 4.1–4.5, 6.6',url:'https://www.medicines.org.uk/emc/product/5009/smpc',accessedAt:'2026-12-18'}],
 lastReviewedAt:'2026-12-18',validationStatus:status,confidence:'low',reviewNotes:[tr('Revisão documental para adultos. Confirmar a indicação, a via e a função renal antes de escolher o esquema. Revisão clínica independente pendente.','Adult document review. Check indication, route and renal function before selecting a regimen. Independent clinical review pending.','Revisión documental para adultos. Comprobar la indicación, la vía y la función renal antes de elegir la pauta. Revisión clínica independiente pendiente.')],
}
