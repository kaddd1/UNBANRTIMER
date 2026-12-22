export const sections = [
  { id: 'countdown', label: 'Отсчёт' },
  { id: 'stats', label: 'Статистика' },
  { id: 'case', label: 'Дело' },
  { id: 'clocks', label: 'Время' },
] as const

export type SectionId = (typeof sections)[number]['id']
