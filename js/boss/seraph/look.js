// Only her, up close. The password first (js/lock.js), then the page.
await (await import('../../lock.js')).door();
await import('./lookPage.js');
