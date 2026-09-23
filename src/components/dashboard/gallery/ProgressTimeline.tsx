import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Circle } from 'lucide-react';

interface ProgressProps {
  progress: {
    pemotretan: boolean;
    seleksiFoto: boolean;
    editing: boolean;
    qualityCheck: boolean;
    siapDiunduh: boolean;
  };
}

export default function ProgressTimeline({ progress }: ProgressProps) {
  const steps = [
    { key: 'pemotretan', label: 'Pemotretan', done: progress.pemotretan },
    { key: 'seleksiFoto', label: 'Seleksi Foto', done: progress.seleksiFoto },
    { key: 'editing', label: 'Editing', done: progress.editing },
    { key: 'qualityCheck', label: 'Quality Check', done: progress.qualityCheck },
    { key: 'siapDiunduh', label: 'Siap Diunduh', done: progress.siapDiunduh },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1 }}
      className="rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-sm w-full mt-6"
    >
      <h3 className="text-sm font-bold text-[#111827] mb-6">Progress Album</h3>
      
      <div className="relative flex flex-col sm:flex-row justify-between gap-4 sm:gap-0">
        {/* Connecting Line (Desktop) */}
        <div className="hidden sm:block absolute top-1/2 left-0 w-full h-[2px] -translate-y-1/2 bg-[#F3F4F6] z-0">
          <div 
            className="h-full bg-[#D4AF37] transition-all duration-1000" 
            style={{ 
              width: `${(steps.filter(s => s.done).length / (steps.length - 1)) * 100}%`,
              maxWidth: '100%'
            }} 
          />
        </div>

        {/* Steps */}
        {steps.map((step, index) => {
          const isLast = index === steps.length - 1;
          return (
            <div key={step.key} className="relative z-10 flex sm:flex-col items-center gap-4 sm:gap-3 group flex-1">
              {/* Connecting Line (Mobile) */}
              {!isLast && (
                <div className="sm:hidden absolute top-8 bottom-[-24px] left-[11px] w-[2px] bg-[#F3F4F6] z-[-1]">
                  <div 
                    className="w-full bg-[#D4AF37] transition-all duration-1000"
                    style={{ height: step.done ? '100%' : '0%' }}
                  />
                </div>
              )}

              {/* Icon */}
              <div 
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white transition-colors duration-300 ${
                  step.done ? 'text-[#D4AF37]' : 'text-[#D1D5DB]'
                }`}
              >
                {step.done ? (
                  <CheckCircle2 className="h-6 w-6 fill-[#D4AF37] text-white" />
                ) : (
                  <Circle className="h-6 w-6 text-[#E5E7EB] fill-white" strokeWidth={3} />
                )}
              </div>

              {/* Label */}
              <div className="flex flex-col sm:items-center text-left sm:text-center w-full">
                <span 
                  className={`text-xs font-semibold transition-colors duration-300 ${
                    step.done ? 'text-[#111827]' : 'text-[#9CA3AF]'
                  }`}
                >
                  {step.label}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}
