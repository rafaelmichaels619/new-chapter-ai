/* Theoria public links. Change these three values to retarget the buttons.
   Every link with data-theoria uses the matching value. The href in the
   HTML is the same address, so the link still works if JavaScript is off. */
window.THEORIA_LINKS = {
  circle: "https://www.skool.com/theoria-circle-3426",
  founding: "https://start.trytheoria.com/founding",
  start: "https://start.trytheoria.com"
};

(function () {
  var links = window.THEORIA_LINKS || {};
  var nodes = document.querySelectorAll("[data-theoria]");
  for (var i = 0; i < nodes.length; i++) {
    var key = nodes[i].getAttribute("data-theoria");
    if (links[key]) nodes[i].setAttribute("href", links[key]);
  }
})();
