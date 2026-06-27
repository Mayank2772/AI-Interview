import { Navigate, useLocation } from "react-router-dom";

const InterviewCompletedRoute = ({ children }) => {
  const location = useLocation();

  if (!location.state?.interviewCompleted) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default InterviewCompletedRoute;