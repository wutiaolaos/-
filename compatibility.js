// Parse on older engines even when the immersive bundle cannot run.
(function () {
  var sent = false;
  function gallery() {
    if (sent) return;
    sent = true;
    var anchor = location.hash;
    if (anchor === '#void') anchor = '#home';
    if (anchor === '#manifesto' || anchor === '#selection') anchor = '#collection';
    location.replace('lite/' + anchor);
  }
  if (!window.CSS || !CSS.supports || !CSS.supports('aspect-ratio','1 / 1') ||
      !CSS.supports('position','sticky') || !CSS.supports('inset','0px') ||
      !window.matchMedia || !window.requestAnimationFrame || !document.createElement('dialog').showModal) {
    gallery();
    return;
  }
  var probe = new Image();
  probe.onerror = gallery;
  probe.src = 'images/form.webp';
  document.addEventListener('DOMContentLoaded', function () {
    if (!document.querySelector('#index-grid .plate') || !document.querySelector('#works img')) gallery();
  });
}());
