import { useState, useRef, useEffect, useCallback } from 'react';
import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Video, VideoOff, CheckCircle, ArrowRight, RotateCcw, Upload, Clock, AlertTriangle } from 'lucide-react';
import localForage from 'localforage';
import PreFlightCheck from '@/components/PreFlightCheck';

interface Question {
    id: number;
    question_text: string;
    time_limit_seconds: number;
    order: number;
}

interface InterviewTakeProps {
    interview: { id: number; title: string; description?: string };
    questions: Question[];
    answeredQuestionIds: number[];
}

type RecordingState = 'idle' | 'preview' | 'recording' | 'recorded' | 'uploading' | 'done';

function formatTime(sec: number) {
    const m = Math.floor(sec / 60).toString().padStart(2, '0');
    const s = (sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
}

export default function InterviewTake({ interview, questions, answeredQuestionIds }: InterviewTakeProps) {
    const [isPreflightPassed, setIsPreflightPassed] = useState(false);
    const [currentIdx, setCurrentIdx] = useState<number>(() => {
        // Start at first unanswered question
        const first = questions.findIndex(q => !answeredQuestionIds.includes(q.id));
        return first >= 0 ? first : 0;
    });
    const [answered, setAnswered] = useState<Set<number>>(new Set(answeredQuestionIds));
    const [recordingState, setRecordingState] = useState<RecordingState>('idle');
    const [timeLeft, setTimeLeft] = useState<number>(0);
    const [uploadError, setUploadError] = useState<string | null>(null);

    const videoRef = useRef<HTMLVideoElement>(null);
    const previewRef = useRef<HTMLVideoElement>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const chunksRef = useRef<BlobPart[]>([]);
    const blobRef = useRef<Blob | null>(null);
    const durationRef = useRef<number>(0);
    const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const startTimeRef = useRef<number>(0);

    const currentQuestion = questions[currentIdx];
    const allDone = answered.size >= questions.length;

    // Countdown timer while recording
    useEffect(() => {
        if (recordingState === 'recording') {
            setTimeLeft(currentQuestion.time_limit_seconds);
            startTimeRef.current = Date.now();
            timerRef.current = setInterval(() => {
                setTimeLeft(prev => {
                    if (prev <= 1) {
                        stopRecording();
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
        }
        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [recordingState]);

    const requestCamera = async (): Promise<MediaStream | null> => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
            return stream;
        } catch {
            alert('Camera/microphone access is required. Please allow access and try again.');
            return null;
        }
    };

    const startPreview = async () => {
        const stream = await requestCamera();
        if (!stream) return;
        streamRef.current = stream;
        if (videoRef.current) {
            videoRef.current.srcObject = stream;
            videoRef.current.play();
        }
        setRecordingState('preview');
        setUploadError(null);
    };

    const startRecording = () => {
        if (!streamRef.current) return;
        chunksRef.current = [];
        blobRef.current = null;

        const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9,opus')
            ? 'video/webm;codecs=vp9,opus'
            : MediaRecorder.isTypeSupported('video/webm')
                ? 'video/webm'
                : '';

        const options = mimeType ? { mimeType } : {};
        const recorder = new MediaRecorder(streamRef.current, options);
        mediaRecorderRef.current = recorder;

        recorder.ondataavailable = (e) => {
            if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
        };

        recorder.onstop = () => {
            const blob = new Blob(chunksRef.current, { type: mimeType || 'video/webm' });
            blobRef.current = blob;
            durationRef.current = Math.round((Date.now() - startTimeRef.current) / 1000);

            // show preview of recording
            const url = URL.createObjectURL(blob);
            if (previewRef.current) {
                previewRef.current.src = url;
            }
            if (videoRef.current) {
                videoRef.current.srcObject = null;
            }
            // stop live stream tracks
            streamRef.current?.getTracks().forEach(t => t.stop());
            streamRef.current = null;
            setRecordingState('recorded');
        };

        recorder.start(1000); // collect data every second
        setRecordingState('recording');
    };

    const stopRecording = useCallback(() => {
        if (timerRef.current) clearInterval(timerRef.current);
        if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
            mediaRecorderRef.current.stop();
        }
    }, []);

    const retake = async () => {
        blobRef.current = null;
        if (previewRef.current) previewRef.current.src = '';
        await startPreview();
    };

    const uploadResponse = async () => {
        if (!blobRef.current) return;
        setRecordingState('uploading');
        setUploadError(null);

        const buffer = await blobRef.current.arrayBuffer();
        const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        const checksum = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');

        const formData = new FormData();
        formData.append('video', blobRef.current, 'response.webm');
        formData.append('duration', String(durationRef.current));
        formData.append('is_recording', 'true');
        formData.append('checksum', checksum);
        formData.append('_token', (document.querySelector('meta[name="csrf-token"]') as HTMLMetaElement)?.content ?? '');

        const backupKey = `interview_${interview.id}_${currentQuestion.id}`;
        await localForage.setItem(backupKey, blobRef.current);

        try {
            const res = await fetch(`/interviews/questions/${currentQuestion.id}/respond`, {
                method: 'POST',
                body: formData,
            });

            if (!res.ok) {
                const data = await res.json().catch(() => ({}));
                throw new Error(data.message ?? 'Upload failed (Video stored safely offline)');
            }

            setAnswered(prev => new Set([...prev, currentQuestion.id]));
            setRecordingState('done');
            await localForage.removeItem(backupKey);
        } catch (err: unknown) {
            setUploadError(err instanceof Error ? err.message : 'Upload failed. Your video is safely stored offline. Try again.');
            setRecordingState('recorded');
        }
    };

    const goToQuestion = (idx: number) => {
        // Stop any in-progress recording before navigating
        if (recordingState === 'recording') stopRecording();
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(t => t.stop());
            streamRef.current = null;
        }
        blobRef.current = null;
        setRecordingState('idle');
        setCurrentIdx(idx);
    };

    const goNext = () => {
        const next = questions.findIndex((q, i) => i > currentIdx && !answered.has(q.id));
        if (next >= 0) goToQuestion(next);
    };

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
            streamRef.current?.getTracks().forEach(t => t.stop());
        };
    }, []);

    // Cleanup when interview is done
    useEffect(() => {
        if (allDone) {
            if (timerRef.current) clearInterval(timerRef.current);
            streamRef.current?.getTracks().forEach(t => t.stop());
            streamRef.current = null;
        }
    }, [allDone]);

    const isRecording = recordingState === 'recording';
    const isUrgent = isRecording && timeLeft <= 10;

    if (allDone) {
        return (
            <AppLayout>
                <Head title="Interview Complete" />
                <div className="max-w-lg mx-auto text-center py-16 space-y-4">
                    <div className="flex h-20 w-20 items-center justify-center rounded-full bg-green-100 mx-auto">
                        <CheckCircle className="h-10 w-10 text-green-500" />
                    </div>
                    <h1 className="text-2xl font-bold">Interview Complete!</h1>
                    <p className="text-muted-foreground">All {questions.length} questions have been answered. The employer will review your responses.</p>
                    <Button asChild>
                        <Link href="/dashboard">Back to Dashboard</Link>
                    </Button>
                </div>
            </AppLayout>
        );
    }

    if (!isPreflightPassed) {
        return (
            <AppLayout>
                <Head title={`Pre-flight: ${interview.title}`} />
                <div className="py-8">
                    <PreFlightCheck onComplete={() => setIsPreflightPassed(true)} />
                </div>
            </AppLayout>
        );
    }

    return (
        <AppLayout>
            <Head title={`Video Interview: ${interview.title}`} />

            <div className="max-w-3xl mx-auto space-y-5">
                {/* Header */}
                <div>
                    <h1 className="text-xl font-bold">{interview.title}</h1>
                    {interview.description && <p className="text-sm text-muted-foreground">{interview.description}</p>}
                </div>

                {/* Question navigation dots */}
                <div className="flex items-center gap-2 flex-wrap">
                    {questions.map((q, idx) => (
                        <button
                            key={q.id}
                            onClick={() => goToQuestion(idx)}
                            className={`w-9 h-9 rounded-full text-sm font-medium border-2 transition-all ${answered.has(q.id)
                                ? 'bg-green-500 border-green-500 text-white'
                                : idx === currentIdx
                                    ? 'bg-blue-500 border-blue-500 text-white'
                                    : 'bg-background border-border text-muted-foreground hover:border-blue-400'
                                }`}
                            title={`Question ${idx + 1}${answered.has(q.id) ? ' (answered)' : ''}`}
                        >
                            {idx + 1}
                        </button>
                    ))}
                    <span className="text-sm text-muted-foreground ml-2">
                        {answered.size} / {questions.length} answered
                    </span>
                </div>

                {/* Main question card */}
                <Card>
                    <CardHeader className="pb-3">
                        <div className="flex items-start justify-between gap-3">
                            <CardTitle className="text-base">
                                Q{currentIdx + 1}. {currentQuestion.question_text}
                            </CardTitle>
                            <div className="flex items-center gap-2 flex-shrink-0">
                                {isRecording && (
                                    <span className={`flex items-center gap-1 text-sm font-mono font-semibold ${isUrgent ? 'text-red-500 animate-pulse' : 'text-orange-500'}`}>
                                        <Clock className="h-4 w-4" />
                                        {formatTime(timeLeft)}
                                    </span>
                                )}
                                {!isRecording && (
                                    <Badge variant="secondary" className="text-xs">
                                        <Clock className="h-3 w-3 mr-1" />
                                        {formatTime(currentQuestion.time_limit_seconds)}
                                    </Badge>
                                )}
                                {answered.has(currentQuestion.id) && (
                                    <Badge variant="success" className="text-xs">
                                        <CheckCircle className="h-3 w-3 mr-1" /> Answered
                                    </Badge>
                                )}
                            </div>
                        </div>
                    </CardHeader>

                    <CardContent className="space-y-4">
                        {answered.has(currentQuestion.id) && recordingState !== 'done' ? (
                            // Already answered before this session
                            <div className="text-center py-8 space-y-3">
                                <CheckCircle className="h-12 w-12 text-green-400 mx-auto" />
                                <p className="text-muted-foreground">You have already answered this question.</p>
                                <Button onClick={goNext} disabled={!questions.some((q, i) => i > currentIdx && !answered.has(q.id))}>
                                    Next Question <ArrowRight className="h-4 w-4 ml-1" />
                                </Button>
                            </div>
                        ) : (
                            <>
                                {/* Video area */}
                                <div className="relative rounded-lg overflow-hidden bg-gray-900 aspect-video">
                                    {/* Live camera feed */}
                                    <video
                                        ref={videoRef}
                                        className={`w-full h-full object-cover ${(recordingState === 'preview' || recordingState === 'recording') ? 'block' : 'hidden'}`}
                                        muted
                                        playsInline
                                    />
                                    {/* Recorded preview */}
                                    <video
                                        ref={previewRef}
                                        className={`w-full h-full object-cover ${recordingState === 'recorded' || recordingState === 'done' ? 'block' : 'hidden'}`}
                                        controls
                                        playsInline
                                    />
                                    {/* Idle placeholder */}
                                    {(recordingState === 'idle' || recordingState === 'uploading') && (
                                        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-muted-foreground">
                                            <Video className="h-12 w-12 opacity-40" />
                                            {recordingState === 'uploading' ? (
                                                <p className="text-sm text-blue-300">Uploading response…</p>
                                            ) : (
                                                <p className="text-sm">Camera preview will appear here</p>
                                            )}
                                        </div>
                                    )}

                                    {/* LIVE badge */}
                                    {isRecording && (
                                        <div className="absolute top-3 left-3 flex items-center gap-1.5 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded">
                                            <span className="w-2 h-2 bg-white rounded-full animate-pulse" />
                                            REC
                                        </div>
                                    )}
                                </div>

                                {/* Urgent time warning */}
                                {isUrgent && (
                                    <div className="flex items-center gap-2 text-red-500 text-sm bg-red-50 dark:bg-red-900/20 border border-red-200 rounded-md px-3 py-2">
                                        <AlertTriangle className="h-4 w-4 flex-shrink-0" />
                                        Recording will stop automatically in {timeLeft}s!
                                    </div>
                                )}

                                {uploadError && (
                                    <div className="text-red-500 text-sm bg-red-50 dark:bg-red-900/20 border border-red-200 rounded-md px-3 py-2">
                                        {uploadError}
                                    </div>
                                )}

                                {/* Controls */}
                                <div className="flex items-center justify-center gap-3">
                                    {recordingState === 'idle' && (
                                        <Button onClick={startPreview} className="gap-2">
                                            <Video className="h-4 w-4" /> Start Camera Preview
                                        </Button>
                                    )}

                                    {recordingState === 'preview' && (
                                        <Button onClick={startRecording} className="gap-2 bg-red-500 hover:bg-red-600">
                                            <span className="w-2 h-2 bg-white rounded-full" />
                                            Start Recording
                                        </Button>
                                    )}

                                    {recordingState === 'recording' && (
                                        <Button onClick={stopRecording} variant="outline" className="border-red-400 text-red-500 hover:bg-red-50 gap-2">
                                            <VideoOff className="h-4 w-4" /> Stop Recording
                                        </Button>
                                    )}

                                    {recordingState === 'recorded' && (
                                        <>
                                            <Button variant="outline" onClick={retake} className="gap-2">
                                                <RotateCcw className="h-4 w-4" /> Retake
                                            </Button>
                                            <Button onClick={uploadResponse} className="gap-2">
                                                <Upload className="h-4 w-4" /> Submit Response
                                            </Button>
                                        </>
                                    )}

                                    {recordingState === 'done' && (
                                        <div className="flex items-center gap-3">
                                            <div className="flex items-center gap-2 text-green-600">
                                                <CheckCircle className="h-5 w-5" />
                                                <span className="font-medium">Response submitted!</span>
                                            </div>
                                            <Button onClick={goNext} disabled={!questions.some((q, i) => i > currentIdx && !answered.has(q.id))}>
                                                Next Question <ArrowRight className="h-4 w-4 ml-1" />
                                            </Button>
                                        </div>
                                    )}
                                </div>

                                {recordingState === 'idle' && (
                                    <p className="text-xs text-center text-muted-foreground">
                                        You have {formatTime(currentQuestion.time_limit_seconds)} to answer this question. Recording stops automatically when time runs out.
                                    </p>
                                )}
                            </>
                        )}
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
