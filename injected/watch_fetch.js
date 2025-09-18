(function() {
  if (window.__fetchLoggerInjected) {
    //console.log('Fetch/XHR logger already injected, skipping');
    return;
  }
  window.__fetchLoggerInjected = true;

  //console.log('Injecting fetch and XHR logger');

  // Override fetch
  const { fetch: origFetch } = window;
  window.fetch = async (...args) => {
    const url = typeof args[0] === 'string' ? args[0] : args[0]?.url || 'Unknown URL';
    //console.log('Intercepted fetch:', url);

    try {
      const response = await origFetch(...args);
      const contentType = response.headers.get('content-type') || 'No Content-Type';
      //console.log('Fetch content-type:', contentType, 'for', url);

      response.clone().text().then(body => {
        //console.log('Sending fetch log for:', url, 'Body length:', body.length);
        
        logResponse(url, body);
      }).catch(err => {
        console.warn('Failed to parse fetch response for', url, ':', err);
      });
      return response;
    } catch (error) {
      console.error('Fetch interception failed for', url, ':', error);
      //throw error;
    }
  };

  // Override XMLHttpRequest
  const open = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function(method, url) {
    //console.log('Intercepted XHR:', url, 'Method:', method);
    this.addEventListener('load', () => {
      const contentType = this.getResponseHeader('content-type') || 'No Content-Type';
      //console.log('XHR content-type:', contentType, 'for', url);
      //console.log('Sending XHR log for:', url, 'Body length:', this.responseText.length);
      
      logResponse(url, this.responseText);
    });
    this.addEventListener('error', () => {
      console.error('XHR failed for', url);
    });
    return open.apply(this, arguments);
  };

  //console.log('Fetch and XHR logger injected');
})();


function logResponse(url, body) {
  if(url.includes('youtube.com/api/timedtext')){
    let obj = JSON.parse(body);
    console.log(obj)
    let transcript = obj.events
    .filter(elm => Array.isArray(elm.segs))
    .map(elm => {
      return {
        start: elm.tStartMs,
        duration: elm.dDurationMs,
        text: elm.segs.map(seg => seg.utf8).join(' ')
      };
    });
    
    console.log({transcript});

    let url = new URL(window.location.href);
    let yt_video_id = url.searchParams.get('v');
    localStorage.setItem(yt_video_id, JSON.stringify(transcript));
  }
}