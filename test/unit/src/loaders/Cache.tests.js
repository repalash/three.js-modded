/* global QUnit */

import { Cache } from '../../../../src/loaders/Cache.js';

export default QUnit.module( 'Loaders', () => {

	QUnit.module( 'Cache', () => {

		// PROPERTIES
		QUnit.test( 'enabled', ( assert ) => {

			const actual = Cache.enabled;
			const expected = false;
			assert.strictEqual( actual, expected, 'Cache defines enabled.' );

		} );

		QUnit.test( 'files', ( assert ) => {

			const actual = Cache.files;
			const expected = {};
			assert.deepEqual( actual, expected, 'Cache defines files.' );

		} );

		// PUBLIC
		QUnit.todo( 'add', ( assert ) => {

			// function ( key, file )
			assert.ok( false, 'everything\'s gonna be alright' );

		} );

		QUnit.todo( 'get', ( assert ) => {

			// function ( key )
			assert.ok( false, 'everything\'s gonna be alright' );

		} );

		QUnit.todo( 'remove', ( assert ) => {

			// function ( key )
			assert.ok( false, 'everything\'s gonna be alright' );

		} );

		QUnit.todo( 'clear', ( assert ) => {

			assert.ok( false, 'everything\'s gonna be alright' );

		} );

		QUnit.test( 'typed entries', async ( assert ) => {

			Cache.enabled = true;

			try {

				const image = { isImage: true };
				const blob = { isBlob: true };
				Cache.add( 'a.png', image );
				Cache.add( 'a.png', blob, 'blob' );
				Cache.add( 'a.png', 'text', 'text' );

				assert.strictEqual( Cache.get( 'a.png' ), image, 'An untyped entry is not replaced by typed ones.' );
				assert.strictEqual( await Cache.get( 'a.png', 'blob' ), blob, 'A typed entry is kept apart from the untyped one.' );
				assert.strictEqual( await Cache.get( 'a.png', 'text' ), 'text', 'Each type has its own entry.' );
				assert.strictEqual( await Cache.get( 'a.png', 'arraybuffer' ), undefined, 'A type without an entry gives undefined.' );

				Cache.remove( 'a.png', 'blob' );
				assert.strictEqual( await Cache.get( 'a.png', 'blob' ), undefined, 'remove( key, type ) removes the typed entry.' );
				assert.strictEqual( Cache.get( 'a.png' ), image, 'remove( key, type ) keeps the untyped entry.' );

			} finally {

				Cache.clear();
				Cache.enabled = false;

			}

		} );

	} );

} );
