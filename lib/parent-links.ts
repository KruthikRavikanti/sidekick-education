/** The parent portal opened on one child's lessons. */
export function parentLessons(kidId: string): string {
  return `/parent/dashboard?view=lessons&child=${encodeURIComponent(kidId)}`;
}

/** A page where a parent watches one of their child's lessons. */
export function parentLesson(kidId: string, lessonId: string): string {
  return `/parent/lessons/${encodeURIComponent(kidId)}/${encodeURIComponent(lessonId)}`;
}
