"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import {
    Image as ImageIcon,
    Camera,
    Upload,
    X,
    ZoomIn,
    Trash2,
} from "lucide-react";

export interface LesionImage {
    id: string;
    src: string; // base64 data URL
    file: File;
    bodySite?: string;
    timestamp: Date;
}

interface LesionImagePanelProps {
    onImagesChange?: (images: LesionImage[]) => void;
}

export function LesionImagePanel({ onImagesChange }: LesionImagePanelProps) {
    const [images, setImages] = useState<LesionImage[]>([]);
    const [isCameraOpen, setIsCameraOpen] = useState(false);
    const [previewImage, setPreviewImage] = useState<LesionImage | null>(null);
    const [error, setError] = useState<string | null>(null);

    const fileInputRef = useRef<HTMLInputElement>(null);
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const streamRef = useRef<MediaStream | null>(null);
    useEffect(() => {
        onImagesChange?.(images);
    }, [images, onImagesChange]);

    const addImage = useCallback(
        (newImage: LesionImage) => {
            setImages((prev) => [...prev, newImage]);
        },
        []
    );

    const removeImage = useCallback(
        (id: string) => {
            setImages(prev => prev.filter(image => image.id !== id));
            if (previewImage?.id === id) {
                setPreviewImage(null);
            }
        },
        [previewImage]
    );

    // ── File Upload ──────────────────────────────────────────────────────
    const handleUploadClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (!files || files.length === 0) return;

        Array.from(files).forEach((file) => {
            if (!file.type.startsWith("image/")) {
                setError("Please select image files only.");
                return;
            }

            const reader = new FileReader();
            reader.onload = (ev) => {
                const dataUrl = ev.target?.result as string;
                addImage({
                    id: crypto.randomUUID(),
                    src: dataUrl,
                    file,
                    timestamp: new Date(),
                });
            };
            reader.readAsDataURL(file);
        });

        // Reset so the same file can be re-selected
        e.target.value = "";
    };

    // ── Camera Capture ───────────────────────────────────────────────────
    const openCamera = async () => {
        setError(null);
        try {
            const mediaStream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: "environment", width: { ideal: 1920 }, height: { ideal: 1080 } },
            });
            streamRef.current = mediaStream;
            setIsCameraOpen(true);

            // Wait for DOM to render the video element
            setTimeout(() => {
                if (videoRef.current) {
                    videoRef.current.srcObject = mediaStream;
                    videoRef.current.play();
                }
            }, 100);
        } catch (err) {
            console.error("Camera access error:", err);
            setError("Could not access camera. Please check permissions.");
        }
    };

    const capturePhoto = () => {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        if (!video || !canvas) return;

        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        ctx.drawImage(video, 0, 0);

        canvas.toBlob(
            (blob) => {
                if (!blob) return;

                const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
                const file = new File([blob], `lesion-capture-${Date.now()}.jpg`, {
                    type: "image/jpeg",
                });

                addImage({
                    id: crypto.randomUUID(),
                    src: dataUrl,
                    file,
                    timestamp: new Date(),
                });

                closeCamera();
            },
            "image/jpeg",
            0.9
        );
    };

    const closeCamera = () => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach((track) => track.stop());
            streamRef.current = null;
        }
        setIsCameraOpen(false);
    };

    return (
        <div className="bg-card border border-border rounded-xl p-4 flex flex-col gap-3 relative">
            <h3 className="font-semibold text-white text-sm flex items-center gap-2">
                <ImageIcon size={16} className="text-primary" />
                Lesion Images
                {images.length > 0 && (
                    <span className="ml-auto text-xs text-muted-foreground font-normal">
                        {images.length} image{images.length !== 1 && "s"}
                    </span>
                )}
            </h3>

            {/* Error Banner */}
            {error && (
                <div className="bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2 text-xs text-red-400 flex items-center justify-between">
                    <span>{error}</span>
                    <button onClick={() => setError(null)}>
                        <X size={12} />
                    </button>
                </div>
            )}

            {/* Camera View */}
            {isCameraOpen && (
                <div className="relative rounded-lg overflow-hidden border border-border bg-black">
                    <video
                        ref={videoRef}
                        autoPlay
                        playsInline
                        muted
                        className="w-full aspect-[4/3] object-cover"
                    />
                    <canvas ref={canvasRef} className="hidden" />
                    <div className="absolute bottom-0 inset-x-0 p-3 bg-gradient-to-t from-black/80 to-transparent flex items-center justify-center gap-3">
                        <button
                            onClick={closeCamera}
                            className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-white hover:bg-white/30 transition-colors"
                        >
                            <X size={18} />
                        </button>
                        <button
                            onClick={capturePhoto}
                            className="w-14 h-14 rounded-full bg-white flex items-center justify-center text-black hover:scale-105 transition-transform ring-4 ring-white/30"
                        >
                            <Camera size={24} />
                        </button>
                        <div className="w-10" /> {/* spacer */}
                    </div>
                </div>
            )}

            {/* Action Buttons */}
            {!isCameraOpen && (
                <div className="grid grid-cols-2 gap-2">
                    <button
                        onClick={openCamera}
                        className="aspect-square border border-dashed border-border rounded-lg flex flex-col items-center justify-center gap-1 text-muted-foreground hover:bg-muted/50 hover:text-primary hover:border-primary/50 transition-all"
                    >
                        <Camera size={20} />
                        <span className="text-[10px]">Capture</span>
                    </button>
                    <button
                        onClick={handleUploadClick}
                        className="aspect-square border border-dashed border-border rounded-lg flex flex-col items-center justify-center gap-1 text-muted-foreground hover:bg-muted/50 hover:text-primary hover:border-primary/50 transition-all"
                    >
                        <Upload size={20} />
                        <span className="text-[10px]">Upload</span>
                    </button>
                </div>
            )}

            {/* Hidden file input */}
            <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={handleFileChange}
            />

            {/* Image Thumbnails Grid */}
            {images.length > 0 && (
                <div className="grid grid-cols-3 gap-2">
                    {images.map((img) => (
                        <div
                            key={img.id}
                            className="relative group rounded-lg overflow-hidden border border-border aspect-square cursor-pointer"
                            onClick={() => setPreviewImage(img)}
                        >
                            <img
                                src={img.src}
                                alt="Lesion capture"
                                className="w-full h-full object-cover"
                            />
                            {/* Hover overlay */}
                            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                                <button
                                    aria-label="Preview attached image"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setPreviewImage(img);
                                    }}
                                    className="p-1.5 rounded-full bg-white/20 text-white hover:bg-white/30 transition-colors"
                                >
                                    <ZoomIn size={14} />
                                </button>
                                <button
                                    aria-label="Remove attached image"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        removeImage(img.id);
                                    }}
                                    className="p-1.5 rounded-full bg-red-500/30 text-red-300 hover:bg-red-500/50 transition-colors"
                                >
                                    <Trash2 size={14} />
                                </button>
                            </div>
                            {/* Timestamp */}
                            <div className="absolute bottom-0 inset-x-0 px-1 py-0.5 bg-black/50 text-[8px] text-white/70 text-center truncate">
                                {img.timestamp.toLocaleTimeString()}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Empty state */}
            {images.length === 0 && !isCameraOpen && (
                <div className="text-xs text-center text-muted-foreground mt-1">
                    No images captured yet
                </div>
            )}

            {/* Full-screen Preview Modal */}
            {previewImage && (
                <ImagePreviewModal
                    image={previewImage}
                    onClose={() => setPreviewImage(null)}
                    onRemove={(id) => {
                        removeImage(id);
                        setPreviewImage(null);
                    }}
                />
            )}
        </div>
    );
}

