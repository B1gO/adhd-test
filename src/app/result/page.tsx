"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { questions, resultLevels } from "@/data/questions";

interface CategoryScores {
  inattention: number;
  hyperactivity: number;
  impulsivity: number;
}

export default function ResultPage() {
  const router = useRouter();
  const [answers, setAnswers] = useState<number[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    const savedAnswers = localStorage.getItem("adhdTestAnswers");
    if (savedAnswers) {
      setAnswers(JSON.parse(savedAnswers));
    } else {
      router.push("/test");
    }
    setIsLoading(false);
  }, [router]);

  if (isLoading || answers.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-gray-400">加载中...</div>
      </div>
    );
  }

  // Calculate scores
  const totalScore = answers.reduce((sum, val) => sum + (val >= 0 ? val : 0), 0);
  const partAScore = answers.slice(0, 6).reduce((sum, val) => sum + (val >= 0 ? val : 0), 0);
  const maxScore = questions.length * 4;

  const categoryScores: CategoryScores = {
    inattention: 0,
    hyperactivity: 0,
    impulsivity: 0,
  };

  const categoryCounts = {
    inattention: 0,
    hyperactivity: 0,
    impulsivity: 0,
  };

  questions.forEach((q, i) => {
    if (answers[i] >= 0) {
      categoryScores[q.category] += answers[i];
      categoryCounts[q.category]++;
    }
  });

  // Normalize to percentage
  const categoryPercentages = {
    inattention: (categoryScores.inattention / (categoryCounts.inattention * 4)) * 100,
    hyperactivity: (categoryScores.hyperactivity / (categoryCounts.hyperactivity * 4)) * 100,
    impulsivity: (categoryScores.impulsivity / (categoryCounts.impulsivity * 4)) * 100,
  };

  const resultLevel = resultLevels.find(
    (level) => totalScore >= level.min && totalScore <= level.max
  ) || resultLevels[0];

  const percentage = Math.round((totalScore / maxScore) * 100);

  // SVG Radar Chart calculations
  const radarSize = 200;
  const radarCenter = radarSize / 2;
  const radarRadius = 70;

  const getRadarPoint = (angle: number, value: number) => {
    const radian = (angle - 90) * (Math.PI / 180);
    const r = (value / 100) * radarRadius;
    return {
      x: radarCenter + r * Math.cos(radian),
      y: radarCenter + r * Math.sin(radian),
    };
  };

  const radarPoints = [
    getRadarPoint(0, categoryPercentages.inattention),
    getRadarPoint(120, categoryPercentages.hyperactivity),
    getRadarPoint(240, categoryPercentages.impulsivity),
  ];

  const radarPath = `M ${radarPoints[0].x} ${radarPoints[0].y} L ${radarPoints[1].x} ${radarPoints[1].y} L ${radarPoints[2].x} ${radarPoints[2].y} Z`;

  // Grid lines
  const gridLevels = [25, 50, 75, 100];

  return (
    <main className="min-h-screen py-12 px-6">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8 animate-fadeIn">
          <h1 className="text-3xl font-bold mb-2">你的评估结果</h1>
          <p className="text-gray-500 dark:text-gray-400">
            基于WHO成人ADHD自评量表 (ASRS)
          </p>
        </div>

        {/* Score Card */}
        <div className="card p-8 mb-8 animate-fadeIn">
          <div className="flex flex-col items-center">
            {/* Circular Progress */}
            <div className="relative w-40 h-40 mb-6">
              <svg className="w-full h-full transform -rotate-90">
                <circle
                  cx="80"
                  cy="80"
                  r="70"
                  fill="none"
                  stroke="var(--border)"
                  strokeWidth="8"
                />
                <circle
                  cx="80"
                  cy="80"
                  r="70"
                  fill="none"
                  stroke={resultLevel.color}
                  strokeWidth="8"
                  strokeDasharray={`${(percentage / 100) * 440} 440`}
                  strokeLinecap="round"
                  className="transition-all duration-1000"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-4xl font-bold">{totalScore}</span>
                <span className="text-sm text-gray-500">/ {maxScore}</span>
              </div>
            </div>

            {/* Result Level */}
            <div
              className="px-4 py-2 rounded-full text-white font-medium mb-4"
              style={{ backgroundColor: resultLevel.color }}
            >
              {resultLevel.title}
            </div>

            <p className="text-center text-gray-600 dark:text-gray-400 leading-relaxed max-w-md">
              {resultLevel.description}
            </p>

            {/* Part A Score Notice */}
            {partAScore >= 14 && (
              <div className="mt-6 p-4 bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-lg text-sm">
                <div className="flex items-start gap-3">
                  <svg className="w-5 h-5 text-purple-600 dark:text-purple-400 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                  </svg>
                  <div>
                    <p className="font-medium text-purple-800 dark:text-purple-300">核心筛查提示</p>
                    <p className="text-purple-700 dark:text-purple-400 mt-1">
                      你的核心题得分为 {partAScore}/24，达到进一步评估的建议阈值。
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Dimension Analysis */}
        <div className="card p-8 mb-8 animate-fadeIn">
          <h2 className="text-xl font-semibold mb-6 text-center">维度分析</h2>

          <div className="flex flex-col md:flex-row items-center gap-8">
            {/* Radar Chart */}
            <div className="flex-shrink-0">
              <svg width={radarSize} height={radarSize} className="overflow-visible">
                {/* Grid */}
                {gridLevels.map((level) => {
                  const points = [0, 120, 240].map((angle) => {
                    const p = getRadarPoint(angle, level);
                    return `${p.x},${p.y}`;
                  });
                  return (
                    <polygon
                      key={level}
                      points={points.join(" ")}
                      fill="none"
                      stroke="var(--border)"
                      strokeWidth="1"
                      opacity="0.5"
                    />
                  );
                })}

                {/* Axes */}
                {[0, 120, 240].map((angle) => {
                  const p = getRadarPoint(angle, 100);
                  return (
                    <line
                      key={angle}
                      x1={radarCenter}
                      y1={radarCenter}
                      x2={p.x}
                      y2={p.y}
                      stroke="var(--border)"
                      strokeWidth="1"
                      opacity="0.5"
                    />
                  );
                })}

                {/* Data */}
                <path
                  d={radarPath}
                  fill="rgba(99, 102, 241, 0.2)"
                  stroke="var(--primary)"
                  strokeWidth="2"
                />

                {/* Points */}
                {radarPoints.map((point, i) => (
                  <circle
                    key={i}
                    cx={point.x}
                    cy={point.y}
                    r="4"
                    fill="var(--primary)"
                  />
                ))}

                {/* Labels */}
                <text x={radarCenter} y="15" textAnchor="middle" className="text-xs fill-current">
                  注意力
                </text>
                <text x={radarSize - 10} y={radarSize - 20} textAnchor="end" className="text-xs fill-current">
                  多动性
                </text>
                <text x="10" y={radarSize - 20} textAnchor="start" className="text-xs fill-current">
                  冲动性
                </text>
              </svg>
            </div>

            {/* Bars */}
            <div className="flex-1 w-full space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-blue-500"></span>
                    注意力
                  </span>
                  <span className="font-medium">{Math.round(categoryPercentages.inattention)}%</span>
                </div>
                <div className="h-2 bg-[var(--border)] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-500 rounded-full transition-all duration-1000"
                    style={{ width: `${categoryPercentages.inattention}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-amber-500"></span>
                    多动性
                  </span>
                  <span className="font-medium">{Math.round(categoryPercentages.hyperactivity)}%</span>
                </div>
                <div className="h-2 bg-[var(--border)] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-amber-500 rounded-full transition-all duration-1000"
                    style={{ width: `${categoryPercentages.hyperactivity}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-rose-500"></span>
                    冲动性
                  </span>
                  <span className="font-medium">{Math.round(categoryPercentages.impulsivity)}%</span>
                </div>
                <div className="h-2 bg-[var(--border)] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-rose-500 rounded-full transition-all duration-1000"
                    style={{ width: `${categoryPercentages.impulsivity}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Insights */}
        <div className="card p-8 mb-8 animate-fadeIn">
          <h2 className="text-xl font-semibold mb-6">个性化洞察</h2>

          <div className="space-y-4">
            {categoryPercentages.inattention >= 50 && (
              <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border-l-4 border-blue-500">
                <h3 className="font-medium text-blue-800 dark:text-blue-300 mb-2">关于你的注意力模式</h3>
                <p className="text-sm text-blue-700 dark:text-blue-400">
                  你可能在需要持续专注的任务上遇到挑战。这并不意味着你"不够努力"——ADHD大脑的注意力调节机制与神经典型者不同。尝试将大任务分解成小步骤，使用计时器工作法可能会有帮助。
                </p>
              </div>
            )}

            {categoryPercentages.hyperactivity >= 50 && (
              <div className="p-4 bg-amber-50 dark:bg-amber-900/20 rounded-lg border-l-4 border-amber-500">
                <h3 className="font-medium text-amber-800 dark:text-amber-300 mb-2">关于你的活动水平</h3>
                <p className="text-sm text-amber-700 dark:text-amber-400">
                  内心的躁动感是很多成人ADHD的特征。定期运动、站立式办公或在会议中允许自己小幅度活动（如握压力球）可能有助于释放这种能量。
                </p>
              </div>
            )}

            {categoryPercentages.impulsivity >= 50 && (
              <div className="p-4 bg-rose-50 dark:bg-rose-900/20 rounded-lg border-l-4 border-rose-500">
                <h3 className="font-medium text-rose-800 dark:text-rose-300 mb-2">关于你的冲动倾向</h3>
                <p className="text-sm text-rose-700 dark:text-rose-400">
                  冲动可以是双刃剑——它可能导致打断他人，但也带来快速决策的能力。尝试在回应前数到三，或者在重要决定前给自己24小时的"冷静期"。
                </p>
              </div>
            )}

            {totalScore < 17 && (
              <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border-l-4 border-green-500">
                <h3 className="font-medium text-green-800 dark:text-green-300 mb-2">你的评估结果</h3>
                <p className="text-sm text-green-700 dark:text-green-400">
                  根据本次评估，你目前没有表现出明显的ADHD相关症状。如果你仍有疑虑，或者症状在特定情境下更明显，可以考虑咨询专业人士。
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Next Steps */}
        <div className="card p-8 mb-8 animate-fadeIn">
          <h2 className="text-xl font-semibold mb-6">下一步建议</h2>

          <div className="grid gap-4">
            {resultLevel.level !== "low" && (
              <a
                href="https://www.guahao.com/disease/jibing-attention-deficit-hyperactivity-disorder"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-4 p-4 rounded-lg border border-[var(--border)] hover:border-[var(--primary)] hover:bg-[var(--primary)]/5 transition-colors"
              >
                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
                  <svg className="w-5 h-5 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                </div>
                <div className="flex-1">
                  <h3 className="font-medium">寻找专业评估</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">预约精神科或心理科医生进行正式诊断</p>
                </div>
                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </a>
            )}

            <a
              href="https://add.org/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-4 p-4 rounded-lg border border-[var(--border)] hover:border-[var(--primary)] hover:bg-[var(--primary)]/5 transition-colors"
            >
              <div className="flex-shrink-0 w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                <svg className="w-5 h-5 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
              <div className="flex-1">
                <h3 className="font-medium">了解更多</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">访问ADDA了解ADHD相关知识和资源</p>
              </div>
              <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </a>

            <button
              onClick={() => setShowDetails(!showDetails)}
              className="flex items-center gap-4 p-4 rounded-lg border border-[var(--border)] hover:border-[var(--primary)] hover:bg-[var(--primary)]/5 transition-colors text-left"
            >
              <div className="flex-shrink-0 w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                <svg className="w-5 h-5 text-gray-600 dark:text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              </div>
              <div className="flex-1">
                <h3 className="font-medium">查看详细答题记录</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">查看每道题的具体回答</p>
              </div>
              <svg className={`w-5 h-5 text-gray-400 transition-transform ${showDetails ? 'rotate-90' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>

            {showDetails && (
              <div className="p-4 bg-[var(--background)] rounded-lg space-y-2 text-sm animate-fadeIn">
                {questions.map((q, i) => (
                  <div key={q.id} className="flex justify-between py-2 border-b border-[var(--border)] last:border-0">
                    <span className="text-gray-600 dark:text-gray-400 flex-1 pr-4">
                      {q.id}. {q.text.slice(0, 30)}...
                    </span>
                    <span className="font-medium">
                      {answers[i] >= 0 ? ['从不', '很少', '有时', '经常', '非常频繁'][answers[i]] : '未答'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <Link
            href="/test"
            className="flex-1 btn-hover inline-flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-[var(--primary)] to-[var(--accent)] text-white font-semibold rounded-full shadow-lg hover:shadow-xl transition-all duration-200"
          >
            重新测试
          </Link>
          <Link
            href="/"
            className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 border border-[var(--border)] rounded-full font-medium hover:bg-[var(--card-bg)] transition-colors"
          >
            返回首页
          </Link>
        </div>

        {/* Disclaimer */}
        <div className="text-center text-xs text-gray-400 dark:text-gray-500 p-4 bg-[var(--card-bg)] rounded-lg border border-[var(--border)]">
          <p className="mb-2">
            <strong>重要声明：</strong>本测试结果仅供参考，不构成医学诊断。
          </p>
          <p>
            ADHD的正式诊断需要由具有资质的医疗专业人员进行综合评估。
          </p>
        </div>
      </div>
    </main>
  );
}
