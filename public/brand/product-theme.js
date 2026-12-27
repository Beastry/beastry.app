/* A visitor who chose light or dark on the main site gets the same on product pages.
   Those pages only know the system setting (prefers-color-scheme), so the choice is applied by
   switching those rules on or off. Loads in <head>, after the styles, before anything is drawn. */
(function () {
  var theme = null;
  try {
    theme = localStorage.getItem("theme");
  } catch (error) {
    /* private mode */
  }
  if (theme !== "light" && theme !== "dark") return;

  var root = document.documentElement;
  root.dataset.theme = theme;
  root.style.colorScheme = theme;

  /* "(prefers-color-scheme: dark)" becomes a condition that always or never holds. Others stay. */
  function decide(text) {
    return text.replace(/\(\s*prefers-color-scheme\s*:\s*(light|dark)\s*\)/g, function (match, wanted) {
      return wanted === theme ? "(min-width: 0px)" : "(max-width: 0px)";
    });
  }

  function rules(list) {
    for (var i = 0; i < list.length; i++) {
      var rule = list[i];
      if (rule.media && /prefers-color-scheme/.test(rule.media.mediaText)) rule.media.mediaText = decide(rule.media.mediaText);
      if (rule.cssRules && rule.cssRules.length) rules(rule.cssRules);
    }
  }

  for (var i = 0; i < document.styleSheets.length; i++) {
    try {
      rules(document.styleSheets[i].cssRules);
    } catch (error) {
      /* a stylesheet from another site */
    }
  }

  function pictures(scope) {
    var nodes = scope.querySelectorAll("source[media*='prefers-color-scheme'], meta[media*='prefers-color-scheme'], link[media*='prefers-color-scheme']");
    for (var i = 0; i < nodes.length; i++) nodes[i].media = decide(nodes[i].media);
  }

  pictures(document);
  /* Pictures are switched as the page arrives, so the other one is not downloaded first. */
  var watch = new MutationObserver(function () {
    pictures(document);
  });
  watch.observe(root, { childList: true, subtree: true });
  document.addEventListener("DOMContentLoaded", function () {
    watch.disconnect();
    pictures(document);
  });
})();
