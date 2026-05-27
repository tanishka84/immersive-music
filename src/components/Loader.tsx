"use client";

import { motion, AnimatePresence } from "framer-motion";

interface Props {
  isLoading: boolean;
}

export default function Loader({
  isLoading,
}: Props) {
  return (
    <AnimatePresence>
      {isLoading && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            transition: {
              duration: 1,
            },
          }}
          className="fixed inset-0 bg-black z-999 flex items-center justify-center"
        >
          <motion.h1
            initial={{
              opacity: 0,
              y: 40,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            transition={{
              duration: 1,
              ease: "easeOut",
            }}
            className="text-5xl md:text-7xl font-black tracking-tight"
          >
            IMMERSIVE
          </motion.h1>
        </motion.div>
      )}
    </AnimatePresence>
  );
}