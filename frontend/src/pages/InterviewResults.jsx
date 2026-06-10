import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import {
  CheckCircle2, XCircle, TrendingUp, ArrowRight,
  MessageSquare, Star, Home, RotateCcw
} from 'lucide-react';

// --- Animated Score Gauge ---
const ScoreGauge = ({ score }) => {
  const [displayed, setDisplayed] = useState(0);
  useEffect(() => {
    const target = Math.round(score);
    let current = 0;
    const step = Math.ceil(target / 60);
    const timer = setInterval(() => {
      current = Math.min(current + step, target);
      setDisplayed(current);
      if (current >= target) clearInterval(timer);
    }, 20);
    return () => clearInterval(timer);
  }, [score]);

  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const progress = (displayed / 100) * circumference;
  const color = displayed >= 80 ? '#10b981' : displayed >= 60 ? '#f59e0b' : '#f43f5e';
  const label = displayed >= 80 ? 'Excellent' : displayed >= 60 ? 'Good' : 'Needs Work';

  return (
    <div className="flex flex-col items-center gap-3">
      <svg viewBox="0 0 140 140" className="w-44 h-44 -rotate-90">
        <circle cx="70" cy="70" r={radius} fill="none" stroke="#1e293b" strokeWidth="12" />
        <circle
          cx="70" cy="70" r={radius}
          fill="none"
          stroke={color}
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={`${progress} ${circumference}`}
          style={{ transition: 'stroke-dasharray 0.05s linear', filter: `drop-shadow(0 0 8px ${color}80)` }}
        />
      </svg>
      <div className="text-center -mt-36 mb-20 relative z-10 select-none">
        <span className="text-5xl font-black text-white">{displayed}</span>
        <span className="text-2xl font-bold text-slate-400">/100</span>
        <p className="text-sm font-semibold mt-1" style={{ color }}>{label}</p>
      </div>
    </div>
  );
};

