/** Authored handling beats; shared by food depletion and the visible performance. */
export const MEAL = { settle: 2.5, place: 3.5, knock: 7.4, open: 8.3, eat: 12.8, discard: 14, groom: 17.3, rub: 19.5 } as const
export function mealBeat(t:number) {
  return t<MEAL.settle?'settle':t<MEAL.place?'place':t<MEAL.knock?'knock':t<MEAL.open?'open':t<MEAL.eat?'bite':t<MEAL.discard?'discard':t<MEAL.groom?'groom':t<MEAL.rub?'rub':'sleep'
}
