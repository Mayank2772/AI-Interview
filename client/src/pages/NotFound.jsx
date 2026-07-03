import React from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import { BsArrowLeft, BsHouseDoor, BsRobot } from "react-icons/bs";
import { HiSparkles } from "react-icons/hi";

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#f3f3f3] flex flex-col">
      <main className="flex-1 px-6 py-16 flex items-center justify-center">
        <motion.section
          animate={{
            y: [0, -10, 0],
          }}
          transition={{
            duration: 2,

            repeat: Infinity,

            ease: "easeInOut",
          }}
          className="w-full max-w-4xl bg-white border border-gray-200 rounded-3xl shadow-sm px-6 py-12 md:px-12 text-center"
        >
          <div className="mx-auto mb-8 flex h-20 w-20 items-center justify-center rounded-3xl border-2 border-green-400 bg-green-50 text-green-600 shadow-sm">
            <BsRobot size={34} />
          </div>

          <div className="mb-5 flex justify-center">
            <div className="flex items-center gap-2 rounded-full bg-gray-100 px-4 py-2 text-sm text-gray-600">
              <HiSparkles size={16} className="text-green-600" />
              Page not found
            </div>
          </div>

          <h1 className="mx-auto max-w-3xl text-5xl font-semibold leading-tight text-black md:text-7xl">
            404
            <span className="mt-3 block text-3xl md:text-5xl">
              This interview route went off-script.
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-gray-500 md:text-lg">
            The page you are looking for does not exist or may have been moved.
            Head back home and start from the right place.
          </p>

          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <motion.button
              type="button"
              onClick={() => navigate("/")}
              whileHover={{ opacity: 0.9, scale: 1.03 }}
              whileTap={{ opacity: 1, scale: 0.98 }}
              className="flex cursor-pointer items-center gap-2 rounded-full bg-black px-8 py-3 text-white shadow-md transition hover:opacity-90"
            >
              <BsHouseDoor size={18} />
              Go Home
            </motion.button>

            <motion.button
              type="button"
              onClick={() => navigate(-1)}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
              className="flex cursor-pointer items-center gap-2 rounded-full border border-gray-300 px-8 py-3 text-black transition hover:bg-gray-100"
            >
              <BsArrowLeft size={18} />
              Go Back
            </motion.button>
          </div>
        </motion.section>
      </main>
    </div>
  );
};

export default NotFound;
