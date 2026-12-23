import { WebGLRenderer } from '../../../../src/renderers/WebGLRenderer.js';

export default QUnit.module( 'Renderers', () => {

	QUnit.module( 'WebGLRenderer', () => {

		// needs a WebGL 2 context, which the CI machines do not have
		const hasWebGL = document.createElement( 'canvas' ).getContext( 'webgl2' ) !== null;
		const test = hasWebGL ? QUnit.test : QUnit.skip;

		test( 'setOpaqueSort/getOpaqueSort', ( assert ) => {

			const renderer = new WebGLRenderer();
			const sort = ( a, b ) => a.id - b.id;
			assert.strictEqual( renderer.getOpaqueSort(), null, 'null by default ( the default sort )' );
			renderer.setOpaqueSort( sort );
			assert.strictEqual( renderer.getOpaqueSort(), sort, 'returns the function that was set' );
			renderer.setOpaqueSort( null );
			assert.strictEqual( renderer.getOpaqueSort(), null, 'null again after setting null' );
			renderer.dispose();

		} );

		test( 'setTransparentSort/getTransparentSort', ( assert ) => {

			const renderer = new WebGLRenderer();
			const sort = ( a, b ) => a.id - b.id;
			assert.strictEqual( renderer.getTransparentSort(), null, 'null by default ( the default sort )' );
			renderer.setTransparentSort( sort );
			assert.strictEqual( renderer.getTransparentSort(), sort, 'returns the function that was set' );
			renderer.setTransparentSort( null );
			assert.strictEqual( renderer.getTransparentSort(), null, 'null again after setting null' );
			renderer.dispose();

		} );

	} );

} );
