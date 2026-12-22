import { FaArrowLeft } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { buildStyles, CircularProgressbar } from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css";
import { jsPDF } from "jspdf";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const Step3Report = ({ report }) => {
  const navigate = useNavigate();
  if (!report) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500 text-lg">Loading Report...</p>
      </div>
    );
  }
  const {
    finalScore = 0,
    confidence = 0,
    communication = 0,
    correctness = 0,
    questionWiseScore = [],
  } = report;
  const questionScoreData = questionWiseScore.map((score, index) => ({
    name: `Q${index + 1}`,
    score: score.score || 0,
  }));
  const isDSA = questionWiseScore.some((q) => q.answerType);
  const average = (field) => {
    const assessed = questionWiseScore.filter((q) => Number.isFinite(q[field]));
    if (!assessed.length) return null;
    return Number((assessed.reduce((sum, q) => sum + q[field], 0) / assessed.length).toFixed(1));
  };
  const assessment = (q) => {
    if (!q.answerType) return "";
    const concept = q.conceptScore == null ? "Not assessed" : q.conceptScore + "/10";
    const implementation = q.implementationScore == null ? "Not assessed" : q.implementationScore + "/10";
    return q.answerType + " · Concept: " + concept + " · Implementation: " + implementation;
  };
  const skills = isDSA ? [
    { label: "Conceptual understanding", value: average("conceptScore") },
    { label: "Implementation", value: average("implementationScore") },
  ] : [
    { label: "Confidence", value: confidence },
    { label: "Communication", value: communication },
    { label: "Correctness", value: correctness },
  ];
  const totalQuestions = questionWiseScore.length;

  const answeredQuestions = questionWiseScore.filter(
    (q) => q.answer && q.answer.trim() !== "",
  ).length;

  const skippedQuestions = totalQuestions - answeredQuestions;

  const averageScore =
    totalQuestions > 0
      ? (
          questionWiseScore.reduce((sum, q) => sum + (q.score || 0), 0) /
          totalQuestions
        ).toFixed(1)
      : 0;
  let performanceText;
  let shortTagline;
  if (isDSA) {
    performanceText = "DSA performance";
    shortTagline = "Explanation-only scores reflect understanding, not implementation. Code was reviewed by AI, not executed.";
  } else if (finalScore >= 8) {
    performanceText = "Ready for job opportunities.";
    shortTagline = "Excellent clarity and structured responses.";
  } else if (finalScore >= 5) {
    performanceText = "Need minor improvement before interviews.";
    shortTagline = "Good foundation, refine articulation";
  } else {
    performanceText = "Significant improvement required.";
    shortTagline = "Work on clarity and confidence.";
  }
  const score = finalScore;
  const percentage = (score / 10) * 100;
