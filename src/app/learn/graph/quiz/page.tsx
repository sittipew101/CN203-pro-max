import type { Metadata } from "next";
import { TopicStageQuiz } from "@/components/quiz/stage/TopicStageQuiz";

export const metadata: Metadata = { title: "ควิซ | Graphs" };

export default function QuizPage() {
  return <TopicStageQuiz topic="graph" />;
}
