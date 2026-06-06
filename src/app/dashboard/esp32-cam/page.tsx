"use client";

import { useEffect, useState, useRef } from 'react';
import { Panel } from '@/components/dashboard/panel';

type RecognitionResult = {
  result?: string;
  confidence?: number;
  detected_name?: string | null;
  student_id?: string | null;
  faces_detected?: number;
};

export default function Esp32CamPage() {
  const [cameraUrl, setCameraUrl] = useState('');
  const [previewUrl, setPreviewUrl] = useState('');
  const [snapshotUrl, setSnapshotUrl] = useState('');
  const [streamUrl, setStreamUrl] = useState('');
  const [cameraId, setCameraId] = useState('');
  const [status, setStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<RecognitionResult | null>(null);
  const [probing, setProbing] = useState(false);
  const [refreshTick, setRefreshTick] = useState(0);
  const [autoScanEnabled, setAutoScanEnabled] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const [previewUrlLocal, setPreviewUrlLocal] = useState<string | null>(null);
  const [previewBlob, setPreviewBlob] = useState<Blob | null>(null);
  const [streamRenderMode, setStreamRenderMode] = useState<'img' | 'iframe'>('img');

  const hasStream = Boolean(streamUrl.trim() || previewUrl.trim() || snapshotUrl.trim());
  const livePreviewUrl = streamUrl.trim() || previewUrl.trim() || cameraUrl.trim();
  const frameUrl = snapshotUrl.trim() || previewUrl.trim() || streamUrl.trim() || cameraUrl.trim();

  useEffect(() => {
    if (!snapshotUrl.trim() || previewUrl.trim() !== snapshotUrl.trim()) {
      return undefined;
    }

    const interval = window.setInterval(() => {
      setRefreshTick((current) => current + 1);
    }, 1500);

    return () => window.clearInterval(interval);
  }, [previewUrl, snapshotUrl]);

  useEffect(() => {
    if (!autoScanEnabled || !frameUrl.trim() || busy || result?.result === 'matched') {
      return undefined;
    }

    const interval = window.setInterval(() => {
      void runRecognition(frameUrl).catch((error) => {
        setStatus(error instanceof Error ? error.message : 'Recognition failed');
      });
    }, 4000);

    return () => window.clearInterval(interval);
  }, [autoScanEnabled, busy, frameUrl, result?.result]);

  function getPreviewSrc() {
    const url = livePreviewUrl;

    if (snapshotUrl.trim() && url === snapshotUrl.trim()) {
      const separator = url.includes('?') ? '&' : '?';
      return `${url}${separator}t=${refreshTick}`;
    }

    return url;
  }

  function getLiveStreamSrc() {
    if (!streamUrl.trim()) {
      return '';
    }

    return streamUrl.trim();
  }

  async function runRecognition(targetFrameUrl?: string) {
    const selectedFrameUrl = targetFrameUrl ?? frameUrl;

    const response = await fetch('/api/ai/recognize', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        base_url: cameraUrl.trim(),
        frame_url: selectedFrameUrl,
        camera_id: cameraId.trim() || undefined
      })
    });

    const json = await response.json().catch(() => null);

    if (!response.ok) {
      throw new Error(json?.error?.message ?? json?.error ?? 'Recognition failed');
    }

    setResult(json?.data ?? null);
    setStatus(
      json?.message
        ? json.message
        : json?.attendance?.message ?? (json?.data?.result === 'matched' ? 'Attendance marked.' : 'No match.')
    );

    if (json?.data?.result === 'matched') {
      setAutoScanEnabled(false);
    }
  }

  async function probeCamera() {
    if (!cameraUrl.trim()) {
      setStatus('Enter the ESP32-CAM base URL first.');
      return;
    }

    setProbing(true);
    setStatus(null);

    try {
      const res = await fetch('/api/cameras/probe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ base_url: cameraUrl.trim() })
      });

      const json = await res.json();

      if (!res.ok) {
        throw new Error(json?.message ?? json?.error ?? 'Camera probe failed');
      }

      const nextStreamUrl = json.streamUrl ?? '';
      const nextPreviewUrl = json.previewUrl ?? json.snapshotUrl ?? json.found ?? '';
      const nextSnapshotUrl = json.snapshotUrl ?? json.found ?? '';

      setPreviewUrl(nextPreviewUrl);
      setSnapshotUrl(nextSnapshotUrl);
      setStreamUrl(nextStreamUrl);
      setStreamRenderMode('img');
      setAutoScanEnabled(true);
      setStatus(
        nextStreamUrl
          ? `Live stream found: ${nextStreamUrl}`
          : json.snapshotUrl
          ? `Snapshot endpoint found: ${json.snapshotUrl}`
          : json.previewUrl
            ? `Live preview endpoint found: ${json.previewUrl}`
            : 'Camera probed.'
      );

      const firstAvailableFrame = nextSnapshotUrl || nextStreamUrl || nextPreviewUrl;
      if (firstAvailableFrame) {
        await runRecognition(firstAvailableFrame);
      }
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Probe failed');
    } finally {
      setProbing(false);
    }
  }

  async function handleCheck() {
    setStatus(null);

    if (!cameraUrl.trim()) {
      setStatus('Enter the ESP32-CAM base URL.');
      return;
    }

    try {
      setBusy(true);
      await runRecognition(frameUrl);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Recognition failed');
    } finally {
      setBusy(false);
    }
  }

  function resetCamera() {
    setCameraUrl('');
    setPreviewUrl('');
    setSnapshotUrl('');
    setStreamUrl('');
    setCameraId('');
    setResult(null);
    setStatus(null);
    setAutoScanEnabled(false);
    setStreamRenderMode('img');
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_0.85fr]">
      <Panel title="ESP32-Cam" eyebrow="OpenCV face check">
        <div className="grid gap-4">
          <p className="text-sm leading-6 text-slate-300">Paste the ESP32-CAM base URL, then probe the board. The page will try to find a still snapshot endpoint for OpenCV and a live preview endpoint for the camera feed.</p>

          <label className="grid gap-2 text-sm text-slate-300">
            <span>ESP32 Base URL</span>
            <input value={cameraUrl} onChange={(event) => setCameraUrl(event.target.value)} className="rounded-2xl border border-white/10 bg-slate-950/40 px-4 py-3 text-white outline-none placeholder:text-slate-500" placeholder="http://192.168.137.71/" />
          </label>

          <div className="flex items-center gap-3">
            <button type="button" onClick={probeCamera} disabled={probing || !cameraUrl.trim()} className="rounded-2xl bg-emerald-400 px-4 py-2 font-semibold text-slate-900 disabled:opacity-60">{probing ? 'Probing...' : 'Probe'}</button>
            <button type="button" onClick={handleCheck} disabled={busy} className="rounded-2xl bg-cyan-400 px-4 py-2 font-semibold text-slate-950 disabled:cursor-not-allowed disabled:opacity-70">{busy ? 'Checking...' : 'Capture and mark attendance'}</button>
            <button type="button" onClick={async () => {
              if (cameraActive) {
                // stop
                mediaStreamRef.current?.getTracks().forEach(t => t.stop());
                mediaStreamRef.current = null;
                setCameraActive(false);
                return;
              }

              try {
                const stream = await navigator.mediaDevices.getUserMedia({ video: true });
                mediaStreamRef.current = stream;
                if (videoRef.current) videoRef.current.srcObject = stream;
                setCameraActive(true);
              } catch (err) {
                setStatus(err instanceof Error ? err.message : 'Camera access denied');
              }
            }} className="rounded-2xl bg-violet-500 px-4 py-2 font-semibold text-white">{cameraActive ? 'Stop Camera' : 'Use Laptop Camera'}</button>
          </div>

          <label className="grid gap-2 text-sm text-slate-300">
            <span>Camera ID</span>
            <input value={cameraId} onChange={(event) => setCameraId(event.target.value)} className="rounded-2xl border border-white/10 bg-slate-950/40 px-4 py-3 text-white outline-none placeholder:text-slate-500" placeholder="optional" />
          </label>

          <div className="flex flex-wrap items-center gap-3">
            <button type="button" onClick={resetCamera} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 font-semibold text-white">Reset</button>
          </div>

          {status ? <div className="rounded-2xl border border-white/10 bg-slate-950/40 px-4 py-3 text-sm text-slate-200">{status}</div> : null}
        </div>
      </Panel>

      <Panel title="Live Stream" eyebrow="ESP32 feed">
        <div className="grid gap-4">
          <div className="overflow-hidden rounded-[24px] border border-white/10 bg-slate-950/35">
            {hasStream ? (
              streamUrl.trim() && streamRenderMode === 'iframe' ? (
                <iframe
                  title="ESP32 live stream"
                  src={getLiveStreamSrc()}
                  className="h-[320px] w-full bg-slate-950"
                  onLoad={() => {
                    setStatus(null);
                  }}
                />
              ) : (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={getPreviewSrc()}
                  alt="ESP32 live stream"
                  className="h-[320px] w-full object-cover bg-slate-950"
                  onError={() => {
                    if (streamUrl.trim() && streamUrl.trim() === previewUrl.trim()) {
                      setStreamRenderMode('iframe');
                      setPreviewUrl(snapshotUrl.trim() || cameraUrl.trim());
                      return;
                    }

                    if (streamUrl.trim()) {
                      setStreamRenderMode('iframe');
                      return;
                    }

                    setStatus('Preview failed. Probe the camera or check that the URL is reachable from this browser.');
                  }}
                />
              )
            ) : (
              <div className="grid h-[320px] place-items-center px-6 text-center text-sm leading-6 text-slate-400">
                Enter the ESP32 base URL to show the live camera feed here.
              </div>
            )}
          </div>

          <div className="rounded-[20px] border border-white/10 bg-slate-950/35 p-4 text-sm text-slate-300">
            Use a base URL like http://192.168.137.20/. The app prefers http://192.168.137.20:81/stream for live view and falls back to /capture when the browser cannot render the stream directly.
          </div>

          {cameraActive ? (
            <div className="mt-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <video ref={videoRef} autoPlay playsInline className="w-full h-[240px] object-cover rounded-lg bg-black" />
              <div className="flex gap-3 mt-3">
                <button type="button" onClick={async () => {
                  if (!videoRef.current) return;
                  const video = videoRef.current;
                  const canvas = document.createElement('canvas');
                  canvas.width = video.videoWidth || 320;
                  canvas.height = video.videoHeight || 240;
                  const ctx = canvas.getContext('2d');
                  if (!ctx) return;
                  ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
                  const blob = await new Promise<Blob | null>((res) => canvas.toBlob((b) => res(b), 'image/jpeg'));
                  if (!blob) {
                    setStatus('Failed to capture image');
                    return;
                  }

                  const form = new FormData();
                  form.append('image', blob, 'capture.jpg');
                  if (cameraId.trim()) form.append('camera_id', cameraId.trim());

                  try {
                    setBusy(true);
                    const res = await fetch('/api/ai/upload-frame', { method: 'POST', body: form });
                    const json = await res.json().catch(() => null);
                    if (!res.ok) {
                      setStatus(json?.error ?? 'Recognition failed');
                      return;
                    }

                    setResult(json?.data ?? null);
                    setStatus(json?.message ?? json?.attendance?.message ?? (json?.data?.result === 'matched' ? 'Attendance marked.' : 'No match.'));
                  } catch (err) {
                    setStatus(err instanceof Error ? err.message : 'Upload failed');
                  } finally {
                    setBusy(false);
                  }
                }} className="rounded-2xl bg-cyan-400 px-4 py-2 font-semibold text-slate-950">Capture & Recognize</button>
              </div>
            </div>
          ) : null}

          <div className="rounded-[20px] border border-white/10 bg-slate-950/35 p-4 text-sm text-slate-300">
            Snapshot URL: {snapshotUrl.trim() || 'not detected yet'}
          </div>

          <div className="rounded-[20px] border border-white/10 bg-slate-950/35 p-4 text-sm text-slate-300">
            Stream URL: {streamUrl.trim() || 'not detected yet'}
          </div>
        </div>
      </Panel>

      <Panel title="Result" eyebrow="Live match">
        <div className="grid gap-3 text-sm text-slate-300">
          <div className="rounded-[20px] border border-white/10 bg-slate-950/35 p-4">OpenCV detection is active.</div>
          <div className="rounded-[20px] border border-white/10 bg-slate-950/35 p-4">Match means attendance.</div>
          <div className="rounded-[20px] border border-white/10 bg-slate-950/35 p-4">No match means no attendance.</div>
          <div className="rounded-[20px] border border-white/10 bg-slate-950/35 p-4">Student: {result?.detected_name ?? '—'}</div>
          <div className="rounded-[20px] border border-white/10 bg-slate-950/35 p-4">Status: {result?.result ?? '—'}</div>
          <div className="rounded-[20px] border border-white/10 bg-slate-950/35 p-4">Confidence: {typeof result?.confidence === 'number' ? result.confidence.toFixed(2) : '—'}</div>
        </div>
      </Panel>
    </div>
  );
}
