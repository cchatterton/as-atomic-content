# Changelog

All notable changes to AS Atomic Content are recorded here.

## 0.4.30 - 2026-12-09

- Return connector failures as JSON with HTTP 424 so the hosting gateway does not replace the useful WordPress error with a generic 502 page.
- Record caught AI exceptions in the WP Engine PHP error log for diagnosis without exposing them to editors.

## 0.4.29 - 2026-12-09

- Kept AI-generated atomic patterns focused on editable layout and styles, using native Image placeholders for icons and illustrations without supplied assets rather than invented embedded SVGs.
- Improved mockup analysis of asymmetric corners and directed no-custom-CSS output to mention visible features that available classes cannot reproduce.
- Allowed editable placeholder copy when mockup text is unclear.

## 0.4.28 - 2026-12-09

- Told AI Generate whether the site exposes the Buttons Block spacing control, so a hidden `blockGap` attribute is not treated as an editable setting.
- Directed markup generation to use an existing gap utility class when the spacing control is hidden, retaining per-block Additional CSS for modes that permit it.

## 0.4.27 - 2026-12-09

- Matched the Generate Block Markup and Copy Block Markup buttons in size and spacing.

## 0.4.26 - 2026-12-09

- Gave the markup model the pasted atomic mockup alongside Sol's analysis so small visual details survive the handoff.
- Prioritised native WordPress editor controls, including editable RichText Highlight, over equivalent site classes. Allowed WordPress-generated Highlight markup while keeping authored block CSS out of HTML style attributes.

## 0.4.25 - 2026-12-09

- Restored the 0.4.23 generator prompt at the user’s request, removing icon-specific sizing guidance introduced in 0.4.24.

## 0.4.24 - 2026-12-09

- Adjusted atomic mockup analysis to describe compact icon dimensions separately from group padding.
- Directed block generation to avoid stacking padding utilities onto shape classes when that enlarges an icon beyond the mockup.

## 0.4.23 - 2026-12-09

- Rolled AI Generate back to 0.4.20 behaviour at the user’s request. OpenAI Sol analyses pasted mockups, and Astra generates markup with the same prompt and UI flow as 0.4.20.

## 0.4.22 - 2026-12-09

- Restored Sol and Astra as preferred OpenAI models while keeping automatic fallback to other compatible connectors.
- Always analyse a pasted mockup; a failed capability probe no longer silently drops the image and generates less accurate markup.
- Added credential-free last-generation stage diagnostics and a clearer message for opaque HTTP 502 responses.

## 0.4.21 - 2026-12-09

- Removed the OpenAI-only Sol/Astra requirement and let WordPress select a compatible configured provider for each generation step.
- Added AI Settings under Atoms to choose providers for mockup analysis and markup generation, with automatic selection as the default.
- Surface when a provider cannot read a pasted image while allowing text-guided markup generation.

## 0.4.20 - 2026-12-09

- Moved optional guidance and all three Atomic Pattern output modes into a collapsed Prompt customisation accordion.

## 0.4.19 - 2026-12-09

- Added three Atomic Pattern modes: nearest with no custom CSS, nearest with variable-based custom CSS, and pixel-perfect to the pasted mockup.
- Made the no-custom-CSS mode the first and default choice; each mode uses a distinct Astra instruction while sharing the same cached mockup analysis on the open page.

## 0.4.18 - 2026-12-09

- Added global site CSS variable definitions and palette variable guidance to the compact Astra prompt.
- Asked Astra to prefer existing variables and `calc()` before literals, and `rem` before `px` for authored lengths.

## 0.4.17 - 2026-12-09

- Included the effective spacing tokens and utility rules in Astra's context even when their original CSS chunk was omitted.
- Asked Astra to use a suitable spacing class before writing one-off gap or padding in Additional CSS.

## 0.4.16 - 2026-12-09

- Directed Astra to omit all inline HTML style attributes from generated block markup.
- Kept class-based native presets and existing site classes, with custom values in per-block `style.css` and the matching `has-custom-css` class.

## 0.4.15 - 2026-12-09

- Included existing visual-effect rules, including pseudo-element effects, in the compact Astra context.
- Asked Astra to reuse a matching shared class rather than recreate its effect in per-block Additional CSS.

## 0.4.14 - 2026-12-09

