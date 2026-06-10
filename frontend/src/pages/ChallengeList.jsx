import { useState, useEffect } from 'react';
import api from '../services/api';
import { Code2, Search, Filter, Star, CheckCircle2, ExternalLink } from 'lucide-react';

const ChallengeList = () => {
  const [challenges, setChallenges] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchChallenges = async () => {
    try {
      const { data } = await api.get('/challenges');
      setChallenges(data);
    } catch (error) {
      console.error('Failed to fetch challenges:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchChallenges();
  }, []);

  const handleToggleStatus = async (id) => {
    try {
      await api.post(`/challenges/${id}/toggle-status`);
      fetchChallenges();
    } catch (error) {
      console.error('Failed to toggle status:', error);
    }
  };

  const handleToggleFavorite = async (id) => {
    try {
      await api.post(`/challenges/${id}/toggle-favorite`);
      fetchChallenges();
    } catch (error) {
      console.error('Failed to toggle favorite:', error);
    }
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'Easy': return 'text-green-600 bg-green-50 border-green-200';
      case 'Medium': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'Hard': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-slate-600 bg-slate-50 border-slate-200';
    }
  };

  const filteredChallenges = challenges.filter(c => 
    c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-10">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">DSA Challenge Tracker</h1>
          <p className="mt-2 text-slate-600">Track your algorithmic progress across LeetCode & GeeksforGeeks.</p>
        </div>
        
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search challenges..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm shadow-sm"
            />
          </div>
          <button className="p-2 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 text-slate-600 shadow-sm transition-colors">
            <Filter className="w-5 h-5" />
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <div className="w-10 h-10 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin" />
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="bg-slate-50/50 border-b border-slate-100 text-slate-900 font-semibold">
                <tr>
                  <th className="px-6 py-4 w-16 text-center">Done</th>
                  <th className="px-6 py-4 w-16 text-center">Fav</th>
                  <th className="px-6 py-4">Title</th>
                  <th className="px-6 py-4">Category</th>
                  <th className="px-6 py-4">Difficulty</th>
                  <th className="px-6 py-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredChallenges.map((challenge) => (
                  <tr key={challenge._id} className={`hover:bg-slate-50/50 transition-colors group ${challenge.status === 'completed' ? 'bg-green-50/30' : ''}`}>
                    <td className="px-6 py-4 text-center">
                      <button 
                        onClick={() => handleToggleStatus(challenge._id)}
                        className={`p-1 rounded-md transition-all border-2 ${
                          challenge.status === 'completed' 
                            ? 'bg-green-500 border-green-500 text-white' 
                            : 'border-slate-200 text-transparent hover:border-indigo-400'
                        }`}
                        title={challenge.status === 'completed' ? 'Mark as Todo' : 'Mark as Done'}
                      >
                        <CheckCircle2 className="w-5 h-5" />
                      </button>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <button 
                        onClick={() => handleToggleFavorite(challenge._id)}
                        className={`transition-colors ${challenge.isFavorite ? 'text-yellow-400 hover:text-yellow-500' : 'text-slate-200 hover:text-slate-300'}`}
                      >
                        <Star className="w-6 h-6" fill={challenge.isFavorite ? 'currentColor' : 'none'} />
                      </button>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="font-medium text-slate-900">{challenge.title}</span>
                        <div className="flex items-center gap-2 mt-1">
                          <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wider ${
                            challenge.externalLink.includes('leetcode') 
                              ? 'bg-orange-100 text-orange-600 border border-orange-200' 
                              : 'bg-green-100 text-green-600 border border-green-200'
                          }`}>
                            {challenge.externalLink.includes('leetcode') ? 'LeetCode' : 'GFG'}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-medium">
                        {challenge.category}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getDifficultyColor(challenge.difficulty)}`}>
                        {challenge.difficulty}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <a 
                        href={challenge.externalLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center px-4 py-2 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 font-medium rounded-lg transition-colors group-hover:shadow-sm"
                      >
                        Solve <ExternalLink className="w-4 h-4 ml-1.5" />
                      </a>
                    </td>
                  </tr>
                ))}
                {filteredChallenges.length === 0 && (
                  <tr>
                    <td colSpan="6" className="px-6 py-12 text-center">
                      <Code2 className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                      <p className="text-slate-500">No challenges found matching your search.</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChallengeList;
