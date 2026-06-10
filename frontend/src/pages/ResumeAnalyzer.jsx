import { useState } from 'react';
import api from '../services/api';
import { UploadCloud, FileText, CheckCircle2, AlertTriangle, TrendingUp, XCircle } from 'lucide-react';

const ResumeAnalyzer = () => {
  const [file, setFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [error, setError] = useState('');

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (selected && selected.type === 'application/pdf') {
      setFile(selected);
      setError('');
    } else {
      setFile(null);
      setError('Please upload a valid PDF file.');
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return;

    setIsUploading(true);
    setError('');
    
    const formData = new FormData();
    formData.append('resume', file);

    try {
      const { data } = await api.post('/resume/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      setAnalysis(data);
    } catch (err) {
      console.error('Upload error:', err);
      setError(err.response?.data?.message || 'Failed to analyze resume. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  const resetForm = () => {
    setFile(null);
    setAnalysis(null);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Resume AI Analyzer</h1>
        <p className="mt-2 text-slate-600">Upload your resume to get instant ATS feedback and improvement suggestions.</p>
      </div>

      {!analysis && (
        <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-8 md:p-12 text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 p-32 bg-indigo-50 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>
          
          <form onSubmit={handleUpload} className="relative z-10 max-w-xl mx-auto">
            <div className={`border-2 border-dashed rounded-2xl p-12 transition-all ${file ? 'border-indigo-400 bg-indigo-50/50' : 'border-slate-300 hover:border-indigo-400 hover:bg-slate-50'}`}>
              <div className="flex flex-col items-center justify-center space-y-4">
                {file ? (
                  <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center">
                    <FileText className="w-8 h-8 text-indigo-600" />
                  </div>
                ) : (
                  <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center">
                    <UploadCloud className="w-8 h-8 text-slate-400" />
                  </div>
                )}
                
                <div className="text-center">
                  {file ? (
                    <div>
                      <p className="text-sm font-medium text-slate-900">{file.name}</p>
                      <p className="text-xs text-slate-500 mt-1">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                    </div>
                  ) : (
                    <>
                      <p className="text-sm font-medium text-slate-900">
                        <label htmlFor="file-upload" className="relative cursor-pointer text-indigo-600 hover:text-indigo-500">
                          <span>Upload a file</span>
                          <input id="file-upload" name="file-upload" type="file" className="sr-only" onChange={handleFileChange} accept=".pdf" />
                        </label>
                        {' '}or drag and drop
                      </p>
                      <p className="text-xs text-slate-500 mt-2">PDF up to 5MB</p>
                    </>
                  )}
                </div>
              </div>
            </div>

            {error && (
              <div className="mt-4 p-3 bg-red-50 text-red-700 text-sm rounded-lg flex items-center">
                <AlertTriangle className="w-4 h-4 mr-2" />
                {error}
              </div>
            )}

            <div className="mt-8">
              <button
                type="submit"
                disabled={!file || isUploading}
                className="w-full flex items-center justify-center px-8 py-4 border border-transparent text-base font-medium rounded-xl shadow-sm shadow-indigo-500/30 text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 transition-all"
              >
                {isUploading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mr-3" />
                    Analyzing with AI...
                  </>
                ) : (
                  'Analyze Resume'
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {analysis && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold text-slate-900 flex items-center">
              <FileText className="w-5 h-5 mr-2 text-indigo-600" />
              {analysis.fileName}
            </h2>
            <button onClick={resetForm} className="text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors">
              Analyze Another
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* ATS Score Card */}
            <div className="col-span-1 bg-white rounded-3xl shadow-sm border border-slate-100 p-8 flex flex-col items-center justify-center text-center">
              <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-6">ATS Score</h3>
              <div className="relative w-32 h-32 flex items-center justify-center">
                {/* Simplified circular progress */}
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                  <path
                    className="text-slate-100"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                  />
                  <path
                    className={analysis.atsScore > 80 ? 'text-green-500' : analysis.atsScore > 60 ? 'text-yellow-500' : 'text-red-500'}
                    strokeDasharray={`${analysis.atsScore}, 100`}
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                  />
                </svg>
                <div className="absolute flex flex-col items-center">
                  <span className="text-3xl font-bold text-slate-900">{analysis.atsScore}</span>
                  <span className="text-xs text-slate-500">/ 100</span>
                </div>
              </div>
              <p className="mt-6 text-sm text-slate-600">
                {analysis.atsScore > 80 ? 'Great job! Your resume is highly optimized.' : 'Your resume needs some adjustments to pass ATS.'}
              </p>
            </div>

            {/* Strengths & Weaknesses */}
            <div className="col-span-1 md:col-span-2 space-y-6">
              <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center">
                  <CheckCircle2 className="w-5 h-5 text-green-500 mr-2" />
                  Strengths
                </h3>
                <ul className="space-y-3">
                  {analysis.strengths.map((item, i) => (
                    <li key={i} className="flex items-start">
                      <span className="w-1.5 h-1.5 rounded-full bg-green-500 mt-2 mr-3 flex-shrink-0"></span>
                      <span className="text-slate-700">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center">
                  <XCircle className="w-5 h-5 text-red-500 mr-2" />
                  Areas to Improve
                </h3>
                <ul className="space-y-3">
                  {analysis.weaknesses.map((item, i) => (
                    <li key={i} className="flex items-start">
                      <span className="w-1.5 h-1.5 rounded-full bg-red-500 mt-2 mr-3 flex-shrink-0"></span>
                      <span className="text-slate-700">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
              <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center">
                <AlertTriangle className="w-5 h-5 text-yellow-500 mr-2" />
                Missing Keywords/Skills
              </h3>
              <div className="flex flex-wrap gap-2">
                {analysis.missingSkills.map((skill, i) => (
                  <span key={i} className="px-3 py-1.5 bg-yellow-50 text-yellow-700 text-sm font-medium rounded-lg border border-yellow-100">
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            <div className="bg-gradient-to-br from-indigo-600 to-blue-700 rounded-2xl shadow-sm p-6 text-white">
              <h3 className="text-lg font-semibold mb-4 flex items-center text-white">
                <TrendingUp className="w-5 h-5 text-indigo-200 mr-2" />
                Actionable Next Steps
              </h3>
              <ul className="space-y-4">
                {analysis.improvements.map((item, i) => (
                  <li key={i} className="flex items-start">
                    <span className="flex items-center justify-center w-6 h-6 rounded-full bg-white/20 text-xs font-bold mr-3 flex-shrink-0">
                      {i + 1}
                    </span>
                    <span className="text-indigo-50">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ResumeAnalyzer;
