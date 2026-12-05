<?php
/** Run with WP-CLI eval-file on a disposable WordPress installation. */

if ( ! function_exists( 'asac_card_usage_scan_page' ) ) {
	throw new RuntimeException( 'Activate AS Atomic Content before running this test.' );
}

function asac_card_usage_test_assert( $condition, $message ) {
	if ( ! $condition ) {
		throw new RuntimeException( $message );
	}
}

function asac_card_usage_test_block( $name, $data, $children = array() ) {
	return serialize_block(
		array(
			'blockName'    => $name,
			'attrs'        => array( 'name' => $name, 'data' => $data ),
			'innerBlocks'  => $children,
			'innerHTML'    => '',
			'innerContent' => $children ? array( null ) : array(),
		)
	);
}

wp_set_current_user( 1 );
$created = array();
try {
	$card_id = wp_insert_post( array( 'post_type' => 'card', 'post_status' => 'publish', 'post_title' => 'Card usage test target' ), true );
	asac_card_usage_test_assert( ! is_wp_error( $card_id ), 'Could not create test Card.' );
	$created[] = $card_id;
	$other_id = wp_insert_post( array( 'post_type' => 'card', 'post_status' => 'publish', 'post_title' => 'Card usage test other' ), true );
	asac_card_usage_test_assert( ! is_wp_error( $other_id ), 'Could not create second test Card.' );
	$created[] = $other_id;

	$alpha = asac_card_usage_test_block( 'acf/alphablock', array( 'json' => wp_json_encode( array( 'card' => $card_id, 'show_as' => 'card' ) ) ) );
	$nested = serialize_block( array( 'blockName' => 'core/group', 'attrs' => array(), 'innerBlocks' => parse_blocks( $alpha ), 'innerHTML' => '', 'innerContent' => array( null ) ) );
	$shared = asac_card_usage_test_block( 'acf/alphacard', array( 'card' => (string) $card_id, 'cards' => 1, 'cards_0_token_values' => '{}' ) );
	$list = asac_card_usage_test_block( 'acf/alphablock', array( 'json' => wp_json_encode( array( 'card' => $card_id, 'show_as' => 'list' ) ) ) );
	$override = asac_card_usage_test_block( 'acf/alphablock', array( 'json' => wp_json_encode( array( 'card' => $other_id, 'show_as' => 'list' ) ), 'card' => $card_id, 'show_as' => 'card' ) );
	$legacy = asac_card_usage_test_block( 'acf/alphacard', array( 'cards' => 2, 'cards_0_card' => $card_id, 'cards_1_card' => $other_id ) );
	asac_card_usage_test_assert( asac_card_usage_find_matches( parse_blocks( $nested . $shared ), $card_id ) === array( 'AlphaBlock', 'AlphaCard' ), 'Nested parser match failed.' );

	foreach ( array(
		array( 'post_type' => 'page', 'post_title' => 'Card usage test positive', 'post_content' => $nested . $shared ),
		array( 'post_type' => 'page', 'post_title' => 'Card usage test list only', 'post_content' => $list ),
		array( 'post_type' => 'row', 'post_title' => 'Card usage test legacy row', 'post_content' => $legacy ),
		array( 'post_type' => 'wp_block', 'post_title' => 'Card usage test pattern', 'post_content' => $override ),
	) as $source ) {
		$source['post_status'] = 'publish';
		$source['post_content'] = wp_slash( $source['post_content'] );
		$id = wp_insert_post( $source, true );
		asac_card_usage_test_assert( ! is_wp_error( $id ), 'Could not create test source.' );
		$created[] = $id;
	}
	asac_card_usage_test_assert( asac_card_usage_find_matches( parse_blocks( get_post( $created[2] )->post_content ), $card_id ) === array( 'AlphaBlock', 'AlphaCard' ), 'Stored parser match failed: ' . get_post( $created[2] )->post_content );

	$found = array();
	asac_card_usage_test_assert( 'Last scanned: Never' === asac_card_usage_last_scan_label( $card_id ), 'New Card should show no previous scan.' );
	for ( $page = 1; ; ++$page ) {
		$result = asac_card_usage_scan_page( $card_id, $page );
		foreach ( $result['items'] as $item ) {
			$found[ $item['title'] ] = $item;
		}
		$saved_label = asac_card_usage_record_page( $card_id, 'cardusagetest123456', $page, $result );
		asac_card_usage_test_assert( ! is_wp_error( $saved_label ), 'Scan page could not be saved.' );
		if ( $page >= $result['pages'] ) {
			break;
		}
	}

	asac_card_usage_test_assert( isset( $found['Card usage test positive'] ), 'Nested AlphaBlock or shared AlphaCard was missed.' );
	asac_card_usage_test_assert( $found['Card usage test positive']['blocks'] === array( 'AlphaBlock', 'AlphaCard' ), 'Positive block labels were wrong: ' . wp_json_encode( $found['Card usage test positive']['blocks'] ) );
	asac_card_usage_test_assert( ! isset( $found['Card usage test list only'] ), 'List mode falsely counted as Card use.' );
	asac_card_usage_test_assert( isset( $found['Card usage test legacy row'] ), 'Legacy AlphaCard row was missed.' );
	asac_card_usage_test_assert( isset( $found['Card usage test pattern'] ), 'Pattern AlphaBlock override was missed.' );
	asac_card_usage_test_assert( false !== strpos( $found['Card usage test pattern']['edit_url'], 'site-editor.php' ), 'Pattern edit link did not open the Site Editor.' );
	$scan = get_post_meta( $card_id, '_asac_card_usage_scan', true );
	asac_card_usage_test_assert( is_array( $scan ) && ! empty( $scan['scanned_at'] ) && count( $scan['items'] ) === count( $found ), 'Completed scan was not stored on the Card.' );
	asac_card_usage_test_assert( $saved_label === asac_card_usage_last_scan_label( $card_id ) && false !== strpos( $saved_label, 'Last scanned:' ), 'Last scanned time was not displayed.' );
	$saved_items = array();
	foreach ( asac_card_usage_saved_items( $card_id ) as $item ) {
		$saved_items[ $item['title'] ] = $item;
	}
	asac_card_usage_test_assert( isset( $saved_items['Card usage test positive'] ) && $saved_items['Card usage test positive']['blocks'] === array( 'AlphaBlock', 'AlphaCard' ), 'Saved results did not reload with edit links and block labels.' );
	wp_set_current_user( 0 );
	asac_card_usage_test_assert( array() === asac_card_usage_saved_items( $card_id ), 'Saved results leaked to a user without source editing permission.' );
	wp_set_current_user( 1 );
	$partial = $result;
	$partial['pages'] = 2;
	asac_card_usage_test_assert( false === asac_card_usage_record_page( $card_id, 'partialscantest1234', 1, $partial ) && get_post_meta( $card_id, '_asac_card_usage_scan', true ) === $scan, 'Partial scan replaced the completed snapshot.' );
	delete_transient( 'asac_usage_' . md5( $card_id . '|' . get_current_user_id() . '|partialscantest1234' ) );
	$interrupted = asac_card_usage_record_page( $card_id, 'interruptedtest1234', 2, $result );
	asac_card_usage_test_assert( is_wp_error( $interrupted ) && get_post_meta( $card_id, '_asac_card_usage_scan', true ) === $scan, 'Interrupted scan replaced the completed snapshot.' );
	echo "PASS: Card usage scan finds direct references, saves a complete snapshot and reloads it with a last-scan time.\n";
} finally {
	foreach ( $created as $id ) {
		wp_delete_post( $id, true );
	}
}
