import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface ToastProps {
  message: string;
  visible: boolean;
  onClose: () => void;
}

export function Toast({ message, visible, onClose }: ToastProps) {
  useEffect(() => {
    if (visible) {
      const timer = setTimeout(onClose, 3000);
      return () => clearTimeout(timer);
    }
  }, [visible, onClose]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 50, scale: 0.9 }}
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[100] px-6 py-3 bg-[#130e22] border border-[#f2a54a]/50 rounded-lg shadow-xl shadow-[#f2a54a]/20 flex items-center gap-3 backdrop-blur-md"
        >
          <span className="text-lg">🕯️</span>
          <p className="text-sm font-medium text-[#efe6d2]" style={{ fontFamily: 'Inter, sans-serif' }}>
            {message}
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
