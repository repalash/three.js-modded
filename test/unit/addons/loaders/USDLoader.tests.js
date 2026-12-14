import { Texture } from '../../../../src/textures/Texture.js';
import { USDLoader } from '../../../../examples/jsm/loaders/USDLoader.js';
import { USDAParser } from '../../../../examples/jsm/loaders/usd/USDAParser.js';
import { USDComposer, SpecType } from '../../../../examples/jsm/loaders/usd/USDComposer.js';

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

			QUnit.test( 'uv: a channel per primvar the material\'s textures read', ( assert ) => {

				const tex = ( name, reader ) => `def Shader "${name}"
		{
			uniform token info:id = "UsdUVTexture"
			float2 inputs:st.connect = </root/mat/${reader}.outputs:result>
			float3 outputs:rgb
		}
		def Shader "${reader}"
		{
			uniform token info:id = "UsdPrimvarReader_float2"
			string inputs:varname = "${reader === 'DetailReader' ? 'detail' : 'st'}"
			float2 outputs:result
		}`;
				// the normal map (reading detail) comes before the color (reading st)
				const material = `token outputs:surface.connect = </root/mat/Surface.outputs:surface>
		def Shader "Surface"
		{
			uniform token info:id = "UsdPreviewSurface"
			normal3f inputs:normal.connect = </root/mat/NormalTex.outputs:rgb>
			color3f inputs:diffuseColor.connect = </root/mat/ColorTex.outputs:rgb>
			token outputs:surface
		}
		${tex( 'NormalTex', 'DetailReader' )}
		${tex( 'ColorTex', 'StReader' )}`;
				const uvs = { detail: [ 'float2[]', '[(0.5, 0.5), (0.5, 0.5), (0.5, 0.5), (0.5, 0.5)]' ], st: [ 'texCoord2f[]', QUAD ] };
				const usda = scene( uvs, material );

				let geometry = null;
				new USDLoader().parse( usda ).traverse( ( object ) => {

					if ( object.isMesh ) geometry = object.geometry;

				} );
				assert.deepEqual( Array.from( geometry.attributes.uv.array ).slice( 0, 2 ), [ 0.5, 0.5 ], 'uv: detail, the first primvar read' );
				assert.deepEqual( geometry.attributes.uv1 && Array.from( geometry.attributes.uv1.array ).slice( 0, 4 ), [ 0, 0, 1, 0 ], 'uv1: st' );

				const composer = new USDComposer();
				composer.compose( new USDAParser().parseData( usda ), {}, {}, '' );
				assert.strictEqual( composer._getTextureUVChannel( 'detail', composer._getMaterialUVPrimvarNames( '/root/mat' ) ), 0, 'the normal map on channel 0' );
				assert.strictEqual( composer._getTextureUVChannel( 'st', composer._getMaterialUVPrimvarNames( '/root/mat' ) ), 1, 'the color texture on channel 1' );

			} );

			QUnit.test( 'uv: channels of the material a mesh without a binding is drawn with', ( assert ) => {

				const tex = ( name, reader, varname ) => `def Shader "${name}"
			{
				uniform token info:id = "UsdUVTexture"
				float2 inputs:st.connect = </root/Looks/mat/${reader}.outputs:result>
				float3 outputs:rgb
			}
			def Shader "${reader}"
			{
				uniform token info:id = "UsdPrimvarReader_float2"
				string inputs:varname = "${varname}"
				float2 outputs:result
			}`;
				// no material:binding: the mesh is drawn with the material under /root/Looks
				const usda = `#usda 1.0
def Xform "root"
{
	def Mesh "quad"
	{
		int[] faceVertexCounts = [4]
		int[] faceVertexIndices = [0, 1, 2, 3]
		point3f[] points = [(0, 0, 0), (1, 0, 0), (1, 1, 0), (0, 1, 0)]
		texCoord2f[] primvars:st = ${QUAD} (
			interpolation = "vertex"
		)
		texCoord2f[] primvars:st1 = [(0.5, 0.5), (0.5, 0.5), (0.5, 0.5), (0.5, 0.5)] (
			interpolation = "vertex"
		)
	}
	def Scope "Looks"
	{
		def Material "mat"
		{
			token outputs:surface.connect = </root/Looks/mat/Surface.outputs:surface>
			def Shader "Surface"
			{
				uniform token info:id = "UsdPreviewSurface"
				normal3f inputs:normal.connect = </root/Looks/mat/NormalTex.outputs:rgb>
				color3f inputs:diffuseColor.connect = </root/Looks/mat/ColorTex.outputs:rgb>
				token outputs:surface
			}
			${tex( 'NormalTex', 'St1Reader', 'st1' )}
			${tex( 'ColorTex', 'StReader', 'st' )}
		}
	}
}
`;
				let geometry = null;
				new USDLoader().parse( usda ).traverse( ( object ) => {

					if ( object.isMesh ) geometry = object.geometry;

				} );
				const composer = new USDComposer();
				composer.compose( new USDAParser().parseData( usda ), {}, {}, '' );
				const normalChannel = composer._getTextureUVChannel( 'st1', composer._getMaterialUVPrimvarNames( '/root/Looks/mat' ) );
				const colorChannel = composer._getTextureUVChannel( 'st', composer._getMaterialUVPrimvarNames( '/root/Looks/mat' ) );
				const attribute = ( channel ) => geometry.attributes[ channel === 0 ? 'uv' : 'uv' + channel ];
				assert.deepEqual( Array.from( attribute( normalChannel ).array ).slice( 0, 2 ), [ 0.5, 0.5 ], 'the normal map\'s channel holds st1' );
				assert.deepEqual( Array.from( attribute( colorChannel ).array ).slice( 0, 4 ), [ 0, 0, 1, 0 ], 'the color texture\'s channel holds st' );

			} );

			QUnit.test( 'uv: channels of texture shaders outside the material', ( assert ) => {

				const tex = ( name, reader, varname ) => `def Shader "${name}"
		{
			uniform token info:id = "UsdUVTexture"
			float2 inputs:st.connect = </root/shaders/${reader}.outputs:result>
			float3 outputs:rgb
		}
		def Shader "${reader}"
		{
			uniform token info:id = "UsdPrimvarReader_float2"
			string inputs:varname = "${varname}"
			float2 outputs:result
		}`;
				const usda = `#usda 1.0
def Xform "root"
{
	def Scope "shaders"
	{
		${tex( 'NormalTex', 'DetailReader', 'detail' )}
		${tex( 'ColorTex', 'StReader', 'st' )}
	}
	def Material "mat"
	{
		token outputs:surface.connect = </root/mat/Surface.outputs:surface>
		def Shader "Surface"
		{
			uniform token info:id = "UsdPreviewSurface"
			normal3f inputs:normal.connect = </root/shaders/NormalTex.outputs:rgb>
			color3f inputs:diffuseColor.connect = </root/shaders/ColorTex.outputs:rgb>
			token outputs:surface
		}
	}
}
`;
				const composer = new USDComposer();
				composer.compose( new USDAParser().parseData( usda ), {}, {}, '' );
				const names = composer._getMaterialUVPrimvarNames( '/root/mat' );
				assert.deepEqual( names, [ 'detail', 'st' ], 'the material reaches the textures outside it' );
				assert.strictEqual( composer._getTextureUVChannel( 'st', names ), 1, 'the color texture on the channel of st' );

			} );

			QUnit.test( 'uv: the reader\'s varname as a variant overrides it', ( assert ) => {

				// the reader names st1; the selected variant of root changes it to st
				const usda = `#usda 1.0
def Xform "root" (
	variants = {
		string look = "plain"
	}
)
{
	def Mesh "quad"
	{
		int[] faceVertexCounts = [4]
		int[] faceVertexIndices = [0, 1, 2, 3]
		point3f[] points = [(0, 0, 0), (1, 0, 0), (1, 1, 0), (0, 1, 0)]
		texCoord2f[] primvars:st = ${QUAD} (
			interpolation = "vertex"
		)
		texCoord2f[] primvars:st1 = [(0.5, 0.5), (0.5, 0.5), (0.5, 0.5), (0.5, 0.5)] (
			interpolation = "vertex"
		)
		rel material:binding = </root/mat>
	}
	def Material "mat"
	{
		${textured( 'string inputs:varname = "st1"' )}
	}
}
`;
				// the variant's specs as the USDC parser gives them (USDAParser reads no variantSet bodies)
				const data = new USDAParser().parseData( usda );
				data.specsByPath[ '/root' ].fields.variantSetChildren = [ 'look' ];
				data.specsByPath[ '/root/{look=plain}' ] = { specType: SpecType.Variant, fields: { primChildren: [ 'mat' ] } };
				data.specsByPath[ '/root/{look=plain}/mat' ] = { specType: SpecType.Prim, fields: { specifier: 'over', primChildren: [ 'Reader' ] } };
				data.specsByPath[ '/root/{look=plain}/mat/Reader' ] = { specType: SpecType.Prim, fields: { specifier: 'over' } };
				data.specsByPath[ '/root/{look=plain}/mat/Reader.inputs:varname' ] = { specType: SpecType.Attribute, fields: { typeName: 'string', default: 'st' } };

				const composer = new USDComposer();
				let geometry = null;
				composer.compose( data, {}, {}, '' ).traverse( ( object ) => {

					if ( object.isMesh ) geometry = object.geometry;

				} );
				assert.deepEqual( composer._getMaterialUVPrimvarNames( '/root/mat' ), [ 'st' ], 'the varname the variant sets' );
				assert.deepEqual( first( geometry.attributes.uv ), [ 0, 0, 1, 0 ], 'uv: st, which the texture reads' );

			} );

			QUnit.test( 'uv: channels of a referenced mesh follow the material the referencing prim binds', ( assert ) => {

				const tex = ( name, reader, varname ) => `def Shader "${name}"
		{
			uniform token info:id = "UsdUVTexture"
			float2 inputs:st.connect = </root/mat/${reader}.outputs:result>
			float3 outputs:rgb
		}
		def Shader "${reader}"
		{
			uniform token info:id = "UsdPrimvarReader_float2"
			string inputs:varname = "${varname}"
			float2 outputs:result
		}`;
				// the geometry file: a mesh with st and st1, and no material
				const geometryFile = `#usda 1.0
def Xform "Geometry"
{
	def Mesh "quad"
	{
		int[] faceVertexCounts = [4]
		int[] faceVertexIndices = [0, 1, 2, 3]
		point3f[] points = [(0, 0, 0), (1, 0, 0), (1, 1, 0), (0, 1, 0)]
		texCoord2f[] primvars:st = ${QUAD} (
			interpolation = "vertex"
		)
		texCoord2f[] primvars:st1 = [(0.5, 0.5), (0.5, 0.5), (0.5, 0.5), (0.5, 0.5)] (
			interpolation = "vertex"
		)
	}
}
`;
				// the referencing prim binds a material whose normal map (reading st1) comes before its color (reading st)
				const usda = `#usda 1.0
def Xform "root"
{
	def Xform "model" (
		prepend references = @./geometry.usda@
	)
	{
		rel material:binding = </root/mat>
	}
	def Material "mat"
	{
		token outputs:surface.connect = </root/mat/Surface.outputs:surface>
		def Shader "Surface"
		{
			uniform token info:id = "UsdPreviewSurface"
			normal3f inputs:normal.connect = </root/mat/NormalTex.outputs:rgb>
			color3f inputs:diffuseColor.connect = </root/mat/ColorTex.outputs:rgb>
			token outputs:surface
		}
		${tex( 'NormalTex', 'St1Reader', 'st1' )}
		${tex( 'ColorTex', 'StReader', 'st' )}
	}
}
`;
				const parser = new USDAParser();
				const composer = new USDComposer();
				const group = composer.compose( parser.parseData( usda ), { 'geometry.usda': parser.parseData( geometryFile ) }, {}, '' );

				let geometry = null;
				group.traverse( ( object ) => {

					if ( object.isMesh ) geometry = object.geometry;

				} );
				const names = composer._getMaterialUVPrimvarNames( '/root/mat' );
				const attribute = ( channel ) => geometry.attributes[ channel === 0 ? 'uv' : 'uv' + channel ];
				assert.deepEqual( Array.from( attribute( composer._getTextureUVChannel( 'st1', names ) ).array ).slice( 0, 2 ), [ 0.5, 0.5 ], 'the normal map\'s channel holds st1' );
				assert.deepEqual( Array.from( attribute( composer._getTextureUVChannel( 'st', names ) ).array ).slice( 0, 4 ), [ 0, 0, 1, 0 ], 'the color texture\'s channel holds st' );

			} );

			QUnit.test( 'uv: a texture\'s channel through a chain of transforms', ( assert ) => {

				// the normal map reads st1 directly; the color reads st through two transforms
				const material = `token outputs:surface.connect = </root/mat/Surface.outputs:surface>
		def Shader "Surface"
		{
			uniform token info:id = "UsdPreviewSurface"
			normal3f inputs:normal.connect = </root/mat/NormalTex.outputs:rgb>
			color3f inputs:diffuseColor.connect = </root/mat/ColorTex.outputs:rgb>
			token outputs:surface
		}
		def Shader "NormalTex"
		{
			uniform token info:id = "UsdUVTexture"
			asset inputs:file = @normal.png@
			float2 inputs:st.connect = </root/mat/St1Reader.outputs:result>
			float3 outputs:rgb
		}
		def Shader "St1Reader"
		{
			uniform token info:id = "UsdPrimvarReader_float2"
			string inputs:varname = "st1"
			float2 outputs:result
		}
		def Shader "ColorTex"
		{
			uniform token info:id = "UsdUVTexture"
			asset inputs:file = @color.png@
			float2 inputs:st.connect = </root/mat/Outer.outputs:result>
			float3 outputs:rgb
		}
		def Shader "Outer"
		{
			uniform token info:id = "UsdTransform2d"
			float2 inputs:in.connect = </root/mat/Inner.outputs:result>
			float2 outputs:result
		}
		def Shader "Inner"
		{
			uniform token info:id = "UsdTransform2d"
			float2 inputs:in.connect = </root/mat/StReader.outputs:result>
			float2 outputs:result
		}
		def Shader "StReader"
		{
			uniform token info:id = "UsdPrimvarReader_float2"
			string inputs:varname = "st"
			float2 outputs:result
		}`;
				const usda = scene( { st: [ 'texCoord2f[]', QUAD ], st1: [ 'texCoord2f[]', '[(0.5, 0.5), (0.5, 0.5), (0.5, 0.5), (0.5, 0.5)]' ] }, material );

				const composer = new USDComposer();
				composer.compose( new USDAParser().parseData( usda ), {}, {}, '' );
				const names = composer._getMaterialUVPrimvarNames( '/root/mat' );
				assert.deepEqual( names, [ 'st1', 'st' ], 'the material reads st1, then st through the transforms' );

				// the channel the color texture is built with (no image is loaded in node)
				composer._loadTexture = () => new Texture();
				composer._materialUVNames = names;
				const texture = composer._getTextureFromConnection( '/root/mat/ColorTex.outputs:rgb' );
				composer._materialUVNames = null;
				assert.strictEqual( texture && texture.channel, 1, 'the color texture on the channel of st' );

			} );

			QUnit.test( 'uv: constant and uniform primvars give every corner its value', ( assert ) => {

				// two triangles; the material reads `fixed` (one value) or `perFace` (one per face)
				const quad = ( name, values, subsets ) => `#usda 1.0
def Xform "root"
{
	def Mesh "quad"
	{
		int[] faceVertexCounts = [3, 3]
		int[] faceVertexIndices = [0, 1, 2, 0, 2, 3]
		point3f[] points = [(0, 0, 0), (1, 0, 0), (1, 1, 0), (0, 1, 0)]
		texCoord2f[] primvars:st = ${QUAD} (
			interpolation = "vertex"
		)
		float2[] primvars:${name} = ${values}
		rel material:binding = </root/mat>
		${subsets ? `def GeomSubset "all"
		{
			uniform token elementType = "face"
			uniform token familyName = "materialBind"
			int[] indices = [0, 1]
			rel material:binding = </root/mat>
		}` : ''}
	}
	def Material "mat"
	{
		${textured( `string inputs:varname = "${name}"` )}
	}
}
`;
				for ( const subsets of [ false, true ] ) {

					const constant = uvOf( quad( 'fixed', '[(0.25, 0.75)]', subsets ) );
					assert.strictEqual( constant.count, 6, `constant: a value per corner${subsets ? ', with subsets' : ''}` );
					assert.deepEqual( Array.from( constant.array ).slice( 8, 12 ), [ 0.25, 0.75, 0.25, 0.75 ], 'constant: the one value' );

					const uniform = uvOf( quad( 'perFace', '[(0.25, 0.25), (0.75, 0.75)]', subsets ) );
					assert.strictEqual( uniform.count, 6, `uniform: a value per corner${subsets ? ', with subsets' : ''}` );
					assert.deepEqual( Array.from( uniform.array ), [ 0.25, 0.25, 0.25, 0.25, 0.25, 0.25, 0.75, 0.75, 0.75, 0.75, 0.75, 0.75 ], 'uniform: each face\'s value' );

				}

				const unmatched = uvOf( quad( 'odd', '[(0, 0), (1, 1), (0.5, 0.5)]', false ) );
				assert.notOk( unmatched && unmatched.count !== 6, 'no uv of another size than the corners' );

			} );

			QUnit.test( 'uv: the authored interpolation decides between sets of equal size', ( assert ) => {

				// four points and four face-vertices, starting at point 1
				const quad = ( primvars, subsets ) => `#usda 1.0
def Xform "root"
{
	def Mesh "quad"
	{
		int[] faceVertexCounts = [4]
		int[] faceVertexIndices = [1, 2, 3, 0]
		point3f[] points = [(0, 0, 0), (1, 0, 0), (1, 1, 0), (0, 1, 0)]
		${primvars}
		${subsets ? `def GeomSubset "all"
		{
			uniform token elementType = "face"
			uniform token familyName = "materialBind"
			int[] indices = [0]
		}` : ''}
	}
}
`;
				const faceVarying = `texCoord2f[] primvars:st = [(0.1, 0.1), (0.2, 0.2), (0.3, 0.3), (0.4, 0.4)] (
			interpolation = "faceVarying"
		)`;
				const data = new USDAParser().parseData( quad( faceVarying, false ) );
				assert.strictEqual( data.specsByPath[ '/root/quad.primvars:st' ].fields.interpolation, 'faceVarying', 'USDAParser keeps the interpolation' );

				for ( const subsets of [ false, true ] ) {

					// the corners of the first triangle are face-vertices 0, 1, 2
					assert.deepEqual( Array.from( uvOf( quad( faceVarying, subsets ) ).array ).slice( 0, 6 ).map( v => Math.round( v * 10 ) / 10 ), [ 0.1, 0.1, 0.2, 0.2, 0.3, 0.3 ], `faceVarying, by face-vertex${subsets ? ', with subsets' : ''}` );

					// two values; one index per point
					const indexedVertex = `texCoord2f[] primvars:st = [(0.1, 0.1), (0.9, 0.9)] (
			interpolation = "vertex"
		)
		int[] primvars:st:indices = [0, 1, 1, 0]`;
					// the corners of the first triangle are points 1, 2, 3
					assert.deepEqual( Array.from( uvOf( quad( indexedVertex, subsets ) ).array ).slice( 0, 6 ).map( v => Math.round( v * 10 ) / 10 ), [ 0.9, 0.9, 0.9, 0.9, 0.1, 0.1 ], `indexed vertex, by point${subsets ? ', with subsets' : ''}` );

				}

			} );

			QUnit.test( 'uv: a primitive\'s textures read its one generated UV set', ( assert ) => {

				const tex = ( name, reader, varname ) => `def Shader "${name}"
		{
			uniform token info:id = "UsdUVTexture"
			asset inputs:file = @${name}.png@
			float2 inputs:st.connect = </root/mat/${reader}.outputs:result>
			float3 outputs:rgb
		}
		def Shader "${reader}"
		{
			uniform token info:id = "UsdPrimvarReader_float2"
			string inputs:varname = "${varname}"
			float2 outputs:result
		}`;
				// the normal map (reading st1) comes before the color (reading st)
				const usda = `#usda 1.0
def Xform "root"
{
	def Cube "box"
	{
		rel material:binding = </root/mat>
	}
	def Material "mat"
	{
		token outputs:surface.connect = </root/mat/Surface.outputs:surface>
		def Shader "Surface"
		{
			uniform token info:id = "UsdPreviewSurface"
			normal3f inputs:normal.connect = </root/mat/NormalTex.outputs:rgb>
			color3f inputs:diffuseColor.connect = </root/mat/ColorTex.outputs:rgb>
			token outputs:surface
		}
		${tex( 'NormalTex', 'St1Reader', 'st1' )}
		${tex( 'ColorTex', 'StReader', 'st' )}
	}
}
`;
				const composer = new USDComposer();
				composer._loadTexture = () => new Texture(); // no image is loaded in node
				let mesh = null;
				composer.compose( new USDAParser().parseData( usda ), {}, {}, '' ).traverse( ( object ) => {

					if ( object.isMesh ) mesh = object;

				} );
				assert.ok( mesh.geometry.attributes.uv && ! mesh.geometry.attributes.uv1, 'the box has one UV set' );
				assert.strictEqual( mesh.material.map.channel, 0, 'the color texture reads it' );

			} );

			QUnit.test( 'uv: a texture without a coordinate connection reads the default UV set', ( assert ) => {

				// the normal map reads detail; the color texture has no inputs:st connection
				const material = `token outputs:surface.connect = </root/mat/Surface.outputs:surface>
		def Shader "Surface"
		{
			uniform token info:id = "UsdPreviewSurface"
			normal3f inputs:normal.connect = </root/mat/NormalTex.outputs:rgb>
			color3f inputs:diffuseColor.connect = </root/mat/ColorTex.outputs:rgb>
			token outputs:surface
		}
		def Shader "NormalTex"
		{
			uniform token info:id = "UsdUVTexture"
			asset inputs:file = @normal.png@
			float2 inputs:st.connect = </root/mat/DetailReader.outputs:result>
			float3 outputs:rgb
		}
		def Shader "DetailReader"
		{
			uniform token info:id = "UsdPrimvarReader_float2"
			string inputs:varname = "detail"
			float2 outputs:result
		}
		def Shader "ColorTex"
		{
			uniform token info:id = "UsdUVTexture"
			asset inputs:file = @color.png@
			float3 outputs:rgb
		}`;
				const usda = scene( { detail: [ 'float2[]', '[(0.5, 0.5), (0.5, 0.5), (0.5, 0.5), (0.5, 0.5)]' ], st: [ 'texCoord2f[]', QUAD ] }, material );

				const composer = new USDComposer();
				composer._loadTexture = () => new Texture(); // no image is loaded in node
				let mesh = null;
				composer.compose( new USDAParser().parseData( usda ), {}, {}, '' ).traverse( ( object ) => {

					if ( object.isMesh ) mesh = object;

				} );
				const uvs = ( texture ) => Array.from( mesh.geometry.attributes[ texture.channel === 0 ? 'uv' : 'uv' + texture.channel ].array );
				assert.deepEqual( uvs( mesh.material.normalMap ).slice( 0, 2 ), [ 0.5, 0.5 ], 'the normal map\'s channel holds detail' );
				assert.deepEqual( uvs( mesh.material.map ).slice( 0, 4 ), [ 0, 0, 1, 0 ], 'the color texture\'s channel holds the default set, st' );

			} );

			QUnit.test( 'uv: OpenPBR image nodes read the default UV set', ( assert ) => {

				// the PreviewSurface's normal map reads detail; the OpenPBR base color is an arnold:image
				const material = `token outputs:surface.connect = </root/mat/Surface.outputs:surface>
		token outputs:arnold:surface.connect = </root/mat/PBR.outputs:surface>
		def Shader "Surface"
		{
			uniform token info:id = "UsdPreviewSurface"
			normal3f inputs:normal.connect = </root/mat/NormalTex.outputs:rgb>
			token outputs:surface
		}
		def Shader "NormalTex"
		{
			uniform token info:id = "UsdUVTexture"
			asset inputs:file = @normal.png@
			float2 inputs:st.connect = </root/mat/DetailReader.outputs:result>
			float3 outputs:rgb
		}
		def Shader "DetailReader"
		{
			uniform token info:id = "UsdPrimvarReader_float2"
			string inputs:varname = "detail"
			float2 outputs:result
		}
		def Shader "PBR"
		{
			uniform token info:id = "arnold:openpbr_surface"
			color3f inputs:base_color.connect = </root/mat/Image.outputs:rgb>
			token outputs:surface
		}
		def Shader "Image"
		{
			uniform token info:id = "arnold:image"
			asset inputs:filename = @color.png@
			color3f outputs:rgb
		}`;
				const usda = scene( { detail: [ 'float2[]', '[(0.5, 0.5), (0.5, 0.5), (0.5, 0.5), (0.5, 0.5)]' ], st: [ 'texCoord2f[]', QUAD ] }, material );

				const composer = new USDComposer();
				composer._loadTexture = ( filePath ) => Object.assign( new Texture(), { name: filePath } ); // no image is loaded in node
				let mesh = null;
				composer.compose( new USDAParser().parseData( usda ), {}, {}, '' ).traverse( ( object ) => {

					if ( object.isMesh ) mesh = object;

				} );
				const uvs = ( texture ) => Array.from( mesh.geometry.attributes[ texture.channel === 0 ? 'uv' : 'uv' + texture.channel ].array );
				assert.strictEqual( mesh.material.map.name, 'color.png', 'the map is the Arnold image' );
				assert.deepEqual( uvs( mesh.material.normalMap ).slice( 0, 2 ), [ 0.5, 0.5 ], 'the normal map\'s channel holds detail' );
				assert.deepEqual( uvs( mesh.material.map ).slice( 0, 4 ), [ 0, 0, 1, 0 ], 'the Arnold image\'s channel holds the default set, st' );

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
