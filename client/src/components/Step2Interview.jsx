import React, { useEffect, useEffectEvent, useRef, useState } from "react";
import maleVideo from "../assets/Videos/male-ai.mp4";
import femaleVideo from "../assets/Videos/female-ai.mp4";
import Timer from "./Timer";
import { motion } from "motion/react";
import axios from "axios";
import { ServerUrl } from "../utils/serverUrl";
import { FaMicrophone, FaMicrophoneSlash } from "react-icons/fa";
import { BsArrowRight } from "react-icons/bs";
import { useNavigate } from "react-router-dom";
const CodeEditor = React.memo(React.lazy(() => import("./CodeEditor")));

function getInterviewer(voices) {
  const english = voices.filter((voice) => /^en\b|^en_/i.test(voice.lang));
  const female = english.find((voice) =>
    /\b(samantha|karen|moira|tessa|veena|fiona|victoria|susan|zira|hazel|aria|jenny|female)\b/i.test(voice.name)
  );
  if (female) return { voice: female, video: femaleVideo };

  const male = english.find((voice) =>
    /\b(alex|daniel|fred|rishi|aaron|arthur|gordon|lee|oliver|david|mark|guy|male)\b/i.test(voice.name)
  );
  if (male) return { voice: male, video: maleVideo };

  // Web Speech doesn't expose gender for unknown or system-default voices.
  return { voice: english[0], video: null };
}

