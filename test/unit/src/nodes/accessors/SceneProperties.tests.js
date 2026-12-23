import { CubeTexture, DataTexture, EquirectangularReflectionMapping, Euler, Matrix4, Scene } from '../../../../../src/Three.Core.js';
import { backgroundRotation } from 'three/tsl';

const rotation = new Euler( 0, 1, 0 );

function getRotation( environment, setup ) {

	const scene = new Scene();
	scene.environment = environment;
	scene.background = 'environment';
	scene.environmentRotation.copy( rotation );
	if ( setup ) setup( scene );

	backgroundRotation.update( { scene } );

	return backgroundRotation.value.toArray();

}

function createEquirectangular() {

	const texture = new DataTexture( new Uint8Array( 8 ), 2, 1 );
	texture.mapping = EquirectangularReflectionMapping;

	return texture;

}

export default QUnit.module( 'Nodes', () => {

	QUnit.module( 'Accessors', () => {

		QUnit.module( 'SceneProperties', () => {

			const turned = new Matrix4().makeRotationFromEuler( rotation ).transpose().toArray();
			const still = new Matrix4().toArray();

			QUnit.test( 'backgroundRotation: \'environment\' turns with environmentRotation', ( assert ) => {

				assert.deepEqual( getRotation( new CubeTexture() ), turned, 'cube map' );
				assert.deepEqual( getRotation( createEquirectangular() ), turned, 'equirectangular' );
				assert.deepEqual( getRotation( new CubeTexture(), ( scene ) => scene.backgroundBlurriness = 0.5 ), turned, 'blurred' );

			} );

			QUnit.test( 'backgroundRotation: a background that does not follow the environment', ( assert ) => {

				assert.deepEqual( getRotation( createEquirectangular(), ( scene ) => scene.userData.backgroundFollowsEnvironment = false ), still, 'backgroundFollowsEnvironment = false' );
				assert.deepEqual( getRotation( createEquirectangular(), ( scene ) => scene.background = scene.environment ), still, 'the same equirectangular texture as background and environment' );

			} );

		} );

	} );

} );
