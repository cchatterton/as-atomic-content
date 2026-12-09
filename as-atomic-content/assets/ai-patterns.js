( function () {
	'use strict';
	const config = window.ASAC_AI_PATTERNS;
	const root = document.getElementById( 'asac-ai-patterns-root' );
	if ( ! config || ! root ) return;

	const images = { mobile: null, tablet: null, desktop: null };
	let sources = [];
	let generated = '';
	const el = ( tag, className, text ) => {
		const node = document.createElement( tag );
		if ( className ) node.className = className;
		if ( text !== undefined ) node.textContent = text;
		return node;
	};
	const api = async ( path, options = {} ) => {
		const response = await fetch( config.restUrl + path, {
			...options,
			headers: { 'X-WP-Nonce': config.nonce, ...( options.headers || {} ) },
			credentials: 'same-origin'
		} );
		const data = await response.json().catch( () => ( {} ) );
		if ( ! response.ok ) throw new Error( data.message || 'The request failed.' );
		return data;
	};

	const notice = el( 'p', 'asac-ai-notice' );
	notice.setAttribute( 'role', 'status' );
	const connectorInfo = el( 'p', 'asac-ai-connector-info' );
	const connectorLink = el( 'a', '', 'Settings → Connectors' );
	connectorLink.href = config.connectorsUrl;
	const diagnostics = el( 'details', 'asac-ai-diagnostics' );
	const diagnosticsSummary = el( 'summary', '', 'AI connector diagnostics' );
	const diagnosticsHint = el( 'p', 'description', 'Safe to share: this report contains provider IDs and capability results, never API keys.' );
	const diagnosticsCode = el( 'textarea', 'large-text code' );
	diagnosticsCode.readOnly = true;
	diagnosticsCode.rows = 12;
	diagnosticsCode.setAttribute( 'aria-label', 'AI connector diagnostics report' );
	const diagnosticsRefresh = el( 'button', 'button', 'Refresh diagnostics' );
	const diagnosticsCopy = el( 'button', 'button', 'Copy diagnostics' );
	diagnosticsRefresh.type = diagnosticsCopy.type = 'button';
	diagnostics.append( diagnosticsSummary, diagnosticsHint, diagnosticsRefresh, diagnosticsCopy, diagnosticsCode );
	const showDiagnostics = ( connector ) => {
		diagnosticsCode.value = JSON.stringify( connector || {}, null, 2 );
		connectorInfo.replaceChildren();
		if ( ! connector?.clientAvailable ) {
			connectorInfo.textContent = 'The WordPress AI Client is unavailable on this site.';
		} else if ( ! connector.aiEnabled ) {
			connectorInfo.textContent = 'WordPress AI is disabled on this site. You can still try Generate for a precise error.';
		} else if ( connector.configured?.length ) {
			connectorInfo.textContent = 'WordPress reports configured AI provider(s): ' + connector.configured.join( ', ' ) + '. Image support will be checked when you generate.';
		} else if ( connector.registered?.length ) {
			connectorInfo.textContent = 'WordPress sees AI provider(s) ' + connector.registered.join( ', ' ) + ', but cannot confirm their configuration. You can still try Generate.';
		} else {
			connectorInfo.textContent = 'WordPress reports no registered AI providers. You can still try Generate.';
		}
		if ( config.canManage ) connectorInfo.append( ' ', connectorLink );
	};
	diagnosticsRefresh.addEventListener( 'click', async () => {
		diagnosticsRefresh.disabled = true;
		try {
			const data = await api( 'sources' );
			showDiagnostics( data.connector );
			notice.textContent = 'AI diagnostics refreshed.';
		} catch ( error ) { notice.textContent = error.message; }
		finally { diagnosticsRefresh.disabled = false; }
	} );
	diagnosticsCopy.addEventListener( 'click', async () => {
		try {
			await navigator.clipboard.writeText( diagnosticsCode.value );
			notice.textContent = 'AI diagnostics copied.';
		} catch {
			diagnosticsCode.select();
			notice.textContent = 'Select the report and copy it with your keyboard.';
		}
	} );
	const descriptionLabel = el( 'label', '', 'Describe the block or section' );
	const description = el( 'textarea', 'large-text' );
	description.rows = 5;
	description.placeholder = 'Describe the content, layout, emphasis and behaviour you want at each viewport.';
	descriptionLabel.appendChild( description );
	const imageGrid = el( 'div', 'asac-ai-image-grid' );
	const imageCards = {};
	const updateImage = ( viewport ) => {
		const card = imageCards[ viewport ];
		const file = images[ viewport ];
		card.preview.replaceChildren();
		card.remove.hidden = ! file;
		if ( file ) {
			const img = el( 'img' );
			img.alt = viewport + ' mockup';
			img.src = URL.createObjectURL( file );
			img.onload = () => URL.revokeObjectURL( img.src );
			card.preview.appendChild( img );
			card.hint.textContent = file.name || 'Pasted image';
		} else {
			card.hint.textContent = 'Click here, then paste an image with Ctrl/Cmd+V';
		}
	};
	[ 'mobile', 'tablet', 'desktop' ].forEach( ( viewport ) => {
		const card = el( 'div', 'asac-ai-image-card' );
		const title = el( 'h3', '', viewport[ 0 ].toUpperCase() + viewport.slice( 1 ) );
		const zone = el( 'div', 'asac-ai-paste-zone' );
		zone.tabIndex = 0;
		zone.setAttribute( 'role', 'button' );
		zone.setAttribute( 'aria-label', 'Paste ' + viewport + ' mockup' );
		const preview = el( 'div', 'asac-ai-image-preview' );
		const hint = el( 'p', '', '' );
		const remove = el( 'button', 'button-link', 'Remove image' );
		remove.type = 'button';
		remove.hidden = true;
		zone.addEventListener( 'paste', ( event ) => {
			const item = Array.from( event.clipboardData?.items || [] ).find( ( candidate ) => candidate.type.startsWith( 'image/' ) );
			if ( ! item ) {
				notice.textContent = 'Paste a PNG, JPEG or WebP image.';
				return;
			}
			event.preventDefault();
			const file = item.getAsFile();
			if ( ! file || file.size > 6 * 1024 * 1024 || ! [ 'image/png', 'image/jpeg', 'image/webp' ].includes( file.type ) ) {
				notice.textContent = 'Use a PNG, JPEG or WebP image no larger than 6 MB.';
				return;
			}
			images[ viewport ] = file;
			updateImage( viewport );
			notice.textContent = viewport + ' mockup added.';
		} );
		remove.addEventListener( 'click', () => { images[ viewport ] = null; updateImage( viewport ); } );
		zone.append( preview, hint );
		card.append( title, zone, remove );
		imageGrid.appendChild( card );
		imageCards[ viewport ] = { preview, hint, remove };
		updateImage( viewport );
	} );

	const sourceSection = el( 'details', 'asac-ai-sources' );
	const sourceSummary = el( 'summary', '', 'Other CSS to consider' );
	const sourceInfo = el( 'p', 'description', 'Add stylesheets already active on the site. Sources are used as design references and in the preview.' );
	const sourceList = el( 'div', 'asac-ai-source-list' );
	const sourceAdd = el( 'button', 'button', 'Add CSS source' );
	const sourceSave = el( 'button', 'button', 'Save CSS sources' );
	sourceAdd.type = sourceSave.type = 'button';
	sourceSave.hidden = ! config.canManage;
	sourceAdd.hidden = ! config.canManage;
	const renderSources = () => {
		sourceList.replaceChildren();
		sources.forEach( ( source, index ) => {
			const row = el( 'div', 'asac-ai-source-row' );
			const name = el( 'input' );
			name.type = 'text';
			name.placeholder = 'Name';
			name.value = source.label;
			name.disabled = ! config.canManage;
			name.setAttribute( 'aria-label', 'CSS source name' );
			name.addEventListener( 'input', () => { sources[ index ].label = name.value; } );
			const url = el( 'input' );
			url.type = 'url';
			url.placeholder = 'https://…/style.css';
			url.value = source.url;
			url.disabled = ! config.canManage;
			url.setAttribute( 'aria-label', 'CSS source URL' );
			url.addEventListener( 'input', () => { sources[ index ].url = url.value; } );
			row.append( name, url );
			if ( config.canManage ) {
				const remove = el( 'button', 'button-link', 'Remove' );
				remove.type = 'button';
				remove.addEventListener( 'click', () => { sources.splice( index, 1 ); renderSources(); } );
				row.appendChild( remove );
			}
			sourceList.appendChild( row );
		} );
	};
	sourceAdd.addEventListener( 'click', () => {
		if ( sources.length >= 10 ) return;
		sources.push( { label: '', url: '' } );
		renderSources();
	} );
	sourceSave.addEventListener( 'click', async () => {
		try {
			const data = await api( 'sources', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify( { sources } )
			} );
			sources = data.sources;
			renderSources();
			notice.textContent = 'CSS sources saved.';
		} catch ( error ) { notice.textContent = error.message; }
	} );
	sourceSection.append( sourceSummary, sourceInfo, sourceList, sourceAdd, sourceSave );

	const generate = el( 'button', 'button button-primary button-hero', 'Generate pattern' );
	generate.type = 'button';
	const result = el( 'section', 'asac-ai-result' );
	const code = el( 'textarea', 'large-text code' );
	code.readOnly = true;
	code.rows = 14;
	const previews = el( 'div', 'asac-ai-previews' );
	const explanation = el( 'p', 'description' );
	const copy = el( 'button', 'button button-primary', 'Copy blocks' );
	copy.type = 'button';
	const saveTitle = el( 'input' );
	saveTitle.type = 'text';
	saveTitle.placeholder = 'Pattern title';
	saveTitle.setAttribute( 'aria-label', 'Pattern title' );
	const save = el( 'button', 'button', 'Save as draft unsynced Pattern' );
	save.type = 'button';
	const editLink = el( 'a', 'button', 'Edit saved Pattern' );
	editLink.hidden = true;
	result.hidden = true;
	save.hidden = saveTitle.hidden = ! config.canManage;
	result.append( el( 'h2', '', 'Generated native blocks' ), explanation, previews, code, copy, saveTitle, save, editLink );

	const serializePlan = ( plan ) => {
		if ( typeof wp === 'undefined' || ! wp.blocks ) throw new Error( 'WordPress block editor could not load.' );
		if ( wp.blockLibrary?.registerCoreBlocks && ! wp.blocks.getBlockType( 'core/group' ) ) wp.blockLibrary.registerCoreBlocks();
		const build = ( item ) => {
			if ( ! wp.blocks.getBlockType( item.name ) ) throw new Error( 'Unsupported block: ' + item.name );
			return wp.blocks.createBlock( item.name, item.attributes || {}, ( item.innerBlocks || [] ).map( build ) );
		};
		const blocks = plan.map( build );
		const markup = wp.blocks.serialize( blocks );
		const parsed = wp.blocks.parse( markup );
		const check = ( item ) => {
			const [ isValid ] = wp.blocks.validateBlock( item );
			if ( ! isValid || item.isValid === false ) throw new Error( 'WordPress rejected a generated block: ' + item.name );
			( item.innerBlocks || [] ).forEach( check );
		};
		parsed.forEach( check );
		if ( parsed.length !== blocks.length ) throw new Error( 'WordPress could not restore the generated section.' );
		return markup;
	};

	const showPreviews = ( markup, styles ) => {
		previews.replaceChildren();
		[ [ 'Mobile', 375 ], [ 'Tablet', 768 ], [ 'Desktop', 1200 ] ].forEach( ( [ label, width ] ) => {
			const panel = el( 'div', 'asac-ai-preview-panel' );
			panel.appendChild( el( 'h3', '', label ) );
			const iframe = el( 'iframe' );
			iframe.title = label + ' pattern preview';
			iframe.width = width;
			iframe.height = 430;
			iframe.sandbox = '';
			const links = ( styles || [] ).filter( ( url ) => /^https?:\/\//.test( url ) ).map( ( url ) => '<link rel="stylesheet" href="' + url.replace( /&/g, '&amp;' ).replace( /"/g, '&quot;' ) + '">' ).join( '' );
			iframe.srcdoc = '<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">' + links + '<style>body{margin:16px;font-family:Arial,sans-serif}.wp-block-group{box-sizing:border-box}.wp-block-buttons{display:flex;gap:1rem}.wp-block-button__link{display:inline-block;text-decoration:none}</style></head><body>' + markup + '</body></html>';
			panel.appendChild( iframe );
			previews.appendChild( panel );
		} );
	};
	generate.addEventListener( 'click', async () => {
		if ( description.value.trim().length < 10 || ! Object.values( images ).some( Boolean ) ) {
			notice.textContent = 'Add a description of at least 10 characters and paste at least one mockup.';
			return;
		}
		generate.disabled = true;
		notice.textContent = 'Generating and checking native blocks…';
		result.hidden = true;
		const body = new FormData();
		body.append( 'description', description.value.trim() );
		Object.entries( images ).forEach( ( [ viewport, file ] ) => { if ( file ) body.append( viewport, file, viewport + '.png' ); } );
		try {
			const data = await api( 'generate', { method: 'POST', body } );
			generated = serializePlan( data.blocks );
			code.value = generated;
			explanation.textContent = data.explanation || 'WordPress accepted every generated block.';
			showPreviews( generated, data.styles );
			result.hidden = false;
			editLink.hidden = true;
			notice.textContent = 'All blocks validated. Review the three previews before copying or saving.';
		} catch ( error ) {
			notice.textContent = error.message;
		} finally { generate.disabled = false; }
	} );
	copy.addEventListener( 'click', async () => {
		try {
			await navigator.clipboard.writeText( generated );
			notice.textContent = 'Native block markup copied.';
		} catch {
			code.select();
			notice.textContent = 'Select the markup and copy it with your keyboard.';
		}
	} );
	save.addEventListener( 'click', async () => {
		if ( ! generated || ! saveTitle.value.trim() ) {
			notice.textContent = 'Enter a pattern title first.';
			return;
		}
		save.disabled = true;
		try {
			const data = await api( 'save', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify( { title: saveTitle.value.trim(), content: generated } )
			} );
			editLink.href = data.editUrl;
			editLink.hidden = false;
			notice.textContent = 'Draft unsynced Pattern saved. Review it in the WordPress editor before publishing.';
		} catch ( error ) { notice.textContent = error.message; }
		finally { save.disabled = false; }
	} );

	root.append( notice, connectorInfo, diagnostics, descriptionLabel, imageGrid, sourceSection, generate, result );
	api( 'sources' ).then( ( data ) => {
		sources = data.sources || [];
		renderSources();
		showDiagnostics( data.connector );
		if ( ! data.localCssAvailable ) {
			notice.textContent = 'AS Local CSS has no frontend bundle yet. Generation can use native block settings and any other CSS sources.';
		}
	} ).catch( ( error ) => { notice.textContent = error.message; } );
} )();
