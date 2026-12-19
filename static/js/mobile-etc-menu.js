(function () {
  function closeOpenMenus() {
    var menus = document.querySelectorAll('.mobile-etc-menu[open]');

    for (var i = 0; i < menus.length; i++) {
      menus[i].open = false;
    }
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

    navbar.style.setProperty('--etc-pin-left', (pinRect.left - navRect.left) + 'px');
    navbar.style.setProperty('--etc-pin-top', (pinRect.top - navRect.top) + 'px');
    navbar.style.setProperty('--etc-glass-height', (pinRect.bottom - navRect.top) + 'px');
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
