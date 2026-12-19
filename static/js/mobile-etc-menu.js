(function () {
  function closeOpenMenus() {
    var menus = document.querySelectorAll('.mobile-etc-menu[open]');

    for (var i = 0; i < menus.length; i++) {
      menus[i].open = false;
    }
  }

  function getPinnedGlassPad(navbar) {
    var navItems = navbar.querySelectorAll('#main-nav > li.mobile-only');
    var links = [];

    for (var i = 0; i < navItems.length; i++) {
      var item = navItems[i];
      var link = item.querySelector(':scope > a:not(.mobile-current-etc-page), :scope > .mobile-etc-menu > summary');
      if (!link) continue;

      var rect = link.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) continue;
      links.push(rect);
    }

    links.sort(function (a, b) { return a.left - b.left; });

    var gap = Infinity;
    for (var j = 1; j < links.length; j++) {
      var currentGap = links[j].left - links[j - 1].right;
      if (currentGap > 0.5 && currentGap < gap) gap = currentGap;
    }

    // Half of the spacing between the main menu words.
    return isFinite(gap) ? gap / 2 : 8;
  }

  function syncPinnedGlass() {
    var navbar = document.querySelector('.navbar');
    if (!navbar) return;

    var pinned = navbar.querySelector('.mobile-current-etc-page');
    if (!pinned) {
      navbar.classList.remove('has-unified-etc-glass');
      return;
    }

    var navRect = navbar.getBoundingClientRect();
    var pinRect = pinned.getBoundingClientRect();

    if (!navRect.width || !pinRect.width || !pinRect.height) {
      navbar.classList.remove('has-unified-etc-glass');
      return;
    }

    var pad = getPinnedGlassPad(navbar);
    var glassLeft = Math.max(0, pinRect.left - navRect.left - pad);

    navbar.style.setProperty('--etc-pin-left', glassLeft + 'px');
    navbar.style.setProperty('--etc-pin-top', (pinRect.top - navRect.top) + 'px');
    // The label's line box already leaves visual room below the glyphs;
    // add half the pad so the bottom gap matches the left pad visually.
    navbar.style.setProperty('--etc-glass-height', (pinRect.bottom - navRect.top + pad / 2) + 'px');
    navbar.classList.add('has-unified-etc-glass');
  }

  function initialize() {
    var menus = document.querySelectorAll('.mobile-etc-menu');
    var navbar = document.querySelector('.navbar');

    syncPinnedGlass();

    if (navbar) {
      window.addEventListener('resize', syncPinnedGlass, { passive: true });
      window.addEventListener('load', syncPinnedGlass);
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(syncPinnedGlass);
      }
      if (window.ResizeObserver) {
        var observer = new ResizeObserver(syncPinnedGlass);
        observer.observe(navbar);
        var pinned = navbar.querySelector('.mobile-current-etc-page');
        if (pinned) observer.observe(pinned);
      }
    }

    if (!menus.length) return;

    document.addEventListener('click', function (event) {
      for (var i = 0; i < menus.length; i++) {
        if (menus[i].open && !menus[i].contains(event.target)) {
          menus[i].open = false;
        }
      }
    });

    window.addEventListener('scroll', closeOpenMenus, { passive: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initialize);
  } else {
    initialize();
  }
})();
