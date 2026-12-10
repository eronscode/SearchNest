import { detectFile } from '../detection/detectFile';
import { DetectionError, type DetectionMessage, type DetectionRequest } from '../detection/types';

const PROGRESS_EVERY_MS = 100;

const scope = self as unknown as {
  onmessage: ((event: MessageEvent<DetectionRequest>) => void) | null;
  postMessage: (message: DetectionMessage) => void;
};

scope.onmessage = async ({ data }) => {
  let lastProgress = 0;
  try {
    const detection = await detectFile(data.file, data.format, (share) => {
      if (Date.now() - lastProgress < PROGRESS_EVERY_MS) return;
      lastProgress = Date.now();
      scope.postMessage({ type: 'progress', share });
    });
    scope.postMessage({ type: 'done', detection });
  } catch (error) {
    if (error instanceof DetectionError) {
      scope.postMessage({ type: 'failed', code: error.code, detail: error.detail });
    } else {
      scope.postMessage({ type: 'failed', code: 'unreadable', detail: String(error) });
    }
  }
};
