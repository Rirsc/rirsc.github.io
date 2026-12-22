# AI Conversations Backup

## 2026-07-21
**Tasks Completed:**
- Investigated the project structure (`rirsc.github.io`) and explained the architecture (Hugo, `hugo-ficurinia` theme, content organization, custom SCSS).
- Launched the Hugo server locally to view the site.
- Investigated the dark/light mode behavior. Discovered that the theme defaulted to light, but a custom script (`static/js/theme-toggle.js`) was forcing dark mode on initial load using `sessionStorage`.
- Fixed the theme FOUC (Flash of Unstyled Content) by refactoring `theme-toggle.js` to apply the theme synchronously in the `<head>` to avoid flashing. Committed and pushed.
- Added a cache-buster (`?v={{ now.Unix }}`) to the `theme-toggle.js` script tag in `layouts/partials/footer.html` to bypass aggressive mobile caching. Committed and pushed.
- Performed an architectural audit and proposed a 4-step cleanup plan (`implementation_plan.md`):
  1. Modularize SCSS
  2. Adopt Page Bundles
  3. Replace raw HTML with Shortcodes
  4. General cleanup
- User approved moving forward with Step 1: Modularize the SCSS.
- Created `.gitignore` to ignore the `AGENTS.md` file as requested.

- Began breaking down `assets/scss/style.scss` into modular partials (`_variables`, `_typography`, `_layout`, `_grid`, `_components`, `_projects`).
- Encountered a limitation in the Hugo asset pipeline: Hugo's `resources.ToCSS` compiler uses LibSass, which does not evaluate Hugo's Go template variables (`{{ ... }}`) inside `@import`ed SCSS partials. Since the theme relies heavily on Go templates injected directly into the SCSS (for conditional CSS and site data), modularizing the SCSS via native `@import` breaks the build.
- Reverted the SCSS modularization to keep the monolithic `style.scss` intact, ensuring the site continues to build properly.

- User opted to leave SCSS monolithic for now and move on to Step 2: Adopt Page Bundles.
- Created `refactor/page-bundles` branch.
- Successfully executed a PowerShell script to migrate all standalone `.md` files in `content/projects/`, `content/posts/`, and `content/pages/` into Hugo Page Bundles.
- Colocated associated media from `content/images/` and `content/videos/` directly next to their respective `index.md` files, and automatically updated absolute paths in the markdown to relative paths.
- Left the `content/quotes/` directory untouched as requested, since they lack associated media.
- Cleaned up empty legacy media directories.

**Next Steps:**
- Wait for the user to review the changes locally and provide explicit approval to commit to Git.
- Proceed to Step 3 (Replace raw HTML with Shortcodes) of the audit plan.

- User initially rejected the Page Bundles due to confusion about folder structures. Rolled back the entire migration.
- Re-ran the migration script after explaining how Hugo generates HTML versus maintaining the Markdown source files.
- Addressed several bugs discovered after the migration:
  1. Encoding issues (mangled characters like `lâ€™m`) fixed by enforcing UTF-8 without BOM during PowerShell `Get-Content`/`Set-Content`.
  2. Spaces in image filenames ignored by the regex, causing missing media. Fixed the regex pattern.
  3. `etc` bundle swallowing `gigs` and `digital-love` paths. Fixed by skipping `etc.md` in the bundling process to prevent creating a leaf bundle that hid its children.
  4. FOUC glitch resurfaced due to using `defer` on the theme script in `footer.html`. Fixed by overriding the theme and injecting the script synchronously into `<head>`.
  5. Missing timeline images caused by Hugo not resolving relative inline Markdown media paths on the homepage (`/`). Fixed by overriding `layouts/_default/_markup/render-image.html` and updating `layouts/shortcodes/video.html`, `layouts/partials/single_post.html`, `layouts/partials/single_post_expanded.html`, and `layouts/partials/article_card.html` to natively use Hugo's `.Resources.GetMatch`.
  6. The "Lab" title reappeared due to a hardcoded filename check in `layouts/projects/single.html` that broke when `lab.md` became `lab/index.md`. Fixed by incorporating `.Params.showtitle` logic.
- Restarted Hugo server binding to `0.0.0.0` for local mobile testing.
- User reviewed the fixes across mobile and desktop, and explicitly approved the completion of Phase 2 (Page Bundles).

## 2026-07-22
**Tasks Completed:**
- Created Git branch `refactor/shortcodes` to safely begin Step 3.
- Created elegant Hugo Layout Shortcodes (`grid`, `col`, `separator`, `separator-small`, `project-text`, `project-credits`, `work-history`, `flex-center`) to replace the monolithic HTML layout `div` blocks used throughout the site content.
- Wrote a robust Python migration script to iterate over every markdown file in the `content/` folder, replacing the raw HTML elements with the new shortcode syntax.
- Fixed a bug where Markdown's 4-space code block rule accidentally parsed shortcode HTML strings as literal code blocks. Resolved this by aggressively stripping all leading whitespace from every markdown file and the `video.html` template.
- Modified the `video.html` shortcode template to unconditionally include the `playsinline` attribute and default `muted` to true, ensuring autoplay works seamlessly on modern mobile browsers.
- User verified the local site build, confirming complete design parity for Works and Lab sections.

**Next Steps:**
- Wait for user's explicit approval to commit the `refactor/shortcodes` branch.
- Proceed to Step 4 (General Cleanup), which will involve scrubbing the repository for dead code, unused CSS, or orphan files.

- User approved the `refactor/shortcodes` branch. Committed and merged into `main`.
- Proceeded to Step 4 (General Cleanup) and created branch `refactor/cleanup`.
- Wrote a Python script (`find_unused_media.py`) that successfully identified and verified 67 orphaned media files in the legacy `content/images/` and `content/videos/` folders.
- Safely deleted the legacy media folders, as well as several unused legacy shortcode templates.
- Wrote a Python script (`remove_heroimage.py`) to systematically remove the dead `heroImage` frontmatter variable from 10 project markdown files, confirming that it was a legacy parameter no longer parsed by the theme.
- Fixed a silent browser CSS parsing issue caused by unquoted `href` attributes in the `<link>` tag in the theme's `head.html`, which was causing browsers to sporadically reject the CSS stylesheet.
- User verified the local site build, confirming full design parity and CSS stability.

**Next Steps:**
- Wait for user's explicit approval to commit the `refactor/cleanup` branch and merge into `main`.
- Conclude the architectural audit and cleanup phase.

## 2026-07-29: Refine Desktop Sidebar and Layout Alignment

- Consolidated Works and Projects layouts to match, fixing their structure to correctly use the centered #contentContainer.
- Implemented dynamic proportional scaling for sidebar text using em font sizes.
- Aligned the Works grid with the footer by adjusting the max-width of .project to 1200px and matching .footer-inner width.
- Added the bio snippet beneath the RIRSC title in the sidebar with precise layout and white-space: nowrap.
- Committed the changes to the eature/desktop-lateral-menu branch.
## 2026-07-30: Layout, Typography, and Content Polish Session

**Technical Decisions & Code Changes:**
- **Typography Scale:** Tightened the global typography scale in style.scss to be more refined (H1: 1.5em, H2: 1.4em, H3: 1.3em, H4: 1.2em, H5: 1.1em, H6: 1.0em).
- **Project Subtitles:** Updated layouts/projects/single.html to render subtitles as <h5> instead of <h3>.
- **CSS Grid Alignments:** 
  - Allowed CSS Grid to auto-flow .project-text blocks instead of forcing them onto row 1, fixing overlapping text.
  - Set .project-credits to grid-column: 1 / -1 so they span full-width and left-align perfectly with the footer.
  - Surgically adjusted margin-top for .project-text blocks so the first block sits flush with the title, while subsequent blocks retain native heading margins for generous spacing from images above.
- **RIRSC Logo Tweaks:** 
  - Stripped inline ont-size constraints so the logo perfectly inherits H1 top-box alignment with project titles.
  - Forced it to always render as ar(--default_dim_fg) (grey), overriding the theme's .active color swapping on the home page.
  - Disabled pointer-events on desktop to make it an unclickable visual anchor, while preserving its clickability on mobile.
  - Forced it to 1rem on mobile so it perfectly size-matches the other mobile menu links.
