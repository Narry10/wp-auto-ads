// content.js
// Inject script into page context to override window.fetch
function injectFetchOverride() {
  const script = document.createElement('script');
  script.textContent = `
    (function() {
      if (window.__fetchLoggerInjected) return;
      window.__fetchLoggerInjected = true;

      const { fetch: origFetch } = window;
      window.fetch = async (...args) => {
        let url = typeof args[0] === 'string' ? args[0] : args[0]?.url || '';
        try {
          const response = await origFetch(...args);
          const contentType = response.headers.get('content-type') || '';
          
          if (contentType.includes('application/json')) {
            response.clone().json().then(body => {
              window.postMessage({
                type: 'FETCH_LOG',
                url: url,
                body: JSON.stringify(body, null, 2)
              }, '*');
            }).catch(err => {
              console.warn('Failed to parse JSON:', err);
            });
          }
          return response;
        } catch (error) {
          console.error('Fetch interception failed:', error);
          throw error;
        }
      };
      console.log('Fetch logger injected');
    })();
  `;
  document.head.appendChild(script);
  script.remove(); // Clean up
}

// Listen for fetch logs from the page context
window.addEventListener('message', (event) => {
  if (event.source !== window || event.data.type !== 'FETCH_LOG') return;
  logResponse(event.data.url, event.data.body);
});

// Append response to textarea
function logResponse(url, body) {
  let textarea = document.querySelector('.fetch-logger');
  if (!textarea) {
    textarea = document.createElement('textarea');
    textarea.classList.add('fetch-logger');
    textarea.style.display = 'none';
    document.body.appendChild(textarea);
  }
  textarea.value += `\n[URL]: ${url}\n[Body]: ${body}\n`;
}

// Run the injection
injectFetchOverride();