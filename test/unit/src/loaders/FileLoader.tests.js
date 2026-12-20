/* global QUnit */

import { FileLoader } from '../../../../src/loaders/FileLoader.js';

import { Loader } from '../../../../src/loaders/Loader.js';

export default QUnit.module( 'Loaders', () => {

	QUnit.module( 'FileLoader', () => {

		// INHERITANCE
		QUnit.test( 'Extending', ( assert ) => {

			const object = new FileLoader();
			assert.strictEqual(
				object instanceof Loader, true,
				'FileLoader extends from Loader'
			);

		} );

		// INSTANCING
		QUnit.test( 'Instancing', ( assert ) => {

			const object = new FileLoader();
			assert.ok( object, 'Can instantiate a FileLoader.' );

		} );

		// PUBLIC
		QUnit.todo( 'load', ( assert ) => {

			assert.ok( false, 'everything\'s gonna be alright' );

		} );

		// Node.js has no ProgressEvent
		function withProgressEvent( run ) {

			if ( typeof ProgressEvent !== 'undefined' ) return run();

			globalThis.ProgressEvent = class ProgressEvent {

				constructor( type, init ) {

					Object.assign( this, { type }, init );

				}

			};

			return Promise.resolve().then( run ).finally( () => delete globalThis.ProgressEvent );

		}

		QUnit.test( 'load: requests for the same url with other response types are not merged', ( assert ) => withProgressEvent( async () => {

			const url = 'data:text/plain,file-loader-response-types';

			const loadAs = ( responseType ) => new Promise( ( resolve, reject ) => {

				new FileLoader().setResponseType( responseType ).load( url, resolve, undefined, reject );

			} );

			const [ text, buffer ] = await Promise.all( [ loadAs( 'text' ), loadAs( 'arraybuffer' ) ] );

			assert.strictEqual( text, 'file-loader-response-types', 'The text request gets text.' );
			assert.ok( buffer instanceof ArrayBuffer, 'The arraybuffer request gets an ArrayBuffer.' );

		} ) );

		QUnit.test( 'load: the response type is the one set when load() is called', ( assert ) => withProgressEvent( async () => {

			const loader = new FileLoader().setResponseType( 'arraybuffer' );

			const loaded = new Promise( ( resolve, reject ) => {

				loader.load( 'data:text/plain,file-loader-response-type-at-call', resolve, undefined, reject );

			} );

			loader.setResponseType( 'text' );

			assert.ok( ( await loaded ) instanceof ArrayBuffer, 'The request keeps the response type of the call.' );

		} ) );

		QUnit.test( 'load: an empty response type is text', ( assert ) => withProgressEvent( async () => {

			const text = await new Promise( ( resolve, reject ) => {

				new FileLoader().setResponseType( '' ).load( 'data:text/plain,file-loader-empty-response-type', resolve, undefined, reject );

			} );

			assert.strictEqual( text, 'file-loader-empty-response-type', 'The load gets text.' );

		} ) );

		QUnit.todo( 'setResponseType', ( assert ) => {

			assert.ok( false, 'everything\'s gonna be alright' );

		} );

		QUnit.todo( 'setMimeType', ( assert ) => {

			assert.ok( false, 'everything\'s gonna be alright' );

		} );

	} );

} );
