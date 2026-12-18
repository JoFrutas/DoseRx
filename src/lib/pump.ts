import type {DoseAmountUnit, DoseRateUnit, InfusionRateCalculatorDefinition, InfusionConversionCalculatorDefinition} from '../types/drug'
import {calculateInfusionRate,calculateDefinedInfusionRate,calculatePrescriptionInfusionRate} from './calculators.ts'

type Definition = InfusionRateCalculatorDefinition | InfusionConversionCalculatorDefinition
type PumpInput = {
  rateMlH:number
  doseRateUnit:DoseRateUnit
  preparationAmount:number
  preparationAmountUnit:DoseAmountUnit
  preparationVolumeMl:number
  weightKg?:number
}

// Derive the conversion factor from the same unit mapping as the forward path.
// The derived dose is checked against the selected monograph before display.
export function reversePumpRate(definition:Definition, input:PumpInput) {
  if (!Number.isFinite(input.rateMlH) || input.rateMlH<=0) throw new RangeError('rate')
  const mlPerUnit = calculateInfusionRate({...input,doseRate:1})
  const doseRate = input.rateMlH / mlPerUnit
  const forward = {...input,doseRate}
  if(definition.kind==='infusion-rate'){
    if(definition.preparation.amountUnit!==input.preparationAmountUnit) throw new RangeError('preparation')
    calculateDefinedInfusionRate(definition,forward)
  } else calculatePrescriptionInfusionRate(definition,forward)
  return doseRate
}
