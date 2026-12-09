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
asac_ai_test( ! is_wp_error( asac_ai_check_block_plan( $unknown_class, $palette, $classes ) ), 'A class absent from the CSS blocked generation.' );

$icon_plan = $plan;
$icon_plan[0]['innerBlocks'][0]['name'] = 'core/paragraph';
$icon_plan[0]['innerBlocks'][0]['attributes'] = array( 'content' => '<i class="fa-solid fa-people-group" aria-hidden="true"></i>' );
$icon_result = asac_ai_check_block_plan( $icon_plan, $palette, $classes );
asac_ai_test( ! is_wp_error( $icon_result ) && false !== strpos( $icon_result[0]['innerBlocks'][0]['attributes']['content'], 'fa-people-group' ) && false !== strpos( $icon_result[0]['innerBlocks'][0]['attributes']['content'], '&nbsp;' ), 'Font Awesome inline markup was removed or left empty.' );

$unknown_colour = $plan;
$unknown_colour[0]['attributes']['backgroundColor'] = 'unapproved';
asac_ai_test( ! is_wp_error( asac_ai_check_block_plan( $unknown_colour, $palette, $classes ) ), 'A colour outside the palette blocked generation.' );

$unknown_block = $plan;
$unknown_block[0]['innerBlocks'][0]['name'] = 'core/html';
asac_ai_test( is_wp_error( asac_ai_check_block_plan( $unknown_block, $palette, $classes ) ), 'Custom HTML block was accepted.' );

$css_context = asac_ai_css_for_prompt( '.site-default{color:red}' . str_repeat( 'x', 2000 ) . '.font-lg{font-size:2rem}', 200 );
asac_ai_test( false !== strpos( $css_context, '.site-default' ) && false !== strpos( $css_context, '.font-lg' ), 'CSS context lost defaults or utility rules.' );

$request = new WP_REST_Request( 'POST', '/asac/v1/ai-patterns/generate' );
$request->set_param( 'description', 'Build a responsive support section.' );
$request->set_param( 'analyses', array() );
$response = asac_ai_generate( $request );
asac_ai_test( is_wp_error( $response ) && 'asac_analysis' === $response->get_error_code(), 'Generate accepted missing mockup analyses.' );

echo "AI Pattern Gen plan checks passed.\n";
