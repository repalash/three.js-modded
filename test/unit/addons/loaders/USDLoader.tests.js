import { USDLoader } from '../../../../examples/jsm/loaders/USDLoader.js';

// A quad with the primvars `uvs` ({ name: [typeName, values] }), and `extra` lines
function quad( uvs, extra = '' ) {

	const primvars = Object.entries( uvs ).map( ( [ name, [ typeName, values ] ] ) => `${typeName} primvars:${name} = ${values} (
			interpolation = "vertex"
		)` ).join( '\n\t\t' );

	return `#usda 1.0
def Xform "root"
{
	def Mesh "quad"
	{
		int[] faceVertexCounts = [4]
		int[] faceVertexIndices = [0, 1, 2, 3]
		point3f[] points = [(0, 0, 0), (1, 0, 0), (1, 1, 0), (0, 1, 0)]
		${primvars}
		${extra}
	}
}
`;

}

const QUAD = '[(0, 0), (1, 0), (1, 1), (0, 1)]';
const HALF = '[(0.5, 0.5), (0.5, 0.5), (0.5, 0.5), (0.5, 0.5)]';

function uvOf( usda ) {

	let uv = null;
	new USDLoader().parse( usda ).traverse( ( object ) => {

		if ( object.isMesh ) uv = object.geometry.attributes.uv || null;

	} );
	return uv && Array.from( uv.array ).slice( 0, 4 );

}

export default QUnit.module( 'Addons', () => {

	QUnit.module( 'Loaders', () => {

		QUnit.module( 'USDLoader', () => {

			QUnit.test( 'uv: a float2[] primvar under another name', ( assert ) => {

				assert.deepEqual( uvOf( quad( { Texture_uv: [ 'float2[]', QUAD ] } ) ), [ 0, 0, 1, 0 ], 'Texture_uv' );

				const subset = `def GeomSubset "all"
		{
			uniform token elementType = "face"
			uniform token familyName = "materialBind"
			int[] indices = [0]
		}`;
				assert.ok( uvOf( quad( { Texture_uv: [ 'float2[]', QUAD ] }, subset ) ), 'with subsets' );

			} );

			QUnit.test( 'uv: texCoord2f, st and UVMap come first, as before', ( assert ) => {

				assert.deepEqual( uvOf( quad( { other: [ 'float2[]', HALF ], st: [ 'float2[]', QUAD ] } ) ), [ 0, 0, 1, 0 ], 'st' );
				assert.deepEqual( uvOf( quad( { other: [ 'float2[]', HALF ], UVMap: [ 'float2[]', QUAD ] } ) ), [ 0, 0, 1, 0 ], 'UVMap' );
				assert.deepEqual( uvOf( quad( { other: [ 'float2[]', HALF ], anything: [ 'texCoord2f[]', QUAD ] } ) ), [ 0, 0, 1, 0 ], 'texCoord2f[]' );

			} );

			QUnit.test( 'uv: not from st1, skinning or float3[] primvars', ( assert ) => {

				assert.notOk( uvOf( quad( { st1: [ 'float2[]', QUAD ] } ) ), 'st1 is the second set' );
				assert.notOk( uvOf( quad( { color: [ 'float3[]', '[(0, 0, 0), (1, 0, 0), (1, 1, 0), (0, 1, 0)]' ] } ) ), 'float3[]' );

			} );

		} );

	} );

} );