- Removed example-specific class preferences so mockup content drives the CSS rule selection.
- Sent the full site class inventory while retaining the compact CSS rule excerpt.

## 0.4.13 - 2026-12-09

- Used `gpt-6.1-sol` for mockup analysis and `gpt-6.2-astra` for block generation.
- Replaced the full AS Local CSS bundle in the generation prompt with up to 16 KB of relevant site rules and a class list.
- Asked the model to keep visible symbols in editable blocks and reuse existing classes before adding CSS.

## 0.4.12 - 2026-12-09

- Required `gpt-6.1-sol` through the OpenAI connector for both mockup analysis and block generation, without automatic model fallback.
- Included the required model in connector diagnostics and surfaced an unavailable-model error.

## 0.4.11 - 2026-12-09

- Kept the Generate button high contrast during processing and aligned its progress indicator with the label.
- Moved provider status and the Connectors link into AI connector diagnostics.
- Renamed the actions Generate Block Markup and Copy Block Markup.

## 0.4.10 - 2026-12-09

- Reduced Atomic Pattern to one clipboard mockup and moved the three viewport targets under Complex Pattern's Under development heading.
- Collapsed Full AI response beneath the copyable markup.
- Directed generation to use WordPress 7 per-block Additional CSS (`style.css`) on the relevant blocks instead of a separate site-wide CSS fallback.

## 0.4.9 - 2026-12-09

- Put the clipboard mockups first in the Atomic Pattern workflow and moved connector diagnostics below the design inputs.
- Kept guidance text at normal weight and used a consistent heading level for the three mockup targets.

## 0.4.8 - 2026-12-09

- Renamed Atoms > AI Pattern Gen to AI Generate and added Atomic Pattern, Card, and Complex Pattern choices.
- Kept generation available for Atomic Pattern; Card and Complex Pattern show Under development.
- Placed the three clipboard mockups before optional written guidance, and removed generated previews and direct draft Pattern saving.

## 0.4.7 - 2026-12-09

- Removed plugin-specific generation gates for minimum description length, required images, allowed block types, allowed attributes, and block serialization.
- Matched the working prompt runner's fenced block markup, optional CSS fallback and brief setup response; displayed the full answer while separating markup for Copy and preview.
- Kept pasted mockups in the AI request path and made draft Pattern saving available without a plugin content-shape check.

## 0.4.6 - 2026-12-09

- Stopped rejecting AI output solely because a class or colour is absent from the two built-in design references.
- Allowed sanitized inline Font Awesome markup inside native text blocks and normalized empty icon tags to keep WordPress block serialization valid.
- Sent the full AS Local CSS bundle to the text-only generation step so the model can see the site's existing styles.

## 0.4.5 - 2026-12-09

- Analysed one to three pasted mockups in parallel, then generated blocks in a separate native AI request so the form shows which stage is running or failed.
- Set an 85-second outbound timeout for each native AI request and a three-minute overall browser limit.
- Reduced CSS sent to the model while retaining full active CSS for class validation and previews; cached optional CSS references briefly.

## 0.4.4 - 2026-12-09

- Put generation progress and errors beside the Generate button, with a spinner, elapsed-time updates, and a three-minute timeout.
- Explained that refreshing the page clears temporary clipboard mockups and surfaced non-JSON HTTP failures.

## 0.4.3 - 2026-12-09

- Always show the AI Pattern Gen page and keep Generate available, regardless of provider detection.
- Added copyable, credential-free WordPress AI diagnostics and a Settings > Connectors link on the page.
- Submit image requests directly to the native AI client and report its error code when generation fails.

## 0.4.2 - 2026-12-09

- Matched AlphaBlock's native configured-provider check so a configured OpenAI connector opens AI Pattern Gen.
- Removed the structured JSON capability requirement from image generation and parsed JSON returned as text, with block validation unchanged.
- Reported missing image interpretation capability only when the user submits a mockup.

## 0.4.1 - 2026-12-09

- Linked the Atoms submenu to Settings > Connectors when no image-capable AI connector is available, instead of presenting a disabled Generate button.
- Matched TN Pallet's explicit image MIME capability probe for native WordPress AI connectors.

## 0.4.0 - 2026-12-09

