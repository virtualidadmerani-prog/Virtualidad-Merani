import React from 'react';
import { Course } from '../../types';
import { ChevronDown, ChevronRight, CheckCircle2, Circle, GraduationCap, FileText, Layout } from 'lucide-react';

interface SidebarProps {
  course: Course;
  currentUnitId: string;
  currentLessonId: string;
  completedLessons: string[];
  onSelectLesson: (unitId: string, lessonId: string) => void;
  showFinals: (view: 'eval' | 'project' | 'refs') => void;
  currentView: string;
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  course, 
  currentUnitId, 
  currentLessonId, 
  completedLessons,
  onSelectLesson,
  showFinals,
  currentView
}) => {
  // Initialize with all units expanded for better visibility
  const [expandedUnits, setExpandedUnits] = React.useState<Set<string>>(
    new Set(course.units.map(u => u.id))
  );

  const toggleUnit = (unitId: string) => {
    const newSet = new Set(expandedUnits);
    if (newSet.has(unitId)) {
      newSet.delete(unitId);
    } else {
      newSet.add(unitId);
    }
    setExpandedUnits(newSet);
  };

  return (
    <div className="w-72 bg-white dark:bg-dark-card border-r border-gray-200 dark:border-dark-border h-full overflow-y-auto flex flex-col shrink-0 transition-colors duration-300">
      <div className="p-5 border-b border-gray-100 dark:border-dark-border">
        <h2 className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-1">Plan de Estudios</h2>
        <div className="text-sm font-semibold text-gray-800 dark:text-gray-200 truncate">{course.title}</div>
      </div>

      <div className="flex-1 py-4 space-y-1">
        {course.units.map((unit, index) => (
          <div key={unit.id}>
            <button
              onClick={() => toggleUnit(unit.id)}
              className="w-full px-4 py-2 flex items-center justify-between group hover:bg-gray-50 dark:hover:bg-white/5 transition-colors"
            >
              <div className="flex items-center gap-3 overflow-hidden">
                <div className="shrink-0 w-6 h-6 flex items-center justify-center rounded bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 text-xs font-bold group-hover:bg-merani-100 dark:group-hover:bg-merani-900 group-hover:text-merani-600 dark:group-hover:text-merani-400 transition-colors">
                  {index + 1}
                </div>
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300 truncate text-left group-hover:text-gray-900 dark:group-hover:text-white">
                  {unit.title}
                </span>
              </div>
              {expandedUnits.has(unit.id) ? (
                <ChevronDown size={14} className="text-gray-400 shrink-0" />
              ) : (
                <ChevronRight size={14} className="text-gray-400 shrink-0" />
              )}
            </button>

            {expandedUnits.has(unit.id) && (
              <div className="mt-1 mb-2 space-y-0.5">
                {unit.lessons.map((lesson) => {
                  const isCompleted = completedLessons.includes(lesson.id);
                  const isActive = currentLessonId === lesson.id && currentUnitId === unit.id && currentView === 'lesson';

                  return (
                    <button
                      key={lesson.id}
                      onClick={() => onSelectLesson(unit.id, lesson.id)}
                      className={`relative w-full pl-12 pr-4 py-2.5 flex items-center gap-3 text-sm transition-all group ${
                        isActive 
                          ? 'bg-merani-50 dark:bg-merani-900/20 text-merani-700 dark:text-merani-400 font-medium' 
                          : 'text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-white/5 hover:text-gray-900 dark:hover:text-gray-200'
                      }`}
                    >
                      {isActive && (
                        <div className="absolute left-0 top-0 bottom-0 w-1 bg-merani-500"></div>
                      )}
                      
                      {isCompleted ? (
                        <CheckCircle2 size={16} className="text-emerald-500 shrink-0" />
                      ) : (
                        <Circle size={16} className={`shrink-0 ${isActive ? 'fill-merani-500 text-merani-500' : 'text-gray-300 dark:text-gray-600'}`} />
                      )}
                      <span className="truncate text-left leading-tight">{lesson.title}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="p-4 border-t border-gray-100 dark:border-dark-border space-y-1">
         <NavButton 
           isActive={currentView === 'eval'} 
           onClick={() => showFinals('eval')}
           icon={<GraduationCap size={18} />}
           label="Evaluación Final"
         />
         <NavButton 
           isActive={currentView === 'project'} 
           onClick={() => showFinals('project')}
           icon={<Layout size={18} />}
           label="Proyecto Final"
         />
         <NavButton 
           isActive={currentView === 'refs'} 
           onClick={() => showFinals('refs')}
           icon={<FileText size={18} />}
           label="Fuentes y Referencias"
         />
      </div>
    </div>
  );
};

const NavButton = ({ isActive, onClick, icon, label }: { isActive: boolean; onClick: () => void; icon: React.ReactNode; label: string }) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all ${
      isActive 
        ? 'bg-merani-50 dark:bg-merani-900/20 text-merani-700 dark:text-merani-400 font-bold' 
        : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-white/5 hover:text-gray-900 dark:hover:text-white'
    }`}
  >
    <div className={isActive ? 'text-merani-500' : 'text-gray-400'}>
      {icon}
    </div>
    <span>{label}</span>
  </button>
);