- **Sidebar Menu:** 
  - Renamed "WORKS" to "WORK".
  - Temporarily hid "ML Brand Guidelines" by wrapping it in an HTML comment.
  - Halved the vertical spacing by removing margin on list items and dropping line-height to 1.2, creating a denser, folder-like aesthetic.
- **Content Updates:** 
  - Updated the "Experience" tables in both content/pages/info/index.md and content/pages/etc/cv/index.md to include "2025-Present Google through Magic Leap" (linking to rvr.google.com).
  - Implemented hardcoded percentage widths (25%, 30%, 45%) in the Info page desktop table to prevent the new employer name from wrapping.

**Next Steps:**
- All requested changes pushed to the repository.
- User to review the live site and ensure the updated typographic hierarchy and tight sidebar layout hit the desired aesthetic.

## 2026-12-15: Mobile ETC Submenu

**Technical Decisions & Code Changes:**
- Updated the mobile-only ETC submenu to use the same translucent glass treatment as the fixed navbar: `color-mix(in srgb, var(--default_bg) 30%, transparent)` with a 12px backdrop blur.
- Removed the submenu's rounded corners by setting `border-radius: 0`.
- Added a dedicated `mobile-etc-menu.js` script that closes open ETC submenus when the user clicks outside the menu or scrolls the page.
- Added a cache-busted script reference to the head partial.


## 2026-07-30 (Session 2): Desktop Footer, Theme Toggle, and SPA Transitions

**Technical Decisions & Code Changes:**
- **Desktop Fixed Footer:** 
  - Restored Ficurinia's footer on desktop, positioning it as ixed at the bottom left of the sidebar, exactly replicating the user's sketch.
  - Adjusted formatting: updated links to Title Case, added the &#8599; (?) arrow natively adjacent to text, and fixed the copyright symbol.
  - Tightly squashed vertical spacing using a line-height of 1 and negative margins (margin: -2px 0).
  - Explicitly stripped all native hover states (opacity, text-decoration) so the footer links remain a static ar(--default_dim_fg).
  - Added padding-bottom: 80px to #contentContainer on desktop to replace the physical footprint of the old footer and restore breathing room at the bottom of the main content column.
- **Theme Toggle:** Repositioned the theme toggle icon to remain fixed in the top right corner on desktop.
- **SPA Transitions (View Transitions API):** 
  - Created a new Git branch (iew-transitions) to experiment with SPA-like navigation to eliminate page load "blinks".
  - Injected the zero-JS <meta name="view-transition" content="same-origin" /> tag into the <head> to leverage the native View Transitions API for seamless cross-document fades on Chromium browsers.
- **Version Control:** 
  - User approved the changes on iew-transitions. 
  - Merged iew-transitions into main, committed, and pushed to origin/main.

**Next Steps:**
- Await further instructions for UI/UX tweaks or content updates.

- **Footer Updates:** Reverted all external footer links to uppercase without arrows. Reordered the links strictly by character length to create a visual pyramid shape (GITHUB, BLUESKY, MASTODON, GOODREADS, LETTERBOXD).
- **Bug Fix:** Restored the Ficurinia theme toggle JavaScript file that was accidentally wiped out during the View Transitions API <head> injection.
- Committed and pushed all changes to main.


## 2026-07-31: Sidebar Fluid Typography and Structural Footer Refactor

**Technical Decisions & Code Changes:**
- Addressed overlapping text issues in the desktop sidebar when the browser height is reduced.
- Refactored the desktop sidebar to use fluid typography (`clamp()` and `vh` units) so that text scales proportionately with the screen height.
- Solved the footer overlap issue architecturally by duplicating the footer include inside the sidebar flex container and removing `position: fixed`.
- Configured the sidebar footer to use `margin-top: auto` to push it to the bottom, ensuring it naturally flows with the text on short screens and never overlaps.
- Hid the scrollbar while maintaining scroll functionality using native CSS properties.

**Next Steps:**
- The fluid sidebar is fully merged into `main` and pushed to GitHub.
- Ready for any further layout tweaks or new feature additions.

## 2026-08-01: Quotes Masonry Grid

**Technical Decisions & Code Changes:**
- Redesigned the quotes page to feature an organic, randomized masonry-style grid layout, taking inspiration from the Xiaomi project page.
- Replaced the linear single-column quote list with a dynamic CSS grid implementation in `layouts/quotes/list.html`.
- Configured quotes to use a fixed width of 5 columns, injecting random empty spacer columns to push quotes around the grid.
- Used Hugo's `.Scratch` to explicitly pair quotes (90% chance of a 2-quote row) and guarantee they never overlap bounds by enforcing offset math.
- Implemented a stateful coin flip to randomly stagger the paired quotes vertically (one receives a 0-4rem margin, the other receives a 10-14rem margin), ensuring they are never horizontally aligned.
- Added the `layout-wide` class to the Quotes section in `layouts/_default/baseof.html` to allow the grid to span the full width of the screen.
- Increased the pagination limit from 20 to 60 quotes per page to maximize the moodboard effect.

**Next Steps:**
- Merge the `quotes-masonry-grid` branch into main if the user is satisfied.

## 2026-08-01: End of Session

**Technical Decisions & Code Changes:**
- Aborted the Cy Twombly SVG scribbles concept at user request to preserve the clean, solid block aesthetic of the new masonry grid.
- Committed final metadata and formatting adjustments to individual quote markdown files.
- Merged the \quotes-masonry-grid\ feature branch into \main\ and pushed to the remote repository.

**Next Steps:**
- None. Session concluded successfully.

## 2026-08-01: Merge Fix

**Technical Decisions & Code Changes:**
- Addressed a merge conflict issue caused by Hugo's background generation of the \public/\ folder.
- Executed \git checkout --theirs public/ resources/\ to force resolution of the generated files.
- Successfully completed the merge commit of \quotes-masonry-grid\ into \main\ and pushed the final result.

**Next Steps:**
- None. The branch is successfully pushed.

## 2026-08-01: Artifact Cleanup

**Technical Decisions & Code Changes:**
- Identified and removed old debugging HTML dumps (\samsung_html.txt\, \works_html.txt\) from the repository root.
- Removed the \_drafts\ directory per user request to declutter the repository.
- Retained \_scripts\ for future utility use.
- Committed and pushed cleanup to \main\.

**Next Steps:**
- None.

## 2026-08-01: Commit Check

**Technical Decisions & Code Changes:**
- Attempted a final commit and push at user request.
- Working tree was already clean from previous cleanup.

**Next Steps:**
- None.

## 2026-08-01: Navbar Active State Fix

**Technical Decisions & Code Changes:**
- Investigated a visual glitch where navbar links flashed orange with illegible gray text when clicked.
- Discovered that the \.navbar a:hover\ CSS rule overrode the background and text color, but failed to override the \:focus\ and \:active\ states, causing them to fall back to the global \:active\ orange styling.
- Extended the navbar CSS rule to \.navbar a:hover, .navbar a:focus, .navbar a:active\ in \style.scss\.
- Committed and pushed to \main\.

**Next Steps:**
- None.

## 2026-08-01: Fix Navbar Glitch (Round 2)

**Technical Decisions & Code Changes:**
- Discovered that the previous fix to .navbar a:hover was applied to the theme's style.scss (	hemes/hugo-ficurinia/assets/scss/style.scss).
- Hugo was completely ignoring this file because there was an overriding copy of style.scss at the root of the repository (ssets/scss/style.scss).
- Applied the :focus and :active pseudo-class fix to the correct root style.scss and pushed.


## 2026-08-01: Theme Ejection

**Technical Decisions & Code Changes:**
- Created a new branch \eature/eject-theme\.
- Safely merged the \	hemes/hugo-ficurinia\ folder into the root repository, skipping any files that already had root overrides to preserve user customizations.
- Removed the \hugo-ficurinia\ theme setting from \hugo.toml\.
- Deleted the \	hemes/hugo-ficurinia\ directory.
- Added \public/\ and \
esources/\ to \.gitignore\ and untracked them from git to resolve zombie caching issues on GitHub Pages deployments.
- Verified the site compiles successfully and pushed the branch to GitHub.


