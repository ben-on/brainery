export interface Module {
  id: number;
  title: string;
  objective: string;
  skills: string;
  exercise: string;
  outcome: string;
  topics: string[];
}
export interface Challenge {
  id: number;
  title: string;
  category: string;
  difficulty: string;
  statement: string;
  hint: string;
  options: string[];
  answer: string;
  explanation: string;
  published: boolean;
}
