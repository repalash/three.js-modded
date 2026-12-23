import { UVMapping } from '../../constants.js';
import { Matrix4 } from '../../math/Matrix4.js';
import { renderGroup } from '../core/UniformGroupNode.js';
import { uniform } from '../tsl/TSLBase.js';

const _m1 = /*@__PURE__*/ new Matrix4();
const _m2 = /*@__PURE__*/ new Matrix4();

// three-modded: background = 'environment'
function getSceneBackground( scene ) {

	return scene.background === 'environment' ? scene.environment : scene.background;

}

// three-modded: whether the background also takes environmentIntensity ( and environmentRotation ). As in WebGLBackground,
// when it draws the environment texture itself: a cube map that is not blurred ( or is a PMREM already ). An
// equirectangular environment is converted to another texture there, and has the background intensity only.
function isEnvironmentBackground( scene ) {

	const background = getSceneBackground( scene );

	return Boolean( background ) && background === scene.environment && background.isCubeTexture === true &&
		( ! ( scene.backgroundBlurriness > 0 ) || background.isPMREMTexture === true ) &&
		! ( scene.backgroundNode && scene.backgroundNode.isNode );

}

// three-modded: whether the background turns with environmentRotation. As in WebGLBackground, 'environment' does so for every
// environment, also an equirectangular or blurred one, unless scene.userData.backgroundFollowsEnvironment is false.
function rotatesWithEnvironment( scene ) {

	if ( isEnvironmentBackground( scene ) ) return true;

	return scene.background === 'environment' && scene.userData.backgroundFollowsEnvironment !== false &&
		! ( scene.backgroundNode && scene.backgroundNode.isNode );

}

/**
 * TSL object that represents the scene's background blurriness.
 *
 * @tsl
 * @type {Node<float>}
 */
export const backgroundBlurriness = /*@__PURE__*/ uniform( 0 ).setGroup( renderGroup ).onRenderUpdate( ( { scene } ) => scene.backgroundBlurriness );

/**
 * TSL object that represents the scene's background intensity.
 *
 * @tsl
 * @type {Node<float>}
 */
export const backgroundIntensity = /*@__PURE__*/ uniform( 1 ).setGroup( renderGroup ).onRenderUpdate( ( { scene } ) => isEnvironmentBackground( scene ) ? scene.backgroundIntensity * scene.environmentIntensity : scene.backgroundIntensity );

/**
 * TSL object that represents the scene's background rotation.
 *
 * @tsl
 * @type {Node<mat4>}
 */
export const backgroundRotation = /*@__PURE__*/ uniform( new Matrix4() ).setGroup( renderGroup ).onRenderUpdate( ( { scene } ) => {

	const background = getSceneBackground( scene );

	if ( ( background !== null && background.isTexture && background.mapping !== UVMapping ) || ( scene.backgroundNode && scene.backgroundNode.isNode ) ) {

		// note: since the matrix is orthonormal, we can use the more-efficient transpose() in lieu of invert()
		_m1.makeRotationFromEuler( scene.backgroundRotation ).transpose();

		if ( rotatesWithEnvironment( scene ) ) {

			// after the background rotation, as WebGLBackground
			_m1.premultiply( _m2.makeRotationFromEuler( scene.environmentRotation ).transpose() );

		}

	} else {

		_m1.identity();

	}

	return _m1;

} );