## 2026-08-01: Fix Incognito Light Mode Bug

**Technical Decisions & Code Changes:**
- Discovered that \static/js/theme-toggle.js\ was hardcoded to fall back to \'light'\ mode when no \localStorage\ preference was found (which happens in incognito mode).
- Updated the javascript file to fall back to \'dark'\ mode to match the site's default.
- Pushed the fix directly to main.


## 2026-08-01: Fix Missing Works Images

**Technical Decisions & Code Changes:**
- Fixed the image paths in \content/pages/works/index.md\ for the RE:Brand, Live Wallpaper, Blissheer, and Promotional Video projects.
- The paths were incorrectly pointing to \/images/projects/.../file.webp\ instead of the actual page bundle path \/projects/.../file.webp\.
- Fixed a typo in the Live Wallpaper folder path (\one-plus-8t\ vs \oneplus-8t\).
- Committed and pushed the fixes to \main\.


## 2026-08-01: Fix Footer Social Links Font Size

**Technical Decisions & Code Changes:**
- The user noticed that the GITHUB, BLUESKY, etc. links on the left side of the desktop footer were rendering smaller than the copyright text on the right side.
- Explicitly set \ont-size: 1em !important;\ for \.footer-left a\ inside the desktop media query in \ssets/scss/style.scss\ to ensure they match the exact computed size of their parent container (and thus match \.footer-right\).
- Committed and pushed the changes to \main\.


- The user additionally requested to decrease the overall text size of the desktop footer by 20%.
- Modified the desktop media query in \ssets/scss/style.scss\ to scale \ont-size\ from \.9em\ down to \.72em\ for both \.footer-left\ and \.footer-right\.
- Pushed this final tweak to \main\.


- The user requested a final 10% increase to the desktop footer text size.
- Updated the \ont-size\ in the desktop media query in \ssets/scss/style.scss\ to \.792em\ (from \.72em\).
- Explicitly waited for the user's approval before committing and pushing the final fix to \main\.


## 2026-08-02: Fix Padding & Margin Alignments

**Technical Decisions & Code Changes:**
- **Project Text Alignment (Mobile):** Removed \padding-left\ and \padding-right\ from \.project-text\ to prevent double padding issues on mobile. This ensures that the body text now aligns perfectly with the project titles and images inside \.project-content\.
- **Navbar Edge Alignment:** Adjusted the mobile navbar so the RIRSC logo and the theme toggle sit perfectly flush against the interior padding of the navbar. Achieved by explicitly setting \margin: 0\ on \.navbar-left a\ (resolving a CSS specificity overwrite issue) and removing the inherited right margin on \#theme-toggle\.
- The user requested we try a soft feathered blur on the navbar using a gradient mask, but we discarded it due to a known browser bug combining \ackdrop-filter\ with \mix-blend-mode: luminosity\.
- **Commits:** Pushed the alignment fixes to \main\.


## 2026-08-02: Mobile Navigation and Theme Updates
- Fixed mobile menu wrapping issue on small screens (e.g., iPhone SE) by preventing wrapping.
- Added smart active state highlighting for mobile menu categories.
- Highlighted the current page title (h1) with the accent color on mobile to mimic the desktop sidebar behavior.
- Changed the default theme from dark to light mode.


## 2026-08-03: Mobile Menu Active State Fix

### Technical Decisions & Code Changes
- Fixed an issue where the active menu item in the mobile view (WORK, LAB, etc.) was visually rendering as gray instead of the intended accent color.
- **HTML Fix**: Updated the active class logic in layouts/partials/header_navigation.html to use robust substring matching (in $.RelPermalink) so that sub-pages correctly highlight their parent category in the mobile menu.
- **CSS Fix**: Discovered that a mix-blend-mode: luminosity rule on .navbar in ssets/scss/style.scss was completely stripping the color saturation of the mobile menu, forcing the active accent color to appear grayscale. Commented out this blend mode so colors render as intended.
- **Misc**: Committed and pushed changes to the repository.

### Next Steps
- Await further user requests regarding UI tweaks or project updates.


## 2026-08-03: Auto-formatter Fix and Light Theme Default

### Technical Decisions & Code Changes
- Discovered that the user's IDE auto-formatter was mangling ssets/scss/style.scss due to incompatibilities with Hugo's {{ ... }} syntax, which broke the SCSS compiler. Restored the file to its last working state.
- **Settings Addition**: Created a .vscode/settings.json file to explicitly disable editor.formatOnSave for [scss] and [html] files in this workspace to prevent future breakage.
- **Theme Logic Fix**: The default theme for new visitors (or those in private windows without localStorage) was still resolving to 'dark', despite colors.yml setting the default to light. Updated the JavaScript logic in static/js/theme-toggle.js to fallback to 'light' if no storage preference is found.
- **Misc**: Committed and pushed changes to the repository.

### Next Steps
- Await further user requests.


## 2026-08-03 (Part 2): Magic Leap Projects & Border Radius

### Technical Decisions & Code Changes
- Fixed a typo in a commented shortcode block in the Magic Leap Brand project that was crashing the Hugo compiler (an accidental % closing tag instead of >).
- Extracted the layout from the ML Brand page and populated a new grid layout for the ML CES Feature Demo page using the available 6 assets.
- Added a new 4px \order-radius\ to all \img\ and \ideo\ tags in \ssets/scss/style.scss\ for a polished, modern look.
- Added 'ML Brand' and 'ML Feature Demo' links to the desktop sidebar menu, properly hooked up to the active URL highlighting logic.
- Committed these changes locally, but deferred pushing to the remote repository as per user request.

### Next Steps
- Await user validation of the new Magic Leap pages and rounded corners before pushing.


## 2026-08-03 (Part 3): Dark Theme Default & Push

### Technical Decisions & Code Changes
- User requested to revert the default theme back to dark. Updated data/colors.yml and static/js/theme-toggle.js back to dark defaults.
- Included the user's manual adjustments: temporarily commenting out the unfinished ML projects from the navigation and works page.
- Included the .quote element into the 4px order-radius rule in style.scss.
- Committed and successfully pushed all changes to the remote repository to go live.

### Next Steps
- Await further instructions.


## 2026-08-08: Media Loading Optimization
- Discussed View Transitions API vs CSS animations for smoother page loads.
- Implemented View Transitions API via meta tag.
- Created new branch 'optimize-media-loading'.
- Created Hugo render hook to automatically add loading='lazy' and dimensions to images.
- Updated video shortcode to use aspect-ratio fallback.
- Migrated raw HTML <img> tags in content to standard Markdown syntax.
- Addressed multiple issues with Goldmark HTML parsing for inline shortcodes, forcing the shortcode and render hooks to output single-line HTML to prevent broken elements.

## 2026-12-07: Diagnosing Hugo Build Timeout

### Technical Decisions & Changes
- Added the top-level `timeout = "2m"` setting to `hugo.toml` to address the GitHub Actions Hugo rendering timeout in the gallery feed.
- Verified Hugo parses the timeout setting and still reads `homeMode = "blog"`.

### Next Steps
- Re-run the Hugo build/deployment workflow; if the gallery still times out, optimize the image processing in the gallery feed.
- Added smooth CSS fade-in animations triggered by JS `onload` and `oncanplay` events for images and videos respectively, ensuring they remain hidden until fully buffered.
- Implemented responsive grey skeleton placeholders (`.img-placeholder` and `.video-placeholder`) using the site's highlight background color to hold layout space during lazy-loading.
- Addressed mobile overflow and aspect ratio layout bugs for placeholder blocks.
- User validated the loading experience. Merged branch into main and pushed to remote.

