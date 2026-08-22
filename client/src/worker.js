// Web Worker for 20/20/20 Eye Break App
// Runs in background thread to avoid browser throttling of inactive tabs

let timerId = null;
let remainingSeconds = 20 * 60;
let isRunning = false;

self.onmessage = function (e) {
  const { type, payload } = e.data;

  switch (type) {
    case 'START':
      if (payload && typeof payload.duration === 'number') {
        remainingSeconds = payload.duration;
      }
      isRunning = true;
      clearInterval(timerId);
      timerId = setInterval(() => {
        if (!isRunning) return;

        remainingSeconds -= 1;
        self.postMessage({
          type: 'TICK',
          remainingSeconds,
        });

        if (remainingSeconds <= 0) {
          clearInterval(timerId);
          isRunning = false;
          self.postMessage({
            type: 'FINISH',
          });
        }
      }, 1000);
      break;

    case 'PAUSE':
      isRunning = false;
      clearInterval(timerId);
      self.postMessage({ type: 'PAUSED', remainingSeconds });
      break;

    case 'RESUME':
      if (remainingSeconds > 0) {
        isRunning = true;
        clearInterval(timerId);
        timerId = setInterval(() => {
          if (!isRunning) return;

          remainingSeconds -= 1;
          self.postMessage({
            type: 'TICK',
            remainingSeconds,
          });

          if (remainingSeconds <= 0) {
            clearInterval(timerId);
            isRunning = false;
            self.postMessage({
              type: 'FINISH',
            });
          }
        }, 1000);
        self.postMessage({ type: 'RESUMED', remainingSeconds });
      }
      break;

    case 'RESET':
      isRunning = false;
      clearInterval(timerId);
      remainingSeconds = (payload && payload.duration) || 20 * 60;
      self.postMessage({
        type: 'RESET',
        remainingSeconds,
      });
      break;

    case 'SET_TIME':
      remainingSeconds = payload.seconds;
      self.postMessage({
        type: 'TICK',
        remainingSeconds,
      });
      break;

    default:
      break;
  }
};
