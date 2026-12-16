export interface ClarifyingQuestion {
  id: string;
  title: string;
  subtitle?: string;
  options: string[];
  multi?: boolean;
  allowOther?: boolean;
}
export interface ClarifyingAnswer {
  id: string;
  answer: string | string[];
}
export interface ClarifyingQuestionsProps {
  intro?: string;
  questions: ClarifyingQuestion[];
  onSubmit?: (answers: ClarifyingAnswer[]) => void;
  submitLabel?: string;
  mode?: 'all' | 'stepped';
}
export function ClarifyingQuestions(props: ClarifyingQuestionsProps): JSX.Element;
