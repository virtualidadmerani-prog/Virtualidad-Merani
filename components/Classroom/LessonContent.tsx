import React, { useState } from 'react';
import { Lesson, LessonBlock } from '../../types';
import { Lightbulb, Rocket, Target, HelpCircle, Check, X, ArrowRight } from 'lucide-react';

interface LessonContentProps {
  lesson: Lesson;
  onComplete: () => void;
  isCompleted: boolean;
}

export const LessonContent: React.FC<LessonContentProps> = ({ lesson, onComplete, isCompleted }) => {
  return (
    <div className="max-w-4xl mx-auto py-8 px-6 space-y-8 pb-32 animate-in fade-in duration-500">
      <div className="mb-8">
         <span className="text-merani-500 dark:text-merani-400 font-bold tracking-wider text-xs uppercase mb-2 block">Lección Actual</span>
         <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white leading-tight">{lesson.title}</h2>
      </div>

      <div className="grid gap-8">
        {lesson.blocks.map((block, index) => (
          <BlockCard key={index} block={block} />
        ))}
      </div>

      <div className="mt-12 pt-8 border-t border-gray-200 dark:border-dark-border flex justify-end">
        <button
          onClick={onComplete}
          disabled={isCompleted}
          className={`flex items-center gap-2 px-8 py-4 rounded-xl font-bold text-lg shadow-lg transition-all transform hover:-translate-y-1 ${
            isCompleted 
              ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 cursor-default shadow-none'
              : 'bg-merani-500 text-white hover:bg-merani-600 hover:shadow-merani-500/30'
          }`}
        >
          {isCompleted ? (
            <>
              <Check size={24} />
              Lección Completada
            </>
          ) : (
            <>
              Marcar como Completada
              <ArrowRight size={24} />
            </>
          )}
        </button>
      </div>
    </div>
  );
};

const BlockCard: React.FC<{ block: LessonBlock }> = ({ block }) => {
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);

  // Configuration for card types
  const getConfig = () => {
    switch (block.type) {
      case 'concept': 
        return {
          icon: <Lightbulb className="w-6 h-6 text-amber-500" />,
          bgIcon: 'bg-amber-100 dark:bg-amber-900/30',
          border: 'border-l-4 border-l-amber-500',
          titleColor: 'text-amber-700 dark:text-amber-400'
        };
      case 'example': 
        return {
          icon: <Rocket className="w-6 h-6 text-blue-500" />,
          bgIcon: 'bg-blue-100 dark:bg-blue-900/30',
          border: 'border-l-4 border-l-blue-500',
          titleColor: 'text-blue-700 dark:text-blue-400'
        };
      case 'activity': 
        return {
          icon: <Target className="w-6 h-6 text-emerald-500" />,
          bgIcon: 'bg-emerald-100 dark:bg-emerald-900/30',
          border: 'border-l-4 border-l-emerald-500',
          titleColor: 'text-emerald-700 dark:text-emerald-400'
        };
      case 'test': 
        return {
          icon: <HelpCircle className="w-6 h-6 text-purple-500" />,
          bgIcon: 'bg-purple-100 dark:bg-purple-900/30',
          border: 'border-l-4 border-l-purple-500',
          titleColor: 'text-purple-700 dark:text-purple-400'
        };
    }
  };

  const config = getConfig();

  return (
    <div className={`bg-white dark:bg-dark-card rounded-xl shadow-sm border border-gray-100 dark:border-dark-border overflow-hidden hover:shadow-md transition-shadow duration-300 ${config.border}`}>
      <div className="p-8">
        <div className="flex items-center gap-4 mb-6">
          <div className={`p-3 rounded-xl ${config.bgIcon}`}>
            {config.icon}
          </div>
          <h3 className={`text-xl font-bold ${config.titleColor}`}>{block.title}</h3>
        </div>

        {block.type === 'test' && block.questions ? (
           <div className="space-y-8">
             {block.questions.map((q, qIdx) => (
               <div key={qIdx} className="bg-gray-50 dark:bg-white/5 p-6 rounded-xl border border-gray-100 dark:border-white/10">
                 <p className="font-medium text-gray-800 dark:text-gray-200 mb-4 text-lg">{qIdx + 1}. {q.question}</p>
                 <div className="space-y-3">
                   {q.options.map((opt, oIdx) => {
                     const isCorrect = oIdx === q.correctIndex;
                     let btnClass = "w-full text-left p-4 rounded-lg border transition-all text-sm md:text-base ";
                     
                     if (showResult && selectedOption === oIdx) {
                        btnClass += isCorrect 
                          ? "border-green-500 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 font-medium" 
                          : "border-red-300 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400";
                     } else if (showResult && isCorrect) {
                        btnClass += "border-green-500 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 font-medium opacity-75";
                     } else if (selectedOption === oIdx) {
                        btnClass += "border-merani-500 bg-merani-50 dark:bg-merani-900/20 text-merani-900 dark:text-merani-100 border-2";
                     } else {
                        btnClass += "border-gray-200 dark:border-gray-700 bg-white dark:bg-dark-card hover:bg-gray-50 dark:hover:bg-white/5 text-gray-700 dark:text-gray-300";
                     }

                     return (
                       <button
                         key={oIdx}
                         onClick={() => !showResult && setSelectedOption(oIdx)}
                         className={btnClass}
                         disabled={showResult}
                       >
                         {opt}
                       </button>
                     );
                   })}
                 </div>
                 {!showResult && selectedOption !== null && (
                    <button 
                      onClick={() => setShowResult(true)}
                      className="mt-4 text-sm font-bold text-merani-600 dark:text-merani-400 hover:underline"
                    >
                      Verificar respuesta
                    </button>
                 )}
               </div>
             ))}
           </div>
        ) : (
          <div className="prose prose-lg prose-slate dark:prose-invert max-w-none">
            {/* Split paragraphs for better readability */}
            {block.content.split('\n').filter(p => p.trim() !== '').map((paragraph, idx) => (
              <p key={idx} className="mb-4 leading-relaxed text-gray-600 dark:text-gray-300">{paragraph}</p>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};