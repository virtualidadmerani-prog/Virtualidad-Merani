import React, { useState } from 'react';
import { Course } from '../../types';
import { Award, FolderKanban, Link as LinkIcon, ExternalLink } from 'lucide-react';

export const FinalEvaluation: React.FC<{ questions: Course['finalEvaluation'] }> = ({ questions }) => {
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const score = Object.keys(answers).reduce((acc, qIdx) => {
    const idx = parseInt(qIdx);
    return answers[idx] === questions[idx].correctIndex ? acc + 1 : acc;
  }, 0);

  return (
    <div className="max-w-4xl mx-auto py-8 px-6 animate-in fade-in duration-500">
      <div className="bg-gradient-to-br from-indigo-600 to-indigo-800 rounded-2xl p-8 md:p-12 text-white mb-10 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-10">
            <Award className="w-48 h-48" />
        </div>
        <div className="relative z-10">
            <div className="flex items-center gap-4 mb-4">
                <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                    <Award className="w-8 h-8 text-yellow-300" />
                </div>
                <h2 className="text-3xl font-bold">Evaluación Final</h2>
            </div>
            <p className="text-indigo-100 text-lg max-w-2xl">Has llegado al final del camino. Demuestra tu nivel de apropiación y maestría sobre los conceptos aprendidos.</p>
            {submitted && (
                <div className="mt-8 bg-white/10 border border-white/20 p-6 rounded-xl backdrop-blur-md inline-block">
                    <p className="font-bold text-3xl mb-1">Tu puntuación: {score} / {questions.length}</p>
                    <p className="text-sm opacity-90">{score > questions.length / 2 ? '¡Excelente trabajo! Has dominado los conceptos clave.' : 'Te sugerimos repasar algunos conceptos para fortalecer tu aprendizaje.'}</p>
                </div>
            )}
        </div>
      </div>

      <div className="space-y-6 pb-20">
        {questions.map((q, idx) => (
            <div key={idx} className="bg-white dark:bg-dark-card p-8 rounded-xl border border-gray-200 dark:border-dark-border shadow-sm">
                <p className="font-bold text-lg text-gray-800 dark:text-gray-100 mb-6">{idx + 1}. {q.question}</p>
                <div className="space-y-3">
                    {q.options.map((opt, oIdx) => {
                        const isSelected = answers[idx] === oIdx;
                        const isCorrect = q.correctIndex === oIdx;
                        
                        let style = "w-full p-4 rounded-xl border text-left transition-all text-base ";
                        if (submitted) {
                            if (isCorrect) style += "border-green-500 bg-green-50 dark:bg-green-900/20 text-green-800 dark:text-green-300 font-medium";
                            else if (isSelected) style += "border-red-500 bg-red-50 dark:bg-red-900/20 text-red-800 dark:text-red-300";
                            else style += "border-gray-200 dark:border-dark-border opacity-50 dark:text-gray-500";
                        } else {
                            if (isSelected) style += "border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-900 dark:text-indigo-200 font-medium border-2";
                            else style += "border-gray-200 dark:border-dark-border text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5";
                        }

                        return (
                            <button
                                key={oIdx}
                                onClick={() => !submitted && setAnswers(prev => ({...prev, [idx]: oIdx}))}
                                className={style}
                            >
                                {opt}
                            </button>
                        )
                    })}
                </div>
            </div>
        ))}

        {!submitted && (
            <button 
                onClick={() => setSubmitted(true)}
                disabled={Object.keys(answers).length < questions.length}
                className="w-full py-5 bg-merani-500 text-white font-bold text-lg rounded-xl shadow-lg hover:bg-merani-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
                Entregar Evaluación Final
            </button>
        )}
      </div>
    </div>
  );
};

export const ProjectsView: React.FC<{ projects: Course['finalProjects'] }> = ({ projects }) => (
    <div className="max-w-4xl mx-auto py-8 px-6 animate-in fade-in duration-500">
        <div className="bg-gradient-to-br from-emerald-600 to-emerald-800 rounded-2xl p-8 md:p-12 text-white mb-10 shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-10">
                <FolderKanban className="w-48 h-48" />
            </div>
            <div className="relative z-10">
                <div className="flex items-center gap-4 mb-4">
                    <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                        <FolderKanban className="w-8 h-8 text-emerald-200" />
                    </div>
                    <h2 className="text-3xl font-bold">Proyectos Finales</h2>
                </div>
                <p className="text-emerald-100 text-lg max-w-2xl">Es momento de actuar. Selecciona uno de estos proyectos para aplicar tus conocimientos en un contexto real.</p>
            </div>
        </div>
        <div className="grid gap-6">
            {projects.map((proj, idx) => (
                <div key={idx} className="bg-white dark:bg-dark-card p-8 rounded-xl border border-gray-200 dark:border-dark-border shadow-sm hover:shadow-lg transition-all">
                    <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">{proj.title}</h3>
                    <p className="text-gray-600 dark:text-gray-300 leading-relaxed text-lg">{proj.description}</p>
                    <div className="mt-6 pt-6 border-t border-gray-100 dark:border-white/10 flex justify-end">
                        <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 text-sm font-bold">
                            Proyecto Recomendado
                        </span>
                    </div>
                </div>
            ))}
        </div>
    </div>
);

export const ReferencesView: React.FC<{ references: string[] }> = ({ references }) => (
    <div className="max-w-4xl mx-auto py-8 px-6 animate-in fade-in duration-500">
        <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl p-8 md:p-12 text-white mb-10 shadow-xl">
             <div className="flex items-center gap-4 mb-4">
                <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                    <LinkIcon className="w-8 h-8 text-gray-300" />
                </div>
                <h2 className="text-3xl font-bold">Fuentes y Referencias</h2>
            </div>
            <p className="text-gray-300 text-lg">Bibliografía curada y consultada para este curso.</p>
        </div>
        <div className="bg-white dark:bg-dark-card rounded-xl border border-gray-200 dark:border-dark-border divide-y divide-gray-100 dark:divide-gray-800">
            {references && references.length > 0 ? references.map((ref, idx) => (
                <div key={idx} className="p-6 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors flex items-start gap-4">
                    <div className="mt-1 p-2 bg-merani-50 dark:bg-merani-900/20 rounded-lg shrink-0">
                        <ExternalLink className="w-5 h-5 text-merani-500" />
                    </div>
                    <a href={ref.startsWith('http') ? ref : `https://www.google.com/search?q=${encodeURIComponent(ref)}`} target="_blank" rel="noopener noreferrer" className="text-blue-600 dark:text-blue-400 hover:underline break-all text-lg font-medium">
                        {ref}
                    </a>
                </div>
            )) : (
                <div className="p-12 text-center text-gray-500 dark:text-gray-400 text-lg">
                    No se encontraron referencias específicas, pero el contenido ha sido generado con base en conocimiento general experto.
                </div>
            )}
        </div>
    </div>
);