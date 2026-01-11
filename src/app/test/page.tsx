"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { questions, answerOptions, funFacts } from "@/data/questions";

export default function TestPage() {
  const router = useRouter();
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<number[]>(new Array(questions.length).fill(-1));
  const [showFunFact, setShowFunFact] = useState<string | null>(null);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const progress = ((currentQuestion + 1) / questions.length) * 100;
  const question = questions[currentQuestion];

  const handleAnswer = (value: number) => {
    const newAnswers = [...answers];
    newAnswers[currentQuestion] = value;
    setAnswers(newAnswers);

    // Check for fun fact
    const fact = funFacts.find((f) => f.trigger === currentQuestion + 1);
    if (fact) {
      setShowFunFact(fact.content);
      setTimeout(() => {
        setShowFunFact(null);
        proceedToNext(newAnswers);
      }, 3000);
    } else {
      proceedToNext(newAnswers);
    }
  };

  const proceedToNext = (newAnswers: number[]) => {
    setIsTransitioning(true);
    setTimeout(() => {
      if (currentQuestion < questions.length - 1) {
        setCurrentQuestion(currentQuestion + 1);
      } else {
        // Save answers to localStorage and navigate to results
        localStorage.setItem("adhdTestAnswers", JSON.stringify(newAnswers));
        router.push("/result");
      }
      setIsTransitioning(false);
    }, 300);
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setIsTransitioning(true);
      setTimeout(() => {
        setCurrentQuestion(currentQuestion - 1);
        setIsTransitioning(false);
      }, 300);
    }
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (showFunFact) return;

      if (e.key >= "1" && e.key <= "5") {
        const value = parseInt(e.key) - 1;
        handleAnswer(value);
      } else if (e.key === "ArrowLeft" && currentQuestion > 0) {
        handlePrevious();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [currentQuestion, showFunFact]);

  return (
    <main className="min-h-screen flex flex-col">
      {/* Progress Bar */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-[var(--background)]">
        <div className="h-1 bg-[var(--border)]">
          <div
            className="h-full progress-bar"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="flex justify-between items-center px-6 py-3 border-b border-[var(--border)]">
          <button
            onClick={() => router.push("/")}
            className="text-gray-500 hover:text-[var(--foreground)] transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          <span className="text-sm font-medium text-gray-500">
            {currentQuestion + 1} / {questions.length}
          </span>
          <div className="w-6" /> {/* Spacer */}
        </div>
      </div>

      {/* Fun Fact Modal */}
      {showFunFact && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fadeIn">
          <div className="card mx-6 p-8 max-w-md text-center animate-slideIn">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-amber-100 dark:bg-amber-900/30 mb-4">
              <svg className="w-6 h-6 text-amber-600" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
            </div>
            <p className="text-[var(--foreground)] leading-relaxed">{showFunFact}</p>
          </div>
        </div>
      )}

      {/* Question Area */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 pt-24 pb-16">
        <div
          className={`max-w-xl w-full transition-opacity duration-300 ${
            isTransitioning ? "opacity-0" : "opacity-100"
          }`}
        >
          {/* Category Badge */}
          <div className="flex justify-center mb-6">
            <span
              className={`px-3 py-1 rounded-full text-xs font-medium ${
                question.category === "inattention"
                  ? "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
                  : question.category === "hyperactivity"
                  ? "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"
                  : "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400"
              }`}
            >
              {question.category === "inattention"
                ? "注意力"
                : question.category === "hyperactivity"
                ? "多动性"
                : "冲动性"}
            </span>
            {question.isPartA && (
              <span className="ml-2 px-3 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400">
                核心题
              </span>
            )}
          </div>

          {/* Question */}
          <h2 className="text-2xl md:text-3xl font-semibold text-center mb-12 leading-relaxed">
            {question.text}
          </h2>

          {/* Answer Options */}
          <div className="space-y-3">
            {answerOptions.map((option, index) => (
              <button
                key={option.value}
                onClick={() => handleAnswer(option.value)}
                className={`option-btn w-full text-left flex items-center justify-between group ${
                  answers[currentQuestion] === option.value ? "selected" : ""
                }`}
              >
                <div className="flex items-center gap-4">
                  <span className="flex items-center justify-center w-8 h-8 rounded-full bg-[var(--background)] border border-[var(--border)] text-sm font-medium group-hover:border-[var(--primary)] group-hover:text-[var(--primary)] transition-colors">
                    {index + 1}
                  </span>
                  <div>
                    <span className="font-medium">{option.label}</span>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                      {option.description}
                    </p>
                  </div>
                </div>
                {answers[currentQuestion] === option.value && (
                  <svg className="w-5 h-5 text-[var(--primary)]" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                )}
              </button>
            ))}
          </div>

          {/* Navigation */}
          <div className="flex justify-between items-center mt-8">
            <button
              onClick={handlePrevious}
              disabled={currentQuestion === 0}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                currentQuestion === 0
                  ? "text-gray-300 dark:text-gray-600 cursor-not-allowed"
                  : "text-gray-500 hover:text-[var(--foreground)] hover:bg-[var(--card-bg)]"
              }`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              上一题
            </button>

            <span className="text-sm text-gray-400">
              按数字键 1-5 快速选择
            </span>
          </div>
        </div>
      </div>
    </main>
  );
}
