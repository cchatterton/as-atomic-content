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

echo "AI Generate CSS context checks passed.\n";

/** Verify preferred OpenAI models remain the default without blocking other connectors. */
class ASAC_Test_Prompt {
	public $calls = array();
	public function using_provider( $provider ) {
		$this->calls[] = array( 'provider', $provider );
		return $this;
	}
	public function using_model_preference( $preference ) {
		$this->calls[] = array( 'preference', $preference );
		return $this;
	}
}
$previous_settings = get_option( 'asac_ai_provider_settings', array() );
update_option( 'asac_ai_provider_settings', array(), false );
$automatic = asac_ai_use_provider( new ASAC_Test_Prompt(), 'generation' );
if ( $automatic->calls !== array( array( 'preference', array( 'openai', 'gpt-6.2-astra' ) ) ) ) {
	throw new RuntimeException( 'Automatic generation lost the Astra preference.' );
}
$analysis = asac_ai_use_provider( new ASAC_Test_Prompt(), 'analysis' );
if ( $analysis->calls !== array( array( 'preference', array( 'openai', 'gpt-6.1-sol' ) ) ) ) {
	throw new RuntimeException( 'Automatic mockup analysis lost the Sol preference.' );
}
update_option( 'asac_ai_provider_settings', array( 'generation' => 'raiven' ), false );
$raiven = asac_ai_use_provider( new ASAC_Test_Prompt(), 'generation' );
if ( $raiven->calls !== array( array( 'provider', 'raiven' ) ) ) {
	throw new RuntimeException( 'Explicit non-OpenAI connector was not respected.' );
}
update_option( 'asac_ai_provider_settings', $previous_settings, false );
echo "AI Generate provider preference checks passed.\n";
