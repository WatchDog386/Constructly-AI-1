// © 2025 Jeff. All rights reserved.
// Unauthorized copying, distribution, or modification of this file is strictly prohibited.

import { motion } from "framer-motion";
import { Loader } from "lucide-react";

interface CalculatingModalProps {
  title: string;
  detail?: string;
}

/**
 * Blocking wait popup shown while a step page prepares its quantities
 * (auto-seeding, measuring, pricing). Auto-dismissed by the caller.
 */
export default function CalculatingModal({ title, detail }: CalculatingModalProps) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#10151c] border border-gray-200 dark:border-white/15 shadow-2xl p-6 text-center"
      >
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
          className="mx-auto mb-4 w-fit"
        >
          <Loader className="h-10 w-10 text-[#D85C2C]" />
        </motion.div>
        <motion.h3
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-base font-semibold text-gray-900 dark:text-white"
        >
          {title}
        </motion.h3>
        {detail && (
          <p className="mt-1 text-xs text-gray-500 dark:text-[#7f8a97]">{detail}</p>
        )}
        <div className="mt-4 flex items-center justify-center gap-1.5">
          {[0, 1, 2].map((i) => (
            <motion.span
              key={i}
              className="h-2 w-2 rounded-full bg-[#D85C2C]"
              animate={{ opacity: [0.25, 1, 0.25], scale: [0.8, 1.1, 0.8] }}
              transition={{ repeat: Infinity, duration: 1.2, delay: i * 0.2 }}
            />
          ))}
        </div>
        <p className="mt-3 text-xs font-medium text-gray-500 dark:text-gray-400">
          Please wait…
        </p>
      </motion.div>
    </div>
  );
}
