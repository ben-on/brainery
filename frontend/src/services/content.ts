import modules from "../content/curriculum.json";
import challenges from "../content/challenges.json";
import program from "../content/program.json";
import type { Module, Challenge } from "../types";

// Central content access keeps a future REST integration separate from page markup.
export const curriculum: Module[] = modules;
export const brainGymChallenges: Challenge[] = challenges.filter(
  (c) => c.published,
);
export const programContent = program;
export function checkAnswer(challenge: Challenge, answer: string) {
  const normalize = (value: string) =>
    value.trim().replace(/\s+/g, " ").toLowerCase();
  return {
    correct: normalize(answer) === normalize(challenge.answer),
    explanation: challenge.explanation,
  };
}
