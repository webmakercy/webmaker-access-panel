<?php
/**
 * Plugin Name: WebMaker Access Panel
 * Plugin URI: https://github.com/webmakercy/webmaker-access-panel
 * Description: Reading and display options for visitors: text size, spacing, readable font, contrast, links, motion, cursor and reading guide, plus a Listen button that reads the page aloud. Runs entirely on your own site, with no outside requests on the front end.
 * Version: 1.2.0
 * Requires at least: 5.8
 * Requires PHP: 7.4
 * Author: WebMakerCY
 * Author URI: https://webmakercy.com
 * License: GPL-2.0-or-later
 * Text Domain: webmaker-access-panel
 *
 * Bundled library: Plugin Update Checker 5.6 (MIT), Yahnis Elsts. Used in wp-admin only, to find new releases.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'WMAP_VERSION', '1.2.0' );

require_once __DIR__ . '/plugin-update-checker/plugin-update-checker.php';
\YahnisElsts\PluginUpdateChecker\v5\PucFactory::buildUpdateChecker(
	'https://github.com/webmakercy/webmaker-access-panel/',
	__FILE__,
	'webmaker-access-panel'
);

function wmap_options() {
	$saved = get_option( 'wmap_options', array() );
	return wp_parse_args( is_array( $saved ) ? $saved : array(), array( 'side' => 'left', 'color' => '#1F2937', 'offset' => 20, 'listen' => 1, 'say' => '' ) );
}

/** Texts for the visitor's page language. Unknown languages get English. */
function wmap_texts() {
	$all  = require __DIR__ . '/texts.php';
	$lang = substr( determine_locale(), 0, 2 );
	return isset( $all[ $lang ] ) ? $all[ $lang ] : $all['en'];
}

/** Not inside page builder editors. */
function wmap_active() {
	// phpcs:ignore WordPress.Security.NonceVerification.Recommended
	return ! is_admin() && ! is_customize_preview() && ! isset( $_GET['elementor-preview'] );
}

/** Applies saved choices before the first paint, so the page does not flash. */
function wmap_head() {
	if ( wmap_active() ) {
		echo "<script data-no-optimize=\"1\">try{var s=JSON.parse(localStorage.getItem('wmap')||'{}');for(var k in s){if(s[k]&&/^[a-z]+$/.test(k)){document.documentElement.setAttribute('data-wmap-'+k,String(s[k]));}}}catch(e){}</script>\n";
	}
}
add_action( 'wp_head', 'wmap_head', 1 );

function wmap_assets() {
	if ( ! wmap_active() ) {
		return;
	}
	$base = plugin_dir_url( __FILE__ ) . 'assets/';
	wp_enqueue_style( 'wmap', $base . 'page.css', array(), WMAP_VERSION );
	wp_enqueue_script( 'wmap', $base . 'panel.js', array(), WMAP_VERSION, true );
	if ( wmap_options()['listen'] ) {
		wp_enqueue_script( 'wmap-speech', $base . 'speech.js', array(), WMAP_VERSION, true );
		wp_enqueue_script( 'wmap-listen', $base . 'listen.js', array( 'wmap', 'wmap-speech' ), WMAP_VERSION, true );
	}
	wp_add_inline_script( 'wmap', 'window.WMAP=' . wp_json_encode( array_merge( wmap_options(), array( 'text' => wmap_texts() ) ) ) . ';', 'before' );
}
add_action( 'wp_enqueue_scripts', 'wmap_assets' );

function wmap_sanitize( $in ) {
	$in    = is_array( $in ) ? $in : array();
	$color = sanitize_hex_color( isset( $in['color'] ) ? $in['color'] : '' );
	return array(
		'side'   => isset( $in['side'] ) && 'right' === $in['side'] ? 'right' : 'left',
		'color'  => $color ? $color : '#1F2937',
		'offset' => min( 300, absint( isset( $in['offset'] ) ? $in['offset'] : 20 ) ),
		'listen' => empty( $in['listen'] ) ? 0 : 1,
		'say'    => isset( $in['say'] ) ? sanitize_textarea_field( $in['say'] ) : '',
	);
}

add_action( 'admin_init', function () {
	register_setting( 'wmap', 'wmap_options', array( 'sanitize_callback' => 'wmap_sanitize' ) );
} );

add_action( 'admin_menu', function () {
	add_options_page( 'Access Panel', 'Access Panel', 'manage_options', 'webmaker-access-panel', 'wmap_settings_page' );
} );

function wmap_settings_page() {
	$o = wmap_options();
	?>
	<div class="wrap">
		<h1><?php esc_html_e( 'WebMaker Access Panel', 'webmaker-access-panel' ); ?></h1>
		<p><?php esc_html_e( 'The panel helps visitors adjust the page. It does not make a website compliant with WCAG by itself.', 'webmaker-access-panel' ); ?></p>
		<form method="post" action="options.php">
			<?php settings_fields( 'wmap' ); ?>
			<table class="form-table" role="presentation">
				<tr><th><label for="wmap-side"><?php esc_html_e( 'Side of the screen', 'webmaker-access-panel' ); ?></label></th><td><select id="wmap-side" name="wmap_options[side]"><option value="left" <?php selected( $o['side'], 'left' ); ?>><?php esc_html_e( 'Left', 'webmaker-access-panel' ); ?></option><option value="right" <?php selected( $o['side'], 'right' ); ?>><?php esc_html_e( 'Right', 'webmaker-access-panel' ); ?></option></select></td></tr>
				<tr><th><label for="wmap-offset"><?php esc_html_e( 'Distance from the bottom (px)', 'webmaker-access-panel' ); ?></label></th><td><input id="wmap-offset" type="number" min="0" max="300" name="wmap_options[offset]" value="<?php echo esc_attr( $o['offset'] ); ?>"></td></tr>
				<tr><th><label for="wmap-color"><?php esc_html_e( 'Colour (choose a dark one: the text on it is white)', 'webmaker-access-panel' ); ?></label></th><td><input id="wmap-color" type="color" name="wmap_options[color]" value="<?php echo esc_attr( $o['color'] ); ?>"></td></tr>
				<tr><th><?php esc_html_e( 'Listen button', 'webmaker-access-panel' ); ?></th><td><label><input type="checkbox" name="wmap_options[listen]" value="1" <?php checked( $o['listen'] ); ?>> <?php esc_html_e( 'Read pages aloud, with the voices of the visitor\'s device', 'webmaker-access-panel' ); ?></label></td></tr>
				<tr><th><label for="wmap-say"><?php esc_html_e( 'Pronunciation', 'webmaker-access-panel' ); ?></label></th><td><textarea id="wmap-say" name="wmap_options[say]" rows="6" class="large-text code" aria-describedby="wmap-say-help"><?php echo esc_textarea( $o['say'] ); ?></textarea><p class="description" id="wmap-say-help"><?php esc_html_e( 'How Listen should say a word: one per line, "word = how to say it". Start with a language code to limit it to one language, e.g. "el: GPS = τζι πι ες". The page text does not change.', 'webmaker-access-panel' ); ?></p></td></tr>
			</table>
			<?php submit_button(); ?>
		</form>
	</div>
	<?php
}
