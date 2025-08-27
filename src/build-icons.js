const fs = require( 'fs' );
const path = require( 'path' );

const ICONS_DIR = path.join( __dirname, '..', 'icons' );
const OUT_FILE = path.join( __dirname, '..', 'src', 'icons.generated.js' );

function toSlug( filename ) {
	return filename
		.replace( /\.svg$/i, '' )
		.replace( /[^a-z0-9\-]+/gi, '-' )
		.replace( /--+/g, '-' )
		.toLowerCase();
}

function minifySvg( svg ) {
	return svg
		.replace( />\s+</g, '><' )
		.replace( /<!--.*?-->/gs, '' )
		.trim();
}

function build() {
	if ( ! fs.existsSync( ICONS_DIR ) ) {
		console.error(
			'[build-icons] Missing icons/ directory. Create icons/ and add .svg files.',
		);
		process.exit( 0 );
	}

	const files = fs
		.readdirSync( ICONS_DIR )
		.filter( ( f ) => f.toLowerCase().endsWith( '.svg' ) );
	const items = files.map( ( file ) => {
		const abs = path.join( ICONS_DIR, file );
		const raw = fs.readFileSync( abs, 'utf8' );
		const svg = minifySvg( raw );
		const slug = toSlug( file );

		// label: „ładne” od slug-a
		const label = slug
			.replace( /[-_]+/g, ' ' )
			.replace( /\b\w/g, ( s ) => s.toUpperCase() );

		return { label, value: slug, svg };
	} );

	const header = `/**
	* AUTO-GENERATED FILE — do not edit by hand.
	* Source: /icons/*.svg
	*/
	`;

	const body = `
	export const CUSTOM_ICONS = ${ JSON.stringify( items, null, 2 ) };
	`;

	fs.writeFileSync( OUT_FILE, header + body, 'utf8' );
	console.log( `[build-icons] Wrote ${ OUT_FILE } with ${ items.length } icons.` );
}

build();