## 2026-08-08: Mobile Top Menu - Gradient Blur
- Explored multiple iterations to improve the legibility of the mobile navigation text over image/video content.
- Iteration 1: Simple linear gradient vignette drop shadow (too hard at the bottom).
- Iteration 2: Complex scrim curve using mask-image for ease-in/ease-out.
- Iteration 3: Tested `mix-blend-mode: difference` (brutalist approach) but discarded because it inverted brand colors unpredictably in Light Mode.
- Iteration 4: Tested standard frosted glass blur (Option 1) but user preferred a softer bleed.
- Final Solution: Implemented a 'Progressive Gradient Blur' by combining `backdrop-filter: blur(12px)` with a linear `mask-image` over the `.navbar::before` pseudo element.
- Pushed the height of the blurred element to `300%` of the navbar height to create a deep, atmospheric fade that matches the visual language of the FOJ reference.
- User validated the gradient blur. Merged branch into main and pushed to remote.
- Removed default mobile `-webkit-tap-highlight-color` (blue flash) globally and replaced it with a custom `opacity: 0.7` active state for a more tactile, premium tap feel.

## 2026-08-08: Media Layout Fixes & JS Audit
- Fixed missing `ratio` properties for 14 different videos in the `lab` section by writing a Python script to automatically extract the exact pixel resolution of each video using `ffprobe` and injecting it into the markdown. This resolved the "squashed landscape placeholder" layout shift issue.
- Updated `video.html` to trigger CSS fade-in animations on `onloadeddata` rather than `oncanplay` to prevent infinite grey boxes on aggressively throttling mobile browsers.
- Conducted a comprehensive audit of all JavaScript usage on the site.
- Created branch `refactor/remove-unused-js` and purged all deprecated/unused JS components including the Jumbotron, site search, analytics (Umami/Plausible), and social embeds (Commento, Cactus Chat, Fediverse).
- Fixed a layout shift on the `works` page where images wrapped in inline `<a>` tags caused the aspect-ratio placeholders to collapse to 0px height. Added `display: block` to the anchor tags and `width: 100%` globally to `.img-placeholder` and `.video-placeholder`.

## 2026-08-09 - Layout, CSS Fixes, and Content Formatting

### Technical Decisions & Code Changes
- **Hugo Shortcode Fix**: Fixed syntax errors where `{{< grid %}}` was improperly mixed. Explained the difference between `{{< ... >}}` (raw HTML output) and `{{% ... %}}` (Markdown-processed output) shortcodes.
- **CSS Grid Alignments**: Investigated layout gaps and updated `.grid-layout` in `style.scss` to use `align-items: start;` instead of `center;` to prevent uneven vertical spacing when columns are different heights.
- **Mobile Separators**: Reinforced `.separator` visibility on mobile by adding `!important` to `display: none;` in `style.scss`, allowing for dynamic desktop spacing without breaking mobile layouts.
- **Markdown Auto-Paragraph Fix**: Fixed an issue where Hugo's Markdown engine wrapped inline `<a>` tags with `<p>` tags (which inherently have top margins). Added a CSS rule `margin-top: 0;` to the first child of `.column` to prevent content from being pushed down.
- **Image Placeholder Gaps**: Fixed grey placeholder gaps around tall images in wide layouts by updating the `image.html` shortcode to use `width: 100%;` instead of `max-width: 100%;`, forcing the images to stretch and fill their placeholders properly.
- **Content Formatting**: Wrote and executed a Python script to compress multi-line column shortcode blocks into single lines across all project `index.md` files and the `works/index.md` file for better code readability.

### Next Steps
- Continue verifying grid alignment across different screen sizes.
- Review and refine project markdown structures as needed.


## 2026-08-10 - CSS Refinements and Grid Spacing Fixes

### Technical Decisions & Code Changes
- **Navbar Height Overflow**: Fixed a bug where the desktop sidebar was slightly exceeding `100vh` and triggering an unnecessary scrollbar. Added `box-sizing: border-box` to `.navbar` to include its 53px of vertical padding within the `100vh` limit, and stripped the 24px `margin-bottom` from the `.sidebar-footer footer` so the content sits flush.
- **Infinite Mobile Scroll Bug**: Resolved a bug causing infinite scrolling on desktop. The `.navbar::before` pseudo-element (which was used for a glass blur mask and set to `height: 300%`) was hidden on desktop via `backdrop-filter: none`, but its invisible 300% height was still forcing the scrollable container to stretch out to `300vh`. Added `display: none` to the pseudo-element inside the desktop media query.
- **Works Page Typography**: Appended the external link arrow (`↗`) directly to the "Samsung Sero" project title in `works/index.md` to ensure visual consistency with other external links across the site.
- **Mobile Grid Gaps**: Debugged an issue where the vertical gaps between stacked project images were inconsistent on mobile (e.g., small 24px gap between some projects, massive 40px gaps between others).
  - Identified the root cause: Several full-width spacer columns (`{{% col 12 %}}`) were missing the `empty` keyword in the markdown. Because they lacked the `.empty` class (which is hidden on mobile via `display: none`), CSS Grid was rendering them as invisible 0-height rows, which doubled the grid gap to 40px (`20px` above + `20px` below).
  - Added the `empty` keyword to all full-width spacer columns in `works/index.md`.
- **Markdown P-Tag Wrapping**: Standardized the Markdown structure in `works/index.md` by ensuring all `{{% col %}}` shortcodes were written on a single line. A multi-line block for "Xiaomi KS3 & K11R" had been forcing Hugo's Goldmark parser to wrap its contents in `<p>` tags, introducing unintended margins compared to the other items.
- **CSS Migration**: Cleaned up `works/index.md` by migrating the inline `<style>` block (which styled `.grid-layout a` links) directly into `style.scss` for better global maintainability and to prevent FOUC/override conflicts.

### Next Steps
- Continue refining layouts and adding new works.

## 2026-08-17

**Goal**: Update the works page to feature responsive layouts for the MLxGL project and switch the default site theme to light.

**Technical Decisions & Changes**:
- **Works Page Layout**: Configured responsive shortcodes in content/pages/works/index.md for the Google x Magic Leap project. Reused existing .only-desktop, .only-mobile, and .empty utility CSS classes through the Hugo grid column shortcode ({{% col 8 only-desktop %}}) to gracefully toggle between the landscape image on desktop and the square image on mobile.
- **Theme Default**: Switched the default theme configuration from 'dark' to 'light' in data/colors.yml.
- **Theme Toggle Script**: Updated static/js/theme-toggle.js to initialize the document with the 'light' theme as the default fallback instead of 'dark' and adjusted local storage rollback logic.

**Next Steps**:
- Changes are fully committed and pushed to the repository.

## 2026-12-04: Planning an Image Gallery

**Discussion**:
- Explained how the quotes section is generated: Hugo content files, a custom list template, pagination, and SCSS grid styling.
- Implemented `/gallery/` as a Hugo section bundle that automatically discovers bundled image files and renders a responsive Instagram-style grid.
- Gallery cards display and sort by embedded EXIF capture date (newest first); images without EXIF dates appear afterward in deterministic filename order.
- Added Gallery links to the ETC landing page and navigation, and made the gallery use the wide layout.
- Verified a Hugo build, rendering with an image without EXIF metadata, and rendering/display of a synthetic EXIF capture date.
- Moved five downloaded photos from `layouts/gallery/` into `content/gallery/` after Hugo attempted to parse the image files as templates; confirmed the images render with their EXIF dates and the build succeeds.
- Future gallery photos belong in `content/gallery/`, alongside `_index.md`; keep templates in `layouts/gallery/`.
- Removed photo click-throughs, visible dates, and the Gallery heading. Refined the desktop gallery to match the Quotes grid: randomized 5-column tiles, occasional offset single tiles, empty spacer columns, and paired images with contrasting vertical margins. Mobile hides empty spacers and resets image margins so photos remain full-width and vertically stacked. Verified the build and browser rendering.

## 2026-12-05: Hiding Gallery Links
- Hid Gallery from the ETC landing page and desktop navigation while keeping the `/gallery/` page available by direct URL.

