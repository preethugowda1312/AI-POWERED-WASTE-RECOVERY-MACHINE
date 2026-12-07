import { useCallback, useEffect, useRef, useState } from 'react';
import type { CameraStatus } from '../types/waste';

export interface CameraDeviceInfo {
  deviceId: string;
  label: string;
}

export interface UseCameraResult {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  status: CameraStatus;
  errorMessage: string | null;
  devices: CameraDeviceInfo[];
  selectedDeviceId: string;
  isSupported: boolean;
  startCamera: (overrideDeviceId?: string) => Promise<boolean>;
  stopCamera: () => void;
  switchCamera: (deviceId: string) => Promise<void>;
  refreshDevices: () => Promise<CameraDeviceInfo[]>;
}

export function useCamera(): UseCameraResult {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [status, setStatus] = useState<CameraStatus>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [devices, setDevices] = useState<CameraDeviceInfo[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>('');

  const isSupported =
    typeof navigator !== 'undefined' &&
    Boolean(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);

  const refreshDevices = useCallback(async (): Promise<CameraDeviceInfo[]> => {
    if (!navigator.mediaDevices?.enumerateDevices) return [];
    try {
      const all = await navigator.mediaDevices.enumerateDevices();
      const videoInputs = all
        .filter((d) => d.kind === 'videoinput')
        .map((d, index) => ({
          deviceId: d.deviceId,
          label: d.label || `Camera ${index + 1}`,
        }));
      setDevices(videoInputs);
      return videoInputs;
    } catch {
      return [];
    }
  }, []);

  const stopTracks = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  const stopCamera = useCallback(() => {
    stopTracks();
    setStatus('idle');
    setErrorMessage(null);
  }, [stopTracks]);

  const startCamera = useCallback(
    async (overrideDeviceId?: string): Promise<boolean> => {
      if (!isSupported) {
        setStatus('unavailable');
        setErrorMessage(
          'MediaDevices camera API is unavailable. Ensure you are running on localhost or HTTPS in a modern browser.'
        );
        return false;
      }

      stopTracks();
      setStatus('requesting');
      setErrorMessage(null);

      const targetDeviceId = overrideDeviceId ?? selectedDeviceId;

      try {
        const videoConstraints: MediaTrackConstraints = targetDeviceId
          ? {
              deviceId: { exact: targetDeviceId },
              width: { ideal: 1280 },
              height: { ideal: 720 },
            }
          : {
              facingMode: { ideal: 'environment' },
              width: { ideal: 1280 },
              height: { ideal: 720 },
            };

        const stream = await navigator.mediaDevices.getUserMedia({
          video: videoConstraints,
          audio: false,
        });

        streamRef.current = stream;

        const videoEl = videoRef.current;
        if (videoEl) {
          videoEl.srcObject = stream;
          await videoEl.play();
        }

        const activeTrack = stream.getVideoTracks()[0];
        const activeSettings = activeTrack?.getSettings();
        if (activeSettings?.deviceId) {
          setSelectedDeviceId(activeSettings.deviceId);
        }

        await refreshDevices();
        setStatus('active');
        return true;
      } catch (err) {
        stopTracks();
        const domErr = err as DOMException;
        if (
          domErr?.name === 'NotAllowedError' ||
          domErr?.name === 'PermissionDeniedError'
        ) {
          setStatus('denied');
          setErrorMessage(
            'Camera permission was denied. Please allow camera access in your browser site settings and retry, or upload a waste image instead.'
          );
        } else if (
          domErr?.name === 'NotFoundError' ||
          domErr?.name === 'DevicesNotFoundError' ||
          domErr?.name === 'OverconstrainedError'
        ) {
          setStatus('unavailable');
          setErrorMessage(
            'No accessible camera device was detected on this machine. Connect a webcam or use Image Upload / Demo Samples.'
          );
        } else if (domErr?.name === 'NotReadableError' || domErr?.name === 'AbortError') {
          setStatus('error');
          setErrorMessage(
            'Camera is currently busy or locked by another application (such as Zoom, Teams, or OBS). Close the other app and try again.'
          );
        } else {
          setStatus('error');
          setErrorMessage(
            domErr?.message || 'Unable to start the camera stream. Check hardware connection.'
          );
        }
        return false;
      }
    },
    [isSupported, refreshDevices, selectedDeviceId, stopTracks]
  );

  const switchCamera = useCallback(
    async (deviceId: string) => {
      setSelectedDeviceId(deviceId);
      if (status === 'active') {
        await startCamera(deviceId);
      }
    },
    [startCamera, status]
  );

  useEffect(() => {
    refreshDevices();
    const handleDeviceChange = () => {
      refreshDevices();
    };
    navigator.mediaDevices?.addEventListener?.('devicechange', handleDeviceChange);
    return () => {
      navigator.mediaDevices?.removeEventListener?.('devicechange', handleDeviceChange);
      stopTracks();
    };
  }, [refreshDevices, stopTracks]);

  return {
    videoRef,
    status,
    errorMessage,
    devices,
    selectedDeviceId,
    isSupported,
    startCamera,
    stopCamera,
    switchCamera,
    refreshDevices,
  };
}
