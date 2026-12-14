# Jobs Wrapped (seasonal)

Public page at `/wrapped` (served as the hash route `/#/wrapped`) for building shareable job-search recap cards
(story 1080x1920, slide 1920x1080). Everything lives in this folder: styles are
scoped under `.wrapped-root`, and the route is lazy-loaded, so its fonts and CSS
never reach the main bundle.

The deck (card order, disabled cards, and the user's name or their choice to
leave it off every card) is shared by both formats and saved in localStorage as
`cl_wrapped_deck`. Every editable text is
saved as `cl_wrapped_texts`, grouped by card: it starts as the default texts and
each edit replaces its own field. The busiest-month pick and its random bar
heights are saved as `cl_wrapped_months`. An uploaded contact photo is
shrunk to a small JPEG in the browser and saved as `cl_wrapped_photo`; it is
never sent anywhere. The chosen theme (Classic, LinkedIn or Riso print) is
saved as `cl_wrapped_theme`. Reset Everything clears all five.

Contact-card QR codes are generated in the browser from the links the user
enters, with `qrcode-generator` (used only by this feature).

Share and Download work entirely in the browser; nothing is uploaded. The
cards that aren't removed, plus the closing promo card, are rendered at full
size off screen and drawn to JPEGs with `modern-screenshot`. Download saves
one zip (`stories/` and `slides/`) built with `fflate`; sharing offers the OS
share sheet where the browser supports sharing files, a LinkedIn carousel
PDF (`jspdf`) and, for LinkedIn, Facebook, WhatsApp and Instagram, saving the
images then opening the network's composer. Both ask for the consent box
first.

The glowing sidebar entry is `nav/WrappedNavItem.tsx`, rendered by
`src/layout/Sidebar/Navigation/index.tsx`.

## Removing it

1. Delete `src/features/wrapped/`.
2. In `src/App.tsx`, remove the `WrappedView` lazy import and the `/wrapped` route.
3. In `src/main.tsx`, remove the `wrappedHashRouteUrl` import and redirect.
4. In `worker/src/hashRoutePaths.ts`, remove `'/wrapped'` (plus its tests in
   `worker/src/__tests__/`).
5. In `src/layout/Sidebar/Navigation/index.tsx`, remove the `WrappedNavItem`
   import and the element rendering it.
6. Uninstall the feature's libraries:
   `npm uninstall qrcode-generator modern-screenshot fflate -w apps/web`
   (`jspdf` and `file-saver` are used by the rest of the app; keep them).
7. Optional: drop the `features` alias from `vite.config.ts` and `vitest.config.ts`
   if nothing else uses it.
