/**
 * The client page's fonts, served with the app instead of from Google Fonts: the @font-face rules land
 * in the app's CSS and the font files in /assets (cached for a year, public/_headers). Each file only
 * downloads when the page shows a character of its range in that face, so the admin (Inter and
 * Fraunces, src/lib/adminFonts.ts) and a French page never fetch the Arabic files.
 * Family names carry "Variable" (the fontsource packages' names): see src/index.css and tailwind.config.js.
 */
// Bodoni Moda with its optical-size axis, like the Google link had (font-optical-sizing: auto in index.css).
import '@fontsource-variable/bodoni-moda/opsz.css';
import '@fontsource-variable/bodoni-moda/opsz-italic.css';
import '@fontsource-variable/jost/wght.css';
import '@fontsource-variable/cairo/wght.css';
import '@fontsource/amiri/400.css';
import '@fontsource/amiri/700.css';
