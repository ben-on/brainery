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
  answer?: string;
  explanation?: string;
  published: boolean;
}
export interface Application {
  id: number;
  parent_name: string;
  email: string;
  phone: string;
  grade: number;
  track: string;
  experience: string;
  comments: string;
  status: string;
  created_at: string;
}
export interface Contact {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  resolved: boolean;
  created_at: string;
}
