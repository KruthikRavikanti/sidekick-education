/** The parent portal opened on one child's lessons. */
export function parentLessons(kidId: string): string {
  return `/parent/dashboard?view=lessons&child=${encodeURIComponent(kidId)}`;
}

/** The parent portal opened on one of a child's practice tests. */
export function parentPracticeTest(kidId: string, testId: string): string {
  return `/parent/dashboard?view=tests&child=${encodeURIComponent(kidId)}&test=${encodeURIComponent(testId)}`;
}

/** A page where a parent watches one of their child's lessons. */
export function parentLesson(kidId: string, lessonId: string): string {
  return `/parent/lessons/${encodeURIComponent(kidId)}/${encodeURIComponent(lessonId)}`;
}
