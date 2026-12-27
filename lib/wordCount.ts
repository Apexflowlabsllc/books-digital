export function wordCount(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

export function assertAnswerLength(text: string, label: string): void {
  const n = wordCount(text);
  if (n < 40 || n > 60) {
    throw new Error(`${label} answer is ${n} words; expected 40–60`);
  }
}