// -------------------------------------------------------
const InterviewResults = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [interview, setInterview] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'transcript'

  useEffect(() => {
    const fetchInterview = async () => {
      try {
        const { data } = await api.get(`/interview/${id}`);
        setInterview(data);
      } catch (err) {
        console.error('Failed to load interview results:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchInterview();
  }, [id]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center gap-5">
        <div className="w-14 h-14 border-4 border-indigo-900 border-t-indigo-500 rounded-full animate-spin" />
        <p className="text-slate-400 font-medium">Loading your results...</p>
      </div>
    );
  }

  if (!interview) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center gap-4">
        <p className="text-white text-xl font-semibold">Could not load results.</p>
        <button onClick={() => navigate('/dashboard')} className="text-indigo-400 hover:text-indigo-300 flex items-center gap-2">
          <Home className="w-4 h-4" /> Return to Dashboard
        </button>
      </div>
    );
  }

  const fb = interview.finalFeedback || {};
  const score = fb.overallScore ?? 0;
  const strengths = fb.strengths || [];
  const weaknesses = fb.weaknesses || [];
  const improvements = fb.improvements || [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 -m-4 sm:-m-6 lg:-m-8 p-6 sm:p-10">
      <div className="max-w-4xl mx-auto">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-10">
          <div>
            <p className="text-indigo-400 text-sm font-semibold tracking-widest uppercase mb-1">Interview Complete</p>
            <h1 className="text-3xl font-extrabold text-white">Your Results</h1>
            <p className="text-slate-400 mt-1">Role: <span className="text-slate-200 font-medium">{interview.role}</span></p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => navigate('/interviews')}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition-all shadow-lg shadow-indigo-500/20"
            >
              <RotateCcw className="w-4 h-4" /> Practice Again
            </button>
            <button
              onClick={() => navigate('/dashboard')}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-semibold border border-slate-700 transition-all"
            >
              <Home className="w-4 h-4" /> Dashboard
            </button>
          </div>
        </div>

        {/* Score + Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="md:col-span-1 bg-slate-900/60 border border-slate-800 rounded-2xl p-6 flex flex-col items-center justify-center">
            <ScoreGauge score={score} />
            <p className="text-slate-400 text-sm text-center -mt-4">Overall Performance Score</p>
          </div>
          <div className="md:col-span-2 grid grid-cols-2 gap-4">
            <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between">
              <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider text-indigo-400">Technical Depth</p>
              <p className="text-4xl font-black text-white mt-2">{fb.technical || 0}<span className="text-lg text-slate-500">/10</span></p>
              <div className="w-full bg-slate-800 h-1.5 rounded-full mt-2 overflow-hidden">
                <div className="bg-indigo-500 h-full rounded-full" style={{ width: `${(fb.technical || 0) * 10}%` }} />
              </div>
            </div>
            <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between">
              <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider text-emerald-400">Communication</p>
              <p className="text-4xl font-black text-white mt-2">{fb.communication || 0}<span className="text-lg text-slate-500">/10</span></p>
              <div className="w-full bg-slate-800 h-1.5 rounded-full mt-2 overflow-hidden">
                <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${(fb.communication || 0) * 10}%` }} />
              </div>
            </div>
            <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between">
              <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider text-amber-400">Problem Solving</p>
              <p className="text-4xl font-black text-white mt-2">{fb.problemSolving || 0}<span className="text-lg text-slate-500">/10</span></p>
              <div className="w-full bg-slate-800 h-1.5 rounded-full mt-2 overflow-hidden">
                <div className="bg-amber-500 h-full rounded-full" style={{ width: `${(fb.problemSolving || 0) * 10}%` }} />
              </div>
            </div>
            <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between">
              <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider text-blue-400">Confidence</p>
              <p className="text-4xl font-black text-white mt-2">{fb.confidence || 0}<span className="text-lg text-slate-500">/10</span></p>
              <div className="w-full bg-slate-800 h-1.5 rounded-full mt-2 overflow-hidden">
                <div className="bg-blue-500 h-full rounded-full" style={{ width: `${(fb.confidence || 0) * 10}%` }} />
              </div>
            </div>
          </div>
        </div>

        {/* Tab Toggle */}
        <div className="flex gap-1 bg-slate-900/60 border border-slate-800 rounded-xl p-1 mb-6 w-fit">
          {['overview', 'transcript'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-5 py-2 rounded-lg text-sm font-semibold capitalize transition-all ${
                activeTab === tab
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab === 'transcript' && <MessageSquare className="inline w-3.5 h-3.5 mr-1.5" />}
              {tab === 'overview' && <Star className="inline w-3.5 h-3.5 mr-1.5" />}
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Strengths */}
            <div className="bg-slate-900/60 border border-emerald-800/30 rounded-2xl p-6">
              <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                Strengths
              </h2>
              {strengths.length === 0 ? (
                <p className="text-slate-500 text-sm">No strengths detected.</p>
              ) : (
                <ul className="space-y-3">
                  {strengths.map((s, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <span className="mt-1 w-2 h-2 rounded-full bg-emerald-400 flex-shrink-0" />
                      <span className="text-slate-300 text-sm leading-relaxed">{s}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Weaknesses */}
            <div className="bg-slate-900/60 border border-red-800/30 rounded-2xl p-6">
              <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <XCircle className="w-5 h-5 text-red-400" />
                Weaknesses
              </h2>
              {weaknesses.length === 0 ? (
                <p className="text-slate-500 text-sm">No significant weaknesses found.</p>
              ) : (
                <ul className="space-y-3">
                  {weaknesses.map((w, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <span className="mt-1 w-2 h-2 rounded-full bg-red-400 flex-shrink-0" />
                      <span className="text-slate-300 text-sm leading-relaxed">{w}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Improvements */}
            <div className="md:col-span-2 bg-gradient-to-br from-indigo-900/40 to-blue-900/30 border border-indigo-700/30 rounded-2xl p-6">
              <h2 className="text-lg font-bold text-white mb-5 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-indigo-400" />
                Action Plan for Next Time
              </h2>
              {improvements.length === 0 ? (
                <p className="text-slate-500 text-sm">No improvements suggested.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {improvements.map((item, i) => (
                    <div key={i} className="flex items-start gap-3 bg-indigo-900/30 rounded-xl p-4 border border-indigo-800/30">
                      <div className="flex-shrink-0 w-6 h-6 rounded-full bg-indigo-600 flex items-center justify-center text-white text-xs font-bold">
                        {i + 1}
                      </div>
                      <p className="text-slate-300 text-sm leading-relaxed">{item}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'transcript' && (
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6">
            <h2 className="text-lg font-bold text-white mb-5 flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-indigo-400" />
              Full Interview Transcript
            </h2>
            {(!interview.transcript || interview.transcript.length === 0) ? (
              <p className="text-slate-500 text-sm text-center py-8">No transcript available for this session.</p>
            ) : (
              <div className="space-y-4 max-h-[28rem] overflow-y-auto pr-2">
                {interview.transcript.map((msg, i) => (
                  <div
                    key={i}
                    className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
                  >
                    <div className={`flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                      msg.role === 'user' ? 'bg-green-600 text-white' : 'bg-indigo-600 text-white'
                    }`}>
                      {msg.role === 'user' ? 'U' : 'AI'}
                    </div>
                    <div className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-slate-800 text-slate-200 rounded-tr-sm'
                        : 'bg-indigo-900/40 text-slate-200 border border-indigo-800/40 rounded-tl-sm'
                    }`}>
                      {msg.text}
                      {msg.timestamp && (
                        <p className="text-[10px] text-slate-600 mt-1">
                          {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* CTA */}
        <div className="mt-8 flex items-center justify-center gap-3">
          <ArrowRight className="w-4 h-4 text-slate-500" />
          <button
            onClick={() => navigate('/analytics')}
            className="text-indigo-400 hover:text-indigo-300 text-sm font-semibold transition-colors"
          >
            View full analytics dashboard →
          </button>
        </div>
      </div>
    </div>
  );
};

export default InterviewResults;
