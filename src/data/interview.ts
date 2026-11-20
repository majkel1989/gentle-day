import { db } from './db.ts'
import type { InterviewAnswer } from './types.ts'

export function getInterviewAnswers(): Promise<InterviewAnswer[]> {
  return db.interviewAnswers.toArray()
}

/** Saves one answer straight away, so a half-finished interview resumes where it stopped (FR-1.b). */
export async function saveInterviewAnswer(
  questionId: string,
  values: string[],
): Promise<void> {
  await db.interviewAnswers.put({ questionId, values })
}

export function clearInterview(): Promise<void> {
  return db.interviewAnswers.clear()
}
