import express from "express";
import isAuth from "../middlewares/isAuth.js";
import { upload } from "../middlewares/multer.js";
import rateLimit from "../middlewares/rateLimit.js";
import {analyzeResume,finishInterview,generateQuestions,getInterviewReport,getMyInterviews,submitAnswer,} from "../controllers/interview.controller.js";

const interviewRouter = express.Router();

const resumeLimit = rateLimit({prefix: "resume-analysis",maxRequests: 10,windowSeconds: 10 * 60,});

const generationLimit = rateLimit({prefix: "question-generation",maxRequests: 10,windowSeconds: 10 * 60,});

const evaluationLimit = rateLimit({prefix: "answer-evaluation",maxRequests: 50,windowSeconds: 10 * 60,});

interviewRouter.post("/resume",isAuth,resumeLimit,upload.single("resume"),analyzeResume,);

interviewRouter.post("/generate-questions",isAuth,generationLimit,generateQuestions,);

interviewRouter.post("/submit-answer",isAuth,evaluationLimit,submitAnswer,);

interviewRouter.post("/finish", isAuth, finishInterview);
interviewRouter.get("/get-interview", isAuth, getMyInterviews);
interviewRouter.get("/report/:id", isAuth, getInterviewReport);

export default interviewRouter;