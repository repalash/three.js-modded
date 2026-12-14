import { USDLoader } from '../../../../examples/jsm/loaders/USDLoader.js';

// A quad with texture coordinates in the primvars `uvs` ({ name: [typeName, values] }), bound to a Material whose body is `material`
function scene( uvs, material = '' ) {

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
		${material ? 'rel material:binding = </root/mat>' : ''}
	}
	${material ? `def Material "mat"
	{
		${material}
	}` : ''}
}
`;

}

const QUAD = '[(0, 0), (1, 0), (1, 1), (0, 1)]';

// A UsdPreviewSurface whose color is a texture read through the reader `Reader` (varname line given), plus `extra` shaders
const textured = ( varname, extra = '', mat = '/root/mat' ) => `token outputs:surface.connect = <${mat}/Surface.outputs:surface>
		${extra}
		def Shader "Surface"
		{
			uniform token info:id = "UsdPreviewSurface"
			color3f inputs:diffuseColor.connect = <${mat}/Texture.outputs:rgb>
			token outputs:surface
		}
		def Shader "Texture"
		{
			uniform token info:id = "UsdUVTexture"
			float2 inputs:st.connect = <${mat}/Reader.outputs:result>
			float3 outputs:rgb
		}
		def Shader "Reader"
		{
			uniform token info:id = "UsdPrimvarReader_float2"
			${varname}
			float2 outputs:result
		}`;

function uvOf( usda ) {

	let uv = null;
	new USDLoader().parse( usda ).traverse( ( object ) => {

		if ( object.isMesh ) uv = object.geometry.attributes.uv || null;

	} );
	return uv;

}

const first = ( uv ) => uv && Array.from( uv.array ).slice( 0, 4 );

export default QUnit.module( 'Addons', () => {

	QUnit.module( 'Loaders', () => {

		QUnit.module( 'USDLoader', () => {

			QUnit.test( 'uv: the primvar the material\'s texture reads', ( assert ) => {

				const uv = uvOf( scene( { Texture_uv: [ 'float2[]', QUAD ] }, textured( 'string inputs:varname = "Texture_uv"' ) ) );
				assert.deepEqual( first( uv ), [ 0, 0, 1, 0 ], 'from Texture_uv' );

			} );

			QUnit.test( 'uv: the reader\'s varname through a connection to a material input', ( assert ) => {

				const material = `string inputs:frame:stPrimvarName = "myUVs"
		${textured( 'string inputs:varname.connect = </root/mat.inputs:frame:stPrimvarName>' )}`;
				assert.ok( uvOf( scene( { myUVs: [ 'float2[]', QUAD ] }, material ) ), 'has uv' );

			} );

			QUnit.test( 'uv: a reader that nothing uses does not decide', ( assert ) => {

				const unused = `def Shader "Unused"
		{
			uniform token info:id = "UsdPrimvarReader_float2"
			string inputs:varname = "unused"
			float2 outputs:result
		}`;
				const uvs = { unused: [ 'float2[]', '[(0.5, 0.5), (0.5, 0.5), (0.5, 0.5), (0.5, 0.5)]' ], st: [ 'texCoord2f[]', QUAD ] };
				assert.deepEqual( first( uvOf( scene( uvs, textured( 'string inputs:varname = "st"', unused ) ) ) ), [ 0, 0, 1, 0 ], 'from st, which the texture reads' );

			} );

			QUnit.test( 'uv: from the materials the subsets are drawn with, not a mesh material they replace', ( assert ) => {

				const usda = `#usda 1.0
def Xform "root"
{
	def Mesh "quad"
	{
		int[] faceVertexCounts = [4]
		int[] faceVertexIndices = [0, 1, 2, 3]
		point3f[] points = [(0, 0, 0), (1, 0, 0), (1, 1, 0), (0, 1, 0)]
		float2[] primvars:other = [(0.5, 0.5), (0.5, 0.5), (0.5, 0.5), (0.5, 0.5)] (
			interpolation = "vertex"
		)
		texCoord2f[] primvars:st = ${QUAD} (
			interpolation = "vertex"
		)
		rel material:binding = </root/mat>
		def GeomSubset "all"
		{
			uniform token elementType = "face"
			uniform token familyName = "materialBind"
			int[] indices = [0]
			rel material:binding = </root/sub>
		}
	}
	def Material "mat"
	{
		${textured( 'string inputs:varname = "other"' )}
	}
	def Material "sub"
	{
		${textured( 'string inputs:varname = "st"', '', '/root/sub' )}
	}
}
`;
				assert.deepEqual( first( uvOf( usda ) ), [ 0, 0, 1, 0 ], 'from st, which the subset\'s material reads' );

			} );

			QUnit.test( 'uv: each subset from the primvar its own material reads', ( assert ) => {

				const usda = `#usda 1.0
