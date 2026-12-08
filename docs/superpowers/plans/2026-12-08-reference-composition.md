# Reference composition implementation plan

Goal: preserve the reference composition as closely as possible for Vision
dakwah and kajian posts, with an actual screenshot feedback loop.

Architecture: analyze the source image before designing. Feed the composition
analysis and source image into generation; render, inspect geometry and source
text, then have Vision compare reference and every content slide. At most two
revisions (three renders). Deliver only an accepted result. Native text remains
exact; no Figma/Canva dependency, classic fallback, or post-generation auto-fit.

Constraints: existing Telegram commands and output ratios remain; built-in
Vision presets including rejected pilots use this workflow. User dakwah
references also use it. Uploaded kajian photos remain background inputs while
the selected preset is the composition reference. Classic presets stay intact.

- [x] Add a testable bounded review orchestrator and strict result validation.
  Test reject/repair/accept, persistent rejection, excessive content, and
  geometry overriding a model's approval before implementation.
- [x] Add reference analysis, detailed layout coordinates/type hierarchy,
  paired-image review and repair context to Gemini calls. Fail on malformed
  output; no pass when review service fails.
- [x] Add read-only geometry/content inspection to Browser Rendering. Keep
  browser rendering separate from sending Telegram results. Disable Vision
  auto-fit and preserve the chosen composition across carousel slides/ratios.
- [x] Replace both pilot routes and silent Vision fallbacks in the pipeline;
  persist review attempts/feedback as text metadata for diagnostics. Run local
  mocked request tests, existing checks and typecheck; use a live isolated
  preview when credentials and runtime bindings are available.

Acceptance: no album sent before all content slides pass; malformed review,
missing exact content, overflow or repeat visual rejection cannot send a post.
API/image failures remain visible. No claim of live visual quality from mocks.

Verification: 247 existing checks, reference workflow/request tests, eight
Chromium inspection cases and TypeScript checks pass. An isolated live Mist
Serif kajian preview required two renders: date and venue anchor drift rejected
the first render; the repair passed local geometry and paired-image review.
The final PNG was also inspected against the original. Dakwah uses the same
workflow but has not received a live visual integration check. Font identity
remains approximate with the bundled fonts. No deployment or Telegram send.

Follow-up request: include the main logo in isolated previews as in production;
use Call Center and a green Rekening Infaq badge; maximize only the headline
inside its measured box; vary kajian scenery from the spatial analysis without
feeding original lettering pixels to the image model. General Vision auto-fit
remains disabled. Current verification: 251 checks, workflow/request checks,
ten Chromium cases and TypeScript pass.

Live follow-up verification is incomplete: image generation initially retained
source writing, and passing the full typography analysis into a fresh image
prompt caused spurious lettering. The final background prompt now contains
only scenery, object bounds and empty regions. A regression test also catches
`subtitle` being mistaken for `title`; fitting and anchor selection now use
whole role tokens. Local rerender confirms the headline is restored to its
proper area with all four logos and updated footer labels, but the saved
generated backdrop still overlaps the speaker. No final accepted follow-up PNG
is claimed. Gemini reached the daily free-tier quota (429), and the fallback
returned 503, preventing a further live render/review. No deployment.
