"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { Clock, CheckCircle, XCircle, ArrowLeft, ArrowRight, AlertCircle } from "lucide-react";

interface QuizPlayerProps {
  quizId: string;
  onComplete?: (score: number, passed: boolean) => void;
}

export function QuizPlayer({ quizId, onComplete }: QuizPlayerProps) {
  const [quiz, setQuiz] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);

  useEffect(() => {
    async function fetchQuiz() {
      try {
        const res = await fetch(`/api/quizzes/${quizId}`);
        if (res.ok) {
          const data = await res.json();
          setQuiz(data);
          if (data.timeLimit) setTimeLeft(data.timeLimit * 60);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchQuiz();
  }, [quizId]);

  useEffect(() => {
    if (timeLeft === null || timeLeft <= 0 || submitted) return;
    const timer = setInterval(() => {
      setTimeLeft((t) => {
        if (t !== null && t <= 1) {
          handleSubmit();
          return 0;
        }
        return t !== null ? t - 1 : null;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [timeLeft, submitted]);

  const handleAnswer = (questionId: string, answer: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: answer }));
  };

  const handleSubmit = async () => {
    try {
      const res = await fetch(`/api/quizzes/${quizId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers }),
      });
      if (res.ok) {
        const data = await res.json();
        setResult(data);
        setSubmitted(true);
        onComplete?.(data.score, data.passed);
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <div className="flex items-center justify-center p-12"><div className="animate-spin h-8 w-8 border-4 border-blue-500 border-t-transparent rounded-full" /></div>;
  if (!quiz) return <p className="text-center text-gray-500 p-8">Quiz not found</p>;

  const questions = quiz.questions || [];
  const question = questions[currentQ];
  const answered = Object.keys(answers).length;

  if (submitted && result) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <div className={cn("w-20 h-20 mx-auto rounded-full flex items-center justify-center mb-4", result.passed ? "bg-green-100" : "bg-red-100")}>
            {result.passed ? <CheckCircle className="h-10 w-10 text-green-600" /> : <XCircle className="h-10 w-10 text-red-600" />}
          </div>
          <h2 className="text-2xl font-bold mb-2">{result.passed ? "Congratulations!" : "Keep Trying!"}</h2>
          <p className="text-gray-600 mb-4">
            You scored <span className="font-bold text-lg">{result.score?.toFixed(0)}%</span>
            {result.passed ? " — You passed!" : ` — You need ${quiz.passingScore}% to pass.`}
          </p>
          <Progress value={result.score} className="h-3 mb-6 max-w-sm mx-auto" />

          <div className="space-y-4 text-left max-w-lg mx-auto mt-8">
            <h3 className="font-semibold">Review Answers</h3>
            {questions.map((q: any, i: number) => {
              const userAnswer = answers[q.id];
              const isCorrect = userAnswer === q.correctAnswer;
              return (
                <div key={q.id} className={cn("p-4 rounded-lg border", isCorrect ? "border-green-200 bg-green-50" : "border-red-200 bg-red-50")}>
                  <div className="flex items-start gap-2">
                    {isCorrect ? <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" /> : <XCircle className="h-5 w-5 text-red-600 mt-0.5" />}
                    <div>
                      <p className="font-medium text-sm">Q{i + 1}: {q.text}</p>
                      <p className="text-xs mt-1">Your answer: <span className="font-medium">{userAnswer || "Not answered"}</span></p>
                      {!isCorrect && <p className="text-xs text-green-700 mt-1">Correct: {q.correctAnswer}</p>}
                      {q.explanation && <p className="text-xs text-gray-500 mt-1 italic">{q.explanation}</p>}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>{quiz.title}</CardTitle>
          {timeLeft !== null && (
            <Badge variant="outline" className="text-lg px-3 py-1">
              <Clock className="h-4 w-4 mr-1" />
              {Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, "0")}
            </Badge>
          )}
        </div>
        <Progress value={(answered / questions.length) * 100} className="h-2 mt-2" />
        <p className="text-sm text-gray-500 mt-1">{answered} of {questions.length} answered</p>
      </CardHeader>
      <CardContent>
        {/* Question Navigation */}
        <div className="flex flex-wrap gap-2 mb-6">
          {questions.map((_: any, i: number) => (
            <button
              key={i}
              onClick={() => setCurrentQ(i)}
              className={cn(
                "w-8 h-8 rounded-full text-xs font-medium border transition-colors",
                i === currentQ ? "bg-blue-600 text-white border-blue-600" :
                answers[questions[i].id] ? "bg-green-100 text-green-700 border-green-300" :
                "bg-gray-100 text-gray-600 border-gray-200"
              )}
            >
              {i + 1}
            </button>
          ))}
        </div>

        {/* Current Question */}
        {question && (
          <div className="mb-6">
            <h3 className="text-lg font-medium mb-4">
              <span className="text-gray-400 mr-2">Q{currentQ + 1}.</span>
              {question.text}
            </h3>

            {question.type === "SHORT_ANSWER" ? (
              <Textarea
                placeholder="Type your answer..."
                value={answers[question.id] || ""}
                onChange={(e) => handleAnswer(question.id, e.target.value)}
                rows={3}
              />
            ) : (
              <div className="space-y-2">
                {question.options?.map((option: string, i: number) => (
                  <button
                    key={i}
                    onClick={() => handleAnswer(question.id, question.type === "TRUE_FALSE" ? option : String(i))}
                    className={cn(
                      "w-full p-3 rounded-lg border text-left text-sm transition-colors",
                      answers[question.id] === (question.type === "TRUE_FALSE" ? option : String(i))
                        ? "border-blue-500 bg-blue-50 text-blue-700"
                        : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                    )}
                  >
                    <span className="font-medium mr-2">{String.fromCharCode(65 + i)}.</span>
                    {option}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Navigation */}
        <div className="flex items-center justify-between pt-4 border-t">
          <Button variant="outline" disabled={currentQ === 0} onClick={() => setCurrentQ((c) => c - 1)}>
            <ArrowLeft className="h-4 w-4 mr-1" /> Previous
          </Button>
          {currentQ < questions.length - 1 ? (
            <Button onClick={() => setCurrentQ((c) => c + 1)}>
              Next <ArrowRight className="h-4 w-4 ml-1" />
            </Button>
          ) : (
            <Button onClick={handleSubmit} className="bg-green-600 hover:bg-green-700">
              Submit Quiz
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
