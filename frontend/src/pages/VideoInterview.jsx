
import {
  useEffect,
  useRef,
  useState,
  useContext
} from 'react';

import { useParams, useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';
import { AuthContext } from '../context/AuthContext';

const socketUrl = 'http://localhost:5000';

const VideoInterview = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  const [socket, setSocket] = useState(null);
  const [messages, setMessages] = useState([]);
  const [stream, setStream] = useState(null);
  const [isListening, setIsListening] = useState(false);
  const [liveTranscript, setLiveTranscript] = useState('');
  const [avatarState, setAvatarState] = useState('idle');
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [isFinishing, setIsFinishing] = useState(false);
  const [violations, setViolations] = useState(0);
  const [showWarning, setShowWarning] = useState(false);
  const [warningMsg, setWarningMsg] = useState("");
  const [proctoringHint, setProctoringHint] = useState("");
  const [faceData, setFaceData] = useState({ isVisible: true, isCentered: true });

  const recognitionRef = useRef(null);
  const speechBufferRef = useRef('');
  const isListeningRef = useRef(false);
  const localVideoRef = useRef(null);
  const synthRef = useRef(window.speechSynthesis);

  const faceDetectionIntervalRef = useRef(null);
  const lookAwayTimerRef = useRef(null);
  const tabViolationsRef = useRef(0);

  // =============================
  // MEDIA
  // =============================
  useEffect(() => {
    let currentStream;

    const startMedia = async () => {
      try {
        currentStream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true
        });

        setStream(currentStream);

        if (localVideoRef.current) {
          localVideoRef.current.srcObject = currentStream;
        }
      } catch (err) {
        console.log(err);
      }
    };

    startMedia();

    return () => {
      if (currentStream) {
        currentStream.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  // =============================
  // PROCTORING: ADVANCED SYSTEM
  // =============================
  useEffect(() => {
    // 1. Tab Switching & Visibility
    const handleViolation = (msg) => {
      tabViolationsRef.current += 1;
      setViolations(tabViolationsRef.current);
      
      if (tabViolationsRef.current >= 2) {
        alert("CRITICAL VIOLATION: Frequent tab switching or face absence detected. The interview will now terminate.");
        finishInterview();
      } else {
        setWarningMsg(msg);
        setShowWarning(true);
        setTimeout(() => setShowWarning(false), 5000);
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        const count = tabViolationsRef.current + 1;
        let msg = "Please stay on the interview tab.";
        if (count >= 2) msg = "Interview ending due to tab switching...";
        handleViolation(msg);
      }
    };

    const handleBlur = () => {
        // Only trigger blur if the tab is still visible (to avoid double-counting with visibilitychange)
        if (!document.hidden) {
            handleViolation("Attention Lost: Please do not click outside the interview window.");
        }
    };
    
    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener('blur', handleBlur);

    // 2. Face & Attention Detection Loop
    faceDetectionIntervalRef.current = setInterval(async () => {
      if (!localVideoRef.current || isVideoOff) return;
      const video = localVideoRef.current;
      if (video.readyState !== 4) return;

      let faceDetected = false;
      let centered = true;
      let facesCount = 0;

      // Use Native FaceDetector if available
      if ('FaceDetector' in window) {
        try {
          const faceDetector = new window.FaceDetector({ maxDetectedFaces: 2 });
          const faces = await faceDetector.detect(video);
          facesCount = faces.length;
          if (facesCount > 0) {
            faceDetected = true;
            const face = faces[0].boundingBox;
            const videoWidth = video.videoWidth;
            const faceCenter = face.x + face.width / 2;
            // Check if centered (within middle 60% of frame)
            if (faceCenter < videoWidth * 0.2 || faceCenter > videoWidth * 0.8) {
              centered = false;
            }
          }
        } catch (e) { 
          // Heuristic fallback on API error
          faceDetected = true; 
        } 
      } else {
        // Fallback: Check for any movement/presence via canvas if API is missing
        const canvas = document.createElement('canvas');
        canvas.width = 40; canvas.height = 30;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(video, 0, 0, 40, 30);
        const data = ctx.getImageData(0, 0, 40, 30).data;
        let brightness = 0;
        for (let i = 0; i < data.length; i += 4) {
          brightness += (data[i] + data[i + 1] + data[i + 2]) / 3;
        }
        const avgBrightness = brightness / (data.length / 4);
        faceDetected = avgBrightness > 10; // If it's not pitch black, assume presence
      }

      // Update State & Hints
      setFaceData({ isVisible: faceDetected, isCentered: centered });

      if (!faceDetected) {
        setProctoringHint("We’re having trouble detecting your face clearly.");
      } else if (facesCount > 1) {
        setProctoringHint("Multiple faces detected. Please ensure you are alone.");
      } else if (!centered) {
        setProctoringHint("Please center your face in the camera frame.");
      } else {
        setProctoringHint("");
      }

      // Attention Tracking (Look Away Logic)
      // Since exact eye tracking is hard, we treat "face not detected" or "off center" as looking away
      if (!faceDetected || !centered) {
        if (!lookAwayTimerRef.current) {
            lookAwayTimerRef.current = Date.now();
        } else {
            const duration = (Date.now() - lookAwayTimerRef.current) / 1000;
            // If face missing or camera blocked (too dark) for > 15s
            if (duration > 15 && !faceDetected) {
                handleViolation("Face not visible or camera blocked for too long.");
                lookAwayTimerRef.current = null;
            } else if (duration > 8) {
                setProctoringHint("Attention Lost: Please face the camera clearly.");
            }
        }
      } else {
        lookAwayTimerRef.current = null;
      }

    }, 3000);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener('blur', handleBlur);
      clearInterval(faceDetectionIntervalRef.current);
    };
  }, [isVideoOff]);

  const transcriptEndRef = useRef(null);

  // Auto-scroll transcript
  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // =============================
  // SOCKET
  // =============================
  useEffect(() => {
    const newSocket = io(socketUrl);

    setSocket(newSocket);

    newSocket.on('connect', () => {
      console.log('Socket Connected');
      newSocket.emit('join-room', id, user?._id || 'guest');
    });

    // ================= AI MESSAGE =================
    newSocket.on('ai-message', (msg) => {
      console.log('📩 AI MESSAGE RECEIVED:', msg.text);
      setMessages((prev) => [
        ...prev,
        {
          ...msg,
          id: Date.now()
        }
      ]);

      if (msg.speaker === 'AI Interviewer') {
        setAvatarState('speaking');

        const utterance = new SpeechSynthesisUtterance(msg.text);

        utterance.rate = 1;
        utterance.pitch = 1;

        // Prevent garbage collection
        window.currentUtterance = utterance;

        utterance.onstart = () => {
          window.isAiSpeaking = true;
        };

        utterance.onend = () => {
          window.isAiSpeaking = false;

          if (isListeningRef.current) {
            setAvatarState('listening');
          } else {
            setAvatarState('idle');
          }
        };

        utterance.onerror = () => {
          window.isAiSpeaking = false;
          setAvatarState('idle');
        };

        synthRef.current.speak(utterance);
      }
    });

    // ================= THINKING =================
    newSocket.on('ai-thinking', () => {
      setAvatarState('thinking');
    });

    // ================= INTERVIEW FINISHED =================
    newSocket.on('interview-finished', ({ interviewId }) => {
      setIsFinishing(false);
      navigate(`/interview-results/${interviewId}`);
    });

    // ================= SPEECH RECOGNITION =================
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();

      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onresult = (event) => {
        if (window.isAiSpeaking === true) {
          return;
        }

        let transcript = '';

        for (let i = 0; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript + ' ';
        }

        const cleanTranscript = transcript.trim();

        if (cleanTranscript.length > 0) {
          speechBufferRef.current = cleanTranscript;

          setLiveTranscript(cleanTranscript);

          if (window.silenceTimeout) {
            clearTimeout(window.silenceTimeout);
          }

          // AUTO SUBMIT AFTER SILENCE
          window.silenceTimeout = setTimeout(() => {
            const answer = speechBufferRef.current.trim();

            if (
              answer.length > 2 &&
              socket &&
              isListeningRef.current
            ) {
              socket.emit('user-message', answer);

              setMessages((prev) => [
                ...prev,
                {
                  speaker: 'You',
                  text: answer,
                  id: Date.now()
                }
              ]);

              speechBufferRef.current = '';
              setLiveTranscript('');

              try {
                recognition.stop();
              } catch (e) {
                console.log(e);
              }
            }
          }, 8000);
        }
      };

      recognition.onend = () => {
        if (isListeningRef.current) {
          setTimeout(() => {
            try {
              recognition.start();
            } catch (err) {
              console.log(err);
            }
          }, 200);
        }
      };

      recognition.onerror = (e) => {
        console.log('Recognition Error', e);
      };

      recognitionRef.current = recognition;
    }

    return () => {
      if (window.silenceTimeout) {
        clearTimeout(window.silenceTimeout);
      }

      synthRef.current.cancel();

      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }

      newSocket.disconnect();
    };
  }, [id, user, navigate]);

  // =============================
  // TOGGLE LISTENING
  // =============================
  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert('Speech Recognition Not Supported');
      return;
    }

    // STOP LISTENING
    if (isListening) {
      isListeningRef.current = false;
      setIsListening(false);

      recognitionRef.current.stop();

      setAvatarState('idle');

      const answer = speechBufferRef.current.trim();

      if (answer.length > 2) {
        socket.emit('user-message', answer);

        setMessages((prev) => [
          ...prev,
          {
            speaker: 'You',
            text: answer,
            id: Date.now()
          }
        ]);
      }

      speechBufferRef.current = '';
      setLiveTranscript('');
    }

    // START LISTENING
    else {
      speechBufferRef.current = '';
      setLiveTranscript('');

      try {
        recognitionRef.current.abort();

        isListeningRef.current = true;
        setIsListening(true);

        recognitionRef.current.start();

        setAvatarState('listening');
      } catch (err) {
        console.log(err);
      }
    }
  };

  // =============================
  // FINISH INTERVIEW
  // =============================
  const finishInterview = () => {
    if (!socket) return;

    setIsFinishing(true);

    // Send only the ID string, not an object
    socket.emit('finish-interview', id);
  };

  // =============================
  // END CALL
  // =============================
  const endCall = () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
    }

    synthRef.current.cancel();

    if (socket) {
      socket.disconnect();
    }

    navigate('/dashboard');
  };

  // =============================
  // TOGGLE MUTE
  // =============================
  const toggleMute = () => {
    if (!stream) return;

    stream.getAudioTracks()[0].enabled = isMuted;

    setIsMuted(!isMuted);
  };

  // =============================
  // TOGGLE VIDEO
  // =============================
  const toggleVideo = () => {
    if (!stream) return;

    stream.getVideoTracks()[0].enabled = isVideoOff;

    setIsVideoOff(!isVideoOff);
  };

  return (
    <div className="min-h-screen bg-black text-white p-6 relative">
      {/* Warning Overlay */}
      {showWarning && (
        <div className="absolute top-10 left-1/2 -translate-x-1/2 z-50 animate-bounce">
          <div className="bg-red-600 text-white px-8 py-4 rounded-2xl shadow-2xl border-2 border-red-400 text-center">
            <p className="font-bold text-lg">⚠️ PROCTORING ALERT</p>
            <p className="font-medium">{warningMsg}</p>
            <p className="text-xs uppercase mt-1 opacity-80">Violation {violations}/3</p>
          </div>
        </div>
      )}

      {/* Live Hints Overlay */}
      {proctoringHint && !showWarning && (
        <div className="absolute top-10 left-1/2 -translate-x-1/2 z-40">
          <div className="bg-amber-500/90 text-black px-5 py-2 rounded-full shadow-xl font-bold text-sm flex items-center gap-2">
            <span className="animate-pulse">●</span> {proctoringHint}
          </div>
        </div>
      )}

      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* VIDEO */}
        <div className="lg:col-span-2 bg-zinc-900 rounded-xl p-4">
          <video
            ref={localVideoRef}
            autoPlay
            muted
            playsInline
            className="w-full rounded-xl"
          />

          <div className="mt-4 flex gap-3 flex-wrap">
            <button
              onClick={toggleListening}
              className="bg-blue-600 px-4 py-2 rounded"
            >
              {isListening ? 'Stop Speaking' : 'Start Speaking'}
            </button>

            <button
              onClick={toggleMute}
              className="bg-zinc-700 px-4 py-2 rounded"
            >
              {isMuted ? 'Unmute' : 'Mute'}
            </button>

            <button
              onClick={toggleVideo}
              className="bg-zinc-700 px-4 py-2 rounded"
            >
              {isVideoOff ? 'Camera On' : 'Camera Off'}
            </button>

            <button
              onClick={finishInterview}
              className="bg-green-600 px-4 py-2 rounded"
            >
              {isFinishing ? 'Saving...' : 'Complete Interview'}
            </button>

            <button
              onClick={endCall}
              className="bg-red-600 px-4 py-2 rounded"
            >
              Exit
            </button>
          </div>

          <div className="mt-6">
            <h2 className="text-lg font-bold mb-2">Live Transcript</h2>

            <div className="bg-zinc-800 rounded-xl p-4 min-h-[80px]">
              {liveTranscript || 'Start speaking...'}
            </div>
          </div>
        </div>

        {/* CHAT */}
        <div className="bg-zinc-900 rounded-xl p-4 h-[80vh] overflow-y-auto">
          <h2 className="text-xl font-bold mb-4">
            Interview Transcript
          </h2>

          <div className="space-y-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`p-3 rounded-xl ${msg.speaker === 'AI Interviewer'
                    ? 'bg-indigo-600/20'
                    : 'bg-zinc-700'
                  }`}
              >
                <div className="font-bold text-sm mb-1">
                  {msg.speaker}
                </div>

                <div className="text-sm">
                  {msg.text}
                </div>
              </div>
            ))}
            <div ref={transcriptEndRef} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default VideoInterview;

