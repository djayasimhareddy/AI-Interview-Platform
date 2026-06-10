import { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  Code,
  FileText,
  Activity,
  TrendingUp,
  Clock,
  Star,
  ArrowUpRight
} from 'lucide-react';

import { AuthContext } from '../context/AuthContext';

import api from '../services/api';

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [analytics, setAnalytics] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const { data } = await api.get('/analytics');
        setAnalytics(data);
      } catch (err) {
        console.error('Failed to fetch analytics:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  const overview = analytics?.overview || {};
  const weeklyProgress = analytics?.weeklyProgress || {
    interviewPractice: 0,
    codingChallenges: 0,
    resumeOptimization: 0
  };

  const stats = [
    {
      name: 'Total Interviews',
      value: isLoading ? '...' : overview.totalInterviews || '0',
      icon: Users,
      color: 'text-blue-500',
      bg: 'bg-blue-100'
    },
    {
      name: 'Average Score',
      value: isLoading ? '...' : `${overview.averageScore || 0}%`,
      icon: Activity,
      color: 'text-green-500',
      bg: 'bg-green-100'
    },
    {
      name: 'Challenges Solved',
      value: isLoading ? '...' : overview.challengesSolved || '0',
      icon: Code,
      color: 'text-purple-500',
      bg: 'bg-purple-100'
    },
    {
      name: 'Resume Score',
      value: isLoading ? '...' : `${overview.resumeScore || 0}/100`,
      icon: FileText,
      color: 'text-orange-500',
      bg: 'bg-orange-100'
    }
  ];

  return (
    <>
      <div className="space-y-8">

        {/* Hero Section */}
        <div
          className="
            relative overflow-hidden
            bg-gradient-to-r from-blue-600 to-indigo-600
            rounded-3xl p-8 text-white
            shadow-xl
          "
        >

          <div className="absolute top-0 right-0 opacity-10 text-[180px] font-bold">
            AI
          </div>

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">

            <div>

              <p className="text-blue-100 text-sm mb-2">
                Welcome Back
              </p>

              <h1 className="text-4xl font-bold leading-tight">
                Hi {user?.name?.split(' ')[0] || 'User'} 👋
              </h1>

              <p className="mt-3 text-blue-100 max-w-2xl">
                Continue improving your interview skills with AI-powered mock interviews,
                coding challenges, and resume analysis.
              </p>

              <div className="mt-6 flex gap-4 flex-wrap">

                <button
                  onClick={() => navigate('/interviews')}
                  className="
                    bg-white text-blue-600
                    px-5 py-3 rounded-xl
                    font-semibold
                    hover:scale-105
                    transition-all duration-300
                    shadow-lg
                  "
                >
                  Start Interview
                </button>

                <button
                  onClick={() => navigate('/resume')}
                  className="
                    border border-white/30
                    px-5 py-3 rounded-xl
                    hover:bg-white/10
                    transition-all duration-300
                  "
                >
                  Analyze Resume
                </button>

              </div>

            </div>

            {/* Weekly Progress */}
            <div
              className="
                bg-white/10 backdrop-blur-lg
                rounded-2xl p-6
                min-w-[260px]
                border border-white/20
              "
            >

              <div className="flex items-center justify-between mb-4">

                <h3 className="font-semibold text-lg">
                  Weekly Progress
                </h3>

                <TrendingUp className="w-5 h-5" />

              </div>

              <div className="space-y-4">

                <div>

                  <div className="flex justify-between text-sm mb-1">
                    <span>Interview Practice</span>
                    <span>{isLoading ? '...' : `${weeklyProgress.interviewPractice}%`}</span>
                  </div>

                  <div className="w-full bg-white/20 rounded-full h-2">
                    <div 
                      className="bg-white h-2 rounded-full transition-all duration-1000" 
                      style={{ width: `${weeklyProgress.interviewPractice}%` }}
                    ></div>
                  </div>

                </div>

                <div>

                  <div className="flex justify-between text-sm mb-1">
                    <span>Coding Challenges</span>
                    <span>{isLoading ? '...' : `${weeklyProgress.codingChallenges}%`}</span>
                  </div>

                  <div className="w-full bg-white/20 rounded-full h-2">
                    <div 
                      className="bg-white h-2 rounded-full transition-all duration-1000" 
                      style={{ width: `${weeklyProgress.codingChallenges}%` }}
                    ></div>
                  </div>

                </div>

                <div>

                  <div className="flex justify-between text-sm mb-1">
                    <span>Resume Optimization</span>
                    <span>{isLoading ? '...' : `${weeklyProgress.resumeOptimization}%`}</span>
                  </div>

                  <div className="w-full bg-white/20 rounded-full h-2">
                    <div 
                      className="bg-white h-2 rounded-full transition-all duration-1000" 
                      style={{ width: `${weeklyProgress.resumeOptimization}%` }}
                    ></div>
                  </div>

                </div>

              </div>

            </div>

          </div>

        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">

          {stats.map((stat) => (

            <div
              key={stat.name}
              className="
                bg-white rounded-2xl p-6
                shadow-sm border border-slate-100
                hover:shadow-xl hover:-translate-y-1
                transition-all duration-300
              "
            >

              <div className="flex items-start justify-between">

                <div>

                  <p className="text-sm text-slate-500 font-medium">
                    {stat.name}
                  </p>

                  <h2 className="text-3xl font-bold text-slate-900 mt-2">
                    {stat.value}
                  </h2>

                  <div className="flex items-center gap-1 mt-3 text-green-500 text-sm font-medium">

                    <ArrowUpRight className="w-4 h-4" />

                    +12% this week

                  </div>

                </div>

                <div className={`p-4 rounded-2xl ${stat.bg}`}>

                  <stat.icon className={`w-7 h-7 ${stat.color}`} />

                </div>

              </div>

            </div>

          ))}

        </div>

        {/* Bottom Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Recent Activity */}
          <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">

            <div className="flex items-center justify-between mb-6">

              <h2 className="text-xl font-bold text-slate-900">
                Recent Activity
              </h2>

              <button className="text-blue-600 text-sm font-semibold hover:underline">
                View All
              </button>

            </div>

            <div className="space-y-4">
              {isLoading ? (
                <p className="text-slate-400 text-sm italic">Loading activity...</p>
              ) : (!analytics?.recentActivity || analytics.recentActivity.length === 0) ? (
                <p className="text-slate-400 text-sm italic">No recent activity found. Start an interview to see your progress!</p>
              ) : (
                analytics.recentActivity.map((activity) => (
                  <div key={activity.id} className="flex items-center justify-between p-4 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="p-3 rounded-xl bg-blue-100">
                        <Users className="w-5 h-5 text-blue-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-slate-900">
                          {activity.role} Interview
                        </h3>
                        <p className="text-sm text-slate-500">
                          Score: {activity.score}%
                        </p>
                      </div>
                    </div>
                    <span className="text-sm text-slate-400">
                      {new Date(activity.date).toLocaleDateString()}
                    </span>
                  </div>
                ))
              )}
            </div>

          </div>

          {/* Quick Insights */}
          <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">

            <h2 className="text-xl font-bold text-slate-900 mb-6">
              Quick Insights
            </h2>

            <div className="space-y-5">

              <div className="flex items-center justify-between">

                <div className="flex items-center gap-3">

                  <div className="p-2 rounded-lg bg-green-100">
                    <Star className="w-5 h-5 text-green-600" />
                  </div>

                  <span className="text-slate-700 font-medium">
                    Best Score
                  </span>

                </div>

                <span className="font-bold text-slate-900">
                  {isLoading ? '...' : `${overview.bestScore || 0}%`}
                </span>

              </div>

              <div className="flex items-center justify-between">

                <div className="flex items-center gap-3">

                  <div className="p-2 rounded-lg bg-blue-100">
                    <Clock className="w-5 h-5 text-blue-600" />
                  </div>

                  <span className="text-slate-700 font-medium">
                    Practice Time
                  </span>

                </div>

                <span className="font-bold text-slate-900">
                  {isLoading ? '...' : `${(overview.totalInterviews || 0) * 0.5} hrs`}
                </span>

              </div>

            </div>

          </div>

        </div>

      </div>
    </>
  );

};

export default Dashboard;