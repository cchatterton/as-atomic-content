=== AS Atomic Content ===
Tags: acf, custom-post-types, content
Requires at least: 6.3
Stable tag: 0.4.22
Requires PHP: 7.4
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Manage ACF cards and rows alongside native WordPress patterns in one Atoms menu.

== Description ==

AS Atomic Content provides ACF-backed Cards and Rows and links to WordPress-native Patterns. Atoms > Help offers file-backed guides with dynamic topics and section navigation. It ships ACF Local JSON for the existing Card Markup field group and post type definitions. The card and row post type slugs, original ACF keys, and card_markup field key are retained for compatibility with existing content.

Atoms > AI Generate uses WordPress 7's AI Client and any compatible configured connector. Atoms > AI Settings can choose a provider for mockup analysis and block generation, or leave each on automatic selection. Pasted mockups are always sent for image analysis; a connector that cannot read them returns an explicit error. Text-only connectors can generate markup from written guidance when no mockup is pasted. It uses relevant rules from AS Local CSS's active frontend bundle and TN Pallet's editor palette. Choose Atomic Pattern to paste one temporary mockup. The collapsed Prompt customisation section contains optional written guidance and output modes. Its default mode finds the nearest match using existing classes and class-based presets without custom CSS; other modes allow variable-based Additional CSS or a pixel-perfect match to the pasted image. Card and Complex Pattern are under development; Complex Pattern shows three future viewport mockup targets. The full AI response is collapsed below the copyable Gutenberg markup. Images are not stored in Media Library. Optional CSS sources can be added by an administrator.

Each Card editor has a Where this Card is used meta box. Its on-demand scan lists editable content containing AlphaBlock and AlphaCard references to the Card, with links to the containing post, Row, or Pattern. Direct PHP calls and downstream placements of shared Rows or synced Patterns are not enumerated.
Completed scan results and the last scanned date and time are saved on the Card and reloaded when the editor opens. An interrupted scan does not replace the previous results.

Advanced Custom Fields 6.1 or later is required for Cards, Rows, and the one-time legacy Pattern migration. On activation or update, legacy Pattern posts are copied to native wp_block patterns with Not synced status. The migration runs in batches, resumes safely, and keeps the source posts for recovery. Atoms > Patterns opens the native pattern manager. The hidden legacy Pattern posts keep their signed-in front-end URLs; anonymous visits return 404. Cards and Rows retain their existing visibility settings.

== Installation ==

1. Install and activate Advanced Custom Fields 6.1 or later.
2. Upload and activate AS Atomic Content.
3. Use Atoms > Cards, Rows, Patterns, AI Generate, AI Settings, or Help in WordPress admin. Patterns opens the native Site Editor; Help explains the component workflow.
4. On sites with existing ACF definitions, review ACF's JSON sync screen before making further changes to those definitions.

== Changelog ==

= 0.4.22 =
* Restore Sol and Astra as preferred OpenAI models, with fallback to other compatible connectors.
* Always send a pasted mockup for analysis instead of silently skipping it after a capability check.
* Show the last generation stage and prompt size in credential-free diagnostics when a server returns an opaque error.

= 0.4.21 =
* Let the WordPress AI Client select any compatible configured provider rather than requiring OpenAI models.
* Add AI Settings for automatic or explicit provider choice for mockup analysis and block markup.
* Explain when a pasted mockup cannot be read by the currently configured connector.

= 0.4.20 =
* Put optional guidance and the three output modes inside a collapsed Prompt customisation accordion.

= 0.4.19 =
* Add three Atomic Pattern output modes: nearest without custom CSS, nearest with variable-based CSS, and pixel-perfect to the mockup.
* Default to the nearest match without custom CSS; keep all generated CSS in per-block Additional CSS instead of HTML style attributes.

= 0.4.18 =
* Include global site CSS variables in the compact Astra context.
* Prefer existing CSS variables and rem units when per-block Additional CSS is needed.

= 0.4.17 =
* Include the site's spacing tokens and utility class rules in the Astra generation context.
* Prefer a suitable spacing utility over per-block Additional CSS, while retaining Additional CSS for unmatched spacing.

= 0.4.16 =
* Ask Astra for saved block HTML without inline style attributes.
* Use class-based native presets and existing site classes; put other custom declarations in the relevant block's Additional CSS.

= 0.4.15 =
* Include a compact inventory of existing visual-effect CSS in the Astra generation request.
* Prefer shared site classes for matching effects instead of duplicating them in block Additional CSS.

= 0.4.14 =
* Remove example-specific class preferences from the CSS selection and generation prompt.
* Give the model the full inventory of site class names while keeping the rule excerpt compact.

= 0.4.13 =
* Use gpt-6.1-sol for mockup analysis and gpt-6.2-astra for block generation.
* Send relevant AS Local CSS rules and available class names instead of the full CSS bundle in the generation request.
* Prefer editable blocks for visible symbols and reuse existing site classes before adding custom CSS.

= 0.4.12 =
* Require gpt-6.1-sol through the OpenAI connector for both mockup analysis and block generation, with no model fallback.
* Show the required model in connector diagnostics and report when it is unavailable.

= 0.4.11 =
* Keep the Generate button readable and its progress indicator aligned while a request is running.
* Move provider status and the Connectors link into AI connector diagnostics.
* Rename the actions Generate Block Markup and Copy Block Markup.

