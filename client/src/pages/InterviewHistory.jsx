import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ServerUrl } from "../utils/serverUrl";
import axios from "axios";
import { FaArrowLeft } from "react-icons/fa";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
const InterviewHistory = () => {
  const [interviews, setInterviews] = useState([]);
  const [status, setStatus] = useState("Loading interviews…");
  const navigate = useNavigate();

  useEffect(() => {
    const getMyInterviews = async () => {
      try {
        const result = await axios.get(
          ServerUrl + "/api/interview/get-interview",
          { withCredentials: true },
        );
        if (!Array.isArray(result.data)) throw new Error("Invalid history");
        setInterviews(result.data);
        setStatus("");
      } catch {
        setStatus("Could not load your interviews. Refresh to retry.");
      }
    };

    getMyInterviews();
  }, []);

  const progress = interviews
    .filter((item) => item.status === "completed")
    .reverse()
    .map((item, index) => ({
      name: "#" + (index + 1),
      score: item.finalScore,
      details: item.mode + " • " + new Date(item.createdAt).toLocaleDateString(),
    }));

  return (
    <div className="min-h-screen bg-linear-to-br from-gray-50 to-emerald-50 py-10">
      <div className="w-[90vw] lg:w-[70vw] max-w-[90%] mx-auto">
        <div className="mb-10 w-full flex items-start gap-4 flex-wrap">
          <button
            onClick={() => navigate("/")}
            className="mt-2.5 md:p-3 rounded-full bg-white shadow hover:shadow-md transition"
          >
            <FaArrowLeft className="text-gray-600 cursor-pointer" size={20} />
          </button>
          <div>
            <h1 className="text-3xl font-bold text-gray-800 flex-nowrap">
              Interview History
            </h1>
            <p className="text-gray-500 mt-2">
              {" "}
              Track your past interviews and performance reports
            </p>
          </div>
        </div>

        {progress.length > 0 && (
          <div className="bg-white p-6 rounded-2xl shadow-md mb-6">
            <h2 className="text-xl font-semibold text-gray-800">Score Progress</h2>
            <p className="text-sm text-gray-500 mb-5">
              Completed interviews, oldest to newest · Latest: {progress[progress.length - 1].score}/10
            </p>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={progress} margin={{ right: 16, top: 8 }}>
                <XAxis dataKey="name" />
                <YAxis domain={[0, 10]} width={32} />
                <Tooltip labelFormatter={(label, items) => items[0]?.payload.details || label} />
                <Line dataKey="score" name="Score" stroke="#059669" strokeWidth={3} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
        {status ? <p role="status">{status}</p> : interviews.length === 0 ? (
          <div className="bg-white p-10 rounded-2xl shadow text-center">
            <p className="text-gray-500">
              No interviews found. Start with your first interview.
            </p>
          </div>
        ) : (
          <div className="grid gap-6">
            {interviews.map((item, index) => (
              <div
                key={index}
                onClick={() => {
                  navigate(`/report/${item._id}`);
                }}
                className="bg-white p-6 rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 cursor-pointer border border-gray-100"
              >
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800">
                      {item.role}
                    </h3>
                    <p className="text-gray-500 text-sm mt-1">
                      {item.experience}
                    </p>
                    <p className="text-gray-500 text-sm font-semibold mt-1">
                        <span className="text-black text-lg font-semibold">•</span>
                        {item.mode}</p>
                    <p className="text-xs text-gray-400 mt-2">
                      {new Date(item.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="sm:text-center">
                      <p className="text-xl font-bold text-emerald-600">
                        {item.finalScore || 0}/10
                      </p>
                      <p className="text-xs text-gray-400">Overall Score</p>
                    </div>

                    <span
                      className={`px-4 py-1 rounded-full text-xs font-medium ${
                        item.status === "completed"
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-yellow-100 text-yellow-700"
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default InterviewHistory;
