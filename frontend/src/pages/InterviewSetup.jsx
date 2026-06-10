import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { Briefcase, ChevronRight, Settings, FileText, Award, Sparkles, ClipboardList } from 'lucide-react';

const InterviewSetup = () => {
  const [role, setRole] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [latestResume, setLatestResume] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchResume = async () => {
      try {
        const { data } = await api.get('/resume/latest');
        setLatestResume(data);
      } catch {
        // No resume yet — that's fine
      }
    };
    fetchResume();
  }, []);

  const startSession = async (format) => {
    if (!role) return;
    setIsLoading(true);
    try {
      const { data } = await api.post('/interview/start', { role, jobDescription });
      if (format === 'video') {
        navigate(`/video-interview/${data._id}`);
      } else {
        navigate(`/interview/${data._id}`);
      }
    } catch (error) {
      console.error('Failed to start interview:', error);
      alert('Failed to start interview. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const predefinedRoles = [
    'Frontend Developer',
    'Backend Developer',
    'Full Stack Developer',
    'Data Scientist',
    'Product Manager',
    'DevOps Engineer',
    'Machine Learning Engineer',
    'Mobile Developer',
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 -m-4 sm:-m-6 lg:-m-8 p-6 sm:p-10 lg:p-12">
      <div className="max-w-3xl mx-auto">

        {/* Header */}
        <div className="mb-10">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2.5 bg-indigo-500/20 rounded-xl border border-indigo-500/30">
              <Sparkles className="w-5 h-5 text-indigo-400" />
            </div>
            <span className="text-indigo-400 text-sm font-semibold tracking-widest uppercase">AI Interview Studio</span>
          </div>
          <h1 className="text-4xl font-extrabold text-white tracking-tight">Set Up Your Interview</h1>
          <p className="mt-3 text-slate-400 text-lg">Configure your session. The more context you give, the more personalized your experience.</p>
        </div>

        {/* Resume Context Banner */}
        {latestResume ? (
          <div className="mb-6 flex items-center gap-4 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl px-5 py-4">
            <div className="p-2 bg-emerald-500/20 rounded-lg flex-shrink-0">
              <FileText className="w-5 h-5 text-emerald-400" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-emerald-300 font-semibold text-sm">Resume detected — your session will be personalized!</p>
              <p className="text-slate-400 text-xs mt-0.5 truncate">{latestResume.fileName}</p>
            </div>
            <div className="flex items-center gap-1.5 bg-emerald-500/20 px-3 py-1.5 rounded-full flex-shrink-0">
              <Award className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-emerald-300 font-bold text-sm">{latestResume.atsScore}/100</span>
            </div>
          </div>
        ) : (
          <div className="mb-6 flex items-center gap-4 bg-amber-500/10 border border-amber-500/30 rounded-2xl px-5 py-4">
            <div className="p-2 bg-amber-500/20 rounded-lg flex-shrink-0">
              <FileText className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <p className="text-amber-300 font-semibold text-sm">No resume uploaded yet</p>
              <p className="text-slate-400 text-xs mt-0.5">Upload a resume in the Resume Analyzer for AI-personalized questions.</p>
            </div>
          </div>
        )}

        <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-3xl p-8 space-y-8">
          {/* Role Input */}
          <div>
            <label className="block text-sm font-semibold text-slate-300 mb-3">
              <Briefcase className="inline w-4 h-4 mr-2 text-indigo-400" />
              Target Role <span className="text-red-400">*</span>
            </label>
            <input
              type="text"
              required
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="block w-full px-4 py-3.5 bg-slate-800/80 border border-slate-600 rounded-xl text-white placeholder-slate-500 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none"
              placeholder="e.g. Senior React Developer, Data Scientist..."
            />
          </div>

          {/* Quick Role Chips */}
          <div>
            <label className="block text-sm font-semibold text-slate-300 mb-3">
              Popular Roles
            </label>
            <div className="flex flex-wrap gap-2">
              {predefinedRoles.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRole(r)}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition-all border ${
                    role === r
                      ? 'bg-indigo-600 text-white border-indigo-500 shadow-lg shadow-indigo-500/20'
                      : 'bg-slate-800/60 text-slate-400 border-slate-700 hover:border-indigo-500/50 hover:text-slate-200'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          {/* Job Description */}
          <div>
            <label className="block text-sm font-semibold text-slate-300 mb-3">
              <ClipboardList className="inline w-4 h-4 mr-2 text-indigo-400" />
              Job Description
              <span className="ml-2 text-xs font-normal text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded-full">
                Recommended for best results
              </span>
            </label>
            <textarea
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              rows={5}
              className="block w-full px-4 py-3.5 bg-slate-800/80 border border-slate-600 rounded-xl text-white placeholder-slate-500 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none resize-none"
              placeholder="Paste the job description here (requirements, responsibilities, tech stack)... The AI will tailor every question specifically to this role."
            />
            <p className="mt-2 text-xs text-slate-500 flex items-center gap-1">
              <Settings className="w-3 h-3" />
              The AI interviewer will reference this JD throughout your session.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="pt-2 border-t border-white/10 flex flex-col sm:flex-row gap-4">
            <button
              type="button"
              onClick={() => startSession('text')}
              disabled={isLoading || !role}
              className="flex-1 inline-flex justify-center items-center px-6 py-3.5 rounded-xl text-sm font-semibold text-slate-200 bg-slate-700 hover:bg-slate-600 border border-slate-600 disabled:opacity-40 transition-all"
            >
              {isLoading ? (
                <div className="w-4 h-4 border-2 border-slate-400 border-t-transparent rounded-full animate-spin mr-2" />
              ) : null}
              Text Format
            </button>
            <button
              type="button"
              onClick={() => startSession('video')}
              disabled={isLoading || !role}
              className="flex-1 inline-flex justify-center items-center px-6 py-3.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 shadow-lg shadow-indigo-500/30 disabled:opacity-40 transition-all"
            >
              {isLoading ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" />
              ) : null}
              Launch Video Interview
              {!isLoading && <ChevronRight className="ml-2 h-4 w-4" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InterviewSetup;