## 2026-12-05: Gallery Loading and Year Pagination
- Confirmed Gallery already used lazy loading, intrinsic image dimensions, and fade-in, but served full-size originals. Added Hugo-generated 480px and 960px WebP variants with responsive `srcset`/`sizes`, and reused the LAB placeholder aspect-ratio and fade behavior.
- Added static year pages for 2024, 2025, and 2026. `/gallery/` shows the newest year, and year links and arrows navigate between archives. Images remain in the single `content/gallery/` folder; add a small year page when a new year is introduced, and it will be ordered automatically.
- Grouping and sorting use EXIF capture dates first, then `IMG-YYYYMMDD`/`IMGYYYYMMDD` filename dates. Images with neither date appear under `/gallery/undated/`.
- Moved the year pagination below the photo grid to match the Quotes page.
- Verified the Hugo build, year routes and photo counts (2 for 2024, 6 for 2025, 29 for 2026, 1 undated), and responsive source selection in desktop and mobile browser viewports.

## 2026-12-06: Folder-Based Gallery Archives
- Reorganized the gallery into Hugo year bundles from 2020 through 2026. Each year folder contains `_index.md` and is ready for photos; the gallery root shows the newest year and the shared template reads that year's own resources.
- Removed the EXIF/filename year-grouping helpers and standalone year-page template. Capture-date sorting, responsive WebP variants, lazy loading, and bottom pagination remain.
- The user chose to keep the 38 source photos deleted from the worktree; they were not restored. Upload future photos into the matching `content/gallery/<year>/` folder.
- Verified all seven archive routes with a Hugo build. A temporary WebP fixture confirmed year-folder rendering and responsive variants, then was removed; the final build renders the empty-state correctly.

## 2026-12-06: Mobile ETC Menu Experiment
- Created the `experiment/mobile-etc-menu` branch to explore a mobile-only ETC menu.
- Implemented the mobile ETC disclosure menu for Gigs, Books, Quotes, Digital Love, and AI Generators. Selecting a destination navigates to its page; desktop navigation remains unchanged.
- Verified the Hugo build and used a mobile browser viewport to confirm the menu opens, displays all five links, and navigates to a selected destination. Confirmed the mobile menu is hidden on desktop.
- Adjusted the ETC active state so the AI Generators post only highlights BLOG. Each ETC option occupies one row, with multiword labels kept together on one line.
- Removed the arrow after visual review; the mobile ETC menu remains a square floating panel.

## 2026-12-07: Sorting Gallery Images by File Date
- Changed gallery sorting from EXIF capture dates to each source image's filesystem modification time, matching the user's chosen Explorer-style date source.
- Added an explicit Hugo build error if a gallery image's source file cannot be found for its modification time.
- Verified the production Hugo build succeeds locally. GitHub checkout timestamps may differ from local file dates, so remote ordering can vary.

## 2026-12-08: Aligning Gallery Sort with Explorer Date
- Compared Explorer's Date for sample photos with filesystem timestamps and confirmed it is the embedded Date taken value. Hugo 0.126 returned no EXIF dates for the WebP files, so the gallery fell back to filename sorting.
- Updated the Pages workflow to Hugo 0.155 and migrated the removed `resources.ToCSS` and `paginate` APIs to `css.Sass` and `pagination.pagerSize`.
- Changed gallery sorting to the image metadata date and verified the rendered 2025 order begins Dec 31, then Dec 30, matching Explorer.
- The user chose embedded Date taken for all photos. Dates changed with Attribute Changer's filesystem timestamps will not affect the gallery; received photos need their embedded Date taken metadata edited.
- Two 2025 images have malformed GPS metadata that prevents Hugo from decoding their date metadata; their filenames currently encode the same dates as Explorer, so the filename fallback puts them in the expected order.
- Diagnosed the local stylesheet build failure: the installed Hugo 0.126.1 does not provide `css.Sass`, while the pending GitHub Pages workflow upgrade uses Hugo 0.155.0. The local `sass` command is a Ruby-based shim that fails because Ruby is missing; use the matching Hugo extended release and a working Dart Sass CLI for local development rather than reverting the compatible API migration.
- Confirmed Hugo Extended 0.155.0 is installed under `%LOCALAPPDATA%\\Hugo\\bin`, but PowerShell resolves the older `C:\\Users\\bouve\\bin\\hugo.exe` first. The persistent user PATH must put the new Hugo directory before the old executable's directory.

## 2026-12-16: Mobile Navigation Alignment
- Reordered the mobile navigation so INFO appears before ETC without changing desktop navigation.
- Matched mobile nav label display, line height, and margins so the labels align; moved the theme toggle to the bottom-left with the existing desktop offsets and zero margin/padding.
- Verified all mobile labels align at a 390px viewport, the theme toggle sits 24px from the left and 40px from the bottom, and desktop ordering/placement remain unchanged. The Hugo build succeeds.

## 2026-12-16: ETC Dropdown Styling
- Restyled the mobile ETC submenu as a simple stacked dropdown and aligned its right edge and text to ETC, matching the provided product-menu reference.
- Matched the submenu's translucent background and 12px backdrop blur to the main navbar's glass effect.
- Extended the navbar glass background across the full viewport while the submenu is open, and reordered its entries to Digital Love, Gigs, Gallery, AI Gens., Quotes, Books.
- Reordered the submenu to AI Generators, Digital Love, Gigs, Quotes, Books, Gallery; increased its text size while keeping it smaller than the main menu, and aligned RIRSC/ETC with the content edges.
- Added a little more space between ETC and AI Generators, and extended the full-width glass background below GALLERY.
- Moved the mobile theme toggle into the ETC submenu after GALLERY, with an extra row-height gap before it; kept the desktop toggle in its existing location.

## 2026-12-17: Persistent Mobile ETC Selection
- On mobile, show the selected ETC destination directly below ETC in the fixed navbar, and omit it from the expanded submenu to avoid duplication.
- Extend the navbar glass background to cover the selected destination and expanded submenu.
- Keep the BLOG glass at its original one-row height when ETC is closed; size the selected ETC page background to just cover its second fixed row, while preserving the full expanded-dropdown glass.
- Keep the selected destination visible while ETC is closed by rendering its link outside the native `<details>` disclosure content. Pin Digital Love, Gigs, Quotes, Books, and Gallery; leave AI Generators unpinned and in the submenu for now.

## 2026-12-17: Fixed Gallery Year Navigation
- Moved the gallery year navigation before the photo grid and pinned it below the mobile navbar (or at the top of desktop content) so it stays visible while scrolling.
- Styled years as compact pills using the active theme colors, abbreviated labels to two digits, removed previous/next arrows, and disabled pressed-state movement/opacity effects.
- Moved the fixed gallery year navigation to 16px above the bottom edge on mobile and desktop, preserving the existing horizontal alignment and styling.
- Fixed hovered and keyboard-focused gallery year labels to use a contrasting foreground color against the accent background.

## 2026-12-17: Mobile ETC Spacing
- Added a small amount of space below pinned ETC destination titles before page content.
- Matched the gap below ETC and its pinned destination to the gap between the last submenu item and the theme symbol, moving the symbol upward.
- Extended the mobile glass background below the pinned title by 0.3em, including when the ETC menu is open.
- Reduced the expanded mobile glass background height by 1.2em so its bottom edge sits closer to the theme symbol.

## 2026-12-17: Gallery Pagination Tag Styling
- Created the `style/gallery-pagination-tags` branch as requested.
- Restyled the centered gallery year pagination to match the outlined tag buttons, using `default_bg` fills and accent hover/focus styling.
- Explicitly removed the gallery pagination container's background effects and set square button corners to match the tag reference.
- Replaced the gallery year buttons' opaque fill with translucent, individually blurred glass backgrounds.
- Applied the gallery's compact pagination styling to standard paginators such as BLOG, keeping their existing right-aligned position and marking the current page with `aria-current`.
- Set the standard pagination hover/focus background explicitly to the accent color so the contrasting number remains visible.

## 2026-12-19: Mobile ETC Current-Page Glass
- Applied the main navbar's translucent background and 12px blur to the pinned current-page label below ETC on mobile, keeping the effect confined to the label.
- Added the button tag's half-margin padding to the glass label without its border or other button styling.
- Disabled the label's separate glass layer while ETC is expanded, so it blends into the navbar's extended glass background.
- Reverted the full-width navbar background extension behind the pinned ETC page title at the user's request.

