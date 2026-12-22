export type RollResult = {
  formula: string
  dice: number[]
  modifier: number
  total: number
}
const pattern = /^(\d*)d(\d+)([+-]\d+)?$/i
export function rollDice(input: string, random = Math.random): RollResult {
  const formula = input.trim().toLowerCase()
  const match = pattern.exec(formula)
  if (!match) throw new Error('Usa un formato como 1d20 o 2d6+3.')
  const count = Number(match[1] || 1)
  const sides = Number(match[2])
  const modifier = Number(match[3] || 0)
  if (count < 1 || count > 100 || sides < 2 || sides > 1000)
    throw new Error('La tirada excede los límites permitidos.')
  const dice = Array.from(
    { length: count },
    () => Math.floor(random() * sides) + 1,
  )
  return {
    formula,
    dice,
    modifier,
    total: dice.reduce((sum, die) => sum + die, modifier),
  }
}
