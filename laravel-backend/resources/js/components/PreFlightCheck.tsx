import { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Mic, Video, Volume2, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface PreFlightCheckProps {
    onComplete: () => void;
}

type CheckStatus = "idle" | "testing" | "success" | "error";

export default function PreFlightCheck({ onComplete }: PreFlightCheckProps) {
    const [camStatus, setCamStatus] = useState<CheckStatus>("idle");
    const [micStatus, setMicStatus] = useState<CheckStatus>("idle");
    const [speakerStatus, setSpeakerStatus] = useState<CheckStatus>("idle");
    const videoRef = useRef<HTMLVideoElement>(null);
    const audioContextRef = useRef<AudioContext | null>(null);

    // Cleanup tracks when unmounting
    useEffect(() => {
        return () => {
            if (videoRef.current && videoRef.current.srcObject) {
                const stream = videoRef.current.srcObject as MediaStream;
                stream.getTracks().forEach((track) => track.stop());
            }
            if (audioContextRef.current && audioContextRef.current.state !== "closed") {
                audioContextRef.current.close().catch(() => { });
            }
        };
    }, []);

    const testCameraAndMic = async () => {
        setCamStatus("testing");
        setMicStatus("testing");
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
                setCamStatus("success");
            }

            try {
                if (!audioContextRef.current) {
                    audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
                }

                // Resume context if suspended
                if (audioContextRef.current.state === "suspended") {
                    await audioContextRef.current.resume();
                }

                const source = audioContextRef.current.createMediaStreamSource(stream);
                const analyzer = audioContextRef.current.createAnalyser();
                analyzer.fftSize = 256;
                source.connect(analyzer);
                const dataArray = new Uint8Array(analyzer.frequencyBinCount);

                let count = 0;
                const checkAudioLevel = () => {
                    if (micStatus === "success" || camStatus === "error") return;

                    analyzer.getByteFrequencyData(dataArray);
                    const sum = dataArray.reduce((a, b) => a + b, 0);

                    if (sum > 1000) { // detect sound
                        setMicStatus("success");
                        toast.success("Kamera ve mikrofon başarıyla test edildi.");
                        return;
                    }
                    if (count++ < 200) { // Check for about 3-4 seconds
                        requestAnimationFrame(checkAudioLevel);
                    } else {
                        // Fallback if room is too quiet
                        setMicStatus("success");
                        toast.success("Kamera/Mikrofon test edildi (Ses algılanamadı ancak bağlantı başarılı).");
                    }
                };
                checkAudioLevel();
            } catch (e) {
                setMicStatus("success");
                toast.success("Kamera test edildi, donanım izinleri alındı.");
            }
        } catch (e) {
            setCamStatus("error");
            setMicStatus("error");
            toast.error("Donanım erişimi reddedildi: Lütfen tarayıcı izinlerini kontrol edin.");
        }
    };

    const testSpeaker = () => {
        setSpeakerStatus("testing");
        try {
            const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
            const oscillator = audioCtx.createOscillator();
            const gainNode = audioCtx.createGain();

            oscillator.type = 'sine';
            oscillator.frequency.setValueAtTime(440, audioCtx.currentTime);

            gainNode.gain.setValueAtTime(0, audioCtx.currentTime);
            gainNode.gain.linearRampToValueAtTime(0.1, audioCtx.currentTime + 0.1);
            gainNode.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 1);

            oscillator.connect(gainNode);
            gainNode.connect(audioCtx.destination);

            oscillator.start(audioCtx.currentTime);
            oscillator.stop(audioCtx.currentTime + 1);

            setTimeout(() => {
                setSpeakerStatus("success");
                toast.info("Test sesi oynatıldı.");
            }, 1000);

        } catch (error) {
            setSpeakerStatus("error");
            toast.error("Hoparlör test sesi çalamadı.");
        }
    };

    const allPassed = camStatus === "success" && micStatus === "success" && speakerStatus === "success";

    return (
        <Card className="max-w-2xl mx-auto mt-10">
            <CardHeader>
                <CardTitle className="text-2xl">Mülakat Öncesi Sistem Kontrolü</CardTitle>
                <CardDescription>
                    Mülakata başlamadan önce cihazınızın kamerası, mikrofonu ve hoparlörünün sorunsuz çalıştığını doğrulamanız gerekmektedir.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="mx-auto h-56 w-full max-w-md overflow-hidden rounded-xl bg-black flex items-center justify-center relative shadow-inner">
                    <video
                        ref={videoRef}
                        autoPlay
                        muted
                        playsInline
                        className="h-full w-full object-cover"
                    />
                    {camStatus !== "success" && (
                        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 text-white backdrop-blur-sm gap-2">
                            {camStatus === "testing" ? (
                                <Loader2 className="h-8 w-8 animate-spin" />
                            ) : (
                                <Video className="h-10 w-10 opacity-50" />
                            )}
                            <span className="text-sm font-medium">
                                {camStatus === "testing" ? "Kamera Başlatılıyor..." : "Kamera ve Mikrofonu Test Edin"}
                            </span>
                        </div>
                    )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-3 rounded-xl border p-4 bg-card shadow-sm">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-primary/10 rounded-full">
                                    <Mic className="h-5 w-5 text-primary" />
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-sm font-bold">Kamera & Mikrofon</span>
                                    <span className="text-xs text-muted-foreground">Erişim izinleri ve ses.</span>
                                </div>
                            </div>
                            {camStatus === "success" ? (
                                <CheckCircle2 className="h-6 w-6 text-green-500 drop-shadow-sm" />
                            ) : camStatus === "error" ? (
                                <AlertCircle className="h-6 w-6 text-red-500 drop-shadow-sm" />
                            ) : null}
                        </div>

                        <Button
                            variant={camStatus === "success" ? "outline" : "default"}
                            className="w-full mt-2"
                            onClick={testCameraAndMic}
                            disabled={camStatus === "testing"}
                        >
                            {camStatus === "testing" ? "Test Ediliyor..." : camStatus === "success" ? "Yeniden Test Et" : "Testi Başlat"}
                        </Button>
                    </div>

                    <div className="flex flex-col gap-3 rounded-xl border p-4 bg-card shadow-sm">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-primary/10 rounded-full">
                                    <Volume2 className="h-5 w-5 text-primary" />
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-sm font-bold">Hoparlör (Ses Çıkışı)</span>
                                    <span className="text-xs text-muted-foreground">Örnek test sesi dinletisi.</span>
                                </div>
                            </div>
                            {speakerStatus === "success" ? (
                                <CheckCircle2 className="h-6 w-6 text-green-500 drop-shadow-sm" />
                            ) : speakerStatus === "error" ? (
                                <AlertCircle className="h-6 w-6 text-red-500 drop-shadow-sm" />
                            ) : null}
                        </div>
                        <Button
                            variant={speakerStatus === "success" ? "outline" : "default"}
                            className="w-full mt-2"
                            onClick={testSpeaker}
                            disabled={speakerStatus === "testing"}
                        >
                            {speakerStatus === "testing" ? "Çalınıyor..." : speakerStatus === "success" ? "Tekrar Dinle" : "Sesi Test Et"}
                        </Button>
                    </div>
                </div>
            </CardContent>
            <CardFooter className="pt-2 border-t">
                <Button
                    className="w-full text-lg h-12"
                    disabled={!allPassed}
                    onClick={onComplete}
                >
                    {allPassed ? "Sistemi Doğruladım, Mülakata Başla" : "Devam Etmek İçin Testleri Tamamlayın"}
                </Button>
            </CardFooter>
        </Card>
    );
}