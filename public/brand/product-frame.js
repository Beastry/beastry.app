/* When the works rail is a horizontal scroller, keep the current product in view. */
(function () {
  var nav = document.querySelector(".beastry-rail nav");
  var current = nav && nav.querySelector("[aria-current='page']");
  if (!nav || !current) return;

  function reveal() {
    if (nav.scrollWidth <= nav.clientWidth + 1) return;
    var navBox = nav.getBoundingClientRect();
    var item = current.getBoundingClientRect();
    if (item.left < navBox.left + 2) nav.scrollLeft += item.left - navBox.left - 8;
    else if (item.right > navBox.right - 2) nav.scrollLeft += item.right - navBox.right + 8;
  }

  reveal();
  window.addEventListener("resize", reveal);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(reveal);
})();
