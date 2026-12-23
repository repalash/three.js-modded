import { WebGLRenderer } from '../../../../src/renderers/WebGLRenderer.js';

export default QUnit.module( 'Renderers', () => {

	QUnit.module( 'WebGLRenderer-webonly', () => {

		// INSTANCING
		QUnit.test( 'Instancing', ( assert ) => {

			const renderer = new WebGLRenderer();
			assert.ok( renderer, 'Can instantiate a WebGLRenderer.' );

		} );

		QUnit.test( 'setOpaqueSort/getOpaqueSort', ( assert ) => {

			const renderer = new WebGLRenderer();
			const sort = ( a, b ) => a.id - b.id;
			assert.strictEqual( renderer.getOpaqueSort(), null, 'null by default ( the default sort )' );
			renderer.setOpaqueSort( sort );
			assert.strictEqual( renderer.getOpaqueSort(), sort, 'returns the function that was set' );
			renderer.setOpaqueSort( null );
			assert.strictEqual( renderer.getOpaqueSort(), null, 'null again after setting null' );

		} );

		QUnit.test( 'setTransparentSort/getTransparentSort', ( assert ) => {

			const renderer = new WebGLRenderer();
			const sort = ( a, b ) => a.id - b.id;
			assert.strictEqual( renderer.getTransparentSort(), null, 'null by default ( the default sort )' );
			renderer.setTransparentSort( sort );
			assert.strictEqual( renderer.getTransparentSort(), sort, 'returns the function that was set' );
			renderer.setTransparentSort( null );
			assert.strictEqual( renderer.getTransparentSort(), null, 'null again after setting null' );

		} );

		QUnit.test( 'dispose', ( assert ) => {

			assert.expect( 0 );

			const object = new WebGLRenderer();
			object.dispose();

		} );

	} );

} );
