const CACHE_NAME = 'climateguard-v1';
const RUNTIME_CACHE = 'climateguard-runtime-v1';
const API_CACHE = 'climateguard-api-v1';
const IMAGE_CACHE = 'climateguard-images-v1';

const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/globals.css',
  '/favicon.ico',
];

const CACHE_STRATEGIES = {
  CACHE_FIRST: 'cache-first',
  NETWORK_FIRST: 'network-first',
  STALE_WHILE_REVALIDATE: 'stale-while-revalidate',
};

// Install event
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(STATIC_ASSETS).catch((err) => {
        console.error('Cache addAll error:', err);
      });
    })
  );
  self.skipWaiting();
});

// Activate event
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME &&
              cacheName !== RUNTIME_CACHE &&
              cacheName !== API_CACHE &&
              cacheName !== IMAGE_CACHE) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// Fetch event with advanced caching strategies
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip non-GET requests
  if (request.method !== 'GET') {
    return;
  }

  // Skip chrome extensions and external requests
  if (url.origin !== location.origin) {
    return;
  }

  // API requests - Network First with API cache
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(networkFirstStrategy(request, API_CACHE));
    return;
  }

  // Images - Cache First
  if (request.destination === 'image') {
    event.respondWith(cacheFirstStrategy(request, IMAGE_CACHE));
    return;
  }

  // Service worker and manifest - Network only
  if (url.pathname === '/sw.js' || url.pathname === '/manifest.json') {
    event.respondWith(fetch(request));
    return;
  }

  // HTML pages - Stale while revalidate
  if (request.destination === 'document' || request.destination === '') {
    event.respondWith(staleWhileRevalidateStrategy(request, RUNTIME_CACHE));
    return;
  }

  // Default - Cache first
  event.respondWith(cacheFirstStrategy(request, RUNTIME_CACHE));
});

// Cache First Strategy
async function cacheFirstStrategy(request, cacheName) {
  try {
    const cached = await caches.match(request);
    if (cached) {
      return cached;
    }

    const response = await fetch(request);
    if (response.ok) {
      const cache = await caches.open(cacheName);
      cache.put(request, response.clone());
    }
    return response;
  } catch (error) {
    const cached = await caches.match(request);
    if (cached) {
      return cached;
    }
    throw error;
  }
}

// Network First Strategy
async function networkFirstStrategy(request, cacheName) {
  try {
    const response = await Promise.race([
      fetch(request),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Network timeout')), 5000)
      ),
    ]);

    if (response.ok) {
      const cache = await caches.open(cacheName);
      cache.put(request, response.clone());
    }
    return response;
  } catch (error) {
    const cached = await caches.match(request);
    if (cached) {
      return cached;
    }

    return new Response(
      JSON.stringify({
        error: 'Offline',
        message: 'You are offline. Please check your connection.',
      }),
      {
        status: 503,
        statusText: 'Service Unavailable',
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }
}

// Stale While Revalidate Strategy
async function staleWhileRevalidateStrategy(request, cacheName) {
  const cached = await caches.match(request);

  const fetchPromise = fetch(request).then((response) => {
    if (response.ok) {
      const cache = caches.open(cacheName);
      cache.then((c) => c.put(request, response.clone()));
    }
    return response;
  });

  return cached || fetchPromise;
}

// Push notification event
self.addEventListener('push', (event) => {
  if (!event.data) {
    return;
  }

  const data = event.data.json();
  const options = {
    body: data.body || 'ClimateGuard Alert',
    icon: '/icons/icon-192.png',
    badge: '/icons/icon-192.png',
    tag: data.tag || 'climateguard-notification',
    requireInteraction: data.severity === 'critical',
    data: {
      url: data.url || '/',
      alertId: data.alertId,
      locationId: data.locationId,
    },
    vibrate: [200, 100, 200],
    actions: [
      {
        action: 'open',
        title: 'View',
        icon: '/icons/open-icon.png',
      },
      {
        action: 'close',
        title: 'Close',
        icon: '/icons/close-icon.png',
      },
    ],
  };

  event.waitUntil(
    self.registration.showNotification(data.title || 'ClimateGuard', options)
  );
});

// Notification click event
self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  if (event.action === 'close') {
    return;
  }

  const urlToOpen = event.notification.data.url || '/';

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      // Check if window already open
      for (let i = 0; i < clientList.length; i++) {
        const client = clientList[i];
        if (client.url === urlToOpen && 'focus' in client) {
          return client.focus();
        }
      }
      // Open new window
      if (clients.openWindow) {
        return clients.openWindow(urlToOpen);
      }
    })
  );
});

// Background sync for offline actions
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-alerts') {
    event.waitUntil(syncAlerts());
  } else if (event.tag === 'sync-preferences') {
    event.waitUntil(syncPreferences());
  }
});

async function syncAlerts() {
  try {
    const db = await openIndexedDB();
    const pendingAlerts = await db.getAllFromIndex('PendingActions', 'type', 'alert');

    for (const action of pendingAlerts) {
      try {
        await fetch(`/api/alerts/${action.alertId}`, {
          method: action.method,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(action.data),
        });

        await db.delete('PendingActions', action.id);
      } catch (error) {
        console.error('Failed to sync alert:', error);
      }
    }
  } catch (error) {
    console.error('Background sync failed:', error);
    throw error;
  }
}

async function syncPreferences() {
  try {
    const response = await fetch('/api/users/preferences');
    if (response.ok) {
      const data = await response.json();
      const db = await openIndexedDB();
      await db.put('CacheEntry', { key: 'userPreferences', data, ttl: Date.now() + 3600000 });
    }
  } catch (error) {
    console.error('Failed to sync preferences:', error);
  }
}

// Periodic sync for location updates
self.addEventListener('periodicsync', (event) => {
  if (event.tag === 'update-locations') {
    event.waitUntil(updateLocationData());
  }
});

async function updateLocationData() {
  try {
    const response = await fetch('/api/locations?page=1&pageSize=10');
    if (response.ok) {
      const data = await response.json();
      const db = await openIndexedDB();
      for (const location of data.data) {
        await db.put('Locations', location);
      }
    }
  } catch (error) {
    console.error('Failed to update locations:', error);
  }
}

// Message event for client communication
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  } else if (event.data && event.data.type === 'CLEAR_CACHE') {
    caches.delete(event.data.cacheName);
  } else if (event.data && event.data.type === 'CACHE_URLS') {
    caches.open(CACHE_NAME).then((cache) => {
      cache.addAll(event.data.urls);
    });
  }
});

// Helper to open IndexedDB
function openIndexedDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('climateguard', 1);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
  });
}
