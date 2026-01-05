import React, { useState, useEffect } from 'react';
import { Course, UserInput, CourseLevel, CourseFormat, Unit, Lesson } from './types';
import { generateCourse } from './services/geminiService';
import { Sidebar } from './components/Classroom/Sidebar';
import { LessonContent } from './components/Classroom/LessonContent';
import { FinalEvaluation, ProjectsView, ReferencesView } from './components/Classroom/FinalViews';
import { Loader2, Target, Sun, Moon, Play, Trophy, Clock, BookOpen } from 'lucide-react';

const LOGO_URL = "https://umerani.edu.co/wp-content/uploads/2025/01/Version-Vertical-Principal-naranja.png";

const App: React.FC = () => {
  // Persistence & State
  const [darkMode, setDarkMode] = useState(false);
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(false);
  
  // Navigation State
  const [currentUnitId, setCurrentUnitId] = useState<string>("");
  const [currentLessonId, setCurrentLessonId] = useState<string>("");
  const [completedLessons, setCompletedLessons] = useState<string[]>([]);
  const [currentView, setCurrentView] = useState<'lesson' | 'eval' | 'project' | 'refs'>('lesson');

  // Load from local storage on mount
  useEffect(() => {
    const savedDark = localStorage.getItem('merani_dark_mode');
    if (savedDark) setDarkMode(JSON.parse(savedDark));

    const savedCourse = localStorage.getItem('merani_current_course');
    if (savedCourse) {
      const parsed = JSON.parse(savedCourse);
      setCourse(parsed);
      const savedProgress = localStorage.getItem('merani_progress');
      if (savedProgress) setCompletedLessons(JSON.parse(savedProgress));
    }
  }, []);

  // Save changes
  useEffect(() => {
    localStorage.setItem('merani_dark_mode', JSON.stringify(darkMode));
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  useEffect(() => {
    if (course) localStorage.setItem('merani_current_course', JSON.stringify(course));
    localStorage.setItem('merani_progress', JSON.stringify(completedLessons));
  }, [course, completedLessons]);


  // Form State
  const [input, setInput] = useState<UserInput>({
    topic: '',
    level: CourseLevel.BASIC,
    context: '',
    purpose: '',
    time: '',
    format: CourseFormat.READING
  });

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.topic || !input.context) return;
    
    setLoading(true);
    try {
      const generatedCourse = await generateCourse(input);
      setCourse(generatedCourse);
      setCompletedLessons([]); // Reset progress for new course
      
      // Initialize view
      if (generatedCourse.units.length > 0) {
        setCurrentUnitId(generatedCourse.units[0].id);
        if (generatedCourse.units[0].lessons.length > 0) {
          setCurrentLessonId(generatedCourse.units[0].lessons[0].id);
        }
      }
    } catch (error) {
      alert("Hubo un error generando el curso. Por favor intenta de nuevo. (Revisa tu API Key)");
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = () => {
    if (!course) return { total: 0, completed: 0, percent: 0, remaining: 0 };
    const totalLessons = course.units.reduce((acc, unit) => acc + unit.lessons.length, 0);
    const completedCount = completedLessons.length;
    const percent = totalLessons === 0 ? 0 : Math.round((completedCount / totalLessons) * 100);
    return { total: totalLessons, completed: completedCount, percent, remaining: totalLessons - completedCount };
  };

  const handleLessonComplete = () => {
    if (!completedLessons.includes(currentLessonId)) {
      setCompletedLessons([...completedLessons, currentLessonId]);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const continueCourse = () => {
    if (!course) return;
    // Find first lesson not in completedLessons
    for (const unit of course.units) {
      for (const lesson of unit.lessons) {
        if (!completedLessons.includes(lesson.id)) {
          setCurrentUnitId(unit.id);
          setCurrentLessonId(lesson.id);
          setCurrentView('lesson');
          return;
        }
      }
    }
    // If all completed, show evaluation
    setCurrentView('eval');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-dark-bg flex flex-col items-center justify-center p-4 transition-colors duration-300">
        <div className="bg-white dark:bg-dark-card p-8 rounded-2xl shadow-xl flex flex-col items-center max-w-md w-full text-center border border-gray-100 dark:border-dark-border">
          <img src={LOGO_URL} alt="Merani Logo" className="h-24 mb-6" />
          <Loader2 className="w-12 h-12 text-merani-500 animate-spin mb-4" />
          <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-2">Diseñando tu experiencia de aprendizaje...</h2>
          <p className="text-gray-500 dark:text-gray-400 text-sm">Nuestra IA está estructurando las fases afectiva, cognitiva y expresiva de tu curso sobre "{input.topic}".</p>
        </div>
      </div>
    );
  }

  // HOME SCREEN
  if (!course) {
    return (
      <div className="min-h-screen bg-[#fffcf9] dark:bg-dark-bg transition-colors duration-300">
        <nav className="border-b border-gray-100 dark:border-dark-border bg-white/80 dark:bg-dark-card/80 backdrop-blur-md sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-20 items-center">
              <img src={LOGO_URL} alt="Merani Logo" className="h-12" />
              <div className="flex items-center gap-4">
                <button 
                  onClick={() => setDarkMode(!darkMode)}
                  className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/5 text-gray-500 dark:text-gray-400 transition-colors"
                >
                  {darkMode ? <Sun size={20} /> : <Moon size={20} />}
                </button>
              </div>
            </div>
          </div>
        </nav>

        <main className="max-w-4xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight sm:text-5xl mb-4">
              ¿Qué deseas profundizar hoy?
            </h1>
            <p className="text-xl text-gray-500 dark:text-gray-400 max-w-2xl mx-auto">
              Nuestra IA te ayudará a desarrollarlo desde la pedagogía conceptual de la Fundación Alberto Merani.
            </p>
          </div>

          <div className="bg-white dark:bg-dark-card rounded-3xl shadow-xl border border-gray-100 dark:border-dark-border overflow-hidden transition-colors">
            <div className="bg-gradient-to-r from-merani-500 to-merani-600 px-8 py-6">
              <h2 className="text-white font-bold text-lg flex items-center gap-2">
                <Target className="w-5 h-5" />
                Diseña tu Curso Personalizado
              </h2>
            </div>
            
            <form onSubmit={handleGenerate} className="p-8 space-y-6">
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Concepto que deseas profundizar</label>
                  <input
                    required
                    type="text"
                    value={input.topic}
                    onChange={e => setInput({...input, topic: e.target.value})}
                    placeholder="Ej. Mecánica Cuántica, Liderazgo Efectivo..."
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 dark:bg-gray-900 dark:text-white focus:border-merani-500 focus:ring-2 focus:ring-merani-100 outline-none transition-all"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nivel del concepto</label>
                  <select
                    value={input.level}
                    onChange={e => setInput({...input, level: e.target.value})}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 dark:bg-gray-900 dark:text-white focus:border-merani-500 outline-none"
                  >
                    {Object.values(CourseLevel).map(v => (
                      <option key={v} value={v}>{v}</option>
                    ))}
                  </select>
                </div>

                 <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Formato preferido</label>
                  <select
                    value={input.format}
                    onChange={e => setInput({...input, format: e.target.value})}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 dark:bg-gray-900 dark:text-white focus:border-merani-500 outline-none"
                  >
                     {Object.values(CourseFormat).map(v => (
                      <option key={v} value={v}>{v}</option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Contexto</label>
                  <input
                    required
                    type="text"
                    value={input.context}
                    onChange={e => setInput({...input, context: e.target.value})}
                    placeholder="Ej. Estudiante de primer semestre, Docente de secundaria..."
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 dark:bg-gray-900 dark:text-white focus:border-merani-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Propósito de aprendizaje</label>
                  <input
                    required
                    type="text"
                    value={input.purpose}
                    onChange={e => setInput({...input, purpose: e.target.value})}
                    placeholder="Ej. Entender los fundamentos..."
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 dark:bg-gray-900 dark:text-white focus:border-merani-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Tiempo disponible</label>
                  <input
                    required
                    type="text"
                    value={input.time}
                    onChange={e => setInput({...input, time: e.target.value})}
                    placeholder="Ej. 2 semanas, 1 hora diaria"
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 dark:bg-gray-900 dark:text-white focus:border-merani-500 outline-none"
                  />
                </div>
              </div>

              <div className="pt-4">
                <button
                  type="submit"
                  className="w-full bg-merani-500 text-white font-bold py-4 rounded-xl shadow-lg shadow-merani-500/30 hover:bg-merani-600 hover:shadow-xl transition-all transform hover:-translate-y-0.5"
                >
                  Diseñar curso ahora
                </button>
              </div>
            </form>
          </div>
        </main>
      </div>
    );
  }

  // COURSE CLASSROOM VIEW
  const activeUnit = course.units.find(u => u.id === currentUnitId);
  const activeLesson = activeUnit?.lessons.find(l => l.id === currentLessonId);
  const stats = calculateStats();

  return (
    <div className="h-screen flex flex-col bg-gray-50 dark:bg-dark-bg overflow-hidden transition-colors duration-300">
      {/* Top Header */}
      <header className="bg-white dark:bg-dark-card border-b border-gray-200 dark:border-dark-border z-30 shrink-0 h-16 flex items-center justify-between px-6 shadow-sm">
        <div className="flex items-center gap-4">
          <img src={LOGO_URL} alt="Merani" className="h-8" />
          <div className="hidden md:block h-6 w-px bg-gray-200 dark:bg-gray-700 mx-2"></div>
          <h1 className="hidden md:block text-sm font-semibold text-gray-500 dark:text-gray-400">Aula Virtual</h1>
        </div>
        
        <div className="flex items-center gap-4">
           <button 
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/5 text-gray-500 dark:text-gray-400 transition-colors"
            >
              {darkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <div className="h-6 w-px bg-gray-200 dark:bg-gray-700 hidden sm:block"></div>
           <button 
             onClick={() => {
                if(confirm("¿Estás seguro que quieres salir?")) {
                    setCourse(null);
                    localStorage.removeItem('merani_current_course');
                    localStorage.removeItem('merani_progress');
                }
             }} 
             className="text-sm font-medium text-gray-500 hover:text-red-500 transition-colors"
           >
             Salir del curso
           </button>
        </div>
      </header>

      {/* Main Layout */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <Sidebar
          course={course}
          currentUnitId={currentUnitId}
          currentLessonId={currentLessonId}
          completedLessons={completedLessons}
          currentView={currentView}
          onSelectLesson={(uid, lid) => {
            setCurrentUnitId(uid);
            setCurrentLessonId(lid);
            setCurrentView('lesson');
          }}
          showFinals={(view) => setCurrentView(view)}
        />

        {/* Content Area */}
        <main className="flex-1 overflow-y-auto relative scroll-smooth bg-gray-50 dark:bg-dark-bg">
          {/* Gamified Course Header */}
          <div className="bg-white dark:bg-dark-card border-b border-gray-200 dark:border-dark-border p-6 md:p-8">
            <div className="max-w-5xl mx-auto">
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
                <div className="flex-1">
                   <div className="flex gap-2 mb-3">
                     {course.tags.map(tag => (
                       <span key={tag} className="px-2.5 py-1 bg-merani-50 dark:bg-merani-900/30 text-merani-700 dark:text-merani-400 text-xs rounded-md uppercase tracking-wide font-bold">
                         {tag}
                       </span>
                     ))}
                   </div>
                   <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-2">{course.title}</h1>
                   <p className="text-gray-500 dark:text-gray-400 text-sm md:text-base mb-4 max-w-2xl">{course.subtitle}</p>
                   
                   <div className="flex flex-wrap gap-4 text-xs md:text-sm text-gray-600 dark:text-gray-400">
                     <div className="flex items-center gap-1.5 bg-gray-100 dark:bg-white/5 px-3 py-1.5 rounded-lg">
                       <Clock size={16} />
                       <span>Duración estimada: {course.units.length * 2} horas</span>
                     </div>
                     <div className="flex items-center gap-1.5 bg-gray-100 dark:bg-white/5 px-3 py-1.5 rounded-lg">
                        <BookOpen size={16} />
                        <span>{stats.total} Lecciones</span>
                     </div>
                   </div>
                </div>

                <div className="w-full md:w-72 bg-gray-50 dark:bg-white/5 rounded-xl p-5 border border-gray-100 dark:border-white/10 shrink-0">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs font-bold uppercase text-gray-500 dark:text-gray-400">Progreso Global</span>
                    <span className="text-merani-600 dark:text-merani-400 font-bold">{stats.percent}%</span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5 mb-2">
                    <div 
                      className="bg-merani-500 h-2.5 rounded-full transition-all duration-700 ease-out shadow-[0_0_10px_rgba(255,85,1,0.4)]" 
                      style={{ width: `${stats.percent}%` }}
                    ></div>
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-500 mb-4">{stats.completed} de {stats.total} lecciones completadas</p>
                  
                  {stats.percent < 100 ? (
                    <button 
                      onClick={continueCourse}
                      className="w-full flex items-center justify-center gap-2 bg-gray-900 dark:bg-white text-white dark:text-gray-900 py-2.5 rounded-lg text-sm font-bold hover:bg-merani-600 dark:hover:bg-gray-200 transition-colors"
                    >
                      <Play size={16} fill="currentColor" />
                      Continuar donde lo dejé
                    </button>
                  ) : (
                    <div className="w-full flex items-center justify-center gap-2 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 py-2.5 rounded-lg text-sm font-bold">
                      <Trophy size={16} />
                      ¡Curso Completado!
                    </div>
                  )}
                </div>
              </div>
              
               {/* Pedagogical Phases Info (Compact) */}
               <div className="mt-6 pt-6 border-t border-gray-100 dark:border-dark-border grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-xs">
                    <strong className="block text-merani-600 dark:text-merani-400 mb-1">Fase Afectiva</strong>
                    <span className="text-gray-500 dark:text-gray-500 line-clamp-2">{course.phases.affective}</span>
                  </div>
                  <div className="text-xs">
                    <strong className="block text-merani-600 dark:text-merani-400 mb-1">Fase Cognitiva</strong>
                    <span className="text-gray-500 dark:text-gray-500 line-clamp-2">{course.phases.cognitive}</span>
                  </div>
                  <div className="text-xs">
                    <strong className="block text-merani-600 dark:text-merani-400 mb-1">Fase Expresiva</strong>
                    <span className="text-gray-500 dark:text-gray-500 line-clamp-2">{course.phases.expressive}</span>
                  </div>
               </div>
            </div>
          </div>

          {/* Dynamic Content */}
          <div className="pb-20">
             {currentView === 'lesson' && activeLesson && (
               <LessonContent 
                 lesson={activeLesson} 
                 onComplete={handleLessonComplete}
                 isCompleted={completedLessons.includes(activeLesson.id)}
               />
             )}
             {currentView === 'eval' && <FinalEvaluation questions={course.finalEvaluation} />}
             {currentView === 'project' && <ProjectsView projects={course.finalProjects} />}
             {currentView === 'refs' && <ReferencesView references={course.references} />}
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;