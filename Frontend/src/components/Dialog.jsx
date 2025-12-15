import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { HiCheckCircle, HiXCircle, HiExclamationCircle, HiX } from "react-icons/hi";

function Dialog({
  open,
  onClose,
  onCancle,
  title = "Confirm",
  content = "",
  confirmText = "OK",
  onConfirm,
  status = "P", // P: Warning/Prompt, S: Success, F: Failure
  cancle = "N", // Y: Show Cancel Button, N: Hide
}) {
  const renderStatusIcon = () => {
    switch (status) {
      case "S":
        return (
          <div className="flex justify-center mb-4">
            <HiCheckCircle className="text-green-500 text-7xl" />
          </div>
        );
      case "F":
        return (
          <div className="flex justify-center mb-4">
            <HiXCircle className="text-red-500 text-7xl" />
          </div>
        );
      case "P":
        return (
          <div className="flex justify-center mb-4">
            <HiExclamationCircle className="text-yellow-500 text-7xl" />
          </div>
        );
      default:
        return null;
    }
  };

  const getButtonClass = () => {
    const baseClasses = "flex-1 font-semibold py-3 px-6 rounded-xl transition duration-200 shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2";

    if (status === "S") return `${baseClasses} bg-green-600 text-white hover:bg-green-700 focus:ring-green-500`;
    if (status === "F") return `${baseClasses} bg-red-600 text-white hover:bg-red-700 focus:ring-red-500`;
    if (status === "P") return `${baseClasses} bg-indigo-600 text-white hover:bg-indigo-700 focus:ring-indigo-500`;
    return `${baseClasses} bg-gray-900 text-white hover:bg-black focus:ring-gray-500`;
  };

  const getCancelButtonClass = () => {
    return "flex-1 font-semibold py-3 px-6 rounded-xl bg-white border border-gray-200 text-gray-600 hover:bg-gray-50 transition duration-200 focus:outline-none";
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-100"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          
          <motion.div
            className="fixed inset-0 flex items-center justify-center z-100 p-4"
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
          >
            <div
              className="bg-white rounded-2xl shadow-2xl max-w-sm w-full relative overflow-hidden"
              role="dialog"
              aria-modal="true"
            >

              <button
                type="button"
                onClick={onClose}
                className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
                aria-label="Close"
              >
                <HiX className="text-xl" />
              </button>

              <div className="p-8">
                {renderStatusIcon()}
                
                <h2 className="text-2xl font-bold text-center text-gray-900 mb-2 uppercase tracking-tight">
                  {title}
                </h2>
                
                <p className="text-center text-gray-500 leading-relaxed mb-8">
                  {content}
                </p>
                
                <div className="flex flex-row gap-3">
                  {cancle === "Y" && (
                    <button
                      type="button"
                      onClick={() => {
                        if (onCancle) onCancle();
                        onClose();
                      }}
                      className={getCancelButtonClass()}
                    >
                      Cancel
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      if (onConfirm) onConfirm();
                      onClose();
                    }}
                    className={getButtonClass()}
                  >
                    {confirmText}
                  </button>
                </div>
              </div>

              <div className={`h-1.5 w-full ${
                status === "S" ? "bg-green-500" : 
                status === "F" ? "bg-red-500" : 
                "bg-indigo-600"
              }`} />
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

export default Dialog;