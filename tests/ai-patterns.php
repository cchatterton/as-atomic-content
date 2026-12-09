<?php
/**
 * Run with: wp eval-file tests/ai-patterns.php on a disposable WordPress site.
 */

$palette = array( array( 'slug' => 'contrast-3', 'color' => '#862b96' ) );
$classes = asac_ai_classes_from_css( '.feature { padding: 1rem; }', $palette );
if ( ! in_array( 'feature', $classes, true ) ) {
	throw new RuntimeException( 'Existing CSS class was not discovered for the prompt.' );
}

$css_context = asac_ai_css_for_prompt( '.site-default{color:red}' . str_repeat( 'x', 2000 ) . '.font-lg{font-size:2rem}', 200 );
if ( false === strpos( $css_context, '.site-default' ) || false === strpos( $css_context, '.font-lg' ) ) {
	throw new RuntimeException( 'Optional CSS context lost the beginning or end.' );
}

echo "AI Pattern Gen CSS context checks passed.\n";