## 2026-12-19: Project Review & Hugo 0.155 Build Check

**Technical Decisions & Code Changes:**
- Reviewed `AGENTS.md`, the full `docs/AI_conversations.md` backup history, Hugo config, layouts, SCSS, JS, content structure, and GitHub Pages workflow.
- Cleaned 515 accidental trailing NUL bytes from `docs/AI_conversations.md` before appending this entry. No other content was changed.
- Verified a production-style local build with the installed Hugo v0.155.0 extended binary (`hugo --gc --minify --baseURL https://rirsc.github.io/`). Build passed in ~22 seconds: 679 pages, 13 paginator pages, 1119 non-page files, 10 static files, 1389 processed images.
- Confirmed the only build warning is the known malformed GPS metadata image `/gallery/2025/IMG20251102162624.webp`; Hugo falls back to filename ordering as intended.
- Verified the generated HTML uses `/css/styles.<fingerprint>.css`, `/js/theme-toggle.js?v=...`, `/js/mobile-etc-menu.js?v=...`, and `homeMode = "blog"`.
- Noted review findings without changing site code: duplicate `<meta name="view-transition">` tags (head.html + inject/head.html), duplicate `<footer>` markup in the DOM (hidden via breakpoint CSS), stale root `works.html`, tracked `.hugo_build.lock`, `layouts/projects/single backup.html`, unreferenced `static/js/listenbrainz.js`, legacy unused layout partials/shortcodes, missing `rel="noopener"` on some `target="_blank"` links, leading space in the Bluesky footer href, and stale hover-arrow CSS for footer/sub-nav links.
- No Git branch/commit/push changes were made (only this gitignored/backup documentation file was updated).

**Next Steps:**
- Await user direction for any cleanup, feature, or layout work.

## 2026-12-20: Seamless Mobile ETC Pinned Page Glass

**Technical Decisions & Code Changes:**
- Fixed the visible hard seam between the mobile navbar glass and the pinned current-page label below ETC on selected subpages.
- Root cause: the navbar glass (`::before` pseudo-element) and the pinned label each had their own `backdrop-filter` surface. Even with identical background/blur properties, two abutting surfaces sample the backdrop independently, creating a visible horizontal step at the navbar's bottom edge and a right-edge inset notch.
- Unified both areas into one L-shaped glass surface on `.navbar::before` using a dynamic `clip-path: polygon(...)`:
  - Top bar remains full width.
  - Lower glass arm starts at the pinned label's left edge and extends flush to the viewport right edge, with the label text staying right-aligned at the content inset.
  - The lower arm is clipped out while the ETC dropdown is open, preserving the existing full-width expanded menu glass behavior.
- Extended `static/js/mobile-etc-menu.js` with `syncPinnedGlass()` to measure the pinned label and write `--etc-pin-left`, `--etc-pin-top`, and `--etc-glass-height` CSS variables; adds `.has-unified-etc-glass` only when a visible pinned label exists. Listens to resize, load, font readiness, and `ResizeObserver` for navbar/pinned label.
- Disabled the pinned label's separate background and backdrop-filter only when `.has-unified-etc-glass` is active (progressive fallback keeps the old styling without JS).
- Modified files: `assets/scss/style.scss`, `static/js/mobile-etc-menu.js`.

**Verification:**
- Tested with Playwright/Chromium at 375x667 (light and dark themes) on `/gallery/`, `/gallery/2024/`, `/quotes/`, `/pages/etc/digital-love/`, `/pages/etc/gigs/`, and `/pages/etc/books/`.
- Pixel checks across the old seam row confirmed the color step is gone; glass is continuous across the navbar/label junction and to the right edge.
- Verified expanded ETC menu still uses the full-width glass layer and pinned label becomes transparent; desktop layout unaffected; resizing mobile -> desktop -> mobile correctly toggles the unified class.
- Production Hugo v0.155.0 build passes (`hugo --gc --minify --baseURL https://rirsc.github.io/`, 679 pages); only pre-existing malformed-metadata warning for `/gallery/2025/IMG20251102162624.webp`.

**Next Steps:**
- Review visually on a real mobile device/browser, especially Safari/WebKit validation of `clip-path` + `backdrop-filter`.
- No commit or push performed; awaiting user approval.

## 2026-12-20 (follow-up): ETC Menu Bottom Margin & Pinned Title Glass Padding

**Technical Decisions & Code Changes:**
- Fixed the clipped theme-toggle star symbol when expanding ETC on non-ETC pages (e.g. `/pages/works/`). Increased the open-menu mobile navbar glass height from `calc(100% + 6.57em)` to `calc(100% + 7.03em)` so the glass extends past the toggle with the same bottom margin as on ETC subpages.
- Added left glass padding around the pinned current ETC page title: `syncPinnedGlass()` now measures the right inset (`navRect.right - pinRect.right`) and subtracts it from the pinned label's left position when setting `--etc-pin-left` (clamped at 0), so the unified L-shaped glass arm extends symmetrically to the left of the title.
- Modified files: `assets/scss/style.scss`, `static/js/mobile-etc-menu.js`.

**Verification:**
- Playwright/Chromium geometry at 320, 375, 414, and 768px widths: open-menu glass bottom margin is 2.55px on `/pages/works/` vs 2.45px on `/gallery/`; star fully covered with no clipping across widths.
- Verified pinned glass left padding of 12px on `/gallery/`, `/gallery/2024/`, `/quotes/`, `/pages/etc/digital-love/`, `/pages/etc/gigs/`, and `/pages/etc/books/` in light and dark themes.
- Confirmed open ETC menu still uses full-width glass, desktop layout is unaffected, and mobile ? desktop resizing re-syncs the pinned glass variables.
- Production Hugo v0.155.0 build passes (`hugo --gc --minify --baseURL https://rirsc.github.io/`, 679 pages); only the pre-existing malformed-metadata warning for `/gallery/2025/IMG20251102162624.webp`.

**Next Steps:**
- Review on a real mobile device, especially Safari/WebKit rendering of the combined `clip-path` + `backdrop-filter` glass.
- No commit or push performed for this follow-up; awaiting user approval.

### 2026-12-20 (follow-up tune): Pinned Glass Spacing Matched to Main Menu Words

**Technical Decisions & Code Changes:**
- Reduced the pinned current-page glass padding from the right content inset (12px) to half the gap between the main menu words (measured 16px -> 8px). `getPinnedGlassPad()` in `static/js/mobile-etc-menu.js` measures adjacent visible `#main-nav > li.mobile-only` links/summary rects and returns half the minimum word gap (fallback 8px).
- Extended the mirroring L-shaped glass bottom by half that pad (4px) in `--etc-glass-height`, compensating for the line box's existing ~4.8px visual bottom space so the visible left and bottom padding match (~8.3?9.2px depending on glyph side bearings/descenders).
- Modified file: `static/js/mobile-etc-menu.js` (no SCSS changes in this pass).

**Verification:**
- Pixel measurements at 375px across `/gallery/`, `/quotes/`, `/pages/etc/digital-love/`, `/pages/etc/gigs/`, `/pages/etc/books/`: left visual gap 8.48?9.22px, bottom visual gap 8.31?8.97px.
- Geometry verified at 320, 375, 414, 768px: glass left extension 8px, bottom extension 4px, glass height 55.64px.
- Expanded ETC menu margins unchanged (`/pages/works/` 2.55px, `/gallery/` 2.45px); desktop layout and mobile ? desktop resizing still work.
- Production Hugo v0.155.0 build passes (679 pages); only pre-existing image metadata warning.
- No commit or push performed; awaiting user approval.


### 2026-12-20 (mobile top margin tuning): Reduced Page-Top Spacing Across Mobile Pages

