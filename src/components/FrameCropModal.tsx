import { ChangeEvent, DragEvent, PointerEvent, useEffect, useMemo, useRef, useState } from 'react';
import { ImagePlus, RotateCw, Trash2, Upload, X, ZoomIn, ZoomOut } from 'lucide-react';
import { ShelfFrameConfig } from '../types';

interface FrameCropModalProps {
  open: boolean;
  frame: ShelfFrameConfig | null;
  currentPhoto?: string;
  onClose: () => void;
  onSave: (frameId: string, croppedDataUrl: string) => void;
  onRemove: (frameId: string) => void;
}

export function FrameCropModal({
  open,
  frame,
  currentPhoto,
  onClose,
  onSave,
  onRemove,
}: FrameCropModalProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const dragStartRef = useRef<{
    pointerX: number;
    pointerY: number;
    offsetX: number;
    offsetY: number;
  } | null>(null);

  const [sourceUrl, setSourceUrl] = useState<string>('');
  const [imgSize, setImgSize] = useState<{ w: number; h: number } | null>(null);
  const [zoom, setZoom] = useState<number>(1);
  const [rotation, setRotation] = useState<number>(0);
  const [offset, setOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [fileError, setFileError] = useState('');

  useEffect(() => {
    if (!open || !frame) return;
    setSourceUrl(currentPhoto || '');
    setImgSize(null);
    setZoom(1);
    setRotation(0);
    setOffset({ x: 0, y: 0 });
    setFileError('');
  }, [open, frame, currentPhoto]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  const cropBox = useMemo(() => {
    if (!frame) return { w: 180, h: 270, aspect: 2 / 3 };
    const aspect = frame.aspectWidth / frame.aspectHeight;
    const h = 264;
    const w = Math.max(120, Math.min(270, Math.round(h * aspect)));
    return { w, h, aspect };
  }, [frame]);

  const transformMetrics = useMemo(() => {
    if (!imgSize) {
      return { baseScale: 1, totalScale: 1, maxX: 0, maxY: 0, clampedX: 0, clampedY: 0 };
    }
    const swapped = rotation % 180 !== 0;
    const effW = swapped ? imgSize.h : imgSize.w;
    const effH = swapped ? imgSize.w : imgSize.h;
    const baseScale = Math.max(cropBox.w / effW, cropBox.h / effH);
    const totalScale = baseScale * zoom;
    const maxX = Math.max(0, (effW * totalScale - cropBox.w) / 2);
    const maxY = Math.max(0, (effH * totalScale - cropBox.h) / 2);
    const clampedX = Math.max(-maxX, Math.min(maxX, offset.x));
    const clampedY = Math.max(-maxY, Math.min(maxY, offset.y));
    return { baseScale, totalScale, maxX, maxY, clampedX, clampedY };
  }, [imgSize, cropBox.w, cropBox.h, rotation, zoom, offset]);

  if (!open || !frame) return null;

  const loadImageFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setFileError('Please choose an image file (JPG, PNG, or WebP).');
      return;
    }
    setFileError('');
    const reader = new FileReader();
    reader.onload = (ev) => {
      const result = typeof ev.target?.result === 'string' ? ev.target.result : '';
      if (result) {
        setSourceUrl(result);
        setImgSize(null);
        setZoom(1);
        setRotation(0);
        setOffset({ x: 0, y: 0 });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) loadImageFile(file);
    e.target.value = '';
  };

  const handleDropFile = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) loadImageFile(file);
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (!sourceUrl || !imgSize) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    dragStartRef.current = {
      pointerX: e.clientX,
      pointerY: e.clientY,
      offsetX: transformMetrics.clampedX,
      offsetY: transformMetrics.clampedY,
    };
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.pointerX;
    const dy = e.clientY - dragStartRef.current.pointerY;
    const nextX = Math.max(
      -transformMetrics.maxX,
      Math.min(transformMetrics.maxX, dragStartRef.current.offsetX + dx)
    );
    const nextY = Math.max(
      -transformMetrics.maxY,
      Math.min(transformMetrics.maxY, dragStartRef.current.offsetY + dy)
    );
    setOffset({ x: nextX, y: nextY });
  };

  const handlePointerUp = () => {
    setDragging(false);
    dragStartRef.current = null;
  };

  const handleSaveCrop = () => {
    const img = imgRef.current;
    if (!img || !imgSize) return;

    const outW = 300;
    const outH = Math.round(outW / cropBox.aspect);
    const canvas = document.createElement('canvas');
    canvas.width = outW;
    canvas.height = outH;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const ratio = outW / cropBox.w;
    ctx.fillStyle = frame.matColor;
    ctx.fillRect(0, 0, outW, outH);

    ctx.save();
    ctx.translate(
      outW / 2 + transformMetrics.clampedX * ratio,
      outH / 2 + transformMetrics.clampedY * ratio
    );
    ctx.rotate((rotation * Math.PI) / 180);
    ctx.scale(transformMetrics.totalScale * ratio, transformMetrics.totalScale * ratio);
    ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
    ctx.restore();

    const dataUrl = canvas.toDataURL('image/jpeg', 0.88);
    onSave(frame.id, dataUrl);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="frame-crop-title"
        className="w-full max-w-[460px] bg-[var(--pan)] border border-[var(--brd)] rounded-2xl p-5 shadow-2xl"
      >
        <div className="flex items-center justify-between gap-3 mb-3">
          <div>
            <h2 id="frame-crop-title" className="font-display italic text-lg text-[var(--gldi)]">
              {frame.label}
            </h2>
            <p className="text-[11px] text-[var(--txtd)]">
              Upload from your photos or gallery and drag to crop to frame size
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close frame editor"
            className="p-1.5 rounded-lg text-[var(--txtd)] hover:text-[var(--crm)] hover:bg-[var(--card)] transition-colors cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />

        {/* Crop Stage Inside Realistic Mat & Frame Border */}
        <div
          className="flex flex-col items-center justify-center py-4 px-3 rounded-xl bg-[var(--bg)] border border-[var(--brdd)]"
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDropFile}
        >
          <div
            className="p-3 rounded-lg shadow-[0_12px_28px_rgba(0,0,0,0.55)] border border-black/45"
            style={{ backgroundColor: frame.frameColor }}
          >
            <div
              className="p-2.5 rounded-sm"
              style={{ backgroundColor: frame.matColor }}
            >
              <div
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                style={{
                  width: `${cropBox.w}px`,
                  height: `${cropBox.h}px`,
                  borderRadius: frame.shape === 'oval' ? '50%' : '2px',
                }}
                className={`relative overflow-hidden bg-black/25 border border-black/30 select-none ${
                  sourceUrl ? (dragging ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-pointer'
                }`}
                onClick={() => {
                  if (!sourceUrl) fileInputRef.current?.click();
                }}
              >
                {sourceUrl ? (
                  <>
                    <img
                      ref={imgRef}
                      src={sourceUrl}
                      alt="Crop preview"
                      draggable={false}
                      onLoad={(e) => {
                        const target = e.currentTarget;
                        setImgSize({ w: target.naturalWidth, h: target.naturalHeight });
                      }}
                      style={{
                        position: 'absolute',
                        left: '50%',
                        top: '50%',
                        width: imgSize ? `${imgSize.w}px` : 'auto',
                        height: imgSize ? `${imgSize.h}px` : 'auto',
                        maxWidth: 'none',
                        transformOrigin: 'center center',
                        transform: `translate(calc(-50% + ${transformMetrics.clampedX}px), calc(-50% + ${transformMetrics.clampedY}px)) rotate(${rotation}deg) scale(${transformMetrics.totalScale})`,
                      }}
                    />
                    {/* Subtle Rule-of-Thirds Crop Grid Overlay */}
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 pointer-events-none opacity-35"
                      style={{
                        backgroundImage:
                          'linear-gradient(to right, transparent 33%, rgba(255,255,255,0.45) 33%, rgba(255,255,255,0.45) 33.6%, transparent 33.6%, transparent 66%, rgba(255,255,255,0.45) 66%, rgba(255,255,255,0.45) 66.6%, transparent 66.6%), linear-gradient(to bottom, transparent 33%, rgba(255,255,255,0.45) 33%, rgba(255,255,255,0.45) 33.6%, transparent 33.6%, transparent 66%, rgba(255,255,255,0.45) 66%, rgba(255,255,255,0.45) 66.6%, transparent 66.6%)',
                      }}
                    />
                  </>
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-4 text-[var(--txtd)] hover:text-[var(--gldi)] transition-colors">
                    <ImagePlus size={26} className="mb-2 opacity-80" />
                    <span className="text-xs font-medium">Choose a photo</span>
                    <span className="text-[10px] opacity-75 mt-0.5">or drop an image here</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {fileError && <p className="text-[11px] text-[var(--red)] mt-2">{fileError}</p>}

          {/* Zoom & Rotate Controls */}
          {sourceUrl && (
            <div className="w-full mt-3.5 flex items-center gap-3 px-1">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(1, Number((z - 0.2).toFixed(2))))}
                aria-label="Zoom out"
                className="p-1.5 rounded-md border border-[var(--brd)] text-[var(--txt)] hover:border-[var(--gld)] cursor-pointer"
              >
                <ZoomOut size={13} />
              </button>
              <input
                type="range"
                aria-label="Zoom image"
                min={1}
                max={3}
                step={0.05}
                value={zoom}
                onChange={(e) => setZoom(parseFloat(e.target.value))}
                className="flex-1 accent-[var(--gld)] cursor-pointer"
              />
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(3, Number((z + 0.2).toFixed(2))))}
                aria-label="Zoom in"
                className="p-1.5 rounded-md border border-[var(--brd)] text-[var(--txt)] hover:border-[var(--gld)] cursor-pointer"
              >
                <ZoomIn size={13} />
              </button>
              <button
                type="button"
                onClick={() => {
                  setRotation((r) => (r + 90) % 360);
                  setOffset({ x: 0, y: 0 });
                }}
                title="Rotate 90 degrees"
                aria-label="Rotate image 90 degrees"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] rounded-md border border-[var(--brd)] text-[var(--txt)] hover:border-[var(--gld)] cursor-pointer"
              >
                <RotateCw size={12} />
                <span>Rotate</span>
              </button>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 mt-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-lg border border-[var(--gldd)] text-[var(--gldi)] hover:bg-[var(--gldd)] hover:text-[var(--bg)] transition-colors cursor-pointer"
            >
              <Upload size={13} />
              <span>{sourceUrl ? 'Change Photo' : 'Choose Photo'}</span>
            </button>
            {currentPhoto && (
              <button
                type="button"
                onClick={() => onRemove(frame.id)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs rounded-lg border border-[var(--red)]/60 text-[var(--red)] hover:bg-[var(--red)] hover:text-white transition-colors cursor-pointer"
                title="Remove custom photo and restore original frame art"
              >
                <Trash2 size={12} />
                <span>Reset</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 text-xs rounded-lg border border-[var(--brd)] text-[var(--txtd)] hover:text-[var(--txt)] transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={!sourceUrl || !imgSize}
              onClick={handleSaveCrop}
              className="px-4 py-1.5 text-xs rounded-lg bg-[var(--gnd)] border border-[var(--gn)] text-[var(--crm)] hover:bg-[var(--gn)] hover:text-white transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
            >
              Save to Frame
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
