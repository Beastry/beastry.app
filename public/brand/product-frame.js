/* When the works rail is a horizontal scroller, keep the current product in view. */
(function () {
  var nav = document.querySelector(".beastry-rail nav");
  var current = nav && nav.querySelector("[aria-current]");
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

/* The menu in the top bar closes on Escape and on a press outside it, or on one of its links. */
(function () {
  var menu = document.querySelector(".beastry-bar-menu");
  if (!menu) return;

  document.addEventListener("click", function (event) {
    if (menu.open && !event.target.closest(".beastry-bar-menu summary")) menu.open = false;
  });
  document.addEventListener("keydown", function (event) {
    if (event.key !== "Escape" || !menu.open) return;
    menu.open = false;
    menu.querySelector("summary").focus();
  });
})();