**Technical Decisions & Code Changes:**
- Mobile-only (`max-width: 768px`) top spacing now clears the fixed mobile navbar (`$mobile_navbar_height: 34.36px`) plus one site spacing unit (`$margin: 12px`) -> `padding-top: 46.36px`. Pinned ETC subpages also clear the pinned label line box (`$mobile_pinned_label_height: 17.28px`) -> `padding-top: 63.64px`, keeping the same 12px gap below the pinned label as standard pages have below the navbar.
- Reset first-block top margins on mobile so page types start at the same offset: direct/nested first children inside `#content`, `main`, `.card`, and `.project-content`, plus cases where markdown emits an inline `<style>` before the first heading.
- Removed extra mobile `.project` top padding (now `padding-top: 0`, bottom padding unchanged).
- Mobile gallery grid top margin (`3em`) reset to 0 and first quote random `margin-top` reset to 0 so `/gallery/` and `/quotes/` content starts below the pinned label at the same 12px spacing; subsequent quote masonry offsets remain intact.
- Tablet (`769?1023px`) and desktop (`>=1024px`) spacing/layout left unchanged.
- Modified file: `assets/scss/style.scss`.

**Verification:**
- At 320, 375, 414, and 768px across `/`, `/blog/`, blog post, `/pages/works/`, `/pages/info/`, `/pages/about/`, `/projects/`, `/projects/lab/`, `/projects/omada/`, `/gallery/`, `/quotes/`, `/pages/etc/`, `/pages/etc/gigs/`, `/pages/etc/books/`, `/pages/etc/digital-love/`: standard pages content top `46.4px` (12px below navbar), pinned ETC pages content top `63.6px` (12px below pinned label bottom `51.6px`).
- 375px blog post title ink top measured at ~48px CSS, just below the green reference mark (line at ~44?47px in the user's 375x667 screenshot).
- ETC pinned glass geometry and expanded-menu margins unchanged (`/pages/works/` 2.55px, `/gallery/` 2.45px); no horizontal overflow at 320/375/414/768.
- Production Hugo v0.155.0 build passes (679 pages); only pre-existing image metadata warning.
- No commit or push performed; awaiting user approval.

## 2026-12-20 (spacing follow-up): Mobile Top Gap Tune, Site-Wide Vertical Margin Audit & Clean smalldivider

**Technical Decisions & Code Changes:**
- Increased the mobile-only page-top gap after the 12px gap (`46.36px` standard / `63.64px` pinned) looked too close to the menu: added `$mobile_top_gap: $margin * 1.5` (18px), giving `padding-top: 52.36px` on standard pages and `69.64px` on pinned ETC pages. Desktop top padding (`40px`) unchanged.
- Scoped desktop/mobile first-child margin resets to direct children of `main > .card` instead of any `.card` descendant. This stops list-entry cards nested inside `.list-expanded-block` from losing their first body-paragraph top margin while keeping every page type top-aligned.
- Removed the global `article, .articlePreview { margin-bottom: 8em; }` (144px mobile / 160px desktop) that caused huge blog-entry gaps and unwanted bottom margins on gallery/quote `<article>` elements.
- Added layout-owned spacing via `$space_block: $margin * 3` (36px):
  - `.list-expanded-block { margin-bottom: 36px; }`
  - `.list-expanded-block > .card.single { margin-top: 12px; > div > :first-child { margin-top: 0; } }` so list date -> excerpt is an explicit 12px.
  - `#content main > .card.single { margin-bottom: 36px; }` for standalone single pages before tags/footer.
  - `.card.single > .date { margin-bottom: 12px; }` and `.date + div > :first-child { margin-top: 0; }` for explicit single-post date -> body spacing.
- Mobile gallery/quote article items now stack with the 20px grid gap (no inherited 144px article bottom margin); mobile `.quotes .quote` top margins are zeroed so inline masonry offsets are desktop-only.
- Replaced the `smalldivider` shortcode's hidden `<center>` glyph hack with clean block markup `<div class="smalldivider" aria-hidden="true"></div>` and `.smalldivider { height: 12px; }`. Paragraph-to-paragraph gaps collapse to 12px bottom + 12px block + 12px top = 36px, preserving a larger intentional break between unrelated paragraphs while related paragraphs stay 12px apart.
- Inserted 20 blank lines after shortcode calls in 7 markdown files (`250511`, `250518`, `250608`, `250615`, `250622`, `250629`, `250803`) so Hugo emits the block outside markdown `<p>` wrappers. All 68 shortcode occurrences across 21 files are now blank-line isolated; source files remain UTF-8 without BOM and CRLF.

**Verification:**
- Playwright/Chromium audits at 320, 375, 414, 768, 1024, and 1440px across `/`, `/blog/`, pagination, single posts, `/pages/info/`, `/pages/about/`, `/pages/works/`, `/projects/omada/`, `/projects/lab/`, `/gallery/`, `/quotes/`, and ETC subpages.
- Mobile content top verified at `52.36px` standard and `69.64px` pinned ETC; desktop content top remains `40px`; no horizontal overflow at any tested width.
- Single post date -> body `12px`; home list entries date -> excerpt `12px`; gap between expanded list entries `36px`; standalone article bottom before tags/footer `36px`.
- All 21 divider-containing pages at 375px and 1440px: 0 `<center>` elements, 0 dividers nested in `<p>`, 0 empty paragraphs, 0 stray text nodes; paragraph-paragraph divider gaps are a uniform 36px. Larger/smaller gaps adjacent to blockquotes, lists, media, or grids are their natural margins plus the 12px divider.
- Regression check: unified pinned ETC glass geometry unchanged, open ETC menu bottom margins remain 2.45px (`/gallery/`, `/pages/etc/digital-love/`) and 2.55px (`/pages/works/`); theme toggle switches dark -> light; resize 375 -> 1440 -> 375 restores `69.64px` mobile pinned padding and `40px` desktop padding; no overflow.
- Production Hugo v0.155.0 build passes (`hugo --gc --minify --baseURL https://rirsc.github.io/`, 679 pages, 1389 processed images); only pre-existing malformed-metadata warning for `/gallery/2025/IMG20251102162624.webp` (PowerShell surfaces stderr warning as exit code 1). Dev server was rebuilt back to local mode after the build.
- Modified files: `assets/scss/style.scss`, `layouts/shortcodes/smalldivider.html`, and the 7 content markdown files above.
- No branch, commit, or push performed; awaiting user approval.

**Next Steps:**
- Review the mobile top gap (18px below navbar/pinned label) and new 36px list-entry break on a real device.
- Suggest committing these changes as one atomic spacing/smalldivider commit once approved.
## 2026-12-20 (follow-up): Restored Article Spacing for Blog Entries, Gallery, Quotes & Quote Pagination

**User Feedback & Decisions:**
- User preferred the pre-audit article margin behavior on GALLERY and QUOTES, wanted more top spacing before the QUOTES pagination (it was touching the last quote), and asked to bring back the space between blog entries.
- Restored `margin-bottom: 8em` on the general `article, .articlePreview` rule so the original spacing returns to the affected layouts:
  - Blog list entries: gap between expanded entries is back to 144px mobile / 160px desktop.
  - Gallery items: vertical spacing between photos is back to the original rhythm (grid row gap + 8em article margin; 164px mobile / 180px desktop between successive rows).
  - Quote cards: vertical spacing between cards is back to the original rhythm (164px mobile / 180px desktop between rows), and the last quote's 8em bottom margin restores 144px mobile / 160px desktop of space before the QUOTES pagination instead of touching.
- Kept the newer standalone single-post override (`#content main > .card.single { margin-bottom: $space_block; }` = 36px), the explicit 12px date -> body spacing, the clean `<div class="smalldivider">` 12px block / 36px paragraph break, and mobile top padding (52.36px standard / 69.64px pinned ETC).

**Verification:**
- Playwright/Chromium at 375px and 1440px:
  - Home list entry gap: 144px mobile / 160px desktop.
  - Quotes card gap: 164px mobile / 180px desktop; pagination top gap: 144px mobile / 160px desktop, no longer touching.
  - Gallery item margins: 144px mobile / 160px desktop with original row rhythm.
  - Standalone single post still has 36px bottom gap before tags/footer, 12px date -> body gap, and 12px divider height.
  - No horizontal overflow at either width.

**Next Steps:**
- Review the restored spacing on mobile; values can be tuned if the original 8em gap feels too large on any one layout.
- No branch, commit, or push performed; awaiting user approval.

## 2026-12-20 (follow-up): Blog Post Title Template Migration
**Task:** Move the `YYweekNN` week marker out of every blog post title into a separate `subtitle` front-matter field, following the `25week31` reference post.

**Changes:**
- Updated 16 weekly posts under `content/posts/22`, `content/posts/24` and `content/posts/25`:
  - `title: "YYweekNN - Rest of title"` -> `title: "Rest of title"` + `subtitle: "YYweekNN"` (placed right after `title`, matching the reference).
  - Normalized `25Week03` to lowercase `25week03` in the subtitle for consistency.
  - Quoted previously unquoted titles (`24week16`, `24week22`) for consistency; preserved UTF-8 accents (Carcáscara) and CRLF line endings.
- Non-week-titled posts left untouched (18 posts).
- No layout changes: `subtitle` is stored only for future use (not rendered yet, same as the reference post).

**Verification:**
- `git diff` shows only the 2-line front-matter change per post (plus the pre-existing reference post and `data/colors.yml` changes).
- `hugo --destination <temp>` builds with exit code 0; rendered `<title>` and `<h1>` show the title without the week prefix.

**Next Steps:**
- Suggest committing these front-matter updates; no branch, commit, or push performed.
## 2026-12-20 (follow-up): Gallery Year Navigation Glass + Footer Stop
**Task:** Make the gallery year navigation follow the main menu glass logic, and prevent it from overlapping the footer at the bottom of a year page.

**Changes:**
- `assets/scss/style.scss`:
  - Restored `background: color-mix(in srgb, var(--default_bg) 75%, transparent)` on `#pageNavigation.gallery-year-navigation` and added `transform: translate3d(0, 0, 0)` to mirror the mobile `.navbar::before` glass logic (kept `backdrop-filter: blur(24px)`).
  - Switched the nav from `position: fixed` to `position: sticky; bottom: 16px` with auto horizontal margins instead of `left: 50%` / `translateX(-50%)`; removed the desktop `left: calc(50% + 125px)` offset.
  - Hover/focus on year links now uses the accent background (same as the other pagination) so `--default_bg` text stays readable over the new glass tint.
  - Updated the gallery grid top-margin selector from `.gallery-year-navigation + .gallery-grid` to `.gallery > .gallery-grid`.
- `layouts/partials/gallery/feed.html`: moved the year navigation after the gallery grid/empty state so the sticky element's natural position is at the end of the gallery section, above the footer.

**Verification (Hugo build + Playwright Chrome):**
- Mobile 390x843 gallery/2025: nav sticky at bottom while scrolling (16px gap), computed background `color(srgb ... / 0.75)`, `blur(24px)`; at page bottom nav bottom is 12px above footer top and exactly matches the blog pagination position (nav bottom ~573.1 / footer ~585.1 / hr ~633.1 vs blog 573.9 / 585.9 / 633.9).
- Desktop 1440x900: nav stays horizontally centered in the content column.
- `hugo` build exits 0.

**Next Steps:**
- Review mobile light/dark glass appearance and hover state; no branch, commit, or push performed.
## 2026-12-20 (follow-up): Mobile Compact Title/Date in Expanded Blog List
**Task:** Make the title and date in expanded blog list entries much smaller and tighter on mobile only, keeping the title uppercase.

**Changes:**
- `assets/scss/style.scss`: added a `@media (max-width: 768px)` block scoped to `.list-expanded-block`:
  - `.list-expanded-title`: `font-size: 0.85rem` (15.3px, was 21.6px), `line-height: 1.05` (was 1.3).
  - `> .date`: `font-size: 0.72rem` (12.96px, was 19.8px), `line-height: 1.05`.
  - Title remains uppercase via the existing `text-transform: uppercase`; desktop values unchanged.

**Verification:**
- Playwright Chrome: mobile 390px title 15.3px / line-height 16.05px, date 12.96px / 13.6px, uppercase retained; desktop 1440px still 21.6px / 19.8px.
- Hugo build exits 0.

**Next Steps:**
- User may choose a less aggressive h6/p-size variant (18px) or an even smaller micro variant; current compact values are easy to tune.
### 2026-12-20 (follow-up tune): Mobile Expanded List Title/Date = 18px
- After the compact trial (15.3px / 13px) was judged too small, updated `@media (max-width: 768px) .list-expanded-block` so both `.list-expanded-title` and `> .date` use `font-size: 1rem` (18px, matching p size) while keeping `line-height: 1.05` (18.9px) and uppercase title.
- Verified with Playwright: mobile title/date both 18px / 18.9px; desktop unchanged (21.6px / 19.8px). Hugo build exits 0.
### 2026-12-20 (follow-up tune): Mobile Expanded List Date = 16px
- Mobile-only `.list-expanded-block > .date` changed to `font-size: 16px` (line-height 1.05 = 16.8px); expanded-list title remains 18px on mobile and desktop values unchanged (21.6px / 19.8px).
### 2026-12-20 (follow-up tune): Theme Default Set to Light
- Updated `static/js/theme-toggle.js` fallbacks from `'dark'` to `'light'` (initial theme, DOMContentLoaded init, toggle fallback, and optional unload rollback) so the runtime default matches `data/colors.yml` `default: light`.
## 2026-12-22: Removed Mobile Pinned ETC Subpage Title

**Task & Decisions:**
- User disliked the pinned page title label shown below the mobile navbar when entering ETC subpages (AI Generators, Digital Love, Gigs, Quotes, Books, Gallery). Removed it entirely on mobile.

**Changes:**
- `layouts/partials/header_navigation.html`: removed the `.mobile-current-etc-page` pinned title links and restored all ETC submenu entries (the current page was previously hidden from the dropdown because it was shown as the pinned label). Removed the extra `.mobile-etc-nav-item` class.
- `assets/scss/style.scss`: removed all pinned-label / unified-glass rules (`:has(.mobile-current-etc-page)` glass heights, L-shaped `clip-path`, pinned-label positioning/background, `$mobile_pinned_label_height`, pinned ETC content top padding). Restored `.etc-sub-nav` `top: calc(100% + 8px)` and the theme-toggle `margin-top: 1.2em`; kept the standard `7.03em` open-menu navbar glass height.
- `static/js/mobile-etc-menu.js`: removed the `syncPinnedGlass()` measurement/observer code; kept open-menu close-on-click/scroll behavior.

**Verification:**
- Hugo production-like build completes (679 pages); only the pre-existing `/gallery/2025/IMG20251102162624.webp` metadata warning remains.
- No references to `mobile-current-etc-page`, `has-unified-etc-glass`, or pinned-label CSS variables remain.

**Next Steps:**
- Review mobile ETC dropdown and subpage top spacing on a real device.
- Suggest creating a branch and committing these changes; no commit or push performed.

### 2026-12-22 (follow-up): Mobile ETC Toggle Triangle

- Added a CSS-only classic triangle via `.mobile-etc-menu > summary::after` (inline-block, border triangle using `currentColor`) in `assets/scss/style.scss`.
- Collapsed state points up (`border-bottom`), expanded state `[open]` points down (`border-top`); inherits hover/active colors and stays hidden on desktop because it lives in the mobile-only media query.

### 2026-12-22 (follow-up): Reverted ETC Triangle & Halved Expanded List Gap

- Reverted the mobile ETC toggle triangle (`assets/scss/style.scss` summary `::after` rules removed).
- Halved the spacing between blog entries on the expanded list by adding `.list-expanded-block article { margin-bottom: 4em; }` (was inherited `8em`), reducing the visual gap from 144px to 72px mobile and 160px to 80px desktop.

### 2026-12-22 (fix): Mobile ETC Theme Symbol Glass Overflow

- Cause: while cleaning up the pinned-title styles, the ETC submenu theme-toggle spacing was restored from `5px` to `1.2em`, pushing the star ~13px lower than the glass height (`calc(100% + 7.03em)`) was tuned for, so it fell outside the blurred backdrop.
- Fix: restored `#mobile-theme-toggle { margin-top: 5px; }` inside `.etc-sub-nav` in `assets/scss/style.scss`.
