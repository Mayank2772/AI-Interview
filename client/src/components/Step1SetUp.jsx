import { useEffect, useRef, useState } from "react";
import {
  FiArrowLeft, FiArrowRight, FiBriefcase, FiCheckCircle, FiChevronDown,
  FiClock, FiEdit3, FiFileText, FiMic, FiTrendingUp, FiUploadCloud,
  FiUser, FiX, FiActivity,
} from "react-icons/fi";
import axios from "axios";
import { ServerUrl } from "../utils/serverUrl";
import { useDispatch, useSelector } from "react-redux";
import { setUserData } from "../redux/userSlice";
import { useNavigate } from "react-router-dom";

const initialFields = { role: "", experience: "", mode: "Technical" };
const fieldStyle = "mt-1.5 h-11 w-full rounded-xl border border-gray-200 bg-white pl-10 pr-4 text-base sm:text-sm font-normal text-gray-900 shadow-xs outline-none focus:border-emerald-600 focus:ring-3 focus:ring-emerald-50";
const iconStyle = "absolute left-3.5 bottom-3.5 text-gray-400 pointer-events-none";

const Step1SetUp = ({ onStart }) => {
  const { userData } = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const dialog = useRef(null);
  const fileInput = useRef(null);
  const [resumeBased, setResumeBased] = useState(false);
  const [manual, setManual] = useState(initialFields);
  const [resume, setResume] = useState(initialFields);
  const [file, setFile] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [cooldowns, setCooldowns] = useState({ resume: 0, interview: 0 });
  const [now, setNow] = useState(Date.now);

  const fields = resumeBased ? resume : manual;
  const analyzing = resumeBased && !analysis;
  const action = analyzing ? "resume" : "interview";
  const secondsLeft = Math.max(0, Math.ceil((cooldowns[action] - now) / 1000));
  const waiting = Math.max(cooldowns.resume, cooldowns.interview) > now;

  useEffect(() => {
    if (!waiting) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [waiting]);

  const updateField = (event) => {
    const setFields = resumeBased ? setResume : setManual;
    setFields({ ...fields, [event.target.name]: event.target.value });
    setError("");
  };

  const selectFile = (event) => {
    const selected = event.target.files[0];
    if (!selected) return;
    event.target.value = "";
    setFile(null);
    setAnalysis(null);
    setResume({ ...initialFields, mode: resume.mode });
    if (!/\.pdf$/i.test(selected.name) || !selected.size || selected.size > 5 * 1024 * 1024) {
      setError("Choose a non-empty PDF up to 5 MB.");
      return;
    }
    setError("");
    setFile(selected);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (busy || secondsLeft || (analyzing && !file)) return;
    const role = fields.role.trim();
    const experience = fields.experience.trim();
    if (!analyzing && (!role || !experience)) {
      setError("Enter your job role and professional experience.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      if (analyzing) {
        let payload;
        try {
          const { readResume } = await import("../utils/readResume");
          const resumeText = await readResume(file);
          if (!resumeText) {
            setError("No text found. Choose a PDF with selectable text.");
            return;
          }
          payload = { resumeText };
        } catch (error) {
          if (error.name === "PasswordException") {
            setError("Upload a PDF without password protection.");
            return;
          }
          // Older browsers may not support the PDF worker.
          payload = new FormData();
          payload.append("resume", file);
        }
        const { data } = await axios.post(ServerUrl + "/api/interview/resume", payload, {
          withCredentials: true,
        });
        if (!data.resumeText?.trim()) {
          setError("No text found. Choose a PDF with selectable text.");
          return;
        }
        setResume({
          mode: resume.mode,
          role: String(data.role ?? "").trim(),
          experience: String(data.experience ?? "").trim() || "Fresher",
        });
        setAnalysis({
          resumeText: data.resumeText,
          projects: Array.isArray(data.projects) ? data.projects : [],
          skills: Array.isArray(data.skills) ? data.skills : [],
        });
        return;
      }

      const { data } = await axios.post(
        ServerUrl + "/api/interview/generate-questions",
        { role, experience, mode: fields.mode, ...(resumeBased ? analysis : {}) },
        { withCredentials: true },
      );
      if (!data.interviewId || !data.questions?.length) {
        setError("No questions received. Please try again.");
        return;
      }
      dispatch(setUserData({ ...userData, credits: data.creditsLeft }));
      onStart(data);
    } catch (err) {
      const data = err.response?.data;
      if (err.response?.status === 429) {
        const seconds = Math.max(1, Number(data?.retryAfterSeconds) || 1);
        const start = Date.now();
        setNow(start);
        setCooldowns({ ...cooldowns, [action]: start + seconds * 1000 });
      } else if (analyzing && err.response?.status === 413) {
        setError("The upload is too large. Choose a PDF under 4 MB.");
      } else if (typeof data?.message === "string") {
        setError(data.message);
      } else {
        setError(analyzing ? "Could not analyze this PDF. Try another file or use Manual Setup." : "Could not start the interview. Please try again.");
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="min-h-dvh flex flex-col bg-gray-50 px-3 py-2 sm:p-6 text-gray-900">
      <div className="w-full max-w-xl lg:max-w-5xl mx-auto my-auto">
        <button type="button" onClick={() => navigate("/")} disabled={busy}
          className="mb-2 sm:mb-4 inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-emerald-700 cursor-pointer">
          <FiArrowLeft /> Back to home
        </button>
        <div className="grid lg:grid-cols-[44%_56%] rounded-3xl border border-gray-200 bg-white shadow-xl shadow-gray-200/50 max-lg:max-w-xl max-lg:mx-auto">
          <aside className="hidden lg:flex flex-col justify-center rounded-l-3xl bg-linear-to-br from-emerald-50 to-green-100 px-11 py-9">
            <div className="flex items-center gap-2 text-xl font-bold tracking-tight">
              <FiActivity className="rounded-xl bg-emerald-700 p-2 text-white" size={38} />
              Interview.AI
            </div>
            <h2 className="mt-9 text-4xl font-bold leading-tight tracking-tight">
              Start your <span className="block text-emerald-700">AI interview</span>
            </h2>
            <p className="mt-3 leading-relaxed text-gray-600">
              Practice real interview questions and build confidence with personalized feedback.
            </p>
            <ul className="mt-8 space-y-4">
              {[[<FiUser />, "Role-based questions"], [<FiMic />, "Smart voice interview"], [<FiTrendingUp />, "Performance analytics"]].map(([icon, label]) => (
                <li key={label} className="flex items-center gap-3 font-medium text-gray-800">
                  <span className="rounded-xl bg-white p-3 text-emerald-700 shadow-sm">{icon}</span>
                  {label}
                </li>
              ))}
            </ul>
          </aside>

          <form onSubmit={handleSubmit} className="min-w-0 p-4 sm:px-10 sm:py-6 lg:px-12">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Interview Setup</h1>
            <fieldset disabled={busy} className="mt-3 sm:mt-5 min-w-0 space-y-2 sm:space-y-4 text-sm font-medium">
              <div role="group" aria-label="Setup mode" className="grid grid-cols-2 rounded-xl bg-gray-100 p-1">
                {["Manual Setup", "Resume Based"].map((label, index) => (
                  <button key={label} type="button" aria-pressed={resumeBased === (index === 1)}
                    onClick={() => { setResumeBased(index === 1); setError(""); }}
                    className={`flex items-center justify-center gap-2 rounded-lg py-2.5 text-xs sm:text-sm font-semibold cursor-pointer ${resumeBased === (index === 1) ? "bg-white text-emerald-700 shadow-sm" : "text-gray-600 hover:text-gray-900"}`}>
                    {index === 0 ? <FiEdit3 /> : <FiFileText />} {label}
                  </button>
                ))}
              </div>

              {resumeBased && (
                <>
                  <input ref={fileInput} type="file" accept=".pdf,application/pdf" className="hidden" onChange={selectFile} />
                  {analyzing ? (
                    <button type="button" onClick={() => fileInput.current.click()}
                      className="flex flex-col items-center gap-2 w-full rounded-xl border-2 border-dashed border-emerald-200 bg-emerald-50/50 px-4 py-7 hover:border-emerald-500 cursor-pointer">
                      <FiUploadCloud size={28} className="text-emerald-700" />
                      <span className="max-w-full truncate font-semibold">{file ? file.name : "Upload your resume"}</span>
                      <span className="text-xs text-gray-600">{file ? "Click to change resume" : "Choose a PDF up to 5 MB"}</span>
                    </button>
                  ) : (
                    <div className="rounded-xl bg-emerald-50 p-3 space-y-2 text-xs sm:text-sm">
                      <p role="status" className="flex items-center gap-2 text-emerald-800 font-semibold">
                        <FiCheckCircle className="shrink-0" /> Resume analyzed successfully
                      </p>
                      <div className="flex items-center gap-3">
                        <span className="truncate text-gray-600" title={file.name}>{file.name}</span>
                        <button type="button" onClick={() => fileInput.current.click()} className="ml-auto text-emerald-800 underline cursor-pointer">Change</button>
                      </div>
                      <div className="flex flex-wrap justify-between gap-1 max-[360px]:text-[11px] border-t border-emerald-200 pt-2 text-xs">
                        <span>{analysis.projects.length} projects · {analysis.skills.length} skills</span>
                        <button type="button" onClick={() => dialog.current.showModal()} className="font-semibold text-emerald-800 hover:underline cursor-pointer">View Resume Analysis</button>
                      </div>
                    </div>
                  )}
                </>
              )}

              {!analyzing && (
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="block relative">Job role
                    <FiBriefcase className={iconStyle} />
                    <input className={fieldStyle} name="role" placeholder="e.g. Developer" required value={fields.role} onChange={updateField} />
                  </label>
                  <label className="block relative">Professional experience
                    <FiClock className={iconStyle} />
                    <input className={fieldStyle} name="experience" placeholder="e.g. 2 years" required value={fields.experience} onChange={updateField} />
                  </label>
                </div>
              )}
              <label className="block relative">Interview type
                <FiMic className={iconStyle} />
                <select className={fieldStyle + " appearance-none cursor-pointer"} name="mode" value={fields.mode} onChange={updateField}>
                  <option value="Technical">Technical Interview</option>
                  <option value="HR">HR Interview</option>
                  <option value="DSA">DSA Round</option>
                </select>
                <FiChevronDown className="absolute right-4 bottom-3.5 pointer-events-none" />
              </label>
              {error && <p role="alert" className="text-red-700 wrap-break-word">{error}</p>}
              {secondsLeft > 0 && (
                <p className="text-amber-800" role="timer">
                  {analyzing ? "Resume analysis" : "Interview start"} limit reached.
                  Try again in {Math.floor(secondsLeft / 60)}:{String(secondsLeft % 60).padStart(2, "0")}.
                </p>
              )}
              <button type="submit" disabled={busy || secondsLeft > 0 || (analyzing && !file)}
                className="mt-1 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 py-3.5 font-semibold text-white hover:bg-emerald-800 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed">
                {analyzing ? (busy ? "Analyzing resume..." : "Analyze Resume") : (busy ? "Starting interview..." : "Start Interview")}
                {!busy && <FiArrowRight />}
              </button>
            </fieldset>
          </form>
        </div>
      </div>

      {resumeBased && analysis && (
        <dialog ref={dialog} aria-labelledby="analysis-title"
          onKeyDown={(event) => { if (event.key === "Escape") dialog.current.close(); }}
          className="m-auto max-h-[85dvh] w-[92vw] max-w-lg rounded-2xl p-6 text-gray-900 shadow-xl backdrop:bg-gray-950/40">
          <div className="flex items-center justify-between gap-3">
            <h2 id="analysis-title" className="text-xl font-bold">Resume Analysis</h2>
            <button type="button" aria-label="Close analysis" onClick={() => dialog.current.close()} className="rounded-full p-2 bg-gray-100 cursor-pointer"><FiX /></button>
          </div>
          {["projects", "skills"].map((key) => (
            <section key={key} className="mt-5">
              <h3 className="font-semibold capitalize">{key} ({analysis[key].length})</h3>
              {!analysis[key].length && <p className="text-sm text-gray-500">None found</p>}
              <ul className={key === "skills" ? "mt-2 flex flex-wrap gap-2" : "mt-2 list-disc pl-5 space-y-2"}>
                {analysis[key].map((item, index) => (
                  <li key={index} className={`text-sm wrap-break-word max-w-full ${key === "skills" ? "rounded-lg bg-emerald-50 px-3 py-1 text-emerald-800" : "text-gray-700"}`}>{item}</li>
                ))}
              </ul>
            </section>
          ))}
        </dialog>
      )}
    </main>
  );
};

export default Step1SetUp;
