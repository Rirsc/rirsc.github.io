(function () {
  function closeOpenMenus() {
    var menus = document.querySelectorAll('.mobile-etc-menu[open]');

    for (var i = 0; i < menus.length; i++) {
      menus[i].open = false;
    }
  }

  function initialize() {
    var menus = document.querySelectorAll('.mobile-etc-menu');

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
