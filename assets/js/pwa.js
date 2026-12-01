/* pwa.js — registers the service worker so the site can be installed and opened offline. */
(function () {
  "use strict";
  if (!("serviceWorker" in navigator) || !/^https?:$/.test(location.protocol))
    return;
  var url = new URL("../../sw.js", document.currentScript.src);
  addEventListener("load", function () {
    navigator.serviceWorker.register(url).catch(function (err) {
      console.warn("[pwa] service worker not registered:", err.message);
    });
  });
})();
