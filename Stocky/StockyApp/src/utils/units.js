export function lbToKg(lb) {
  return lb * 0.45359237
}

export function kgToLb(kg) {
  return kg / 0.45359237
}

export function cmToFeetInches(cm) {
  const totalInches = cm / 2.54
  const feet = Math.floor(totalInches / 12)
  const inches = Math.round(totalInches % 12)
  return { feet, inches }
}

export function feetInchesToCm(feet, inches) {
  return (Number(feet) * 12 + Number(inches)) * 2.54
}
