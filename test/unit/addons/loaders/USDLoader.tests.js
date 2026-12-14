import { USDLoader } from '../../../../examples/jsm/loaders/USDLoader.js';

// A quad with the primvars `uvs` ({ name: [typeName, values] }), and `extra` lines
function quad( uvs, extra = '' ) {

	const primvars = Object.entries( uvs ).map( ( [ name, [ typeName, values ]] ) => `${typeName} primvars:${name} = ${values} (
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

			QUnit.test( 'uv: not from a float2[] primvar of another size than the points or face-vertices', ( assert ) => {

				// one value (constant): a uv attribute of one item would not match the six vertices
				const constant = `float2[] primvars:scale = [(2, 2)] (
			interpolation = "constant"
		)`;
				assert.notOk( uvOf( quad( {}, constant ) ), 'constant' );
				assert.notOk( uvOf( quad( { half: [ 'float2[]', '[(0, 0), (1, 1)]' ] } ) ), 'two values for four points' );

				// one per face-vertex, or indexed per face-vertex, is a UV set
				const faceVarying = `float2[] primvars:Texture_uv = [(0, 0), (1, 0), (1, 1), (0, 1)]
		int[] primvars:Texture_uv:indices = [0, 1, 2, 3]`;
				assert.deepEqual( uvOf( quad( {}, faceVarying ) ), [ 0, 0, 1, 0 ], 'indexed per face-vertex' );

			} );

			QUnit.test( 'uv: an indexed float2[] primvar only on faces the loader triangulates', ( assert ) => {

				// no faceVertexCounts: the indices cannot be applied, so the three values would not match the six vertices
				const usda = `#usda 1.0
def Xform "root"
{
	def Mesh "tris"
	{
		int[] faceVertexIndices = [0, 1, 2, 0, 2, 3]
		point3f[] points = [(0, 0, 0), (1, 0, 0), (1, 1, 0), (0, 1, 0)]
		float2[] primvars:Texture_uv = [(0, 0), (1, 0), (1, 1)]
		int[] primvars:Texture_uv:indices = [0, 1, 2, 0, 2, 1]
	}
}
`;
				let geometry = null;
				new USDLoader().parse( usda ).traverse( ( object ) => {

					if ( object.isMesh ) geometry = object.geometry;

				} );
				const uv = geometry.attributes.uv;
				assert.ok( ! uv || uv.count === geometry.attributes.position.count, 'no uv of another size than the vertices' );

			} );

			QUnit.test( 'uv: texCoord2f, st and UVMap come first, as before', ( assert ) => {

				assert.deepEqual( uvOf( quad( { other: [ 'float2[]', HALF ], st: [ 'float2[]', QUAD ] } ) ), [ 0, 0, 1, 0 ], 'st' );
				assert.deepEqual( uvOf( quad( { other: [ 'float2[]', HALF ], UVMap: [ 'float2[]', QUAD ] } ) ), [ 0, 0, 1, 0 ], 'UVMap' );
				assert.deepEqual( uvOf( quad( { other: [ 'float2[]', HALF ], anything: [ 'texCoord2f[]', QUAD ] } ) ), [ 0, 0, 1, 0 ], 'texCoord2f[]' );

			} );

			QUnit.test( 'uv: UVMap with its own indices', ( assert ) => {

				// two values; one index per face-vertex
				const indexed = `float2[] primvars:UVMap = [(0.1, 0.1), (0.9, 0.9)] (
			interpolation = "faceVarying"
		)
		int[] primvars:UVMap:indices = [0, 1, 1, 0]`;
				let uv = null;
				new USDLoader().parse( quad( {}, indexed ) ).traverse( ( object ) => {

					if ( object.isMesh ) uv = object.geometry.attributes.uv;

				} );
				// the triangles' face-vertices 0, 1, 2 and 0, 2, 3 take values 0, 1, 1 and 0, 1, 0
				assert.strictEqual( uv.count, 6, 'a value per vertex' );
				assert.deepEqual( Array.from( uv.array ).map( v => Math.round( v * 10 ) / 10 ), [ 0.1, 0.1, 0.9, 0.9, 0.9, 0.9, 0.1, 0.1, 0.9, 0.9, 0.1, 0.1 ], 'by its own indices' );

			} );

			QUnit.test( 'uv: not from st1, skinning or float3[] primvars', ( assert ) => {

				assert.notOk( uvOf( quad( { st1: [ 'float2[]', QUAD ] } ) ), 'st1 is the second set' );
				assert.notOk( uvOf( quad( { color: [ 'float3[]', '[(0, 0, 0), (1, 0, 0), (1, 1, 0), (0, 1, 0)]' ] } ) ), 'float3[]' );

			} );

		} );

	} );

} );
