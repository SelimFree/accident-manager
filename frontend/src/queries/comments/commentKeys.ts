export const commentKeys = {
  all: ['comments'] as const,
  list: (accidentId: string) => [...commentKeys.all, 'list', accidentId] as const,
}
