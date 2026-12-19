import type { Metadata } from "next";
import { TopicStageQuiz } from "@/components/quiz/stage/TopicStageQuiz";

export const metadata: Metadata = { title: "ควิซ | 2-3-4 Tree" };

export default function QuizPage() {
  return <TopicStageQuiz topic="tree-234" />;
}
