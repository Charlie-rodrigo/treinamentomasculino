/** Position zero stores a course introduction without adding another module. */
export function isCourseIntroduction(trainingId: string, position: number): boolean {
  return trainingId === "desenvolvimento" && position === 0;
}