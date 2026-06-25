import React from "react";
import { FaArrowLeft } from "react-icons/fa";
import { Navigate, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { buildStyles, CircularProgressbar } from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
const Step3Report = ({ report }) => {
  if (!report) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gary-500 text-lg">Loading Report...</p>
      </div>
    );
  }
  const navigate = useNavigate();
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
  const skills = [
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
  let performanceText = "";
  let shortTagline = "";
  if (finalScore >= 8) {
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

    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();

    const margin = 15;
    const contentWidth = pageWidth - margin * 2;

    let currentY = 20;

    // ================= HEADER =================
    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.setTextColor(34, 197, 94);

    doc.text("AI Interview Performance Report", pageWidth / 2, currentY, {
      align: "center",
    });

    currentY += 8;

    doc.setDrawColor(34, 197, 94);
    doc.setLineWidth(0.5);
    doc.line(margin, currentY, pageWidth - margin, currentY);

    currentY += 12;

    // ================= SCORE CARD =================

    doc.setFillColor(240, 253, 244);
    doc.roundedRect(margin, currentY, contentWidth, 25, 4, 4, "F");

    doc.setFontSize(12);
    doc.setTextColor(100);

    doc.text("Overall Performance", pageWidth / 2, currentY + 8, {
      align: "center",
    });

    doc.setFontSize(24);
    doc.setTextColor(0);

    doc.text(`${finalScore}/10`, pageWidth / 2, currentY + 18, {
      align: "center",
    });

    currentY += 35;

    // ================= SKILLS =================

    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("Skill Evaluation", margin, currentY);

    currentY += 8;

    const cardWidth = (contentWidth - 10) / 3;

    const skills = [
      { label: "Confidence", value: confidence },
      { label: "Communication", value: communication },
      { label: "Correctness", value: correctness },
    ];

    skills.forEach((skill, index) => {
      const x = margin + index * (cardWidth + 5);

      doc.setFillColor(249, 250, 251);
      doc.roundedRect(x, currentY, cardWidth, 22, 3, 3, "F");

      doc.setFontSize(10);
      doc.setTextColor(120);
      doc.text(skill.label, x + cardWidth / 2, currentY + 8, {
        align: "center",
      });

      doc.setFontSize(16);
      doc.setTextColor(34, 197, 94);

      doc.text(`${skill.value}/10`, x + cardWidth / 2, currentY + 17, {
        align: "center",
      });
    });

    currentY += 35;

    // ================= ADVICE =================

    let advice = "";

    if (finalScore >= 8) {
      advice =
        "Excellent performance. Maintain confidence and structure. Continue refining clarity and supporting answers with strong real-world examples.";
    } else if (finalScore >= 5) {
      advice =
        "Good foundation shown. Improve clarity and structure. Practice delivering concise, confident answers with stronger supporting examples.";
    } else {
      advice =
        "Significant improvement required. Focus on structured thinking, clarity, and confident delivery. Practice answering aloud regularly.";
    }

    const splitAdvice = doc.splitTextToSize(advice, contentWidth - 20);

    const adviceHeight = splitAdvice.length * 6 + 18;

    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(220);

    doc.roundedRect(margin, currentY, contentWidth, adviceHeight, 4, 4);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);

    doc.text("Professional Advice", margin + 8, currentY + 8);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);

    doc.text(splitAdvice, margin + 8, currentY + 18);

    currentY += adviceHeight + 15;

    // ================= QUESTIONS =================

    doc.setFont("helvetica", "bold");
    doc.setFontSize(15);

    doc.text("Question Analysis", margin, currentY);

    currentY += 10;

    questionWiseScore.forEach((q, index) => {
      const questionText = q.question || "Question not available";

      const feedbackText = q.feedback || "No feedback available";

      const questionLines = doc.splitTextToSize(
        questionText,
        contentWidth - 20,
      );

      const feedbackLines = doc.splitTextToSize(
        feedbackText,
        contentWidth - 20,
      );

      const cardHeight =
        28 + questionLines.length * 5 + feedbackLines.length * 5;

      // page break
      if (currentY + cardHeight > pageHeight - 20) {
        doc.addPage();
        currentY = 20;
      }

      doc.setFillColor(249, 250, 251);
      doc.roundedRect(margin, currentY, contentWidth, cardHeight, 4, 4, "F");

      // Header row
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);

      doc.text(`Question ${index + 1}`, margin + 8, currentY + 8);

      doc.setTextColor(34, 197, 94);

      doc.text(`${q.score ?? 0}/10`, pageWidth - margin - 8, currentY + 8, {
        align: "right",
      });

      doc.setTextColor(0);

      // Question
      doc.setFontSize(10);
      doc.setFont("helvetica", "bold");

      doc.text("Question:", margin + 8, currentY + 18);

      doc.setFont("helvetica", "normal");

      doc.text(questionLines, margin + 30, currentY + 18);

      const feedbackStart = currentY + 18 + questionLines.length * 5 + 6;

      doc.setFont("helvetica", "bold");

      doc.text("Feedback:", margin + 8, feedbackStart);

      doc.setFont("helvetica", "normal");

      doc.text(feedbackLines, margin + 30, feedbackStart);

      currentY += cardHeight + 8;
    });

    doc.save("AI_Interview_Report.pdf");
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
                      {s.value}
                    </span>
                  </div>
                  <div className="bg-gray-200 h-2 sm:h-3 rounded-full">
                    <div
                      className="bg-green-500 h-full rounded-full"
                      style={{ width: `${s.value * 10}%` }}
                    ></div>
                  </div>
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
                  <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg mb-3">
                    <p className="text-xs text-blue-600 font-semibold mb-1">
                      Your Answer
                    </p>

                    <p className="text-sm text-gray-700 leading-relaxed">
                      {q.answer && q.answer.trim() !== ""
                        ? q.answer
                        : "No answer submitted by the user"}
                    </p>
                  </div>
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
