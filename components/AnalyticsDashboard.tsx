import React, { useMemo } from 'react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import { QuizAttempt } from '../types';

interface AnalyticsDashboardProps {
  attempts: QuizAttempt[];
}

const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({ attempts }) => {
  const stats = useMemo(() => {
    if (attempts.length === 0) return null;

    let totalPoints = 0;
    let totalQuestions = 0;
    const categoryMap: Record<string, { total: number, correct: number }> = {};
    
    attempts.forEach(att => {
      totalPoints += att.score;
      totalQuestions += att.totalQuestions;
      att.answers.forEach((ans) => {
        const cat = ans.category || att.topic;
        if (!categoryMap[cat]) categoryMap[cat] = { total: 0, correct: 0 };
        categoryMap[cat].total += 1;
        if (ans.isCorrect) categoryMap[cat].correct += 1;
      });
    });

    const timelineData = attempts.slice(-10).map((att, idx) => ({
      index: idx + 1,
      date: new Date(att.timestamp).toLocaleDateString([], { month: 'short', day: 'numeric' }),
      accuracy: Math.round((att.score / att.totalQuestions) * 100)
    }));

    const categoryData = Object.entries(categoryMap)
      .map(([category, data]) => ({
        category,
        accuracy: Math.round((data.correct / data.total) * 100),
      }))
      .sort((a, b) => b.accuracy - a.accuracy);

    return {
      totalQuizzes: attempts.length,
      avgAccuracy: Math.round((totalPoints / totalQuestions) * 100),
      avgPoints: (totalPoints / attempts.length).toFixed(1),
      timelineData,
      categoryData: categoryData.slice(0, 4),
      bestTopic: categoryData[0]?.category || 'N/A'
    };
  }, [attempts]);

  if (!stats) {
    return (
      <div className="bg-zinc-50 rounded-[2rem] p-16 text-center border border-zinc-100 group hover:bg-white transition-all duration-500">
        <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center text-zinc-300 text-3xl mx-auto mb-8 shadow-sm group-hover:rotate-12 transition-transform">
          <i className="fas fa-chart-pie"></i>
        </div>
        <h3 className="text-2xl font-black tracking-tight mb-3">Begin your research.</h3>
        <p className="text-zinc-500 max-w-sm mx-auto font-medium">Analytics and mastery trends will automatically materialize once you complete your first session.</p>
      </div>
    );
  }

  return (
    <div className="space-y-12">
      {/* Dynamic Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        <div className="card-modern p-8">
          <div className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400 mb-2">Total Labs</div>
          <div className="text-4xl font-extrabold tracking-tighter">{stats.totalQuizzes}</div>
        </div>
        <div className="card-modern p-8">
          <div className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400 mb-2">Avg Precision</div>
          <div className="text-4xl font-extrabold tracking-tighter text-emerald-500">{stats.avgAccuracy}%</div>
        </div>
        <div className="card-modern p-8">
          <div className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400 mb-2">Mean Points</div>
          <div className="text-4xl font-extrabold tracking-tighter">{stats.avgPoints}</div>
        </div>
        <div className="card-modern p-8">
          <div className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400 mb-2">Top Performer</div>
          <div className="text-lg font-black tracking-tight leading-tight pt-1 truncate">{stats.bestTopic}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-12">
        <div className="xl:col-span-2 card-modern p-10">
          <header className="mb-12">
            <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-400 mb-2">Timeline</h3>
            <p className="text-2xl font-black tracking-tight">Consistency & Accuracy</p>
          </header>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.timelineData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorAcc" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#7c3aed" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: '#a1a1aa', fontSize: 10, fontWeight: 700}} dy={10} />
                <YAxis domain={[0, 100]} axisLine={false} tickLine={false} tick={{fill: '#a1a1aa', fontSize: 10, fontWeight: 700}} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)', padding: '12px', fontFamily: 'inherit' }}
                  itemStyle={{ fontWeight: 800, color: '#18181b', fontSize: '14px' }}
                />
                <Area type="monotone" dataKey="accuracy" stroke="#7c3aed" strokeWidth={4} fill="url(#colorAcc)" dot={{ r: 5, fill: '#7c3aed', strokeWidth: 3, stroke: '#fff' }} activeDot={{ r: 8, fill: '#7c3aed', strokeWidth: 4, stroke: '#fff' }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-modern p-10 flex flex-col">
          <header className="mb-10">
            <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-400 mb-2">Skill Radar</h3>
            <p className="text-2xl font-black tracking-tight">Subject Mastery</p>
          </header>
          
          <div className="space-y-8 flex-1">
            {stats.categoryData.map((cat, idx) => (
              <div key={idx} className="space-y-3">
                <div className="flex justify-between items-end">
                  <span className="text-xs font-black uppercase tracking-wider text-zinc-500">{cat.category}</span>
                  <span className="text-sm font-black text-violet-600">{cat.accuracy}%</span>
                </div>
                <div className="h-3 w-full bg-zinc-50 rounded-full overflow-hidden relative border border-zinc-100">
                  <div 
                    className={`h-full transition-all duration-1000 ease-out ${cat.accuracy > 80 ? 'bg-emerald-500' : cat.accuracy > 50 ? 'bg-violet-600' : 'bg-rose-500'}`}
                    style={{ width: `${cat.accuracy}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
          
          <div className="pt-10 mt-auto border-t border-zinc-100 flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Real-time sync active</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsDashboard;