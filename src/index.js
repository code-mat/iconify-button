/**
 * WordPress dependencies
 */
import { __ } from '@wordpress/i18n';
import { addFilter } from '@wordpress/hooks';
import { InspectorControls } from '@wordpress/block-editor';
import {
	Button,
	PanelBody,
	BaseControl,
	RangeControl,
	__experimentalToggleGroupControl as ToggleGroupControl, //eslint-disable-line
	__experimentalToggleGroupControlOptionIcon as ToggleGroupControlOptionIcon, //eslint-disable-line
	__experimentalGrid as Grid, //eslint-disable-line
} from '@wordpress/components';
import { Icon, alignLeft, alignRight } from '@wordpress/icons';

/**
 * External dependencies
 */
import classnames from 'classnames';

/**
 * Internal dependencies
 */
import { CUSTOM_ICONS } from './icons.generated';

/**
 * Registers icon attributes.
 *
 * @param {Object} settings - Original block settings object.
 * @returns {Object} The (possibly) modified block settings with added attributes for `core/button`.
 */
addFilter( 'blocks.registerBlockType', 'iconify-button/register-attributes', function ( settings ) {
	if ( settings.name !== 'core/button' ) {
		return settings;
	}

	const iconAttributes = {
		icon: { type: 'string' },
		iconPosition: { type: 'string', default: 'left' },
		iconGap: { type: 'number', default: 8 },
	};

	return {
		...settings,
		attributes: { ...settings.attributes, ...iconAttributes },
	};
} );

/**
 * Injects an InspectorControls panel with icon settings.
 *
 * @param {Function} BlockEdit - The original BlockEdit component provided by the editor.
 * @returns {Function} A higher-order component that renders the original BlockEdit plus our controls.
 */
addFilter( 'editor.BlockEdit', 'iconify-button/inspector-panel', function ( BlockEdit ) {
	return ( props ) => {
		if ( props.name !== 'core/button' ) {
			return <BlockEdit { ...props } />;
		}

		const { attributes, setAttributes } = props;
		const { icon: currentIcon, iconPosition, iconGap } = attributes;

		const handleToggleIcon = ( value ) => {
			setAttributes( { icon: currentIcon === value ? null : value } );
		};

		return (
			<>
				<BlockEdit { ...props } />

				<InspectorControls>
					<PanelBody title={ __( 'Icon settings', 'iconify-button' ) } className="iconify-button" initialOpen>
						<BaseControl id="choose-icon" label={ __( 'Choose icon', 'iconify-button' ) }>
							<Grid columns="5" gap="0" className="iconify-button__grid">
								{ CUSTOM_ICONS.map( ( item, i ) => (
									<Button
										key={ i }
										label={ item.label }
										isPressed={ currentIcon === item.value }
										onClick={ () => handleToggleIcon( item.value ) }
									>
										<span
											className="iconify-button__preview"
											dangerouslySetInnerHTML={ { __html: item.svg } }
										/>
									</Button>
								) ) }
							</Grid>
						</BaseControl>

						<ToggleGroupControl
							isBlock
							label={ __( 'Select position', 'iconify-button' ) }
							value={ iconPosition }
							onChange={ ( val ) => setAttributes( { iconPosition: val } ) }
						>
							<ToggleGroupControlOptionIcon
								value="left"
								label={ __( 'Left', 'iconify-button' ) }
								icon={ <Icon icon={ alignLeft } /> }
							/>
							<ToggleGroupControlOptionIcon
								value="right"
								label={ __( 'Right', 'iconify-button' ) }
								icon={ <Icon icon={ alignRight } /> }
							/>
						</ToggleGroupControl>

						<RangeControl
							label={ __( 'Space between icon and text (px)', 'iconify-button' ) }
							value={ iconGap }
							onChange={ ( val ) => setAttributes( { iconGap: val } ) }
							min={ 0 }
							max={ 50 }
						/>
					</PanelBody>
				</InspectorControls>
			</>
		);
	};
} );

/**
 * Adds classes and CSS variables to the button so the icon
 * renders inside the button in the editor.
 *
 * @param {Function} BlockListBlock - The original BlockListBlock component provided by the editor.
 * @returns {Function} A higher-order component that augments wrapper props and classes for preview.
 */
addFilter( 'editor.BlockListBlock', 'iconify-button/editor-preview', function ( BlockListBlock ) {
	return ( props ) => {
		const { name, attributes } = props;

		if ( 'core/button' !== name || ! attributes?.icon ) {
			return <BlockListBlock { ...props } />;
		}

		const classes = classnames( props?.className, {
			'has-iconify': attributes?.icon,
			[ `has-iconify--${ attributes?.iconPosition }` ]: attributes?.iconPosition,
		} );

		const wrapperProps = { ...props.wrapperProps };
		wrapperProps.style = {
			...( wrapperProps.style || {} ),
			'--iconify-mask-url': `url("data:image/svg+xml;utf8,${ encodeURIComponent(
				CUSTOM_ICONS.find( ( i ) => i.value === attributes.icon )?.svg || '',
			) }")`,
			'--iconify-gap': attributes?.iconGap ? `${ attributes.iconGap }px` : undefined,
		};

		return (
			<BlockListBlock
				{ ...props }
				className={ classes }
				wrapperProps={ wrapperProps }
			/>
		);
	};
} );
