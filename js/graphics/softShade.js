// SOFT SHADE (switch `softShade`): three.js looks at 17 fixed dots of the shadow map and adds them up, which shows as fine crossed stripes in every
// soft shadow. Here the same width is covered by a whole square of 6 x 6 dots, weighed by where the pixel lies between them: one smooth edge.
// Most of the ground is all light or all shade: nine dots around the rim say so, and the other work is skipped. No second set of programs.
import * as T from 'three';
import {NEW} from '../data/newLooks.js';
if(NEW.softShade){
  const C=T.ShaderChunk,a=C.shadowmap_pars_fragment.indexOf('vec2 texelSize = vec2( 1.0 ) / shadowMapSize;'),b=C.shadowmap_pars_fragment.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )');
  if(a>0&&b>a)C.shadowmap_pars_fragment=C.shadowmap_pars_fragment.slice(0,a)+`
			// spread: 1 = every dot of the map, wider shadows take wider steps
			vec2 tfStep = max( 1.0, shadowRadius * 0.42 ) / shadowMapSize;
			vec2 tfAt = shadowCoord.xy / tfStep - 0.5, tfIn = fract( tfAt ), tfBase = ( floor( tfAt ) + 0.5 ) * tfStep;
			float tfRim = 0.0;
			for ( int j = 0; j < 3; j ++ ) for ( int i = 0; i < 3; i ++ )
				tfRim += texture2DCompare( shadowMap, tfBase + ( vec2( float( i ), float( j ) ) * 2.5 - 2.0 ) * tfStep, shadowCoord.z );
			if ( tfRim < 0.5 ) shadow = 0.0;
			else if ( tfRim < 8.5 ) {
				shadow = 0.0; float tfSum = 0.0;
				for ( int j = - 2; j <= 3; j ++ ) for ( int i = - 2; i <= 3; i ++ ) {
					vec2 tfOff = vec2( float( i ), float( j ) ), tfK = max( vec2( 0.0 ), 1.0 - abs( tfOff - tfIn ) / 3.0 );
					float tfW = tfK.x * tfK.y; tfSum += tfW;
					shadow += tfW * texture2DCompare( shadowMap, tfBase + tfOff * tfStep, shadowCoord.z );
				}
				shadow /= tfSum;
			}

		`+C.shadowmap_pars_fragment.slice(b);
}