const downloadPDF = () => {
  const doc = new jsPDF("p", "mm", "a4");

  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 14;
  const contentW = pageW - margin * 2;

  const c = {
    ink: [17, 24, 39],
    text: [55, 65, 81],
    muted: [107, 114, 128],
    line: [229, 231, 235],
    paper: [248, 250, 252],
    card: [255, 255, 255],
    green: [22, 163, 74],
    greenSoft: [240, 253, 244],
    greenLine: [187, 247, 208],
    amber: [245, 158, 11],
    red: [239, 68, 68],
  };

  const rgb = (type, value) => doc[type](value[0], value[1], value[2]);
  const scoreValue = (value) => Math.max(0, Math.min(10, Number(value) || 0));
  const cleanText = (value, fallback = "") =>
    String(value || fallback)
      .replace(/\s+/g, " ")
      .trim();
  const answerText = (q) =>
    cleanText(
      q.answer || q.userAnswer || q.user_answer || q.response || q.userResponse,
      "No answer submitted by the user"
    );

  const scoreColor = (value) => {
    const s = scoreValue(value);
    if (s >= 8) return c.green;
    if (s >= 5) return c.amber;
    return c.red;
  };

  const scoreMessage = () => {
    if (isDSA) return "AI review only. Code was not executed.";
    if (finalScore >= 8) return "Excellent clarity and structured responses.";
    if (finalScore >= 5) return "Good foundation. Improve structure and confidence.";
    return "Focus on clarity, confidence, and stronger examples.";
  };

  const advice = () => {
    if (isDSA) return "Concept scores reflect the approach shown in code or explanation. Implementation scores include only submitted code. Practice tracing edge cases and comparing time and space costs.";
    if (finalScore >= 8) {
      return "Strong performance. Keep your answers structured and continue adding measurable examples from real projects to make your responses more memorable.";
    }
    if (finalScore >= 5) {
      return "Good base. Practice concise answers, reduce filler words, and support each response with one clear project or work example.";
    }
    return "Practice is needed. Use a simple structure: situation, action, result. Speak answers aloud and keep them focused on the question.";
  };

  const footer = () => {
    const page = doc.internal.getNumberOfPages();
    rgb("setDrawColor", c.line);
    doc.line(margin, pageH - 14, pageW - margin, pageH - 14);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    rgb("setTextColor", c.muted);
    doc.text("Interview.AI Performance Report", margin, pageH - 8);
    doc.text(`Page ${page}`, pageW - margin, pageH - 8, { align: "right" });
  };

  const pageBackground = () => {
    rgb("setFillColor", c.paper);
    doc.rect(0, 0, pageW, pageH, "F");
  };

  const newPage = () => {
    footer();
    doc.addPage();
    pageBackground();
    return 20;
  };

  const ensure = (y, height) => (y + height > pageH - 22 ? newPage() : y);

  const progress = (x, y, w, value) => {
    const s = scoreValue(value);
    rgb("setFillColor", c.line);
    doc.roundedRect(x, y, w, 3.4, 1.7, 1.7, "F");
    rgb("setFillColor", scoreColor(s));
    doc.roundedRect(x, y, (w * s) / 10, 3.4, 1.7, 1.7, "F");
  };

  const sectionTitle = (title, y) => {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(15);
    rgb("setTextColor", c.ink);
    doc.text(title, margin, y);
    rgb("setFillColor", c.green);
    doc.roundedRect(margin, y + 3, 18, 2, 1, 1, "F");
  };

  const drawSnapshot = (y) => {
    const totalQuestions = questionWiseScore.length;
    const answeredQuestions = questionWiseScore.filter(
      (q) => answerText(q).trim() !== "" && answerText(q) !== "No answer submitted by the user"
    ).length;
    const skippedQuestions = totalQuestions - answeredQuestions;
    const averageScore =
      totalQuestions > 0
        ? (
            questionWiseScore.reduce((sum, q) => sum + scoreValue(q.score), 0) /
            totalQuestions
          ).toFixed(1)
        : "0.0";
    const snapshotH = 52;

    y = ensure(y, snapshotH);

    rgb("setFillColor", c.card);
    rgb("setDrawColor", c.line);
    doc.roundedRect(margin, y, contentW, snapshotH, 6, 6, "FD");

    rgb("setFillColor", c.greenSoft);
    doc.roundedRect(margin + 8, y + 8, 34, 34, 5, 5, "F");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    rgb("setTextColor", c.green);
    doc.text(`${averageScore}`, margin + 25, y + 24, { align: "center" });

    doc.setFontSize(8);
    rgb("setTextColor", c.muted);
    doc.text("AVG SCORE", margin + 25, y + 32, { align: "center" });

    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    rgb("setTextColor", c.ink);
    doc.text("Interview Snapshot", margin + 50, y + 13);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    rgb("setTextColor", c.text);
    doc.text(
      "A quick read before the detailed question-by-question breakdown.",
      margin + 50,
      y + 21
    );

    const statY = y + 34;
    const stats = [
      ["Questions", totalQuestions],
      ["Answered", answeredQuestions],
      ["Skipped", skippedQuestions],
      ["Avg Score", `${averageScore}/10`],
    ];

    stats.forEach(([label, value], index) => {
      const x = margin + 50 + index * 31;
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      rgb("setTextColor", index === 2 && skippedQuestions > 0 ? c.red : c.green);
      doc.text(String(value), x, statY);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(7.5);
      rgb("setTextColor", c.muted);
      doc.text(label, x, statY + 6);
    });

    return y + snapshotH + 18;
  };

  pageBackground();
  let y = 18;
  const final = scoreValue(finalScore);

  // Header
  rgb("setFillColor", c.card);
  rgb("setDrawColor", c.line);
  doc.roundedRect(margin, y, contentW, 42, 6, 6, "FD");

  rgb("setFillColor", c.green);
  doc.roundedRect(margin, y, 5, 42, 3, 3, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  rgb("setTextColor", c.ink);
  doc.text("Interview.AI Report", margin + 12, y + 15);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  rgb("setTextColor", c.muted);
  doc.text("AI-powered interview performance summary", margin + 12, y + 24);
  doc.text(scoreMessage(), margin + 12, y + 32);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(30);
  rgb("setTextColor", scoreColor(final));
  doc.text(`${final}/10`, pageW - margin - 10, y + 21, { align: "right" });

  doc.setFontSize(9);
  rgb("setTextColor", c.muted);
  doc.text("Overall Score", pageW - margin - 10, y + 31, { align: "right" });

  y += 55;

  // Score summary
  const metricGap = 5;
  const metricW = (contentW - metricGap * (skills.length - 1)) / skills.length;
  const metrics = skills;

  metrics.forEach((item, index) => {
    const x = margin + index * (metricW + metricGap);
    rgb("setFillColor", c.card);
    rgb("setDrawColor", c.line);
    doc.roundedRect(x, y, metricW, 32, 5, 5, "FD");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    rgb("setTextColor", c.muted);
    doc.text(item.label, x + 6, y + 9);

    if (item.value == null) {
      doc.text("Not assessed", x + 6, y + 21);
      return;
    }
    doc.setFontSize(18);
    rgb("setTextColor", scoreColor(item.value));
    doc.text(`${scoreValue(item.value)}/10`, x + 6, y + 21);

    progress(x + 6, y + 25, metricW - 12, item.value);
  });

  y += 45;

  // Advice
  sectionTitle("Professional Advice", y);
  y += 9;

  const adviceLines = doc.splitTextToSize(advice(), contentW - 20);
  const adviceH = adviceLines.length * 5 + 20;
  rgb("setFillColor", c.greenSoft);
  rgb("setDrawColor", c.greenLine);
  doc.roundedRect(margin, y, contentW, adviceH, 5, 5, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  rgb("setTextColor", c.green);
  doc.text("Recommended next step", margin + 8, y + 10);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  rgb("setTextColor", c.text);
  doc.text(adviceLines, margin + 8, y + 18);
  y += adviceH + 18;

  // Snapshot
  y = drawSnapshot(y);

  // Question analysis starts fresh so its heading never gets stranded.
  y = newPage();
  sectionTitle("Question Analysis", y);
  y += 12;

  questionWiseScore.forEach((q, index) => {
    const qScore = scoreValue(q.score);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.2);
    const questionLines = doc.splitTextToSize(
      cleanText(q.question, "Question not available"),
      contentW - 18
    );

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.2);
    const answerLines = doc.splitTextToSize(answerText(q), contentW - 26);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.2);
    const feedbackLines = doc.splitTextToSize(
      [assessment(q), cleanText(q.feedback, "No feedback available for this question")].filter(Boolean).join("\n"),
      contentW - 18
    );
    const lineH = 4.8;
    const maxFirstPageAnswerLines = 21;
    const maxContinueAnswerLines = 30;

    let answerIndex = 0;
    let segment = 0;

    while (answerIndex < answerLines.length || segment === 0) {
      const isFirstSegment = segment === 0;
      const maxLines = isFirstSegment
        ? maxFirstPageAnswerLines
        : maxContinueAnswerLines;
      const answerChunk = answerLines.slice(answerIndex, answerIndex + maxLines);
      const nextAnswerIndex = answerIndex + answerChunk.length;
      const hasMoreAnswer = nextAnswerIndex < answerLines.length;
      const shouldDrawFeedback = !hasMoreAnswer;

      const questionBlockH = isFirstSegment
        ? 16 + questionLines.length * lineH
        : 0;
      const answerBoxH = answerChunk.length * lineH + 13;
      const feedbackBlockH = shouldDrawFeedback
        ? 14 + feedbackLines.length * lineH
        : 8;
      const cardH = 25 + questionBlockH + answerBoxH + feedbackBlockH + 12;

      y = ensure(y, cardH);

      rgb("setFillColor", c.card);
      rgb("setDrawColor", c.line);
      doc.roundedRect(margin, y, contentW, cardH, 5, 5, "FD");

      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      rgb("setTextColor", c.ink);
      doc.text(
        isFirstSegment ? `Question ${index + 1}` : `Question ${index + 1} continued`,
        margin + 8,
        y + 11
      );

      rgb("setFillColor", c.greenSoft);
      doc.roundedRect(pageW - margin - 30, y + 5, 22, 8, 4, 4, "F");
      doc.setFontSize(8.5);
      rgb("setTextColor", scoreColor(qScore));
      doc.text(`${qScore}/10`, pageW - margin - 19, y + 10.5, {
        align: "center",
      });

      let innerY = y + 22;

      if (isFirstSegment) {
        doc.setFont("helvetica", "bold");
        doc.setFontSize(8.5);
        rgb("setTextColor", c.green);
        doc.text("QUESTION", margin + 8, innerY);

        doc.setFont("helvetica", "normal");
        doc.setFontSize(9.2);
        rgb("setTextColor", c.text);
        doc.text(questionLines, margin + 8, innerY + 6);
        innerY += questionLines.length * lineH + 14;
      }

      rgb("setFillColor", [249, 250, 251]);
      rgb("setDrawColor", c.line);
      doc.roundedRect(
        margin + 8,
        innerY - 6,
        contentW - 16,
        answerBoxH,
        4,
        4,
        "FD"
      );

      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.5);
      rgb("setTextColor", c.green);
      doc.text(
        isFirstSegment ? "YOUR ANSWER" : "YOUR ANSWER CONTINUED",
        margin + 12,
        innerY
      );

      doc.setFont("helvetica", "normal");
      doc.setFontSize(9.2);
      rgb("setTextColor", c.text);
      doc.text(answerChunk, margin + 12, innerY + 6);
      innerY += answerBoxH + 8;

      if (hasMoreAnswer) {
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8);
        rgb("setTextColor", c.muted);
        doc.text("Answer continues on the next page.", margin + 8, innerY);
      } else {
        doc.setFont("helvetica", "bold");
        doc.setFontSize(8.5);
        rgb("setTextColor", c.green);
        doc.text("AI FEEDBACK", margin + 8, innerY);

        doc.setFont("helvetica", "normal");
        doc.setFontSize(9.2);
        rgb("setTextColor", c.text);
        doc.text(feedbackLines, margin + 8, innerY + 6);
      }

      y += cardH + 8;
      answerIndex = nextAnswerIndex;
      segment += 1;
    }
  });

  footer();
  doc.save("InterviewAI_Report.pdf");
};




  return (
    <div className="min-h-screen bg-linear-to-br from-gray-50 to-green-50 px-4 sm:px-6 lg:px-10 py-8">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="md:mb-5 w-full flex items-start gap-4 flex-wrap">
          <button
            onClick={() => navigate("/history")}
            className="mt-2.5 md:p-3 rounded-full bg-white shadow hover:shadow-md transition"
          >
            <FaArrowLeft className="text-gray-600 cursor-pointer" size={20} />
          </button>
          <div>
            <h1 className="text-3xl font-bold text-gray-800 flex-nowrap">
              Interview Analytics Dashboard
            </h1>
            <p className="text-gray-500 mt-2">
              {" "}
              AI-powered performance insights
            </p>
          </div>
        </div>
        <button
          onClick={downloadPDF}
          className="bg-emerald-600 cursor-pointer hover:bg-emerald-700 text-white px-6 py-3 rounded-xl shadow-md transition-all duration-300 font-semibold text-sm sm:text-base text-nowrap"
        >
          Download PDF
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
        <div className="space-y-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-white rounded-2xl sm:rounded-3xl shadow-lg p-6 sm:p-8 text-center"
          >
            <h3 className="text-gray-500 mb-4 sm:mb-6 text-sm sm:text-base">
              Overall Performance
            </h3>
            <div className="relative w-20 h-20 sm:w-25 sm:h-25 mx-auto">
              <CircularProgressbar
                value={percentage}
                text={`${score}/10`}
                styles={buildStyles({
                  textSize: "18px",
                  pathColor: "#10b981",
                  textColor: "#ef4444",
                  trailColor: "#e5e7eb",
                })}
              />
            </div>
            <p className="text-gray-400 mt-3 text-xs sm:text-sm">Out of 10</p>
            <div className="mt-4">
              <p className="font-semibold text-gray-800 text-sm sm:text-base">
                {performanceText}
              </p>
              <p className="text-gray-500 text-xs sm:text-sm mt-1">
                {shortTagline}
              </p>
            </div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-white rounded-2xl sm:shadow-3xl shadow-lg p-6 sm:p-8"
          >
            <h3 className="text-base sm:text-lg font-semibold text-gray-700 mb-6">
              {" "}
              Skill Evaluation
            </h3>
            <div className="space-y-5">
              {skills.map((s, i) => (
                <div key={i}>
                  <div className="flex justify-between mb-2 text-sm sm:text-base">
                    <span>{s.label}</span>
                    <span className="font-semibold text-green-600">
                      {s.value ?? "Not assessed"}
                    </span>
                  </div>
                  {s.value != null && <div className="bg-gray-200 h-2 sm:h-3 rounded-full">
                    <div
                      className="bg-green-500 h-full rounded-full"
                      style={{ width: `${s.value * 10}%` }}
                    ></div>
                  </div>}
                </div>
              ))}
            </div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-white rounded-2xl shadow-lg p-6"
          >
            <h3 className="text-lg font-semibold text-gray-700 mb-4">
              Interview Statistics
            </h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span>Total Questions</span>
                <span className="font-semibold">{totalQuestions}</span>
              </div>

              <div className="flex justify-between">
                <span>Answered</span>
                <span className="font-semibold text-green-600">
                  {answeredQuestions}
                </span>
              </div>

              <div className="flex justify-between">
                <span>Skipped</span>
                <span className="font-semibold text-red-500">
                  {skippedQuestions}
                </span>
              </div>

              <div className="flex justify-between">
                <span>Average Score</span>
                <span className="font-semibold">{averageScore}/10</span>
              </div>
            </div>
          </motion.div>
        </div>
        <div className="lg:col-span-2 space-y-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-white rounded-2xl sm:rounded-3xl shadow-lg p-5 sm:p-8"
          >
            <h3 className="text-base sm:text-lg font-semibold text-gray-700 mb-4 sm:mb-6">
              Performance Trend
            </h3>
            <div className="h-64 sm:h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={questionScoreData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis domain={[0, 10]} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="score"
                    stroke="#22c55e"
                    fill="#bbf7d0"
                    strokeWidth={3}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-white rounded-2xl sm:rounded-3xl shadow-lg p-5 sm:p-8"
          >
            <h3 className="text-base sm:text-lg font-semibold text-gray-700 mb-6">
              Question Breakdown
            </h3>
            <div className="space-y-6">
              {questionWiseScore.map((q, i) => (
                <div
                  key={i}
                  className="bg-gray-50 p-4 sm:p-6 rounded-xl sm:rounded-2xl border border-gray-200 "
                >
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-3 mb-4">
                    <div className="text-xs text-gray-400">
                      <p>Question {i + 1}</p>
                      <p className="font-semibold text-gray-800 text-sm sm:text-base leading-relaxed">
                        {q.question || "Question not available"}
                      </p>
                    </div>
                    <div className="bg-green-100 text-green-600 px-3 py-1 rounded-full font-bold text-xs sm:text-sm w-fit">
                      {q.score ?? 0}/10
                    </div>
                  </div>
                  {q.answerType && <p className="mb-3 text-sm font-medium text-emerald-800">{assessment(q)}</p>}
                  <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg mb-3">
                    <p className="text-xs text-blue-600 font-semibold mb-1">
                      Your Answer
                    </p>

                    <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap break-words">
                      {q.answer && q.answer.trim() !== ""
                        ? q.answer
                        : "No answer submitted by the user"}
                    </p>
                  </div>
                  {q.idealAnswer && (
                    <div className="bg-purple-50 border border-purple-200 p-4 rounded-lg mb-3">
                      <p className="text-xs text-purple-700 font-semibold mb-1">
                        Ideal Answer (AI Example)
                      </p>
                      <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap break-words">
                        {q.idealAnswer}
                      </p>
                    </div>
                  )}
                  <div className="bg-green-50 border border-green-200 p-4 rounded-lg">
                    <p className="text-xs text-green-600 font-semibold mb-1">
                      AI Feedback
                    </p>
                    <p className="text-sm text-gray-700 leading-relaxed">
                      {q.feedback && q.feedback.trim() !== ""
                        ? q.feedback
                        : "No feedback available for this question"}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Step3Report;
