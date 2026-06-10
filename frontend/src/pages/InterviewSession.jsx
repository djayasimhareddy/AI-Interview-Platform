import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { Mic, Send, AlertCircle, CheckCircle2 } from 'lucide-react';

const InterviewSession = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [interview, setInterview] = useState(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isFinishing, setIsFinishing] = useState(false);

  useEffect(() => {
    const fetchInterview = async () => {
      try {
        const { data } = await api.get(`/interview/${id}`);
        // If interview is already completed, redirect to results
        if (data.status === 'completed') {
          navigate(`/interview-results/${id}`);
          return;
        }
        setInterview(data);
        // Fast forward to the next unanswered question
        if (data.answers && data.answers.length > 0) {
          setCurrentQuestionIndex(data.answers.length);
        }
      } catch (error) {
        console.error('Failed to fetch interview:', error);
        alert('Failed to load interview session.');
        navigate('/dashboard');
      }
    };
    fetchInterview();
  }, [id, navigate]);

  const handleSubmitAnswer = async () => {
    if (!answer.trim()) return;

    setIsSubmitting(true);
    try {
      await api.post(`/interview/${id}/answer`, {
        questionIndex: currentQuestionIndex,
        answer
      });
      
      setAnswer('');
      if (currentQuestionIndex < interview.questions.length - 1) {
        setCurrentQuestionIndex(prev => prev + 1);
      } else {
        await finishInterview();
      }
    } catch (error) {
      console.error('Failed to submit answer:', error);
      alert('Error submitting answer');
    } finally {
      setIsSubmitting(false);
    }
  };

  const finishInterview = async () => {
    setIsFinishing(true);
    try {
      await api.post(`/interview/${id}/result`);
      navigate(`/interview-results/${id}`);
    } catch (error) {
      console.error('Failed to finish:', error);
      alert('Failed to process interview results.');
    } finally {
      setIsFinishing(false);
    }
  };

  if (!interview) {
    return <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div></div>;
  }

  const currentQuestion = interview.questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex) / interview.questions.length) * 100;

  return (
    <div className="max-w-4xl mx-auto flex flex-col h-[calc(100vh-8rem)]">
      {/* Header and Progress */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 mb-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold text-slate-900">
            Question {currentQuestionIndex + 1} of {interview.questions.length}
          </h2>
          <span className="px-3 py-1 bg-blue-100 text-blue-700 text-xs font-medium rounded-full uppercase tracking-wide">
            {currentQuestion?.type}
          </span>
        </div>
        <div className="w-full bg-slate-100 rounded-full h-2">
          <div 
            className="bg-blue-600 h-2 rounded-full transition-all duration-500 ease-in-out" 
            style={{ width: `${progress}%` }}
          ></div>
        </div>
      </div>

      {/* Question Area */}
      <div className="flex-1 bg-white rounded-2xl shadow-sm border border-slate-100 p-8 mb-6 flex flex-col justify-center relative overflow-hidden">
        <div className="absolute top-0 right-0 p-32 bg-blue-50/50 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>
        <div className="relative z-10">
          <AlertCircle className="w-8 h-8 text-blue-500 mb-6" />
          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 leading-tight">
            {currentQuestion?.question}
          </h1>
        </div>
      </div>

      {/* Input Area */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex flex-col sm:flex-row items-end gap-4">
        <div className="flex-1 w-full relative">
          <textarea
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder="Type your answer here... (In Phase 7 this will have voice input!)"
            className="w-full min-h-[120px] p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none transition-all"
          />
          <button className="absolute bottom-4 right-4 p-2 bg-white rounded-lg shadow-sm border border-slate-200 text-slate-400 hover:text-blue-600 transition-colors">
            <Mic className="w-5 h-5" />
          </button>
        </div>
        
        <button
          onClick={handleSubmitAnswer}
          disabled={isSubmitting || isFinishing || !answer.trim()}
          className="w-full sm:w-auto flex-shrink-0 px-8 py-4 bg-blue-600 text-white rounded-xl font-medium shadow-sm shadow-blue-500/30 hover:bg-blue-700 focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
        >
          {isSubmitting || isFinishing ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : currentQuestionIndex === interview.questions.length - 1 ? (
            <>
              Finish <CheckCircle2 className="w-5 h-5" />
            </>
          ) : (
            <>
              Submit <Send className="w-5 h-5" />
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default InterviewSession;
