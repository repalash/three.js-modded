const Cache = {

	enabled: false,

	files: {},

	// three-modded: with a `type` (the response type of FileLoader, 'blob' for the downloads of ImageLoader and
	// ImageBitmapLoader), the file is kept under `<type>:<key>`, apart from the untyped entry of the key (a decoded image)
	// and from the other types, and `get` returns a Promise.

	add: function ( key, file, type ) {

		if ( this.enabled === false ) return;

		// console.log( 'THREE.Cache', 'Adding key:', key );

		this.files[ typedKey( key, type ) ] = file;

	},

	get: function ( key, type ) {

		if ( this.enabled === false ) return type ? Promise.resolve() : undefined;

		// console.log( 'THREE.Cache', 'Checking key:', key );

		const file = this.files[ typedKey( key, type ) ];

		return type ? Promise.resolve( file ) : file;

	},

	remove: function ( key, type ) {

		delete this.files[ typedKey( key, type ) ];

	},

	clear: function () {

		this.files = {};

	}

};

function typedKey( key, type ) {

	return type ? `${ type }:${ key }` : key;

}

export { Cache };
