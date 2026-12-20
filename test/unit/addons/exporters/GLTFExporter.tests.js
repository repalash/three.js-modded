import { BufferAttribute } from '../../../../src/core/BufferAttribute.js';
import { BufferGeometry } from '../../../../src/core/BufferGeometry.js';
import { Mesh } from '../../../../src/objects/Mesh.js';
import { MeshStandardMaterial } from '../../../../src/materials/MeshStandardMaterial.js';
import { GLTFExporter } from '../../../../examples/jsm/exporters/GLTFExporter.js';

function createMesh() {

	const geometry = new BufferGeometry();
	geometry.setAttribute( 'position', new BufferAttribute( new Float32Array( [ 0, 0, 0, 1, 0, 0, 0, 1, 0.5 ] ), 3 ) );
	return new Mesh( geometry, new MeshStandardMaterial() );

}

function readGLB( glb ) {

	const view = new DataView( glb );
	const jsonLength = view.getUint32( 12, true );
	const json = JSON.parse( new TextDecoder().decode( new Uint8Array( glb, 20, jsonLength ) ) );
	const binOffset = 20 + jsonLength;
	return {
		magic: view.getUint32( 0, true ),
		version: view.getUint32( 4, true ),
		length: view.getUint32( 8, true ),
		jsonType: view.getUint32( 16, true ),
		json,
		binLength: view.getUint32( binOffset, true ),
		binType: view.getUint32( binOffset + 4, true ),
		bin: new Uint8Array( glb, binOffset + 8, view.getUint32( binOffset, true ) ),
	};

}

export default QUnit.module( 'Addons', () => {

	QUnit.module( 'Exporters', () => {

		QUnit.module( 'GLTFExporter', () => {

			QUnit.test( 'binary: header, chunks and buffer data', async ( assert ) => {

				const glb = await new GLTFExporter().parseAsync( createMesh(), { binary: true } );
				assert.ok( glb instanceof ArrayBuffer, 'an ArrayBuffer' );

				const r = readGLB( glb );
				assert.strictEqual( r.magic, 0x46546C67, 'magic glTF' );
				assert.strictEqual( r.version, 2, 'version 2' );
				assert.strictEqual( r.length, glb.byteLength, 'header length is the file length' );
				assert.strictEqual( r.jsonType, 0x4E4F534A, 'JSON chunk' );
				assert.strictEqual( r.binType, 0x004E4942, 'BIN chunk' );
				assert.strictEqual( r.binLength % 4, 0, 'BIN chunk padded' );
				assert.strictEqual( r.json.buffers[ 0 ].byteLength, 36, 'buffer length in the JSON' );

				const view = r.json.bufferViews[ r.json.accessors[ 0 ].bufferView ];
				const positions = new Float32Array( r.bin.slice( view.byteOffset || 0, ( view.byteOffset || 0 ) + view.byteLength ).buffer );
				assert.deepEqual( Array.from( positions ), [ 0, 0, 0, 1, 0, 0, 0, 1, 0.5 ], 'positions round trip' );

			} );

			QUnit.test( 'binary: a buffer given as a view is written by its bytes', async ( assert ) => {

				const source = new Uint8Array( [ 9, 9, 9, 9, 1, 2, 3, 4, 5, 6, 7, 8, 9, 9 ] );
				let bufferViewIndex = - 1;
				const exporter = new GLTFExporter().register( ( writer ) => ( {
					beforeParse() {

						bufferViewIndex = writer.processBufferViewImageBuffer( source.subarray( 4, 12 ) );

					}
				} ) );

				const r = readGLB( await exporter.parseAsync( createMesh(), { binary: true } ) );
				const view = r.json.bufferViews[ bufferViewIndex ];
				assert.deepEqual( Array.from( r.bin.slice( view.byteOffset, view.byteOffset + view.byteLength ) ), [ 1, 2, 3, 4, 5, 6, 7, 8 ], 'the view\'s bytes, not the whole array' );
				assert.strictEqual( r.json.buffers[ 0 ].byteLength, r.binLength, 'buffer length matches the BIN chunk' );

			} );

			QUnit.test( 'binary: a file over 4 GiB is an error', async ( assert ) => {

				const exporter = new GLTFExporter().register( ( writer ) => ( {
					afterParse() {

						writer.buffers.push( { byteLength: Math.pow( 2, 32 ) } ); // only its size is read before the check

					}
				} ) );

				await assert.rejects( exporter.parseAsync( createMesh(), { binary: true } ), /larger than 4 GiB/ );

			} );

			QUnit.test( 'json: buffer as a data URL', async ( assert ) => {

				if ( typeof FileReader === 'undefined' ) {

					assert.expect( 0 );
					return;

				}

				const gltf = await new GLTFExporter().parseAsync( createMesh(), { binary: false } );
				assert.ok( gltf.buffers[ 0 ].uri.startsWith( 'data:application/octet-stream;base64,' ), 'data URL' );

			} );

		} );

	} );

} );