def Xform "root"
{
	def Mesh "quad"
	{
		int[] faceVertexCounts = [3, 3]
		int[] faceVertexIndices = [0, 1, 2, 0, 2, 3]
		point3f[] points = [(0, 0, 0), (1, 0, 0), (1, 1, 0), (0, 1, 0)]
		float2[] primvars:other = [(0.5, 0.5), (0.5, 0.5), (0.5, 0.5), (0.5, 0.5)] (
			interpolation = "vertex"
		)
		texCoord2f[] primvars:st = ${QUAD} (
			interpolation = "vertex"
		)
		def GeomSubset "first"
		{
			uniform token elementType = "face"
			uniform token familyName = "materialBind"
			int[] indices = [0]
			rel material:binding = </root/a>
		}
		def GeomSubset "second"
		{
			uniform token elementType = "face"
			uniform token familyName = "materialBind"
			int[] indices = [1]
			rel material:binding = </root/b>
		}
	}
	def Material "a"
	{
		${textured( 'string inputs:varname = "other"', '', '/root/a' )}
	}
	def Material "b"
	{
		${textured( 'string inputs:varname = "st"', '', '/root/b' )}
	}
}
`;
				const uv = Array.from( uvOf( usda )?.array || [] );
				assert.deepEqual( uv.slice( 0, 6 ), [ 0.5, 0.5, 0.5, 0.5, 0.5, 0.5 ], 'the first triangle from other' );
				assert.deepEqual( uv.slice( 6, 12 ), [ 0, 0, 1, 1, 0, 1 ], 'the second triangle from st' );

			} );

			QUnit.test( 'uv: through a transform\'s input, not a reader feeding its translation', ( assert ) => {

				const material = `token outputs:surface.connect = </root/mat/Surface.outputs:surface>
		def Shader "Surface"
		{
			uniform token info:id = "UsdPreviewSurface"
			color3f inputs:diffuseColor.connect = </root/mat/Texture.outputs:rgb>
			token outputs:surface
		}
		def Shader "Texture"
		{
			uniform token info:id = "UsdUVTexture"
			float2 inputs:st.connect = </root/mat/Transform.outputs:result>
			float3 outputs:rgb
		}
		def Shader "Transform"
		{
			uniform token info:id = "UsdTransform2d"
			float2 inputs:translation.connect = </root/mat/Offset.outputs:result>
			float2 inputs:in.connect = </root/mat/Reader.outputs:result>
			float2 outputs:result
		}
		def Shader "Offset"
		{
			uniform token info:id = "UsdPrimvarReader_float2"
			string inputs:varname = "offset"
			float2 outputs:result
		}
		def Shader "Reader"
		{
			uniform token info:id = "UsdPrimvarReader_float2"
			string inputs:varname = "st"
			float2 outputs:result
		}`;
				const uvs = { offset: [ 'float2[]', '[(0.5, 0.5), (0.5, 0.5), (0.5, 0.5), (0.5, 0.5)]' ], st: [ 'texCoord2f[]', QUAD ] };
				assert.deepEqual( first( uvOf( scene( uvs, material ) ) ), [ 0, 0, 1, 0 ], 'from st, the transform\'s input' );

			} );

			QUnit.test( 'uv: a float2[] primvar with no material', ( assert ) => {

				assert.ok( uvOf( scene( { Texture_uv: [ 'float2[]', QUAD ] } ) ), 'has uv' );

			} );

			QUnit.test( 'uv: st and texCoord2f primvars, as before', ( assert ) => {

				assert.ok( uvOf( scene( { st: [ 'float2[]', QUAD ] } ) ), 'st' );
				assert.ok( uvOf( scene( { anything: [ 'texCoord2f[]', QUAD ] } ) ), 'texCoord2f[]' );

			} );

			QUnit.test( 'uv: none from a float3[] primvar', ( assert ) => {

				assert.notOk( uvOf( scene( { color: [ 'float3[]', '[(0, 0, 0), (1, 0, 0), (1, 1, 0), (0, 1, 0)]' ] } ) ), 'no uv' );

			} );

		} );

	} );

} );
