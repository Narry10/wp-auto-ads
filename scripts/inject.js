
function inject_scripts(urls) {
  for (let url of urls) {
    url = chrome.runtime.getURL(url);
    console.log(url);
    let tag = document.createElement('script');
    tag.classList.add('injected')
    tag.src = url;
    document.head.append(tag);
  }

}


inject_scripts(['injected/watch_fetch.js']);