export enum CourseLevel {
  BASIC = "Nivel Básico – Fase Afectiva",
  INTERMEDIATE = "Nivel Intermedio – Fase Cognitiva",
  APPROPRIATION = "Nivel de Apropiación – Fase Expresiva",
  ADVANCED = "Nivel Avanzado – Fase de Integración"
}

export enum CourseFormat {
  READING = "Lecturas breves",
  READING_EXERCISE = "Lecturas + ejercicios",
  SCHEMAS = "Esquemas + problemas",
  MIXED = "Mixto"
}

export interface UserInput {
  topic: string;
  level: string;
  context: string;
  purpose: string;
  time: string;
  format: string;
}

export interface Question {
  question: string;
  options: string[];
  correctIndex: number;
}

export interface LessonBlock {
  type: 'concept' | 'example' | 'activity' | 'test';
  title: string;
  content: string; // Markdown supported
  // For test block specific
  questions?: Question[];
}

export interface Lesson {
  id: string;
  title: string;
  blocks: LessonBlock[];
  isCompleted?: boolean;
}

export interface Unit {
  id: string;
  title: string;
  summary: string;
  purposes: string[]; // Specific purposes for the unit
  teachings: string[]; // Specific teachings (Enseñanzas)
  lessons: Lesson[];
}

export interface Project {
  title: string;
  description: string;
}

export interface Course {
  title: string;
  subtitle: string;
  tags: string[];
  generalPurposes: string[];
  phases: {
    affective: string;
    cognitive: string;
    expressive: string;
  };
  units: Unit[];
  finalEvaluation: Question[];
  finalProjects: Project[];
  references: string[];
}