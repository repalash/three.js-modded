/**
 * @class
 * @classdesc A simple caching system, used internally by {@link FileLoader}.
 * To enable caching across all loaders that use {@link FileLoader}, add `THREE.Cache.enabled = true.` once in your app.
 * @hideconstructor
 */
const Cache = {

	/**
	 * Whether caching is enabled or not.
	 *
	 * @static
	 * @type {boolean}
	 * @default false
	 */
	enabled: false,

	/**
	 * A dictionary that holds cached files.
	 *
	 * @static
	 * @type {Object<string,Object>}
	 */
	files: {},

	/**
	 * Adds a cache entry with a key to reference the file. If this key already
	 * holds a file, it is overwritten.
	 *
	 * @static
	 * @param {string} key - The key to reference the cached file.
	 * @param {Object} file -  The file to be cached.
	 * @param {string} [type] - three-modded: the type of the file, a typed file is kept under `<type>:<key>`.
	 */
	add: function ( key, file, type ) {

		if ( this.enabled === false ) return;

		if ( isBlobURL( key ) ) return;

		// log( 'Cache', 'Adding key:', key );

		this.files[ typedKey( key, type ) ] = file;

	},

	/**
	 * Gets the cached value for the given key.
	 *
	 * @static
	 * @param {string} key - The key to reference the cached file.
	 * @param {string} [type] - The expected response type. When given, a Promise resolving to the cached file is returned.
	 * @return {Object|undefined|Promise<Object|undefined>} The cached file. If the key does not exist `undefined` is returned.
	 */
	get: function ( key, type ) {

		if ( this.enabled === false ) return type ? Promise.resolve() : undefined;

		if ( isBlobURL( key ) ) return type ? Promise.resolve() : undefined;

		// log( 'Cache', 'Checking key:', key );

		const file = this.files[ typedKey( key, type ) ];

		return type ? Promise.resolve( file ) : file;

	},

	/**
	 * Removes the cached file associated with the given key.
	 *
	 * @static
	 * @param {string} key - The key to reference the cached file.
	 * @param {string} [type] - three-modded: the type of the file.
	 */
	remove: function ( key, type ) {

		delete this.files[ typedKey( key, type ) ];

	},

	/**
	 * Remove all values from the cache.
	 *
	 * @static
	 */
	clear: function () {

		this.files = {};

	}

};

function typedKey( key, type ) {

	return type ? `${ type }:${ key }` : key;

}

/**
 * Returns true if the given cache key contains the blob: scheme.
 *
 * @private
 * @param {string} key - The cache key.
 * @return {boolean} Whether the given cache key contains the blob: scheme or not.
 */
function isBlobURL( key ) {

	// three-modded: FileLoader, and ImageLoader and ImageBitmapLoader for the fetched blob, use the url itself as the key,
	// without a type identifier
	if ( key.startsWith( 'blob:' ) ) return true;

	try {

		const urlString = key.slice( key.indexOf( ':' ) + 1 ); // remove type identifier

		const url = new URL( urlString );
		return url.protocol === 'blob:';

	} catch ( e ) {

		// If the string is not a valid URL, it throws an error
		return false;

	}

}

export { Cache };
