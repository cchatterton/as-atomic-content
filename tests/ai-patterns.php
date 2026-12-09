<?php
/**
 * Run with: wp eval-file tests/ai-patterns.php on a disposable WordPress site.
 */

wp_set_current_user( 1 );

function asac_ai_test( $condition, $message ) {
	if ( ! $condition ) {
		throw new RuntimeException( $message );
	}
}

$palette = array(
	array( 'slug' => 'base-7', 'color' => '#e2f4f0' ),
	array( 'slug' => 'primary-3', 'color' => '#006f7f' ),
);
$classes = asac_ai_classes_from_css( '.feature { padding: 1rem; }', $palette );
asac_ai_test( in_array( 'feature', $classes, true ), 'Known CSS class was not discovered.' );

$plan = array( array(
	'name' => 'core/group',
	'attributes' => array( 'backgroundColor' => 'base-7', 'className' => 'feature' ),
	'innerBlocks' => array( array(
		'name' => 'core/heading',
		'attributes' => array( 'content' => 'Support', 'textColor' => 'primary-3' ),
		'innerBlocks' => array(),
	) ),
) );
asac_ai_test( ! is_wp_error( asac_ai_check_block_plan( $plan, $palette, $classes ) ), 'Valid native plan was rejected.' );

$unknown_class = $plan;
$unknown_class[0]['attributes']['className'] = 'invented-class';
asac_ai_test( is_wp_error( asac_ai_check_block_plan( $unknown_class, $palette, $classes ) ), 'Unknown class was accepted.' );

$unknown_colour = $plan;
$unknown_colour[0]['attributes']['backgroundColor'] = 'unapproved';
asac_ai_test( is_wp_error( asac_ai_check_block_plan( $unknown_colour, $palette, $classes ) ), 'Unknown palette slug was accepted.' );

$unknown_block = $plan;
$unknown_block[0]['innerBlocks'][0]['name'] = 'core/html';
asac_ai_test( is_wp_error( asac_ai_check_block_plan( $unknown_block, $palette, $classes ) ), 'Custom HTML block was accepted.' );

echo "AI Pattern Gen plan checks passed.\n";