- Added Atoms > AI Pattern Gen for a description and up to three temporary clipboard mockups for mobile, tablet, and desktop.
- Integrated the WordPress AI Client, AS Local CSS's live frontend bundle, TN Pallet's editor palette, and optional additional CSS references.
- Generated native blocks with WordPress's own serializer and validity check before preview, copy, or draft unsynced Pattern creation.

## 0.3.6 - 2026-12-05

- Saved each completed Card usage scan and its timestamp on the Card, and restored saved results when reopening its editor.
- Replaced the scan introduction with the last scanned date and time; interrupted scans keep the previous snapshot.

## 0.3.5 - 2026-12-05

- Added a Where this Card is used meta box with an on-demand, bounded scan of saved block content and clickable edit links.
- Recognised nested AlphaBlocks, JSON and runtime Card selections, AlphaCard's shared and legacy selectors, and native Pattern sources while excluding AlphaBlock List mode.
- Restricted scan requests and returned content by editing permissions; documented direct PHP and indirect shared-content limits.

## 0.3.4 - 2026-11-15

- Renamed the overview guide to Our Composable Atoms and explained the wider system of Cards, Rows, Patterns, LOV, Palette, and Local CSS/JavaScript.

## 0.3.3 - 2026-11-15

- Focused the Atomic Design guide on Brad Frost's five levels and linked to his methodology chapter, leaving site-specific content tools to the separate overview.
- Updated the Post Type Wrappers guide to match the site's Edit Wrappers tabs, Add Row control, Row selector, and shared change scope.

## 0.3.2 - 2026-11-15

- Rewrote the Atomic Design guide around Brad Frost's five levels and clarified how this site's content tools apply the idea.
- Corrected the post type wrappers guide to use the Edit Wrappers screen and its named Reusable Rows positions.
- Removed old Pattern migration history from editor-facing guides.

## 0.3.1 - 2026-11-15

- Replaced the initial Help topics with eleven standalone guides matching the site's Card, Row, and Pattern workflows.
- Covered Card Wizard, utility classes, Echo, the reusable Row block, post type wrappers, and synced and unsynced Patterns.
- Removed cross links between guides while retaining WordPress admin and native Pattern documentation links.

## 0.3.0 - 2026-11-15

- Added Atoms > Help with file-backed guides for Cards, merge tokens, reusable Rows, native Patterns, component choice, and common questions.
- Added an AJAX-loaded guide reader with dynamic topic navigation, section links, browser history, and a no-JavaScript fallback.
- Linked the guides to relevant WordPress admin screens and official native Pattern documentation.

## 0.2.5 - 2026-11-15

- Added Settings > Pattern Categories, linking to WordPress's native pattern category manager.
- Kept Settings selected while managing pattern categories; Atoms still has only Cards, Rows, and Patterns.

## 0.2.4 - 2026-11-15

- Removed Pattern Categories from the Atoms submenu, restoring its three content links.
- Clarified that a new category must be committed with Enter or comma before saving a pattern.

## 0.2.3 - 2026-11-15

- Used the native pattern taxonomy's configured management capability for the Atoms menu link.

## 0.2.2 - 2026-11-15

- Linked Atoms > Pattern Categories to WordPress's native pattern category manager.
- Kept Atoms visible and selected on the category manager screen.
- Documented how to commit and save category assignments in the native pattern editor.

## 0.2.1 - 2026-11-14

- Changed the native Patterns list back arrow to return to the WordPress Dashboard.

## 0.2.0 - 2026-11-13

- Linked Atoms > Patterns to the native WordPress pattern manager.
- Added automatic, resumable migration of legacy Pattern posts to native unsynced patterns on activation or update.
- Hid the legacy Pattern editor while retaining source posts and signed-in URLs for recovery.

## 0.1.2 - 2026-11-04

- Enabled front-end Pattern viewing for signed-in users.
- Returned 404 to anonymous Pattern requests and blocked anonymous REST, search, and oEmbed exposure.
- Marked Pattern pages noindex and excluded them from the core sitemap.

## 0.1.1 - 2026-11-03

- Renamed the WordPress admin menu to Atoms and added an atom icon.
- Kept the Cards, Rows, and Patterns submenu visible and scrolled the desktop sidebar to it on those screens.

## 0.1.0 - 2026-11-02

- Added ACF-backed Cards, Rows, and Patterns post types under one WordPress admin menu.
- Preserved the supplied Card Markup field group and the existing card and row ACF identifiers.
