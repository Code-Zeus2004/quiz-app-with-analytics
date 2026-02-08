import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Quiz, Answer, Question, QuizAttempt } from '../types';

interface QuizEngineProps {
  quiz: Quiz;
  onComplete: (attempt: QuizAttempt) => void;
  onCancel: () => void;
}

const QuizEngine: React.FC<QuizEngineProps> = ({ quiz, onComplete, onCancel }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [startTime] = useState(Date.now());
  const [questionStartTime, setQuestionStartTime] = useState(Date.now());
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const questionRef = useRef<HTMLLegendElement>(null);

  const currentQuestion = quiz.questions[currentIndex];

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isTransitioning) return;
      const key = e.key;
      if (['1', '2', '3', '4'].includes(key)) setSelectedOption(parseInt(key) - 1);
      else if (key === 'Enter' && selectedOption !== null) handleNext();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedOption, isTransitioning]);

  useEffect(() => {
    if (!isTransitioning) questionRef.current?.focus();
  }, [currentIndex, isTransitioning]);

  const handleNext = useCallback(() => {
    if (selectedOption === null || isTransitioning) return;

    setIsTransitioning(true);
    setTimeout(() => {
      const timeSpent = (Date.now() - questionStartTime) / 1000;
      const isCorrect = selectedOption === currentQuestion.correctIndex;
      const newAnswer: Answer = {
        questionId: currentQuestion.id,
        selectedIndex: selectedOption,
        isCorrect,
        timeSpent,
        category: currentQuestion.category || quiz.topic
      };

      const updatedAnswers = [...answers, newAnswer];
      setAnswers(updatedAnswers);

      if (currentIndex < quiz.questions.length - 1) {
        setCurrentIndex(prev => prev + 1);
        setSelectedOption(null);
        setQuestionStartTime(Date.now());
        setIsTransitioning(false);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        onComplete({
          id: `att-${Date.now()}`,
          quizId: quiz.id,
          quizTitle: quiz.title,
          topic: quiz.topic,
          score: updatedAnswers.filter(a => a.isCorrect).length,
          totalQuestions: quiz.questions.length,
          answers: updatedAnswers,
          timestamp: Date.now(),
          duration: (Date.now() - startTime) / 1000
        });
      }
    }, 400);
  }, [selectedOption, currentIndex, quiz, answers, questionStartTime, startTime, onComplete, isTransitioning, currentQuestion]);

  const progress = ((currentIndex + 1) / quiz.questions.length) * 100;

  return (
    <article className={`max-w-4xl mx-auto transition-all duration-700 ${isTransitioning ? 'opacity-0 translate-y-8 blur-sm' : 'opacity-100 translate-y-0'} pb-20`}>
      <header className="flex justify-between items-center mb-10 px-2">
        <div>
          <h2 className="text-sm font-black uppercase tracking-[0.4em] text-zinc-400 mb-2">Ongoing Assessment</h2>
          <div className="flex items-center gap-4">
            <span className="text-3xl font-black tracking-tighter">{quiz.topic}</span>
            <span className="text-[10px] bg-zinc-100 px-3 py-1 rounded-lg font-bold uppercase tracking-widest text-zinc-500">{currentQuestion.category}</span>
          </div>
        </div>
        <div className="flex flex-col items-end">
          <span className="text-4xl font-black text-zinc-200 tracking-tighter leading-none">{currentIndex + 1}<span className="text-zinc-400 text-lg">/{quiz.questions.length}</span></span>
        </div>
      </header>

      <div className="bg-white rounded-[2rem] p-1 sm:p-2 border border-zinc-100 shadow-2xl mb-10 overflow-hidden relative">
        <div className="absolute top-0 left-0 w-full h-1.5 bg-zinc-50">
          <div className="h-full bg-violet-600 transition-all duration-1000 cubic-bezier(0.16, 1, 0.3, 1)" style={{ width: `${progress}%` }}></div>
        </div>

        <div className="p-10 sm:p-16">
          <div className="mb-12 flex justify-between items-center">
            <span className={`text-[10px] font-black uppercase tracking-[0.2em] px-4 py-2 rounded-xl border ${
              currentQuestion.difficulty === 'easy' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
              currentQuestion.difficulty === 'medium' ? 'bg-amber-50 text-amber-600 border-amber-100' :
              'bg-rose-50 text-rose-600 border-rose-100'
            }`}>
              {currentQuestion.difficulty} Challenge
            </span>
          </div>
          
          <fieldset className="space-y-16">
            <legend 
              ref={questionRef}
              tabIndex={-1}
              className="text-2xl sm:text-4xl font-extrabold text-zinc-900 mb-12 w-full leading-tight tracking-tight outline-none"
            >
              {currentQuestion.text}
            </legend>

            <div className="grid grid-cols-1 gap-4" role="radiogroup">
              {currentQuestion.options.map((option, idx) => (
                <button
                  key={`${currentIndex}-${idx}`}
                  type="button"
                  onClick={() => setSelectedOption(idx)}
                  className={`option-btn ${selectedOption === idx ? 'selected' : ''}`}
                >
                  <div className="option-icon" aria-hidden="true">{String.fromCharCode(65 + idx)}</div>
                  <span className="text-lg font-bold">{option}</span>
                </button>
              ))}
            </div>
          </fieldset>
        </div>
      </div>

      <div className="flex flex-col-reverse sm:flex-row gap-6 px-4 items-center">
        <button onClick={onCancel} className="btn-outline w-full sm:w-auto h-16 px-10 border-zinc-100 opacity-40 hover:opacity-100">Cancel</button>
        <div className="flex-1 text-center sm:text-right">
          {selectedOption === null && <span className="text-xs font-bold text-zinc-300 uppercase tracking-widest animate-pulse">Select an option to proceed</span>}
        </div>
        <button 
          onClick={handleNext}
          disabled={selectedOption === null || isTransitioning}
          className="btn-primary w-full sm:w-auto h-16 px-16 text-lg group"
        >
          {isTransitioning ? <i className="fas fa-circle-notch animate-spin"></i> : 
          <>
            <span>{currentIndex === quiz.questions.length - 1 ? 'Finish Assessment' : 'Next Question'}</span>
            <i className="fas fa-arrow-right ml-2 text-sm transition-transform group-hover:translate-x-2"></i>
          </>}
        </button>
      </div>
    </article>
  );
};

export default QuizEngine;