// src/assets/assetsData.js

import aiAns from "./ai-ans.png";
import confi from "./confi.png";
import credit from "./credit.png";
import history from "./history.png";
import HR from "./HR.png";
import img1 from "./img1.png";
import MM from "./MM.png";
import pdf from "./pdf.png";
import resume from "./resume.png";
import tech from "./tech.png";

import {
  BsRobot,
  BsMic,
  BsClock,
  BsBarChart,
  BsFileEarmarkText,
} from "react-icons/bs";

export const images = {
  aiAns,
  confi,
  credit,
  history,
  HR,
  img1,
  MM,
  pdf,
  resume,
  tech,
};
export const categories = [
  {
    icon: <BsRobot size={24} />,
    step: "STEP 1",
    title: "Role & Experience Selection",
    desc: " AI adjusts difficulty based on selected job role.",
  },
  {
    icon: <BsMic size={24} />,
    step: "STEP 2",
    title: "Smart Voice Interview",
    desc: " Dynamic follow-up questions based on your answers.",
  },
  {
    icon: <BsClock size={24} />,
    step: "STEP 3",
    title: "Timer Based Simulation",
    desc: " Real Interview pressure with time tracking.",
  },
];
export const features = [
  {
    image: aiAns,
    icon: BsBarChart,
    title: "AI Answer Evaluation",
    desc: "Scores communication, technical accuracy and confidence.",
  },

  {
    image: resume,
    icon: BsFileEarmarkText,
    title: "Resume Based Interview",
    desc: "Project-specific questions based on uploaded resume.",
  },

  {
    image: pdf,
    icon: BsFileEarmarkText,
    title: "Downloadable PDF Report",
    desc: "Detailed strengths, weaknesses and improvement insights.",
  },

  {
    image: history,
    icon: BsBarChart,
    title: "History & Analytics",
    desc: "Track progress with performance graphs and topic analysis.",
  },
];

export const plans = [
  {
    id:"Free",
    name:"Free",
    price: "₹0",
    credits:100,
    description: "Perfect for beginners starting interview preparation.",
    features: [
      "100 AI Interview Credits",
      "Basic Performance Report",
      "Voice Interview Access",
      "Limited History Tracking",
    ],
    default:true,
  },
  {
    id:"Basic",
    name:"Starter Pack",
    price: "₹100",
    credits:150,
    description: "Great for focused practicing and skill improvement",
    features: [
      "150 AI Interview Credits",
      "Detailed Feedback",
      "Performace Analytics",
      "Full Interview History",
    ],
  },
  {
    id:"Pro",
    name:"Pro Pack",
    price: "₹500",
    credits:650,
    description: "Perfect for beginners starting interview preparation.",
    features: [
      "650 AI Interview Credits",
      "Advanced AI Feedback",
      "Skill Trend Analysis",
      "Priority AI Processing",
    ],
    badge: "Best Value"
  },
]