= 0.4.10 =
* Use one clipboard mockup for Atomic Pattern and show the three viewport targets under Complex Pattern's Under development heading.
* Collapse the full AI response beneath the copyable markup.
* Ask the AI to use WordPress 7 block-level Additional CSS instead of a separate site-wide CSS fallback.

= 0.4.9 =
* Put the clipboard mockups first in the Atomic Pattern workflow and move connector diagnostics below the design inputs.
* Keep guidance text at normal weight and use a consistent heading level for the three mockup targets.

= 0.4.8 =
* Rename the submenu AI Generate and start with Atomic Pattern, Card, and Complex Pattern choices.
* Keep generation on Atomic Pattern with three clipboard mockups before optional written guidance.
* Remove generated previews and direct draft Pattern saving; copy the markup for manual use.

= 0.4.7 =
* Show the native AI connector's Gutenberg markup directly, without a plugin block whitelist or serialization gate hiding the response.
* Remove the description-length and required-image checks; generate from any description and any pasted mockups present.
* Match the working prompt runner's markup, CSS fallback and setup response shape; show the full answer and separate fenced markup for Copy and draft saving.

= 0.4.6 =
* Treat palette colours and CSS classes as design guidance instead of rejecting generated blocks when a class or colour is absent from the references.
* Let safe inline Font Awesome markup live in native block content and keep empty icon tags valid when WordPress serializes them.
* Send the full AS Local CSS bundle to the text-only generation request for better use of existing site styles.

= 0.4.5 =
* Analyse pasted mockups in parallel, then generate blocks in a separate native AI request with a three-minute overall limit and step-by-step progress.
* Set explicit AI request timeouts, shorten CSS sent to the model, and cache optional CSS references while retaining full CSS for validation and previews.

= 0.4.4 =
* Added immediate in-place generation feedback, a spinner, elapsed-time updates, and a clear timeout or error message beside Generate.

= 0.4.3 =
* Kept AI Pattern Gen accessible regardless of provider probes, added copyable connector diagnostics, and surfaced native AI request errors.

= 0.4.2 =
* Matched AlphaBlock's configured-provider check and accepted JSON text output for image-guided generation. Image capability errors now appear when Generate is used.

= 0.4.1 =
* Linked the Atoms submenu to Settings > Connectors when image-capable AI is unavailable; an available generator no longer disables its Generate button during connector probing.

= 0.4.0 =
* Added AI Pattern Gen with clipboard mockups, native WordPress AI connector, optional design-source integrations, validation, previews, and draft Pattern saving.

= 0.3.6 =
* Saved completed Card usage scans and their timestamps as Card post meta, with saved results shown when reopening the Card editor.
* Replaced the scan introduction with the last scanned date and time; interrupted scans keep the previous snapshot.

= 0.3.5 =
* Added a Card editor meta box with an on-demand, paged scan for AlphaBlock and AlphaCard references in saved content.
* Linked results to editable posts, Rows, and Patterns; excluded AlphaBlock List mode and respected editor permissions.

= 0.3.4 =
* Renamed the overview guide to Our Composable Atoms and expanded it to include LOV, Palette, and Local CSS/JavaScript alongside Cards, Rows, and Patterns.

= 0.3.3 =
* Focused the Atomic Design guide on Brad Frost's five-stage methodology.
* Matched the Post Type Wrappers guide to the site's Edit Wrappers tabs, Add Row control, and Row selection workflow.

= 0.3.2 =
* Explain atomic design as Brad Frost's five-level interface methodology, distinct from this site's content tools.
* Describe post type wrapper positions and Reusable Rows using the Edit Wrappers screen.
* Remove historical Pattern migration details from editor guides.

= 0.3.1 =
* Replaced the initial Help topics with eleven standalone guides for atomic design, Cards, Rows, and native Patterns.
* Added Card Wizard, utility class, Echo, Row block, wrapper, sync status, usage, and category guidance.
* Removed links between Help guides while keeping WordPress admin and documentation links.

= 0.3.0 =
* Added Atoms > Help with separate editable HTML guides and a dynamic topic list.
* Added AJAX topic loading, section navigation, browser history, and ordinary-link fallback.
* Added practical guidance for Cards, tokens, reusable Rows, native Patterns, and category management.

= 0.2.5 =
* Added Settings > Pattern Categories for the native WordPress category manager.
* Kept Atoms limited to Cards, Rows, and Patterns.

= 0.2.4 =
* Removed Pattern Categories from Atoms, leaving Cards, Rows, and Patterns.
* Documented the Enter or comma step required to commit a new category before saving.

= 0.2.3 =
* Used the pattern taxonomy's configured management permission for its Atoms menu link.

= 0.2.2 =
* Added Atoms > Pattern Categories, linking to the native WordPress category manager.
* Kept the Atoms menu selected on the category manager screen and documented category assignment.

= 0.2.1 =
* Sent the native Patterns list back arrow to the WordPress Dashboard.

= 0.2.0 =
* Linked Atoms > Patterns to the native WordPress pattern manager.
* Added a resumable activation and update migration that copies legacy Patterns as Not synced native patterns.
* Hid the legacy Pattern editor while retaining the source posts for recovery.

= 0.1.2 =
* Enabled signed-in front-end viewing of Patterns while restricting anonymous pages, REST responses, search, and embeds.
* Marked Pattern pages noindex and excluded them from the core sitemap.

= 0.1.1 =
* Renamed the admin menu to Atoms, added an atom icon, and kept its three links visible on atomic content screens.

= 0.1.0 =
* Initial release with Cards, Rows, Patterns, and the existing Card Markup field group.
