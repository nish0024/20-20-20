// Notification & Tab Title Flasher Helper

let titleInterval = null;
let originalTitle = '20/20/20 • Eye Health & Screen Break Enforcer';

export async function requestNotificationPermission() {
  if (!('Notification' in window)) {
    return 'unsupported';
  }
  if (Notification.permission === 'granted') {
    return 'granted';
  }
  if (Notification.permission !== 'denied') {
    return await Notification.requestPermission();
  }
  return Notification.permission;
}

export function showBreakNotification() {
  if (!('Notification' in window)) return;

  if (Notification.permission === 'granted') {
    try {
      const notification = new Notification('👀 20/20/20 Eye Break Time!', {
        body: 'Look at an object 20 feet away for 20 seconds to relax your eye muscles and protect your retina.',
        icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y=".9em" font-size="90">🌲</text></svg>',
        requireInteraction: true,
        tag: 'eye-break-alert',
      });

      notification.onclick = () => {
        window.focus();
        notification.close();
      };
    } catch (e) {
      console.warn('Notification error:', e);
    }
  }
}

export function startTabTitleFlash(customMessage = '👀 LOOK AWAY! (20s Break)') {
  stopTabTitleFlash();
  originalTitle = document.title;
  let toggle = false;

  titleInterval = setInterval(() => {
    document.title = toggle ? customMessage : '🌿 REST YOUR EYES • 20/20/20';
    toggle = !toggle;
  }, 1000);
}

export function stopTabTitleFlash() {
  if (titleInterval) {
    clearInterval(titleInterval);
    titleInterval = null;
    document.title = '20/20/20 • Eye Health Enforcer';
  }
}
