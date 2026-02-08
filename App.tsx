import React, { useState, useEffect } from 'react';
import { Quiz, QuizAttempt, Question } from './types';
import { generateQuizQuestions } from './services/geminiService';
import QuizEngine from './components/QuizEngine';
import AnalyticsDashboard from './components/AnalyticsDashboard';

type View = 'dashboard' | 'loading' | 'quiz' | 'results';

const App: React.FC = () => {
  const [view, setView] = useState<View>('dashboard');
  const [attempts, setAttempts] = useState<QuizAttempt[]>([]);
  const [currentQuiz, setCurrentQuiz] = useState<Quiz | null>(null);
  const [lastAttempt, setLastAttempt] = useState<QuizAttempt | null>(null);
  const [topic, setTopic] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('Researching topic...');

  useEffect(() => {
    const saved = localStorage.getItem('quiz_attempts');
    if (saved) {
      setAttempts(JSON.parse(saved));
    }
  }, []);

  const startQuiz = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!topic.trim() || isGenerating) return;

    setIsGenerating(true);
    setView('loading');
    setError(null);

    const messages = [
      'Scouring knowledge bases...',
      'Synthesizing key concepts...',
      'Crafting unique scenarios...',
      'Validating assessment structure...'
    ];
    let msgIdx = 0;
    const interval = setInterval(() => {
      msgIdx = (msgIdx + 1) % messages.length;
      setLoadingMessage(messages[msgIdx]);
    }, 2000);

    try {
      const questions = await generateQuizQuestions(topic);
      const newQuiz: Quiz = {
        id: `quiz-${Date.now()}`,
        title: `${topic} Mastery`,
        topic: topic,
        questions,
        createdAt: Date.now()
      };
      setCurrentQuiz(newQuiz);
      setView('quiz');
    } catch (err: any) {
      setError(err.message || "Something went wrong during generation.");
      setView('dashboard');
    } finally {
      clearInterval(interval);
      setIsGenerating(false);
    }
  };

  const onQuizComplete = (attempt: QuizAttempt) => {
    const newAttempts = [...attempts, attempt];
    setAttempts(newAttempts);
    localStorage.setItem('quiz_attempts', JSON.stringify(newAttempts));
    setLastAttempt(attempt);
    setView('results');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const clearData = () => {
    if (window.confirm('Delete all records? This cannot be undone.')) {
      setAttempts([]);
      localStorage.removeItem('quiz_attempts');
    }
  };

  const handleRetake = () => {
    if (currentQuiz) {
      setView('quiz');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen flex flex-col text-zinc-900">
      <header className="px-6 py-6 sm:py-8 flex justify-between items-center max-w-7xl mx-auto w-full">
        <div className="flex items-center gap-3 cursor-pointer group" onClick={() => !isGenerating && setView('dashboard')}>
          <div className="w-10 h-10 bg-zinc-900 rounded-xl flex items-center justify-center text-white shadow-xl transition-all group-hover:bg-violet-600 group-hover:rotate-6" aria-hidden="true">
            <i className="fas fa-bolt text-lg"></i>
          </div>
          <div className="flex flex-col">
            <h1 className="font-extrabold text-lg sm:text-xl tracking-tighter leading-none">QuizMaster</h1>
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mt-1">AI-Research Lab</span>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          {attempts.length > 0 && (
            <button 
              onClick={clearData}
              className="text-zinc-300 hover:text-rose-500 w-10 h-10 flex items-center justify-center transition-colors"
              title="Reset records"
            >
              <i className="fas fa-trash-can"></i>
            </button>
          )}
          <button 
            onClick={() => setView('dashboard')}
            className="text-sm font-bold bg-zinc-100 hover:bg-zinc-200 px-4 py-2 rounded-lg transition-colors"
          >
            Dashboard
          </button>
        </div>
      </header>

      <main className="flex-1 w-full max-w-7xl mx-auto px-6 pb-12">
        {view === 'dashboard' && (
          <div className="space-y-16 animate-in fade-in duration-700">
            {/* Unique Hero Section */}
            <section className="text-center pt-12 pb-8 max-w-3xl mx-auto">
              <h2 className="text-4xl sm:text-6xl font-extrabold tracking-tighter mb-6 leading-tight">
                Turn any curiosity into a <span className="text-violet-600">mastery.</span>
              </h2>
              <p className="text-zinc-500 text-lg sm:text-xl font-medium mb-12">
                Type a topic you're exploring, and our AI will challenge you with a professionally curated assessment.
              </p>
              
              <form onSubmit={startQuiz} className="relative max-w-xl mx-auto group">
                <input 
                  type="text" 
                  placeholder="Ask for 'Quantum entanglement', 'Baroque art'..." 
                  className="quiz-input pr-32"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  required
                  disabled={isGenerating}
                />
                <i className="fas fa-sparkles absolute left-5 top-1/2 -translate-y-1/2 text-zinc-300 group-focus-within:text-violet-500 transition-colors"></i>
                <button 
                  type="submit"
                  disabled={isGenerating || !topic.trim()}
                  className="absolute right-2 top-2 bottom-2 px-6 bg-zinc-900 text-white rounded-lg font-bold hover:bg-violet-600 transition-all text-sm"
                >
                  Generate
                </button>
                {error && <p className="mt-4 text-rose-500 text-sm font-bold animate-in slide-in-from-top-2">{error}</p>}
              </form>
            </section>

            <section className="grid grid-cols-1 lg:grid-cols-12 gap-12 pt-8">
              <div className="lg:col-span-12">
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-2xl font-black tracking-tight">Intelligence Feed</h3>
                  <div className="h-px flex-1 mx-8 bg-zinc-100"></div>
                </div>
                <AnalyticsDashboard attempts={attempts} />
              </div>

              {attempts.length > 0 && (
                <div className="lg:col-span-12">
                  <h3 className="text-2xl font-black tracking-tight mb-8">Recent Sessions</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {attempts.slice().reverse().slice(0, 4).map((att) => (
                      <div key={att.id} className="card-modern p-6 group cursor-pointer" onClick={() => {setLastAttempt(att); setView('results');}}>
                        <div className="flex justify-between items-start mb-6">
                          <div className="p-3 bg-zinc-50 rounded-xl text-zinc-400 group-hover:bg-violet-50 group-hover:text-violet-600 transition-colors">
                            <i className="fas fa-book-open"></i>
                          </div>
                          <span className="text-xs font-black bg-zinc-900 text-white px-3 py-1 rounded-full">{Math.round((att.score / att.totalQuestions) * 100)}%</span>
                        </div>
                        <h4 className="font-bold text-lg mb-1 truncate">{att.topic}</h4>
                        <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest">{new Date(att.timestamp).toLocaleDateString()}</p>
                        <div className="mt-6 flex justify-between items-center text-xs font-bold text-zinc-500">
                          <span>{att.score}/{att.totalQuestions} Hits</span>
                          <span className="opacity-40">{Math.round(att.duration)}s</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>
          </div>
        )}

        {view === 'loading' && (
          <section className="flex flex-col items-center justify-center py-32 text-center animate-in zoom-in duration-500">
            <div className="w-24 h-24 bg-violet-50 rounded-3xl flex items-center justify-center text-violet-600 text-4xl mb-10 animate-float shadow-inner">
              <i className="fas fa-brain"></i>
            </div>
            <h3 className="text-3xl font-black tracking-tighter mb-4">{loadingMessage}</h3>
            <p className="text-zinc-500 max-w-sm font-medium mb-12 italic">Gemini is curating specific challenges for: <span className="text-violet-600 font-bold">"{topic}"</span></p>
            <button 
              onClick={() => { setIsGenerating(false); setView('dashboard'); }}
              className="text-zinc-400 hover:text-rose-500 font-bold text-sm transition-colors border-b border-transparent hover:border-rose-100 pb-1"
            >
              Abort Mission
            </button>
          </section>
        )}

        {view === 'quiz' && currentQuiz && (
          <QuizEngine 
            quiz={currentQuiz} 
            onCancel={() => { if(confirm('Exit quiz? All current progress will vanish.')) setView('dashboard'); }}
            onComplete={onQuizComplete}
          />
        )}

        {view === 'results' && lastAttempt && (
          <section className="max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-8 duration-700">
            <div className="bg-zinc-900 rounded-[2.5rem] p-10 sm:p-20 text-white relative overflow-hidden mb-12">
              <div className="absolute top-0 right-0 p-8 opacity-5 text-[15rem] leading-none select-none pointer-events-none">
                <i className="fas fa-trophy"></i>
              </div>
              <div className="relative z-10 text-center">
                <span className="text-violet-400 text-xs font-black uppercase tracking-[0.3em] mb-4 block">Report Summary</span>
                <h2 className="text-4xl sm:text-6xl font-black tracking-tighter mb-12">{lastAttempt.topic} Mastered.</h2>
                
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                  <div className="bg-white/5 border border-white/10 p-8 rounded-3xl backdrop-blur-sm">
                    <div className="text-4xl font-black mb-1">{lastAttempt.score}/{lastAttempt.totalQuestions}</div>
                    <div className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Score Hits</div>
                  </div>
                  <div className="bg-white/5 border border-white/10 p-8 rounded-3xl backdrop-blur-sm">
                    <div className="text-4xl font-black mb-1">{Math.round((lastAttempt.score / lastAttempt.totalQuestions) * 100)}%</div>
                    <div className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Consistency</div>
                  </div>
                  <div className="bg-white/5 border border-white/10 p-8 rounded-3xl backdrop-blur-sm">
                    <div className="text-4xl font-black mb-1">{Math.round(lastAttempt.duration)}s</div>
                    <div className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Speed</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-center gap-4 mb-16">
              <button onClick={handleRetake} className="btn-outline border-zinc-200">Retry Assessment</button>
              <button onClick={() => {setTopic(''); setView('dashboard');}} className="btn-primary">New Exploration</button>
            </div>

            <h3 className="text-3xl font-black tracking-tight mb-8">Performance Review</h3>
            <div className="space-y-8">
              {lastAttempt.answers.map((ans, idx) => {
                const q = currentQuiz?.questions.find(q => q.id === ans.questionId);
                return q ? (
                  <div key={ans.questionId} className="card-modern p-8 sm:p-12 relative">
                    <div className={`absolute top-0 left-0 bottom-0 w-2 rounded-l-full ${ans.isCorrect ? 'bg-emerald-500' : 'bg-rose-500'}`}></div>
                    <div className="flex flex-col sm:flex-row gap-8">
                      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-xl shrink-0 ${ans.isCorrect ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                        <i className={`fas ${ans.isCorrect ? 'fa-check' : 'fa-xmark'}`}></i>
                      </div>
                      <div className="flex-1">
                        <h4 className="text-xl font-bold mb-6 leading-tight">{q.text}</h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8">
                          {q.options.map((opt, oIdx) => (
                            <div key={oIdx} className={`text-sm p-4 rounded-xl border flex justify-between items-center ${
                              oIdx === q.correctIndex ? 'bg-emerald-50 border-emerald-100 text-emerald-900 font-bold' :
                              oIdx === ans.selectedIndex && !ans.isCorrect ? 'bg-rose-50 border-rose-100 text-rose-900 font-bold' : 'bg-zinc-50 border-zinc-100 text-zinc-400'
                            }`}>
                              <span>{opt}</span>
                              {oIdx === q.correctIndex && <i className="fas fa-circle-check text-emerald-600"></i>}
                              {oIdx === ans.selectedIndex && !ans.isCorrect && <i className="fas fa-circle-xmark text-rose-600"></i>}
                            </div>
                          ))}
                        </div>
                        <div className="bg-zinc-50 p-6 rounded-2xl border border-zinc-100">
                          <div className="flex items-center gap-2 mb-2 text-zinc-400">
                            <i className="fas fa-lightbulb"></i>
                            <span className="text-[10px] font-black uppercase tracking-widest">Logic & Context</span>
                          </div>
                          <p className="text-zinc-600 font-medium leading-relaxed italic">"{q.explanation}"</p>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : null;
              })}
            </div>
          </section>
        )}
      </main>

      <footer className="py-12 border-t border-zinc-100 flex flex-col items-center gap-4">
        <p className="text-zinc-400 text-xs font-black uppercase tracking-[0.4em]">Engineered with Gemini AI</p>
        <div className="flex gap-6 text-zinc-300">
          <i className="fab fa-github hover:text-zinc-900 transition-colors cursor-pointer"></i>
          <i className="fab fa-twitter hover:text-zinc-900 transition-colors cursor-pointer"></i>
          <i className="fas fa-globe hover:text-zinc-900 transition-colors cursor-pointer"></i>
        </div>
      </footer>
    </div>
  );
};

export default App;