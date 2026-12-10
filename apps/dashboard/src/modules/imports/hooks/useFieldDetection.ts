import { useEffect, useRef, useState } from 'react';
import {
  type Detection,
  type DetectionErrorCode,
  type DetectionMessage,
  formatOf,
} from '../detection/types';

export type DetectionState =
  | { status: 'idle' }
  | { status: 'reading'; file: File; share: number }
  | { status: 'ready'; file: File; detection: Detection }
  | { status: 'failed'; file: File; code: DetectionErrorCode; detail?: string };

export const useFieldDetection = () => {
  const [state, setState] = useState<DetectionState>({ status: 'idle' });
  const worker = useRef<Worker | null>(null);

  useEffect(() => () => worker.current?.terminate(), []);

  const stop = () => {
    worker.current?.terminate();
    worker.current = null;
  };

  const detect = (file: File) => {
    stop();
    const format = formatOf(file.name);
    if (!format) return;
    const next = new Worker(new URL('../workers/detectFields.worker.ts', import.meta.url), {
      type: 'module',
    });
    worker.current = next;
    setState({ status: 'reading', file, share: 0 });
    next.onmessage = ({ data }: MessageEvent<DetectionMessage>) => {
      if (data.type === 'progress') setState({ status: 'reading', file, share: data.share });
      if (data.type === 'done') {
        setState({ status: 'ready', file, detection: data.detection });
        stop();
      }
      if (data.type === 'failed') {
        setState({ status: 'failed', file, code: data.code, detail: data.detail });
        stop();
      }
    };
    next.onerror = () => {
      setState({ status: 'failed', file, code: 'unreadable' });
      stop();
    };
    next.postMessage({ file, format });
  };

  const reset = () => {
    stop();
    setState({ status: 'idle' });
  };

  return { state, detect, reset };
};