const Step2Interview = ({ interviewData, onFinish }) => {
  const { interviewId, questions, userName, mode } = interviewData;
  const [isIntroPhase, setIsIntroPhase] = useState(() => Boolean(window.speechSynthesis && window.SpeechSynthesisUtterance && !document.hidden));
  const [isMicOn, setIsMicOn] = useState(false);
  const recognitionRef = useRef(null);
  const speechAnswer = useRef("");
  const recording = useRef(false);
  const [isAIPlaying, setIsAIPlaying] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [showExplanation, setShowExplanation] = useState(false);
  const isDSA = mode === "DSA";
  const [drafts, setDrafts] = useState({});
  const [language, setLanguage] = useState("javascript");
  const [feedback, setFeedback] = useState("");
  const [timeLeft, setTimeLeft] = useState(questions[0]?.timeLimit || 60);
  const [interviewer, setInterviewer] = useState(() => {
    const voices = window.speechSynthesis?.getVoices() || [];
    return voices.length ? getInterviewer(voices) : null;
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [subtitle, setSubtitle] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [timeoutAttempted, setTimeoutAttempted] = useState(false);
  const mounted = useRef(false);
  const videoRef = useRef(null);
  const currentQuestion = questions[currentIndex];
  const starter = currentQuestion?.starter?.[language] || "";
  const code = drafts[language] ?? starter;
  const navigate = useNavigate();
  useEffect(() => {
    const speech = window.speechSynthesis;
    if (!speech || interviewer) return;
    const loadVoices = () => {
      const voices = speech.getVoices();
      if (voices.length) setInterviewer(getInterviewer(voices));
    };
    speech.addEventListener("voiceschanged", loadVoices);
    const timer = setTimeout(() => setInterviewer(getInterviewer(speech.getVoices())), 1500);
    loadVoices();
    return () => {
      clearTimeout(timer);
      speech.removeEventListener("voiceschanged", loadVoices);
    };
  }, [interviewer]);

  useEffect(() => {
    mounted.current = true;
    const speech = window.speechSynthesis;

    const stopMedia = () => {
      speech?.cancel();
      videoRef.current?.pause();
      recognitionRef.current?.abort();
    };
    const handleVisibility = () => {
      if (!document.hidden) return;
      stopMedia();
      setIsMicOn(false);
      setIsAIPlaying(false);
      setSubtitle("");
      setIsIntroPhase(false);
    };
    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("pagehide", stopMedia);
    return () => {
      mounted.current = false;
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("pagehide", stopMedia);
      stopMedia();
    };
  }, []);

  useEffect(() => {
    if (!interviewer || document.hidden || isSubmitting || submitError) return;
    const speech = window.speechSynthesis;
    if (!speech || !window.SpeechSynthesisUtterance) return;
    const video = videoRef.current;

    const text = isIntroPhase
      ? "Hi " + userName + ", it's great to meet you. I'll ask you a few questions. Let's begin."
      : feedback || currentQuestion?.question;
    if (!text) return;

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = interviewer.voice?.lang || "en-US";
    if (interviewer.voice) utterance.voice = interviewer.voice;
    utterance.rate = 0.92;
    const done = () => {
      clearTimeout(timeout);
      video?.pause();
      setIsAIPlaying(false);
      setSubtitle("");
      if (isIntroPhase) setIsIntroPhase(false);
    };
    utterance.onstart = () => {
      if (document.hidden || !mounted.current) return;
      setIsAIPlaying(true);
      setSubtitle(text);
      video?.play().catch(() => {});
    };
    utterance.onend = done;
    utterance.onerror = done;
    // Some browsers block speech without sending an error event.
    const timeout = setTimeout(() => {
      speech.cancel();
      done();
    }, Math.max(15000, text.split(/\s+/).length * 1000));
    // Give Safari a chance to buffer the first frame without blocking audio indefinitely.
    let started = false;
    const speak = () => {
      if (started || document.hidden || !mounted.current) return;
      started = true;
      speech.speak(utterance);
    };
    const cancelPending = () => {
      if (document.hidden) started = true;
    };
    document.addEventListener("visibilitychange", cancelPending);
    const startTimer = setTimeout(speak, video && video.readyState < 3 ? 1000 : 0);
    video?.addEventListener("canplay", speak, { once: true });

    return () => {
      clearTimeout(startTimer);
      document.removeEventListener("visibilitychange", cancelPending);
      video?.removeEventListener("canplay", speak);
      clearTimeout(timeout);
      utterance.onstart = utterance.onend = utterance.onerror = null;
      speech.cancel();

      video?.pause();
      setIsAIPlaying(false);
      setSubtitle("");
    };
  }, [interviewer, isIntroPhase, currentQuestion, feedback, isSubmitting, submitError, userName]);

  useEffect(() => {
    if (isIntroPhase) return;
    if (!currentQuestion) return;
    if (isSubmitting) return;
    if (feedback) return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isIntroPhase, currentQuestion, isSubmitting, feedback]);

  useEffect(() => {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) return;

    const recognition = new Recognition();
    recognition.lang = "en-US";
    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.onend = () => {
      recording.current = false;
      setIsMicOn(false);
    };

    recognition.onresult = (event) => {
      for (let i = event.resultIndex; i < event.results.length; i++) {
        speechAnswer.current += " " + event.results[i][0].transcript;
      }
      setAnswer(speechAnswer.current);
    };
    recognitionRef.current = recognition;
    return () => {
      recognition.onresult = null;
      recognition.onend = null;
      recognition.abort();
      recognitionRef.current = null;
    };
  }, []);

  const startMic = () => {
    if (recognitionRef.current && !isAIPlaying) {
      try {
        recognitionRef.current.start();
        recording.current = true;
      } catch {
        console.log("Mic already running");
      }
    }
  };
  const stopMic = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
  };
  const toggleMic = () => {
    if (isDSA) setShowExplanation(true);
    if (!recognitionRef.current) return;
    if (isMicOn) {
      stopMic();
    } else {
      startMic();
    }
    setIsMicOn(!isMicOn);
  };

  const submitAnswer = async () => {
    if (isSubmitting) return;
    if (!timeLeft) setTimeoutAttempted(true);
    setSubmitError("");
    setIsMicOn(false);
    setIsSubmitting(true);

    try {
      // Recognition can deliver its last words after stop() is called.
      if (isDSA && recording.current) {
        const mic = recognitionRef.current;
        await new Promise((resolve) => {
          const finish = () => {
            clearTimeout(timer);
            mic.removeEventListener("end", finish);
            resolve();
          };
          const timer = setTimeout(finish, 1500);
          mic.addEventListener("end", finish);
          mic.stop();
        });
        if (!mounted.current) return;
      } else {
        stopMic();
      }
      const result = await axios.post(
        ServerUrl + "/api/interview/submit-answer",
        {
          interviewId,
          questionIndex: currentIndex,
          answer: isDSA ? speechAnswer.current : answer,
          ...(isDSA && { language, code: code.trim() === starter.trim() ? "" : code }),
          timetaken: currentQuestion.timeLimit - timeLeft,
        },
        { withCredentials: true },
      );
      speechAnswer.current = "";
      setAnswer("");
      setFeedback(result.data.feedback);

    } catch (error) {
      setSubmitError(error.response?.data?.message || "Could not submit. Please retry.");
    } finally {
      setIsSubmitting(false);
    }
  };
  const handleNext = async () => {
    const nextIndex = currentIndex + 1;

    if (nextIndex >= questions.length) {
      finishInterview();
      return;
    }

    setAnswer("");
    speechAnswer.current = "";
    setDrafts({});
    setShowExplanation(false);
    setTimeoutAttempted(false);
    setFeedback("");
    setCurrentIndex(nextIndex);
    setTimeLeft(questions[nextIndex]?.timeLimit || 60);

    stopMic();

  };

  const finishInterview = async () => {
    setIsSubmitting(true);
    stopMic();
    setIsMicOn(false);

    try {
      const result = await axios.post(
        ServerUrl + "/api/interview/finish",
        { interviewId },
        { withCredentials: true },
      );

      if (!mounted.current) return;
      onFinish(result.data);

      navigate("/thank-you", {
        replace: true,
        state: {
          interviewCompleted: true,
          reportId: interviewId,
        },
      });
    } catch {
      setSubmitError("Could not finish the interview. Please retry.");
      setIsSubmitting(false);
    }
  };

  const submitOnTimeout = useEffectEvent(submitAnswer);
  useEffect(() => {
    if (isIntroPhase || !currentQuestion) return;
    if (timeLeft === 0 && !isSubmitting && !feedback && !timeoutAttempted) {
      const timer = setTimeout(() => submitOnTimeout(), 0);
      return () => clearTimeout(timer);
    }
  }, [timeoutAttempted, timeLeft, isSubmitting, feedback, currentQuestion, isIntroPhase]);

  return (
    <div className="min-h-screen bg-linear-to-br from-emerald-50 via-white to-teal-100 flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-350 min-h-[80vh] bg-white rounded-3xl shadow-2xl border border-gray-200 flex flex-col lg:flex-row overflow-hidden">
        {/* video section */}
        <div className="w-full lg:w-[35%] bg-white flex flex-col items-center p-6 space-y-6 border-r border-gray-200">
          <div className="w-full max-w-md rounded-2xl overflow-hidden shadow-xl ">
            {interviewer?.video ? (
              <video
                src={interviewer.video}
                ref={videoRef}
                muted
                loop
                playsInline
                preload="auto"
                className="w-full aspect-video object-cover"
              />
            ) : (
              <div className="aspect-video flex flex-col items-center justify-center gap-3 bg-emerald-50 text-emerald-800">
                <FaMicrophone size={32} className={isAIPlaying ? "animate-pulse" : ""} />
                <span>AI Interviewer</span>
              </div>
            )}
          </div>
          {/* subtitle pending */}
          {subtitle && (
            <div className="w-full max-w-md bg-gray-50 border border-gray-200 rounded-xl p-4 shadow-sm">
              <p className="text-gray-700 text-sm sm:text-base font-medium text-center leading-relaxed">
                {subtitle}
              </p>
            </div>
          )}
          {/* timer Area */}
          <div className="w-full max-w-md bg-white border border-gray-200 rounded-2xl shadow-md p-6 space-y-5">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-500">Interview Status</span>
              {isAIPlaying && (
                <span className="text-sm font-semibold text-emerald-600">
                  {isAIPlaying ? " AI Speaking" : ""}
                </span>
              )}
            </div>
            <div className="h-px bg-gray-200"></div>
            <div className="flex justify-center">
              <Timer
                timeleft={timeLeft}
                totalTime={currentQuestion?.timeLimit || 60}
              />
            </div>
            <div className="h-px bg-gray-200"></div>
            <div className="grid grid-cols-2 gap-6 text-center">
              <div>
                <span className="text-2xl font-bold text-emerald-600">
                  {currentIndex + 1}{" "}
                </span>
                <span className="text-xs text-gray-400">Current Question</span>
              </div>
              <div>
                <span className="text-2xl font-bold text-emerald-600">
                  {questions.length}
                </span>
                <span className="text-xs text-gray-400">Total Questions</span>
              </div>
            </div>
          </div>
        </div>

        {/* Test Section */}
        <div className="flex flex-1 min-w-0 flex-col p-4 sm:p-6 md:p-8 relative">
          <h2 className="text-xl sm:text-2xl font-bold text-emerald-600 mb-6">
            {mode === "DSA" ? "DSA Round" : "AI Smart Interview"}
          </h2>
          {!isIntroPhase && (
            <div className="relative mb-6 bg-gray-50 p-4 sm:p-6 rounded-2xl border border-gray-200 shadow-sm">
              <p className="text-xs sm:text-sm text-gray-400 mb-2">
                Question {currentIndex + 1} of {questions.length}
              </p>
              <div className="text-base sm:text-lg font-semibold text-gray-800 leading-relaxed">
                {currentQuestion?.question}
              </div>
            </div>
          )}

          {isDSA && !isIntroPhase && !feedback && (
            <>
            <React.Suspense fallback={<p>Loading code editor...</p>}>
              <CodeEditor code={code} setDrafts={setDrafts} language={language} setLanguage={setLanguage} disabled={isSubmitting || !timeLeft} />
            </React.Suspense>
            <button type="button" aria-expanded={showExplanation}
              className="self-start text-sm text-emerald-700 font-semibold mb-2 cursor-pointer"
              onClick={() => setShowExplanation(!showExplanation)}>
              {showExplanation ? "− " : "+ "}Explain your approach (Optional)
            </button>
            </>
          )}
          {(!isDSA || (showExplanation && !feedback)) && (
          <textarea
            disabled={isDSA && (isSubmitting || !timeLeft)}
            placeholder={
              mode === "DSA"
                ? "Explain your approach, edge cases, and time and space complexity. Code is optional."
                : "Type your answer here..."
            }
            onChange={(e) => {
              speechAnswer.current = e.target.value;
              setAnswer(e.target.value);
            }}
            value={answer}
            className={`${isDSA ? "h-24" : "flex-1 sm:p-6"} bg-gray-100 p-4 rounded-2xl resize-none outline-none border border-gray-400 focus:ring-2 focus:ring-emerald-500 transition text-gray-800`}
          />
          )}
          {isDSA && !feedback && !isIntroPhase && (
            <p className="text-sm text-gray-600 mt-2">Submit your code, explanation, or both.</p>
          )}
          {submitError && <p role="alert" className="text-red-600">{submitError}</p>}
          {!feedback ? (
            <div className="flex items-center gap-4 mt-3">
              <motion.button
                aria-label={isMicOn ? "Stop recording" : "Explain by voice"}
                disabled={isSubmitting || isIntroPhase || isAIPlaying || (isDSA && !timeLeft)}
                onClick={toggleMic}
                whileTap={{ scale: 0.9 }}
                className="w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center rounded-full bg-black text-white shadow-lg"
              >
                {isMicOn ? (
                  <FaMicrophone size={20} />
                ) : (
                  <FaMicrophoneSlash size={20} />
                )}
              </motion.button>
              <motion.button
                onClick={submitAnswer}
                disabled={isSubmitting || isIntroPhase || isAIPlaying}
                whileTap={{ scale: 0.95 }}
                className="flex-1 cursor-pointer bg-gradient-to-r from-emerald-600 to-teal-500 text-white py-3 sm:py-4 rounded-2xl shadow-lg hover:opacity-90 transition font-semibold disabled:bg-gray-500 disabled:cursor-not-allowed"
              >
                {isSubmitting ? "Submitting..." : "Submit Answer"}
              </motion.button>
            </div>
          ) : currentIndex != questions.length - 1 ? (
            <motion.div className="mt-6 bg-emerald-50 border border-emerald-200 p-5 rounded-2xl shadow-sm">
              <p className="text-emerald-700 font-medium mb-4">{feedback}</p>
              <button
                onClick={handleNext}
                disabled={isSubmitting}
                className="w-full bg-linear-to-r from-emerald-600 to-teal-500 text-white py-3 rounded-xl shadow-md hover:opacity-90 transition flex items-center justify-center gap-1"
              >
                Next Question <BsArrowRight size={20} />
              </button>
            </motion.div>
          ) : (
            <motion.div className="mt-6 bg-emerald-50 border border-emerald-200 p-5 rounded-2xl shadow-sm">
              <p className="text-emerald-700 font-medium mb-4">{feedback}</p>
              <button
                onClick={handleNext}
                disabled={isSubmitting}
                className="w-full bg-linear-to-r from-emerald-600 to-teal-500 text-white py-3 rounded-xl shadow-md hover:opacity-90 transition flex items-center justify-center gap-1"
              >
                {isSubmitting ? "Preparing report..." : "Submit All Questions"}
                <BsArrowRight size={20} />
              </button>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Step2Interview;