function ImagePreviewModal({ image, onClose, onRemove }: {
    image: LesionImage,
    onClose: () => void,
    onRemove: (id: string) => void,
}) {
    return (
        <div
            className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
            onClick={onClose}
        >
            <div
                className="relative w-full max-w-5xl h-full max-h-[90vh] flex flex-col md:flex-row bg-card border border-border/50 rounded-3xl overflow-hidden animate-in zoom-in-95 duration-200 shadow-2xl"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Image View */}
                <div className="flex-1 bg-black/40 flex items-center justify-center relative min-h-[300px]">
                    <img
                        src={image.src}
                        alt="Lesion preview"
                        className="max-w-full max-h-full object-contain p-4"
                    />
                    <div className="absolute top-4 right-4 flex gap-2">
                        <button
                            onClick={() => onRemove(image.id)}
                            className="p-2.5 rounded-xl bg-red-500/20 text-red-500 border border-red-500/20 hover:bg-red-500 hover:text-white transition-all backdrop-blur-md"
                        >
                            <Trash2 size={20} />
                        </button>
                        <button
                            onClick={onClose}
                            className="p-2.5 rounded-xl bg-white/10 text-white border border-white/10 hover:bg-white/20 transition-all backdrop-blur-md"
                        >
                            <X size={20} />
                        </button>
                    </div>
                </div>

                <div className="p-5 border-t md:border-t-0 md:border-l border-border/50 bg-card/50 md:w-[250px]">
                    <p className="text-sm text-muted-foreground">Image analysis is unavailable.</p>
                </div>
            </div>
        </div>
    );
}
