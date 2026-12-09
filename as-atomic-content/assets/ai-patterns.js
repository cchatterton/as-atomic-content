( function () {
	'use strict';
	const config = window.ASAC_AI_PATTERNS;
	const root = document.getElementById( 'asac-ai-patterns-root' );
	if ( ! config || ! root ) return;

	const images = { atomic: null, mobile: null, tablet: null, desktop: null };
	const analysisCache = {};
	let sources = [];
	let generated = '';
	let startedGeneration = false;
	let imageTextSupport = null;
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
		if ( ! response.ok ) {
			const message = data.message || ( response.status === 502 ? 'The server returned HTTP 502 before WordPress supplied an AI error.' : 'The request failed (HTTP ' + response.status + ').' );
			throw new Error( message );
		}
		return data;
	};

	const actionNotice = el( 'p', 'asac-ai-action-notice' );
	actionNotice.setAttribute( 'role', 'status' );
	const setStatus = ( message ) => {
		actionNotice.textContent = message;
	};
	const chooser = el( 'fieldset', 'asac-ai-chooser' );
	chooser.appendChild( el( 'legend', '', 'What are we generating?' ) );
	const choices = el( 'div', 'asac-ai-choices' );
	const workflow = el( 'div', 'asac-ai-workflow' );
	workflow.hidden = true;
	const cardNotice = el( 'p', 'asac-ai-coming-soon', 'Under development.' );
	cardNotice.hidden = true;
	cardNotice.setAttribute( 'role', 'status' );
	const complexPanel = el( 'section', 'asac-ai-complex-panel' );
	complexPanel.hidden = true;
	complexPanel.appendChild( el( 'h2', 'asac-ai-coming-soon', 'Under development' ) );
	const complexStatus = el( 'p', 'asac-ai-complex-status' );
	complexStatus.setAttribute( 'role', 'status' );
	[
		[ 'atomic', 'Atomic Pattern' ],
		[ 'card', 'Card' ],
		[ 'complex', 'Complex Pattern' ]
	].forEach( ( [ value, title ] ) => {
		const label = el( 'label', 'asac-ai-choice' );
		const input = el( 'input' );
		input.type = 'radio';
		input.name = 'asac-ai-generation-type';
		input.value = value;
		input.addEventListener( 'change', () => {
			choices.querySelectorAll( '.asac-ai-choice' ).forEach( ( choice ) => choice.classList.remove( 'is-selected' ) );
			label.classList.add( 'is-selected' );
			workflow.hidden = value !== 'atomic';
			cardNotice.hidden = value !== 'card';
			complexPanel.hidden = value !== 'complex';
		} );
		label.append( input, el( 'span', '', title ) );
		choices.appendChild( label );
	} );
	chooser.appendChild( choices );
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
	diagnostics.append( diagnosticsSummary, connectorInfo, diagnosticsHint, diagnosticsRefresh, diagnosticsCopy, diagnosticsCode );
	const showDiagnostics = ( connector ) => {
		imageTextSupport = connector?.imageTextSupport ?? null;
		diagnosticsCode.value = JSON.stringify( connector || {}, null, 2 );
		connectorInfo.replaceChildren();
		if ( ! connector?.clientAvailable ) {
			connectorInfo.textContent = 'The WordPress AI Client is unavailable on this site.';
		} else if ( ! connector.aiEnabled ) {
			connectorInfo.textContent = 'WordPress AI is disabled on this site. You can still try Generate for a precise error.';
		} else if ( connector.configured?.length ) {
			connectorInfo.textContent = 'WordPress reports configured AI provider(s): ' + connector.configured.join( ', ' ) + '.';
		} else if ( connector.registered?.length ) {
			connectorInfo.textContent = 'WordPress sees AI provider(s) ' + connector.registered.join( ', ' ) + ', but cannot confirm their configuration. You can still try Generate.';
		} else {
			connectorInfo.textContent = 'WordPress reports no registered AI providers. You can still try Generate.';
		}
		if ( connector?.configured?.length && imageTextSupport === false ) connectorInfo.append( ' The capability check did not find pasted-image input; Generate will still try the mockup and report any connector error.' );
		if ( config.canManage ) connectorInfo.append( ' ', connectorLink );
	};
	diagnosticsRefresh.addEventListener( 'click', async () => {
		diagnosticsRefresh.disabled = true;
		try {
			const data = await api( 'sources' );
			showDiagnostics( data.connector );
			setStatus( 'AI diagnostics refreshed.' );
		} catch ( error ) { setStatus( error.message ); }
		finally { diagnosticsRefresh.disabled = false; }
	} );
	diagnosticsCopy.addEventListener( 'click', async () => {
		try {
			await navigator.clipboard.writeText( diagnosticsCode.value );
			setStatus( 'AI diagnostics copied.' );
		} catch {
			diagnosticsCode.select();
			setStatus( 'Select the report and copy it with your keyboard.' );
		}
	} );
	const descriptionLabel = el( 'label', '', 'Any additional instructions or guidance?' );
	const description = el( 'textarea', 'large-text' );
	description.rows = 5;
	description.placeholder = 'Optional: add content, layout or behaviour details that the mockup does not show.';
	descriptionLabel.appendChild( description );
	const styleModePicker = el( 'fieldset', 'asac-ai-style-mode' );
	styleModePicker.appendChild( el( 'legend', '', 'How closely should the markup follow the mockup?' ) );
	const styleModeHelp = el( 'p', 'description', 'The pasted image is a design guide. Choose how much custom CSS to use.' );
	const styleModeChoices = el( 'div', 'asac-ai-style-mode-choices' );
	let styleMode = 'classes';
	[
		[ 'classes', 'Nearest, no custom CSS', 'Use existing site classes and class-based WordPress presets. Approximate anything the design system cannot express.' ],
		[ 'variables', 'Nearest, with variable-based CSS', 'Use site classes first, then block Additional CSS with existing variables when needed.' ],
		[ 'pixel', 'Pixel-perfect to mockup', 'Use block Additional CSS and px values when needed to closely match the pasted image.' ]
	].forEach( ( [ value, title, detail ] ) => {
		const label = el( 'label', 'asac-ai-style-mode-choice' );
		const input = el( 'input' );
		input.type = 'radio';
		input.name = 'asac-ai-style-mode';
		input.value = value;
		input.checked = value === styleMode;
		label.classList.toggle( 'is-selected', input.checked );
		input.addEventListener( 'change', () => {
			styleMode = value;
			styleModeChoices.querySelectorAll( '.asac-ai-style-mode-choice' ).forEach( ( choice ) => choice.classList.remove( 'is-selected' ) );
			label.classList.add( 'is-selected' );
		} );
		label.append( input, el( 'span', 'asac-ai-style-mode-title', title ), el( 'span', 'asac-ai-style-mode-detail', detail ) );
		styleModeChoices.appendChild( label );
	} );
	styleModePicker.append( styleModeHelp, styleModeChoices );
	const promptCustomisation = el( 'details', 'asac-ai-prompt-customisation' );
	const promptCustomisationContent = el( 'div', 'asac-ai-prompt-customisation-content' );
	promptCustomisationContent.append( descriptionLabel, styleModePicker );
	promptCustomisation.append( el( 'summary', '', 'Prompt customisation' ), promptCustomisationContent );
	const imageGrid = el( 'div', 'asac-ai-image-grid asac-ai-atomic-image-grid' );
	const complexImageGrid = el( 'div', 'asac-ai-image-grid' );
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
	[ 'atomic', 'mobile', 'tablet', 'desktop' ].forEach( ( viewport ) => {
		const card = el( 'div', 'asac-ai-image-card' );
		const title = el( viewport === 'atomic' ? 'h2' : 'h3', '', viewport === 'atomic' ? 'Paste a mockup' : viewport[ 0 ].toUpperCase() + viewport.slice( 1 ) );
		const zone = el( 'div', 'asac-ai-paste-zone' );
		zone.tabIndex = 0;
		zone.setAttribute( 'role', 'group' );
		zone.setAttribute( 'aria-label', viewport === 'atomic' ? 'Paste atomic pattern mockup' : 'Paste ' + viewport + ' mockup' );
		const preview = el( 'div', 'asac-ai-image-preview' );
		const hint = el( 'p', '', '' );
		const remove = el( 'button', 'button-link', 'Remove image' );
		remove.type = 'button';
		remove.hidden = true;
		zone.addEventListener( 'paste', ( event ) => {
			const item = Array.from( event.clipboardData?.items || [] ).find( ( candidate ) => candidate.type.startsWith( 'image/' ) );
			if ( ! item ) {
				setStatus( 'Paste a PNG, JPEG or WebP image.' );
				return;
			}
			event.preventDefault();
			const file = item.getAsFile();
			if ( ! file || ! [ 'image/png', 'image/jpeg', 'image/webp' ].includes( file.type ) ) {
				setStatus( 'Paste a PNG, JPEG or WebP image.' );
				return;
			}
			images[ viewport ] = file;
			updateImage( viewport );
			if ( viewport === 'atomic' ) {
				setStatus( 'Atomic Pattern mockup added.' );
			} else {
				complexStatus.textContent = viewport + ' mockup added. Complex Pattern generation is under development.';
			}
		} );
		remove.addEventListener( 'click', () => { images[ viewport ] = null; updateImage( viewport ); } );
		zone.append( preview, hint );
		card.append( title, zone, remove );
		( viewport === 'atomic' ? imageGrid : complexImageGrid ).appendChild( card );
		imageCards[ viewport ] = { preview, hint, remove };
		updateImage( viewport );
	} );
	complexPanel.append( complexImageGrid, complexStatus );

	const sourceSection = el( 'details', 'asac-ai-sources' );
	const sourceSummary = el( 'summary', '', 'Other CSS to consider' );
	const sourceInfo = el( 'p', 'description', 'Add stylesheets already active on the site. Sources are used as design references.' );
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
			setStatus( 'CSS sources saved.' );
		} catch ( error ) { setStatus( error.message ); }
	} );
	sourceSection.append( sourceSummary, sourceInfo, sourceList, sourceAdd, sourceSave );

	const generate = el( 'button', 'button button-primary button-hero asac-ai-generate' );
	generate.type = 'button';
	const spinner = el( 'span', 'asac-ai-generate-spinner' );
	spinner.setAttribute( 'aria-hidden', 'true' );
	const generateLabel = el( 'span', '', 'Generate Block Markup' );
	generate.append( spinner, generateLabel );
	const result = el( 'section', 'asac-ai-result' );
	const code = el( 'textarea', 'large-text code' );
	code.readOnly = true;
	code.rows = 14;
	const rawResponse = el( 'textarea', 'large-text code' );
	rawResponse.readOnly = true;
	rawResponse.rows = 14;
	rawResponse.setAttribute( 'aria-label', 'Full AI response' );
	const fullResponse = el( 'details', 'asac-ai-full-response' );
	fullResponse.append( el( 'summary', '', 'Full AI response' ), rawResponse );
	const explanation = el( 'p', 'description' );
	const copy = el( 'button', 'button button-primary', 'Copy Block Markup' );
	copy.type = 'button';
	result.hidden = true;
	result.append( el( 'h2', '', 'AI-generated block markup' ), explanation, code, copy, fullResponse );
	const blockMarkupFromResponse = ( response ) => {
		const fenced = Array.from( response.matchAll( /```[^\n]*\n([\s\S]*?)```/g ) );
		const blockFence = fenced.find( ( match ) => match[ 1 ].includes( '<!-- wp:' ) );
		return blockFence ? blockFence[ 1 ].trim() : response.trim();
	};

	generate.addEventListener( 'click', async () => {
		startedGeneration = true;
		const selectedImages = images.atomic ? [ [ 'atomic', images.atomic ] ] : [];
		const imageCount = selectedImages.length;
		const buttonStyle = window.getComputedStyle( generate );
		generate.style.setProperty( '--asac-ai-button-background', buttonStyle.backgroundColor );
		generate.style.setProperty( '--asac-ai-button-border', buttonStyle.borderColor );
		generate.disabled = true;
		generate.classList.add( 'is-generating' );
		generate.setAttribute( 'aria-busy', 'true' );
		generateLabel.textContent = 'Generating…';
		setStatus( imageCount ? 'Starting analysis of ' + imageCount + ' mockup' + ( imageCount === 1 ? '' : 's' ) + '. Keep this page open; each step will update here.' : 'Sending the description to the AI connector. Keep this page open.' );
		result.hidden = true;
		const started = Date.now();
		let stage = 'Preparing mockups';
		const progress = window.setInterval( () => {
			const seconds = Math.floor( ( Date.now() - started ) / 1000 );
			setStatus( stage + '… ' + seconds + ' seconds elapsed. Keep this page open; the result will appear below.' );
		}, 5000 );
		const requestStage = async ( path, options ) => {
			const controller = new AbortController();
			const remaining = 180000 - ( Date.now() - started );
			if ( remaining <= 0 ) throw new Error( 'Generation exceeded three minutes.' );
			const timeout = window.setTimeout( () => controller.abort(), Math.min( 90000, remaining ) );
			try {
				return await api( path, { ...options, signal: controller.signal } );
			} catch ( error ) {
				if ( error.name === 'AbortError' ) throw new Error( 'The AI did not finish this step within the three-minute generation window. Try a smaller mockup or retry.' );
				throw error;
			} finally { window.clearTimeout( timeout ); }
		};
		try {
			let analysedCount = 0;
			if ( imageCount ) {
				stage = 'Analysing ' + imageCount + ' mockup' + ( imageCount === 1 ? '' : 's' );
				setStatus( stage + '…' );
			}
			const analyses = await Promise.all( selectedImages.map( async ( [ viewport, file ] ) => {
				if ( ! analysisCache[ viewport ] || analysisCache[ viewport ].file !== file ) {
					const imageBody = new FormData();
					imageBody.append( 'viewport', viewport );
					imageBody.append( 'mockup', file, viewport + '.png' );
					const analysis = await requestStage( 'analyze', { method: 'POST', body: imageBody } );
					analysisCache[ viewport ] = { file, analysis: analysis.analysis };
				}
				analysedCount++;
				stage = 'Analysed ' + analysedCount + ' of ' + imageCount + ' mockups';
				setStatus( stage + '…' );
				return { viewport, analysis: analysisCache[ viewport ].analysis };
			} ) );
			stage = imageCount ? 'Building native blocks from the analysed mockup' : 'Building native blocks';
			setStatus( stage + '…' );
			const data = await requestStage( 'generate', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify( { description: description.value.trim(), analyses, styleMode } )
			} );
			const response = typeof data.markup === 'string' ? data.markup : '';
			rawResponse.value = response;
			generated = blockMarkupFromResponse( response );
			code.value = generated;
			explanation.textContent = generated === response.trim() ? 'Review the AI response before copying.' : 'The WordPress markup is ready to copy. Expand Full AI response for the complete answer.';
			result.hidden = false;
			fullResponse.open = false;
			setStatus( 'AI response received. Review and copy the markup below.' );
		} catch ( error ) {
			let detail = '';
			try {
				const diagnosticsData = await api( 'sources' );
				showDiagnostics( diagnosticsData.connector );
				const trace = diagnosticsData.connector?.lastGeneration;
				if ( trace?.stage ) detail = ' Last server stage: ' + trace.stage + ( trace.promptBytes ? ' (' + trace.promptBytes + ' prompt bytes)' : '' ) + '. See AI connector diagnostics.';
			} catch { /* Preserve the original failure message when diagnostics are unavailable. */ }
			setStatus( 'Generation stopped during ' + stage.toLowerCase() + ' after ' + Math.round( ( Date.now() - started ) / 1000 ) + ' seconds: ' + error.message + detail );
		} finally {
			window.clearInterval( progress );
			generate.disabled = false;
			generate.classList.remove( 'is-generating' );
			generate.removeAttribute( 'aria-busy' );
			generateLabel.textContent = 'Generate Block Markup';
		}
	} );
	copy.addEventListener( 'click', async () => {
		try {
			await navigator.clipboard.writeText( generated );
			setStatus( 'AI block markup copied.' );
		} catch {
			code.select();
			setStatus( 'Select the markup and copy it with your keyboard.' );
		}
	} );
	workflow.append( imageGrid, promptCustomisation, sourceSection, diagnostics, actionNotice, generate, result );
	root.append( chooser, cardNotice, complexPanel, workflow );
	api( 'sources' ).then( ( data ) => {
		sources = data.sources || [];
		renderSources();
		showDiagnostics( data.connector );
		if ( ! data.localCssAvailable && ! startedGeneration ) {
			setStatus( 'AS Local CSS has no frontend bundle yet. Generation can use native block settings and any other CSS sources.' );
		}
	} ).catch( ( error ) => { if ( ! startedGeneration ) setStatus( error.message ); } );
} )();
