<?php
/**
 * On-demand Card usage lookup in saved block content.
 *
 * @package AS_Atomic_Content
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/** Add the lookup to the single Card editor. */
function asac_add_card_usage_metabox() {
	add_meta_box(
		'asac-card-usage',
		__( 'Where this Card is used', 'as-atomic-content' ),
		'asac_render_card_usage_metabox',
		'card',
		'normal',
		'default'
	);
}
add_action( 'add_meta_boxes_card', 'asac_add_card_usage_metabox' );

/** Render the scan action and an accessible results area. */
function asac_render_card_usage_metabox( $post ) {
	if ( ! $post instanceof WP_Post || ! current_user_can( 'edit_post', $post->ID ) ) {
		return;
	}
	$saved_items = asac_card_usage_saved_items( $post->ID );
	?>
	<div id="asac-card-usage-scan" data-card-id="<?php echo esc_attr( $post->ID ); ?>" data-nonce="<?php echo esc_attr( wp_create_nonce( 'asac_card_usage_' . $post->ID ) ); ?>" data-ajax-url="<?php echo esc_url( admin_url( 'admin-ajax.php' ) ); ?>">
		<p id="asac-card-usage-last-scan"><?php echo esc_html( asac_card_usage_last_scan_label( $post->ID ) ); ?></p>
		<p><button type="button" class="button" id="asac-card-usage-button"><?php esc_html_e( 'Scan usages', 'as-atomic-content' ); ?></button></p>
		<p id="asac-card-usage-status" role="status" aria-live="polite"></p>
		<ul id="asac-card-usage-results"></ul>
		<script type="application/json" id="asac-card-usage-saved"><?php echo wp_json_encode( $saved_items, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- JSON is hex-escaped for this script element. ?></script>
		<p class="description"><?php esc_html_e( 'A Row or synced Pattern is listed at its source. Direct PHP calls to a Card are outside this block scan.', 'as-atomic-content' ); ?></p>
	</div>
	<?php
}

/** Retrieve the saved scan without exposing sources this editor cannot edit. */
function asac_card_usage_saved_items( $card_id ) {
	$scan = get_post_meta( $card_id, '_asac_card_usage_scan', true );
	if ( ! is_array( $scan ) || ! isset( $scan['items'] ) || ! is_array( $scan['items'] ) ) {
		return array();
	}
	$items = array();
	foreach ( $scan['items'] as $entry ) {
		$id = isset( $entry['id'] ) ? absint( $entry['id'] ) : 0;
		$source = $id ? get_post( $id ) : null;
		if ( $source && current_user_can( 'edit_post', $id ) && isset( $entry['blocks'] ) && is_array( $entry['blocks'] ) ) {
			$item = asac_card_usage_item( $source, $entry['blocks'] );
			if ( $item ) {
				$items[] = $item;
			}
		}
	}
	return $items;
}

/** Format the last completed scan in the site's timezone. */
function asac_card_usage_last_scan_label( $card_id ) {
	$scan = get_post_meta( $card_id, '_asac_card_usage_scan', true );
	$timestamp = is_array( $scan ) && isset( $scan['scanned_at'] ) ? absint( $scan['scanned_at'] ) : 0;
	return $timestamp
		? sprintf( __( 'Last scanned: %s', 'as-atomic-content' ), wp_date( get_option( 'date_format' ) . ' ' . get_option( 'time_format' ), $timestamp ) )
		: __( 'Last scanned: Never', 'as-atomic-content' );
}

/** Load the scan script on the Card editor only. */
function asac_enqueue_card_usage_script() {
	$screen = get_current_screen();
	if ( ! $screen || 'post' !== $screen->base || 'card' !== $screen->post_type ) {
		return;
	}

	wp_enqueue_script( 'asac-card-usage', ASAC_PLUGIN_URL . 'assets/card-usage.js', array(), ASAC_VERSION, true );
}
add_action( 'admin_enqueue_scripts', 'asac_enqueue_card_usage_script' );

/** Read a selected post ID without accepting arrays or object values. */
function asac_card_usage_id( $value ) {
	return is_scalar( $value ) ? absint( $value ) : 0;
}

/** Match AlphaBlock's JSON configuration and its individual runtime overrides. */
function asac_card_usage_alphablock_matches( $data, $card_id ) {
	if ( ! is_array( $data ) ) {
		return false;
	}

	$config = array();
	if ( isset( $data['json'] ) && is_array( $data['json'] ) ) {
		$config = $data['json'];
	} elseif ( isset( $data['json'] ) && is_string( $data['json'] ) ) {
		$decoded = json_decode( $data['json'], true );
		$config = is_array( $decoded ) ? $decoded : array();
	}

	$selected = array_key_exists( 'card', $data ) ? $data['card'] : ( $config['card'] ?? 0 );
	$show_as  = array_key_exists( 'show_as', $data ) ? $data['show_as'] : ( $config['show_as'] ?? 'card' );
	return asac_card_usage_id( $selected ) === $card_id
		&& ( ! is_string( $show_as ) || 'list' !== strtolower( trim( $show_as ) ) );
}

/** Match AlphaCard's shared selector and legacy first-row fallback. */
function asac_card_usage_alphacard_matches( $data, $card_id ) {
	if ( ! is_array( $data ) ) {
		return false;
	}

	$selected = asac_card_usage_id( $data['card'] ?? 0 );
	if ( $selected > 0 ) {
		return $selected === $card_id;
	}

	$cards = $data['cards'] ?? null;
	if ( is_array( $cards ) ) {
		foreach ( $cards as $row ) {
			if ( is_array( $row ) && asac_card_usage_id( $row['card'] ?? 0 ) > 0 ) {
				return asac_card_usage_id( $row['card'] ) === $card_id;
			}
		}
	}

	// ACF also saves repeater rows as cards_0_card, cards_1_card, etc.
	$indices = array();
	foreach ( $data as $key => $value ) {
		if ( preg_match( '/^cards_([0-9]+)_card$/', (string) $key, $matches ) ) {
			$indices[ (int) $matches[1] ] = $value;
		}
	}
	ksort( $indices, SORT_NUMERIC );
	foreach ( $indices as $value ) {
		$selected = asac_card_usage_id( $value );
		if ( $selected > 0 ) {
			return $selected === $card_id;
		}
	}

	return false;
}

/** Find direct references, including blocks nested in Groups and Columns. */
function asac_card_usage_find_matches( $blocks, $card_id ) {
	$matches = array();
	foreach ( $blocks as $block ) {
		$name = $block['blockName'] ?? '';
		$data = $block['attrs']['data'] ?? array();
		if ( 'acf/alphablock' === $name && asac_card_usage_alphablock_matches( $data, $card_id ) ) {
			$matches[] = 'AlphaBlock';
		} elseif ( 'acf/alphacard' === $name && asac_card_usage_alphacard_matches( $data, $card_id ) ) {
			$matches[] = 'AlphaCard';
		}
		if ( ! empty( $block['innerBlocks'] ) && is_array( $block['innerBlocks'] ) ) {
			$matches = array_merge( $matches, asac_card_usage_find_matches( $block['innerBlocks'], $card_id ) );
		}
	}
	return $matches;
}

/** Return the editable content types that can hold blocks. */
function asac_card_usage_post_types() {
	$types = get_post_types( array( 'show_ui' => true ), 'names' );
	foreach ( array( 'row', 'wp_block', 'wp_template', 'wp_template_part', 'wp_navigation' ) as $type ) {
		if ( post_type_exists( $type ) ) {
			$types[ $type ] = $type;
		}
	}
	return array_values( array_diff( array_unique( array_values( $types ) ), array( 'attachment', 'acf-field', 'acf-field-group', 'acf-post-type', 'acf-taxonomy', 'acf-ui-options-page' ) ) );
}

/** Build a current editor link and labels for a matching saved item. */
function asac_card_usage_item( $source, $matches ) {
	$edit_url = 'wp_block' === $source->post_type
		? admin_url( 'site-editor.php?p=%2Fwp_block%2F' . $source->ID . '&canvas=edit' )
		: get_edit_post_link( $source->ID, '' );
	if ( ! $edit_url ) {
		return null;
	}
	$type = get_post_type_object( $source->post_type );
	$status = get_post_status_object( $source->post_status );
	return array(
		'post_id'  => $source->ID,
		'title'    => get_the_title( $source->ID ) ?: __( '(no title)', 'as-atomic-content' ),
		'type'     => $type ? $type->labels->singular_name : $source->post_type,
		'status'   => $status ? $status->label : $source->post_status,
		'blocks'   => $matches,
		'edit_url' => $edit_url,
	);
}

/** Scan one bounded page of content so large sites do not time out. */
function asac_card_usage_scan_page( $card_id, $page ) {
	$query = new WP_Query(
		array(
			'post_type'              => asac_card_usage_post_types(),
			'post_status'            => array_keys( get_post_stati( array( 'internal' => false ) ) ),
			'posts_per_page'         => 100,
			'paged'                  => $page,
			'orderby'                => 'ID',
			'order'                  => 'ASC',
			'ignore_sticky_posts'    => true,
			'update_post_meta_cache' => false,
			'update_post_term_cache' => false,
		)
	);

	$items = array();
	foreach ( $query->posts as $source ) {
		if ( ! current_user_can( 'edit_post', $source->ID ) || false === strpos( $source->post_content, 'wp:acf/alpha' ) ) {
			continue;
		}

		$matches = asac_card_usage_find_matches( parse_blocks( $source->post_content ), $card_id );
		if ( ! $matches ) {
			continue;
		}

		$item = asac_card_usage_item( $source, $matches );
		if ( $item ) {
			$items[] = $item;
		}
	}

	return array(
		'items'   => $items,
		'page'    => $page,
		'pages'   => max( 1, (int) $query->max_num_pages ),
		'total'   => (int) $query->found_posts,
	);
}

/** Stage each page, then save one complete snapshot on the Card. */
function asac_card_usage_record_page( $card_id, $scan_id, $page, $result ) {
	$key = 'asac_usage_' . md5( $card_id . '|' . get_current_user_id() . '|' . $scan_id );
	$state = 1 === $page ? array( 'page' => 0, 'items' => array() ) : get_transient( $key );
	if ( ! is_array( $state ) || ! isset( $state['page'] ) || (int) $state['page'] !== $page - 1 ) {
		return new WP_Error( 'asac_scan_out_of_order', __( 'The scan was interrupted. Please start it again.', 'as-atomic-content' ) );
	}

	foreach ( $result['items'] as $item ) {
		$state['items'][] = array(
			'id'     => absint( $item['post_id'] ),
			'blocks' => array_values( array_intersect( $item['blocks'], array( 'AlphaBlock', 'AlphaCard' ) ) ),
		);
	}
	$state['page'] = $page;
	if ( $page < $result['pages'] ) {
		set_transient( $key, $state, HOUR_IN_SECONDS );
		return false;
	}

	update_post_meta( $card_id, '_asac_card_usage_scan', array( 'scanned_at' => time(), 'items' => $state['items'] ) );
	delete_transient( $key );
	return asac_card_usage_last_scan_label( $card_id );
}

/** AJAX endpoint for a Card editor's on-demand scan. */
function asac_ajax_card_usage_scan() {
	$card_id = isset( $_POST['card_id'] ) && is_scalar( $_POST['card_id'] ) ? absint( wp_unslash( $_POST['card_id'] ) ) : 0;
	$card    = $card_id ? get_post( $card_id ) : null;
	if ( ! $card || 'card' !== $card->post_type || ! current_user_can( 'edit_post', $card_id ) ) {
		wp_send_json_error( array( 'message' => __( 'You cannot scan this Card.', 'as-atomic-content' ) ), 403 );
	}
	check_ajax_referer( 'asac_card_usage_' . $card_id, 'nonce' );
	$page = isset( $_POST['page'] ) && is_scalar( $_POST['page'] ) ? max( 1, absint( wp_unslash( $_POST['page'] ) ) ) : 1;
	$scan_id = isset( $_POST['scan_id'] ) && is_scalar( $_POST['scan_id'] ) ? sanitize_text_field( wp_unslash( $_POST['scan_id'] ) ) : '';
	if ( ! preg_match( '/^[a-zA-Z0-9-]{12,64}$/', $scan_id ) ) {
		wp_send_json_error( array( 'message' => __( 'The scan could not start. Reload this page and try again.', 'as-atomic-content' ) ), 400 );
	}
	$result = asac_card_usage_scan_page( $card_id, $page );
	$saved = asac_card_usage_record_page( $card_id, $scan_id, $page, $result );
	if ( is_wp_error( $saved ) ) {
		wp_send_json_error( array( 'message' => $saved->get_error_message() ), 409 );
	}
	$result['last_scanned'] = $saved;
	wp_send_json_success( $result );
}
add_action( 'wp_ajax_asac_card_usage_scan', 'asac_ajax_card_usage_scan' );
