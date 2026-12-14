import { USDLoader } from '../../../../examples/jsm/loaders/USDLoader.js';

// A quad with its texture coordinates in a float2[] primvar named `name`; `material` is the Material prim's body.
function scene( name, material = '', typeName = 'float2[]' ) {

	return `#usda 1.0
def Xform "root"
{
	def Mesh "quad" (
		prepend apiSchemas = ["MaterialBindingAPI"]
	)
	{
		int[] faceVertexCounts = [4]
		int[] faceVertexIndices = [0, 1, 2, 3]
		point3f[] points = [(0, 0, 0), (1, 0, 0), (1, 1, 0), (0, 1, 0)]
		${typeName} primvars:${name} = [(0, 0), (1, 0), (1, 1), (0, 1)] (
			interpolation = "vertex"
		)
		${material ? 'rel material:binding = </root/mat>' : ''}
	}
	${material ? `def Material "mat"
	{
		${material}
	}` : ''}
}
`;

}

function uvOf( usda ) {

	let uv = null;
	new USDLoader().parse( usda ).traverse( ( object ) => {

		if ( object.isMesh ) uv = object.geometry.attributes.uv || null;

	} );
	return uv;

}

const reader = ( varname ) => `def Shader "reader"
		{
			uniform token info:id = "UsdPrimvarReader_float2"
			${varname}
			float2 outputs:result
		}`;

export default QUnit.module( 'Addons', () => {

	QUnit.module( 'Loaders', () => {

		QUnit.module( 'USDLoader', () => {

			QUnit.test( 'uv: the primvar named by the material\'s primvar reader', ( assert ) => {

				const uv = uvOf( scene( 'Texture_uv', reader( 'string inputs:varname = "Texture_uv"' ) ) );
				assert.ok( uv, 'has uv' );
				assert.deepEqual( uv && Array.from( uv.array ).slice( 0, 4 ), [ 0, 0, 1, 0 ], 'from Texture_uv' );

			} );

			QUnit.test( 'uv: the reader\'s varname through a connection to a material input', ( assert ) => {

				const material = `string inputs:frame:stPrimvarName = "myUVs"
		${reader( 'string inputs:varname.connect = </root/mat.inputs:frame:stPrimvarName>' )}`;
				assert.ok( uvOf( scene( 'myUVs', material ) ), 'has uv' );

			} );

			QUnit.test( 'uv: a float2[] primvar with no material', ( assert ) => {

				assert.ok( uvOf( scene( 'Texture_uv' ) ), 'has uv' );

			} );

			QUnit.test( 'uv: st and texCoord2f primvars, as before', ( assert ) => {

				assert.ok( uvOf( scene( 'st' ) ), 'st' );
				assert.ok( uvOf( scene( 'anything', '', 'texCoord2f[]' ) ), 'texCoord2f[]' );

			} );

			QUnit.test( 'uv: none from a float3[] primvar', ( assert ) => {

				assert.notOk( uvOf( scene( 'color', '', 'float3[]' ).replace( /\[\((\d), (\d)\)/, '[($1, $2, 0)' ).replace( /\((\d), (\d)\)/g, '($1, $2, 0)' ) ), 'no uv' );

			} );

		} );

	} );

} );
