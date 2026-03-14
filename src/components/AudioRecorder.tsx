"use client";

import { useState, useRef, useCallback } from "react";
import { Mic, Square, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface AudioRecorderProps {
    onTranscriptUpdate: (transcript: string) => void;
    onStatusChange?: (status: string) => void;
}

export function AudioRecorder({ onTranscriptUpdate, onStatusChange }: AudioRecorderProps) {
    const [isRecording, setIsRecording] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [duration, setDuration] = useState(0);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const socketRef = useRef<WebSocket | null>(null);
    const timerRef = useRef<NodeJS.Timeout | null>(null);

    const startTimer = useCallback(() => {
        setDuration(0);
        timerRef.current = setInterval(() => {
            setDuration((prev) => prev + 1);
        }, 1000);
    }, []);

    const stopRecording = useCallback(() => {
        // Stop the MediaRecorder
        if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
            mediaRecorderRef.current.stop();
        }

        // Release the microphone tracks
        const tracks = (mediaRecorderRef.current as any)?.stream?.getTracks();
        if (tracks) {
            tracks.forEach((track: any) => track.stop());
        }
        mediaRecorderRef.current = null;

        // Close the WebSocket
        if (socketRef.current) {
            if (socketRef.current.readyState === WebSocket.OPEN) {
                // Send a close frame to Deepgram to flush remaining audio
                socketRef.current.send(JSON.stringify({ type: "CloseStream" }));
            }
            socketRef.current.close();
            socketRef.current = null;
        }

        // Stop the timer
        if (timerRef.current) {
            clearInterval(timerRef.current);
            timerRef.current = null;
        }

        setIsRecording(false);
    }, []);

    const startRecording = async () => {
        setError(null);

        // Check for Demo Mode in settings
        const { getSettings } = await import("@/lib/settings-storage");
        const settings = getSettings();

        if (settings.is_demo_mode) {
            setIsRecording(true);
            onStatusChange?.("Demo Mode Active");

            // Simulate recording and periodically send demo transcript chunks
            const { getDemoTranscriptChunks } = await import("@/lib/ai-mock");
            const chunks = getDemoTranscriptChunks();
            let chunkIndex = 0;

            startTimer();

            const demoInterval = setInterval(() => {
                if (chunkIndex < chunks.length) {
                    onTranscriptUpdate(chunks[chunkIndex]);
                    chunkIndex++;
                } else {
                    clearInterval(demoInterval);
                }
            }, 3000); // Send a chunk every 3 seconds

            // Store interval for cleanup
            mediaRecorderRef.current = {
                state: "recording",
                stop: () => {
                    clearInterval(demoInterval);
                }
            } as unknown as MediaRecorder;

            return;
        }

        try {
            // 1. Get Microphone Permission
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

            // 2. Fetch API Key from our backend
            const response = await fetch("/api/deepgram");
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || "Failed to get API key from server");
            }
            const { key } = await response.json();

            if (!key) throw new Error("API key missing from server response");

            // 3. Build the Deepgram WebSocket URL with query parameters
            const params = new URLSearchParams({
                model: "nova-2",
                language: "en-US",
                smart_format: "true",
                diarize: "true",
                interim_results: "true",
                encoding: "linear16",
                sample_rate: "16000",
            });

            const dgUrl = `wss://api.deepgram.com/v1/listen?${params.toString()}`;

            // 4. Connect via native browser WebSocket with auth token
            const socket = new WebSocket(dgUrl, ["token", key]);
            socketRef.current = socket;

            socket.onopen = () => {
                console.log("Deepgram WebSocket connection open");
                onStatusChange?.("Connected");

                // 5. Start capturing audio with the Web Audio API for linear16 encoding
                const audioContext = new AudioContext({ sampleRate: 16000 });
                const source = audioContext.createMediaStreamSource(stream);
                const processor = audioContext.createScriptProcessor(4096, 1, 1);

                source.connect(processor);
                processor.connect(audioContext.destination);

                processor.onaudioprocess = (event) => {
                    if (socket.readyState === WebSocket.OPEN) {
                        const inputData = event.inputBuffer.getChannelData(0);
                        // Convert float32 to int16
                        const int16Data = new Int16Array(inputData.length);
                        for (let i = 0; i < inputData.length; i++) {
                            const s = Math.max(-1, Math.min(1, inputData[i]));
                            int16Data[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
                        }
                        socket.send(int16Data.buffer);
                    }
                };

                // Store refs for cleanup
                mediaRecorderRef.current = {
                    stream,
                    stop: () => {
                        processor.disconnect();
                        source.disconnect();
                        audioContext.close();
                    },
                    state: "recording",
                } as unknown as MediaRecorder;

                setIsRecording(true);
                startTimer();
            };

            socket.onmessage = (message) => {
                try {
                    const data = JSON.parse(message.data);
                    const transcript = data?.channel?.alternatives?.[0]?.transcript;
                    if (transcript && data.is_final) {
                        onTranscriptUpdate(transcript + " ");
                    }
                } catch (e) {
                    console.error("Error parsing Deepgram message:", e);
                }
            };

            socket.onerror = (event) => {
                console.error("Deepgram WebSocket error:", event);
                setError("Transcription connection error. Check your API key.");
                stopRecording();
            };

            socket.onclose = (event) => {
                console.log("Deepgram WebSocket closed:", event.code, event.reason);
                onStatusChange?.("Disconnected");
                if (event.code !== 1000 && event.code !== 1005) {
                    // Abnormal close
                    setError(`Connection closed unexpectedly (code: ${event.code})`);
                }
            };

        } catch (err: unknown) {
            console.error(err);
            const message = err instanceof Error ? err.message : "Failed to start recording";
            setError(message);
        }
    };

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    return (
        <div className="bg-card border border-border rounded-xl p-4 flex flex-col items-center gap-4 relative overflow-hidden">
            <div className="flex items-center justify-between w-full">
                <h3 className="font-semibold text-white">Audio</h3>
                {isRecording && <span className="text-xs text-red-500 animate-pulse flex items-center gap-1">● Recording</span>}
            </div>

            <button
                onClick={isRecording ? stopRecording : startRecording}
                className={cn(
                    "w-16 h-16 rounded-full flex items-center justify-center transition-all shadow-lg z-10",
                    isRecording
                        ? "bg-red-500/20 text-red-500 hover:bg-red-500/30 ring-2 ring-red-500/50"
                        : "bg-primary text-black hover:scale-105 hover:bg-primary/90"
                )}
            >
                {isRecording ? <Square size={24} fill="currentColor" /> : <Mic size={28} />}
            </button>

            <div className="text-center z-10">
                <p className="text-2xl font-mono text-white tracking-widest">
                    {formatTime(duration)}
                </p>
                <p className="text-xs text-muted-foreground mt-1">Deepgram Nova-2 Ready</p>
            </div>

            {error && (
                <div className="absolute inset-0 bg-background/80 flex items-center justify-center z-20 backdrop-blur-sm p-4 text-center">
                    <div className="text-destructive flex flex-col items-center gap-2">
                        <AlertCircle size={24} />
                        <p className="text-sm font-medium">{error}</p>
                        <button
                            onClick={() => setError(null)}
                            className="mt-2 text-xs underline"
                        >
                            Dismiss
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
