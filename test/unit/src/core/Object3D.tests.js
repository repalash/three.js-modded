/* global QUnit */

import { Object3D } from '../../../../src/core/Object3D.js';
import { Object3D as Object3DCopy } from '../../../../src/core/Object3D.js?copy'; // a second copy of the module

import { Vector3 } from '../../../../src/math/Vector3.js';
import { Euler } from '../../../../src/math/Euler.js';
import { Quaternion } from '../../../../src/math/Quaternion.js';
import { Matrix4 } from '../../../../src/math/Matrix4.js';
import {
	x,
	y,
	z,
	w,
	eps
} from '../../utils/math-constants.js';
import { EventDispatcher } from '../../../../src/core/EventDispatcher.js';

const matrixEquals4 = ( a, b ) => {

	for ( let i = 0; i < 16; i ++ ) {

		if ( Math.abs( a.elements[ i ] - b.elements[ i ] ) >= eps ) {

			return false;

		}

	}

	return true;

};

export default QUnit.module( 'Core', () => {

	QUnit.module( 'Object3D', () => {

		const RadToDeg = 180 / Math.PI;

		const eulerEquals = function ( a, b, tolerance ) {

			tolerance = tolerance || 0.0001;

			if ( a.order != b.order ) {

				return false;

			}

			return (
				Math.abs( a.x - b.x ) <= tolerance &&
				Math.abs( a.y - b.y ) <= tolerance &&
				Math.abs( a.z - b.z ) <= tolerance
			);

		};

		// INHERITANCE
		QUnit.test( 'Extending', ( assert ) => {

			const object = new Object3D();
			assert.strictEqual(
				object instanceof EventDispatcher, true,
				'Object3D extends from EventDispatcher'
			);

		} );

		// INSTANCING
		QUnit.test( 'Instancing', ( assert ) => {

			const object = new Object3D();
			assert.ok( object, 'Can instantiate an Object3D.' );

		} );

		// PROPERTIES
		QUnit.todo( 'id', ( assert ) => {

			assert.ok( false, 'everything\'s gonna be alright' );

		} );

		QUnit.todo( 'uuid', ( assert ) => {

			assert.ok( false, 'everything\'s gonna be alright' );

		} );

		QUnit.todo( 'name', ( assert ) => {

			assert.ok( false, 'everything\'s gonna be alright' );

		} );

		QUnit.test( 'type', ( assert ) => {

			const object = new Object3D();
			assert.ok(
				object.type === 'Object3D',
				'Object3D.type should be Object3D'
			);

		} );

		QUnit.todo( 'parent', ( assert ) => {

			assert.ok( false, 'everything\'s gonna be alright' );

		} );

		QUnit.todo( 'children', ( assert ) => {

			assert.ok( false, 'everything\'s gonna be alright' );

		} );

		QUnit.todo( 'up', ( assert ) => {

			assert.ok( false, 'everything\'s gonna be alright' );

		} );

		QUnit.todo( 'position', ( assert ) => {

			assert.ok( false, 'everything\'s gonna be alright' );

		} );

		QUnit.todo( 'rotation', ( assert ) => {

			assert.ok( false, 'everything\'s gonna be alright' );

		} );

		QUnit.todo( 'quaternion', ( assert ) => {

			assert.ok( false, 'everything\'s gonna be alright' );

		} );

		QUnit.todo( 'scale', ( assert ) => {

			assert.ok( false, 'everything\'s gonna be alright' );

		} );

		QUnit.todo( 'modelViewMatrix', ( assert ) => {

			assert.ok( false, 'everything\'s gonna be alright' );

		} );

		QUnit.todo( 'normalMatrix', ( assert ) => {

			assert.ok( false, 'everything\'s gonna be alright' );

		} );

		QUnit.todo( 'matrix', ( assert ) => {

			assert.ok( false, 'everything\'s gonna be alright' );

		} );

		QUnit.todo( 'matrixWorld', ( assert ) => {

			assert.ok( false, 'everything\'s gonna be alright' );

		} );

		QUnit.todo( 'matrixAutoUpdate', ( assert ) => {

			assert.ok( false, 'everything\'s gonna be alright' );

		} );

		QUnit.todo( 'matrixWorldNeedsUpdate', ( assert ) => {

			assert.ok( false, 'everything\'s gonna be alright' );

		} );

		QUnit.todo( 'matrixWorldAutoUpdate', ( assert ) => {

			assert.ok( false, 'everything\'s gonna be alright' );

		} );

		QUnit.todo( 'layers', ( assert ) => {

			assert.ok( false, 'everything\'s gonna be alright' );

		} );

		QUnit.todo( 'visible', ( assert ) => {

			assert.ok( false, 'everything\'s gonna be alright' );

		} );

		QUnit.todo( 'castShadow', ( assert ) => {

			assert.ok( false, 'everything\'s gonna be alright' );

		} );

		QUnit.todo( 'receiveShadow', ( assert ) => {

			assert.ok( false, 'everything\'s gonna be alright' );

		} );

		QUnit.todo( 'frustumCulled', ( assert ) => {

			assert.ok( false, 'everything\'s gonna be alright' );

		} );

		QUnit.todo( 'renderOrder', ( assert ) => {

			assert.ok( false, 'everything\'s gonna be alright' );

		} );

		QUnit.todo( 'animations', ( assert ) => {

			assert.ok( false, 'everything\'s gonna be alright' );

		} );

		QUnit.todo( 'userData', ( assert ) => {

			assert.ok( false, 'everything\'s gonna be alright' );

		} );

		// three-modded
		QUnit.test( 'drawnBy, isDrawProxy, proxiedSubtree', ( assert ) => {

			const a = new Object3D();
			assert.strictEqual( a.drawnBy, null, 'drawnBy is null by default' );
			assert.strictEqual( a.isDrawProxy, false, 'isDrawProxy is false by default' );
			assert.strictEqual( a.proxiedSubtree, false, 'proxiedSubtree is false by default' );

			const proxy = new Object3D();
			proxy.isDrawProxy = true;
			a.drawnBy = proxy;

			a.proxiedSubtree = true;
			const b = new Object3D().copy( a );
			assert.strictEqual( b.drawnBy, null, 'copy() does not copy drawnBy' );
			assert.strictEqual( b.proxiedSubtree, false, 'copy() does not copy proxiedSubtree' );
			assert.strictEqual( proxy.clone().isDrawProxy, false, 'clone() does not copy isDrawProxy' );

			const json = a.toJSON().object;
			assert.notOk( 'drawnBy' in json || 'isDrawProxy' in json || 'proxiedSubtree' in json, 'toJSON() does not save them' );

		} );

		// three-modded
		QUnit.test( 'matrixWorldStatic', ( assert ) => {

			const scene = new Object3D();
			const parent = new Object3D();
			const root = new Object3D();
			const child = new Object3D();
			root.matrixWorldStatic = true;
			root.position.set( 1, 0, 0 );
			child.position.set( 0, 2, 0 );
			scene.add( parent );
			parent.add( root );
			root.add( child );
			assert.strictEqual( new Object3D().matrixWorldStatic, false, 'false by default' );

			scene.updateMatrixWorld();
			assert.deepEqual( child.matrixWorld.elements.slice( 12, 15 ), [ 1, 2, 0 ], 'computed once after add()' );

			// moved without a mark: not walked
			root.position.x = 5;
			child.position.y = 7;
			let walked = 0;
			const childUpdate = child.updateMatrixWorld;
			child.updateMatrixWorld = function ( force ) {

				walked ++;
				return childUpdate.call( this, force );

			};

			scene.updateMatrixWorld();
			scene.updateMatrixWorld( true );
			assert.strictEqual( walked, 0, 'the subtree is not walked, forced or not, while the parent stays' );
			assert.deepEqual( child.matrixWorld.elements.slice( 12, 15 ), [ 1, 2, 0 ], 'world matrices kept' );

			// marked: the whole subtree
			root.matrixWorldNeedsUpdate = true;
			scene.updateMatrixWorld();
			assert.strictEqual( walked, 1, 'walked once when marked' );
			assert.deepEqual( child.matrixWorld.elements.slice( 12, 15 ), [ 5, 7, 0 ], 'marked: updated' );
			scene.updateMatrixWorld();
			assert.strictEqual( walked, 1, 'and not again' );

			// the parent moves: the subtree follows
			parent.position.z = 3;
			scene.updateMatrixWorld();
			assert.deepEqual( child.matrixWorld.elements.slice( 12, 15 ), [ 5, 7, 3 ], 'follows its parent' );
			scene.updateMatrixWorld();
			assert.strictEqual( walked, 2, 'walked once for the move' );

			// an object in it updated by itself
			child.position.y = 9;
			child.updateMatrixWorld();
			assert.deepEqual( child.matrixWorld.elements.slice( 12, 15 ), [ 5, 9, 3 ], 'updateMatrixWorld() on an object in it' );

			// a new parent: computed again
			const other = new Object3D();
			other.position.set( 0, 0, 10 );
			scene.add( other );
			scene.updateMatrixWorld();
			other.add( root );
			scene.updateMatrixWorld();
			assert.deepEqual( child.matrixWorld.elements.slice( 12, 15 ), [ 5, 9, 10 ], 'reparented: computed' );

			const copy = root.clone();
			assert.strictEqual( copy.matrixWorldStatic, true, 'copied' );
			assert.strictEqual( root.toJSON().object.matrixWorldStatic, true, 'saved' );
			assert.notOk( 'matrixWorldStatic' in new Object3D().toJSON().object, 'not saved when false' );

		} );

		// three-modded
		QUnit.test( 'matrixWorldStatic: no parent, children added, nested', ( assert ) => {

			const at = ( object ) => object.matrixWorld.elements.slice( 12, 15 );
			const make = ( x, isStatic, ...children ) => {

				const object = new Object3D();
				object.position.x = x;
				object.matrixWorldStatic = isStatic;
				if ( children.length ) object.add( ...children );
				return object;

			};

			// counts the walks of an object
			const count = ( object ) => {

				const update = object.updateMatrixWorld;
				const counter = { walks: 0 };
				object.updateMatrixWorld = function ( force ) {

					counter.walks ++;
					return update.call( this, force );

				};

				return counter;

			};

			// a static object without a parent (a static scene) is computed once
			{

				const child = make( 2, false );
				const root = make( 1, true );
				root.children.push( child ); // without the mark of add()
				child.parent = root;
				root.updateMatrixWorld();
				assert.deepEqual( [ at( root ), at( child ) ], [[ 1, 0, 0 ], [ 3, 0, 0 ]], 'no parent: computed the first time' );
				const counter = count( child );
				root.updateMatrixWorld();
				assert.strictEqual( counter.walks, 0, 'no parent: not walked again' );

			}

			// a child added in a static subtree, at any depth
			{

				const group = make( 1, false );
				const inner = make( 10, true, group );
				const sibling = make( 0, true, make( 5, false ) );
				const outer = make( 100, true, inner, sibling );
				const scene = make( 0, false, outer );
				scene.updateMatrixWorld();
				const counter = count( sibling.children[ 0 ] );
				const child = make( 4, false );
				group.add( child );
				scene.updateMatrixWorld();
				assert.deepEqual( at( child ), [ 115, 0, 0 ], 'an added child is computed' );
				assert.strictEqual( counter.walks, 0, 'the other static subtrees are not walked for it' );
				const counterChild = count( child );
				scene.updateMatrixWorld();
				assert.strictEqual( counterChild.walks, 0, 'and not again' );

			}

			// attach() from and to static objects keeps the world transform
			{

				const child = make( 2, false );
				const from = make( 10, true, child );
				const to = make( 20, true );
				const scene = make( 0, false, from, to );
				scene.updateMatrixWorld();
				to.attach( child );
				assert.deepEqual( at( child ), [ 12, 0, 0 ], 'attach(): same world position' );
				scene.updateMatrixWorld();
				assert.deepEqual( [ at( child ), child.position.x ], [[ 12, 0, 0 ], - 8 ], 'attach(): and after an update' );

			}

			// attach() of a static object, then its new parent moves to where the old one was
			{

				const child = make( 3, true );
				child.updateMatrix();
				child.matrixAutoUpdate = false;
				const from = make( 5, false, child );
				const to = make( 2, false );
				const scene = make( 0, false, from, to );
				scene.updateMatrixWorld();
				to.attach( child );
				assert.deepEqual( [ at( child ), child.position.x ], [[ 8, 0, 0 ], 6 ], 'attach(): a static object' );
				to.position.x = 5;
				scene.updateMatrixWorld();
				assert.deepEqual( at( child ), [ 11, 0, 0 ], 'attach(): the new parent is where the old one was' );

			}

			// read while the parent is moved for a moment: computed again when it is back
			for ( const matrixAutoUpdate of [ true, false ] ) {

				const leaf = make( 1, false );
				const root = make( 5, true, leaf );
				const parent = make( 0, false, root );
				const scene = make( 0, false, parent );
				scene.updateMatrixWorld();
				root.matrixAutoUpdate = matrixAutoUpdate;
				parent.position.x = 10;
				assert.strictEqual( leaf.getWorldPosition( new Vector3() ).x, 16, 'read while moved' );
				parent.position.x = 0;
				scene.updateMatrixWorld();
				assert.deepEqual( [ at( root ), at( leaf ) ], [[ 5, 0, 0 ], [ 6, 0, 0 ]], 'and back, matrixAutoUpdate ' + matrixAutoUpdate );

			}

			// invalidateMatrixWorld() on a moved object, at any depth, static or not
			{

				const leaf = make( 1, false );
				const inner = make( 10, true, leaf );
				const sibling = make( 0, true, make( 1, false ) );
				const outer = make( 100, true, make( 0, false, inner ), sibling );
				const scene = make( 0, false, outer );
				scene.updateMatrixWorld();
				const counter = count( sibling.children[ 0 ] );

				leaf.position.x = 2;
				leaf.invalidateMatrixWorld();
				scene.updateMatrixWorld();
				assert.deepEqual( at( leaf ), [ 112, 0, 0 ], 'invalidated: an object in nested static ones' );

				inner.position.x = 20;
				inner.invalidateMatrixWorld();
				scene.updateMatrixWorld();
				assert.deepEqual( at( leaf ), [ 122, 0, 0 ], 'invalidated: a static object in a static one' );
				assert.strictEqual( counter.walks, 0, 'invalidated: the other static subtrees are not walked' );

				// through an object that is not static, in a static one and above one
				const top = inner.parent;
				leaf.position.x = 4;
				top.invalidateMatrixWorld();
				scene.updateMatrixWorld();
				assert.deepEqual( at( leaf ), [ 124, 0, 0 ], 'invalidated: the static objects in an object that is not static' );
				leaf.position.x = 2;
				scene.invalidateMatrixWorld();
				scene.updateMatrixWorld();
				assert.deepEqual( at( leaf ), [ 122, 0, 0 ], 'invalidated: from the scene' );

				const alone = make( 1, true );
				alone.updateMatrixWorld();
				alone.position.x = 4;
				alone.invalidateMatrixWorld();
				alone.updateMatrixWorld();
				assert.deepEqual( at( alone ), [ 4, 0, 0 ], 'invalidated: a static object without a parent' );

				// moved to another parent before the update
				const group = inner.parent;
				leaf.position.x = 3;
				leaf.invalidateMatrixWorld();
				scene.add( group );
				scene.updateMatrixWorld();
				assert.deepEqual( at( leaf ), [ 23, 0, 0 ], 'invalidated, then moved out' );

			}

			// add() without static objects is as in three.js: a world matrix set by hand is kept
			{

				const scene = make( 0, false );
				const child = make( 0, false );
				scene.matrixAutoUpdate = child.matrixAutoUpdate = false;
				child.matrixWorld.makeTranslation( 5, 0, 0 );
				scene.add( child );
				assert.strictEqual( child.matrixWorldNeedsUpdate, false, 'add(): not marked' );
				scene.updateMatrixWorld();
				assert.deepEqual( at( child ), [ 5, 0, 0 ], 'add(): matrixWorld set by hand is kept' );

			}

			// add() of an object of another copy of three.js, which has no invalidateMatrixWorld()
			{

				const child = make( 2, false );
				child.invalidateMatrixWorld = undefined;
				delete child.matrixWorldStatic;
				const root = make( 10, true );
				root.updateMatrixWorld();
				root.add( child );
				root.updateMatrixWorld();
				assert.deepEqual( at( child ), [ 12, 0, 0 ], 'add(): an object of another three.js copy' );

			}

			// a static object moved while it had no parent
			{

				const root = make( 1, true, make( 1, false ) );
				const scene = make( 0, false, root );
				scene.updateMatrixWorld();
				scene.remove( root );
				root.position.x = 7;
				scene.add( root );
				scene.updateMatrixWorld();
				assert.deepEqual( at( root.children[ 0 ] ), [ 8, 0, 0 ], 'add(): a static object moved while removed' );

				// in a group that is not static, in a static one
				const group = make( 0, false, root );
				const outer = make( 10, true, group );
				scene.add( outer );
				scene.updateMatrixWorld();
				outer.remove( group );
				root.position.x = 4;
				outer.add( group );
				scene.updateMatrixWorld();
				assert.deepEqual( at( root.children[ 0 ] ), [ 15, 0, 0 ], 'add(): a static object in the added one, moved while removed' );

			}

			// switched off and on again: moved meanwhile, in a static object or not, or added to a group meanwhile
			for ( const isStatic of [ false, true ] ) {

				const leaf = make( 1, false );
				const root = make( 1, true, leaf );
				const scene = make( 0, false, make( 0, isStatic, root ) );
				scene.updateMatrixWorld();
				root.matrixWorldStatic = false;
				root.position.x = 3;
				root.matrixWorldStatic = true;
				scene.updateMatrixWorld();
				assert.deepEqual( at( leaf ), [ 4, 0, 0 ], 'off, moved, on, in a static object: ' + isStatic );

				root.matrixWorldStatic = false;
				const group = make( 0, false, root );
				root.matrixWorldStatic = true;
				group.updateMatrixWorld();
				root.position.x = 7;
				scene.add( group );
				scene.updateMatrixWorld();
				assert.deepEqual( at( leaf ), [ 8, 0, 0 ], 'off, added to a group, on, moved, the group added' );

				// off with a mark that was not used yet: it goes on to the static objects in it
				const inner = make( 0, true, make( 1, false ) );
				root.add( inner );
				scene.updateMatrixWorld();
				inner.children[ 0 ].position.x = 2;
				scene.invalidateMatrixWorld();
				root.matrixWorldStatic = false;
				scene.updateMatrixWorld();
				assert.deepEqual( at( inner.children[ 0 ] ), [ 9, 0, 0 ], 'marked, then off' );

			}

			// put in a group by hand, with invalidateMatrixWorld() as add() (the editor does it)
			for ( const depth of [ 0, 1 ] ) {

				const leaf = make( 1, true );
				const top = depth === 0 ? leaf : make( 0, false, leaf );
				top.updateMatrixWorld();
				const group = make( 0, false );
				group.children.push( top );
				top.parent = group;
				top.invalidateMatrixWorld();
				group.updateMatrixWorld();
				leaf.position.x = 7;
				const scene = make( 0, false, group );
				scene.updateMatrixWorld();
				assert.deepEqual( at( leaf ), [ 7, 0, 0 ], 'put in by hand, moved, the group added, depth ' + depth );

			}

			// a static object without matrixWorldAutoUpdate: its matrixWorld is set by hand
			{

				const leaf = make( 1, false );
				const root = make( 2, true, leaf );
				const scene = make( 0, false, root );
				scene.updateMatrixWorld();
				root.matrixWorldAutoUpdate = false;
				for ( const x of [ 6, 7 ] ) {

					root.matrixWorld.makeTranslation( x, 0, 0 );
					scene.updateMatrixWorld();
					assert.deepEqual( [ at( root ), at( leaf ) ], [[ x, 0, 0 ], [ x + 1, 0, 0 ]], 'matrixWorld set by hand, ' + x );

				}

				root.matrixWorldAutoUpdate = true;
				scene.updateMatrixWorld();
				assert.deepEqual( [ at( root ), at( leaf ) ], [[ 2, 0, 0 ], [ 3, 0, 0 ]], 'matrixWorldAutoUpdate on again' );

			}

			// copy() into a static object that was computed: its own parent's transform
			{

				const source = make( 10, true );
				const scene = make( 100, false, source );
				scene.updateMatrixWorld();
				const target = make( 1, true );
				target.updateMatrixWorld();
				target.copy( source );
				target.updateMatrixWorld();
				assert.deepEqual( at( target ), [ 10, 0, 0 ], 'copy(): computed again' );

				// a mark of the target that was not used yet
				const inner = make( 0, true, make( 1, false ) );
				target.add( inner );
				target.updateMatrixWorld();
				inner.children[ 0 ].position.x = 2;
				target.invalidateMatrixWorld();
				target.copy( source, false );
				target.updateMatrixWorld();
				assert.deepEqual( at( inner.children[ 0 ] ), [ 12, 0, 0 ], 'copy(): keeps a mark' );

			}

			// a mark on the outer one updates the static ones in it
			{

				const leaf = make( 1, false );
				const inner = make( 10, true, leaf );
				const outer = make( 100, true, make( 0, false, inner ) );
				const other = make( 1000, true, make( 1, false ) );
				const scene = make( 0, false, outer, other );
				scene.updateMatrixWorld();
				leaf.position.x = 2;
				other.children[ 0 ].position.x = 2;
				outer.matrixWorldNeedsUpdate = true;
				scene.updateMatrixWorld();
				assert.deepEqual( at( leaf ), [ 112, 0, 0 ], 'nested: marked through the outer one' );
				assert.deepEqual( at( other.children[ 0 ] ), [ 1001, 0, 0 ], 'a static object next to it is not' );
				const counter = count( leaf );
				scene.updateMatrixWorld();
				assert.strictEqual( counter.walks, 0, 'nested: not again' );

				// reading a world position marks nothing
				const position = leaf.getWorldPosition( new Vector3() );
				assert.strictEqual( position.x, 112, 'getWorldPosition' );
				scene.updateMatrixWorld();
				assert.strictEqual( counter.walks, 0, 'getWorldPosition() in it does not walk it' );

				// but a static object moved without a mark, then read, is updated with its subtree
				outer.position.x = 200;
				leaf.getWorldPosition( position );
				assert.strictEqual( position.x, 212, 'getWorldPosition after a move' );
				scene.updateMatrixWorld();
				assert.deepEqual( at( leaf ), [ 212, 0, 0 ], 'moved' );

				// an error while it is walked does not leave the mark on
				leaf.updateMatrixWorld = () => {

					throw new Error( 'walk' );

				};

				outer.matrixWorldNeedsUpdate = true;
				assert.throws( () => scene.updateMatrixWorld(), /walk/ );
				const counterOther = count( other.children[ 0 ] );
				other.updateMatrixWorld();
				assert.strictEqual( counterOther.walks, 0, 'after an error, others are not marked' );

				// and the objects after the one that failed are updated the next time
				const next = make( 1, false );
				inner.add( next );
				assert.throws( () => scene.updateMatrixWorld(), /walk/ );
				delete leaf.updateMatrixWorld;
				scene.updateMatrixWorld();
				assert.deepEqual( at( next ), [ 211, 0, 0 ], 'after an error: walked again' );

			}

		} );

		// three-modded
		QUnit.test( 'matrixWorldStatic: objects of two copies of three.js', ( assert ) => {

			assert.notStrictEqual( Object3DCopy, Object3D, 'two copies' );

			// a static parent of one copy, objects of the other (its own copy never updated a static object)
			const root = new Object3D();
			const group = new Object3DCopy();
			const child = new Object3DCopy();
			root.matrixWorldStatic = true;
			root.add( group );
			root.updateMatrixWorld();

			child.position.x = 7;
			group.add( child );
			root.updateMatrixWorld();
			assert.strictEqual( child.matrixWorld.elements[ 12 ], 7, 'add()' );

			child.position.x = 8;
			child.invalidateMatrixWorld();
			root.updateMatrixWorld();
			assert.strictEqual( child.matrixWorld.elements[ 12 ], 8, 'invalidateMatrixWorld()' );

			// static objects updated by one copy, moved, then added to an object of the other: directly, in a group, and in a
			// group that was never updated itself
			for ( const depth of [ 0, 1, 2 ] ) {

				const leaf = new Object3D();
				leaf.matrixWorldStatic = true;
				let top = leaf;
				for ( let i = 0; i < depth; i ++ ) top = new Object3D().add( top );
				leaf.updateMatrixWorld();
				leaf.position.x = 9;
				const parent = new Object3DCopy();
				parent.add( top );
				parent.updateMatrixWorld();
				assert.strictEqual( leaf.matrixWorld.elements[ 12 ], 9, 'add(): static object updated by the other copy, depth ' + depth );

			}

			// a static object in a static one of the other copy, marked from above
			const inner = new Object3DCopy();
			const leaf = new Object3DCopy();
			inner.matrixWorldStatic = true;
			group.add( inner.add( leaf ) );
			root.updateMatrixWorld();
			leaf.position.x = 3;
			root.matrixWorldNeedsUpdate = true;
			root.updateMatrixWorld();
			assert.strictEqual( leaf.matrixWorld.elements[ 12 ], 3, 'marked through a static object of the other copy' );

		} );

		// STATIC
		QUnit.test( 'DEFAULT_UP', ( assert ) => {

			const currentDefaultUp = new Vector3().copy( Object3D.DEFAULT_UP );
			const v = new Vector3();

			try {

				assert.deepEqual( Object3D.DEFAULT_UP, v.set( 0, 1, 0 ), 'default DEFAULT_UP is Y-up' );

				const object = new Object3D();

				assert.deepEqual( object.up, v.set( 0, 1, 0 ), '.up of a new object inherits Object3D.DEFAULT_UP = Y-up' );

				Object3D.DEFAULT_UP.set( 0, 0, 1 );

				const object2 = new Object3D();

				assert.deepEqual( object2.up, v.set( 0, 0, 1 ), '.up of a new object inherits Object3D.DEFAULT_UP = Z-up' );

			} finally {

				Object3D.DEFAULT_UP.copy( currentDefaultUp );

			}

		} );

		QUnit.test( 'DEFAULT_MATRIX_AUTO_UPDATE', ( assert ) => {

			const currentDefaultMatrixAutoUpdate = Object3D.DEFAULT_MATRIX_AUTO_UPDATE;

			try {

				assert.equal( currentDefaultMatrixAutoUpdate, true, 'default DEFAULT_MATRIX_AUTO_UPDATE is true' );

				const object = new Object3D();

				assert.equal(
					object.matrixAutoUpdate, true,
					'.matrixAutoUpdate of a new object inherits Object3D.DEFAULT_MATRIX_AUTO_UPDATE = true'
				);

				Object3D.DEFAULT_MATRIX_AUTO_UPDATE = false;

				const object2 = new Object3D();

				assert.equal(
					object2.matrixAutoUpdate, false,
					'.matrixAutoUpdate of a new object inherits Object3D.DEFAULT_MATRIX_AUTO_UPDATE = false'
				);

			} finally {

				Object3D.DEFAULT_MATRIX_AUTO_UPDATE = currentDefaultMatrixAutoUpdate;

			}

		} );

		// PUBLIC
		QUnit.test( 'isObject3D', ( assert ) => {

			const object = new Object3D();
			assert.ok(
				object.isObject3D,
				'Object3D.isObject3D should be true'
			);

			const object2 = {};
			assert.ok(
				object2.isObject3D === undefined,
				'other object isObject3D should be undefined'
			);

		} );

		QUnit.todo( 'onBeforeRender', ( assert ) => {

			assert.ok( false, 'everything\'s gonna be alright' );

		} );

		QUnit.todo( 'onAfterRender', ( assert ) => {

			assert.ok( false, 'everything\'s gonna be alright' );

		} );

		QUnit.test( 'applyMatrix4', ( assert ) => {

			const a = new Object3D();
			const m = new Matrix4();
			const expectedPos = new Vector3( x, y, z );
			const expectedQuat = new Quaternion( 0.5 * Math.sqrt( 2 ), 0, 0, 0.5 * Math.sqrt( 2 ) );

			m.makeRotationX( Math.PI / 2 );
			m.setPosition( new Vector3( x, y, z ) );

			a.applyMatrix4( m );

			assert.deepEqual( a.position, expectedPos, 'Position has the expected values' );
			assert.ok(
				Math.abs( a.quaternion.x - expectedQuat.x ) <= eps &&
				Math.abs( a.quaternion.y - expectedQuat.y ) <= eps &&
				Math.abs( a.quaternion.z - expectedQuat.z ) <= eps,
				'Quaternion has the expected values'
			);

		} );

		QUnit.test( 'applyQuaternion', ( assert ) => {

			const a = new Object3D();
			const sqrt = 0.5 * Math.sqrt( 2 );
			const quat = new Quaternion( 0, sqrt, 0, sqrt );
			const expected = new Quaternion( sqrt / 2, sqrt / 2, 0, 0 );

			a.quaternion.set( 0.25, 0.25, 0.25, 0.25 );
			a.applyQuaternion( quat );

			assert.ok(
				Math.abs( a.quaternion.x - expected.x ) <= eps &&
				Math.abs( a.quaternion.y - expected.y ) <= eps &&
				Math.abs( a.quaternion.z - expected.z ) <= eps,
				'Quaternion has the expected values'
			);

		} );

		QUnit.test( 'setRotationFromAxisAngle', ( assert ) => {

			const a = new Object3D();
			const axis = new Vector3( 0, 1, 0 );
			let angle = Math.PI;
			const expected = new Euler( - Math.PI, 0, - Math.PI );
			const euler = new Euler();

			a.setRotationFromAxisAngle( axis, angle );
			euler.setFromQuaternion( a.getWorldQuaternion( new Quaternion() ) );
			assert.ok( eulerEquals( euler, expected ), 'Correct values after rotation' );

			axis.set( 1, 0, 0 );
			angle = 0;
			expected.set( 0, 0, 0 );

			a.setRotationFromAxisAngle( axis, angle );
			euler.setFromQuaternion( a.getWorldQuaternion( new Quaternion() ) );
			assert.ok( eulerEquals( euler, expected ), 'Correct values after zeroing' );

		} );

		QUnit.test( 'setRotationFromEuler', ( assert ) => {

			const a = new Object3D();
			const rotation = new Euler( ( 45 / RadToDeg ), 0, Math.PI );
			const expected = rotation.clone(); // bit obvious
			const euler = new Euler();

			a.setRotationFromEuler( rotation );
			euler.setFromQuaternion( a.getWorldQuaternion( new Quaternion() ) );
			assert.ok( eulerEquals( euler, expected ), 'Correct values after rotation' );

		} );

		QUnit.test( 'setRotationFromMatrix', ( assert ) => {

			const a = new Object3D();
			const m = new Matrix4();
			const eye = new Vector3( 0, 0, 0 );
			const target = new Vector3( 0, 1, - 1 );
			const up = new Vector3( 0, 1, 0 );
			const euler = new Euler();

			m.lookAt( eye, target, up );
			a.setRotationFromMatrix( m );
			euler.setFromQuaternion( a.getWorldQuaternion( new Quaternion() ) );
			assert.numEqual( euler.x * RadToDeg, 45, 'Correct rotation angle' );

		} );

		QUnit.test( 'setRotationFromQuaternion', ( assert ) => {

			const a = new Object3D();
			const rotation = new Quaternion().setFromEuler( new Euler( Math.PI, 0, - Math.PI ) );
			const euler = new Euler();

			a.setRotationFromQuaternion( rotation );
			euler.setFromQuaternion( a.getWorldQuaternion( new Quaternion() ) );
			assert.ok( eulerEquals( euler, new Euler( Math.PI, 0, - Math.PI ) ), 'Correct values after rotation' );

		} );

		QUnit.todo( 'rotateOnAxis', ( assert ) => {

			assert.ok( false, 'everything\'s gonna be alright' );

		} );

		QUnit.todo( 'rotateOnWorldAxis', ( assert ) => {

			assert.ok( false, 'everything\'s gonna be alright' );

		} );

		QUnit.test( 'rotateX', ( assert ) => {

			const obj = new Object3D();
			const angleInRad = 1.562;
			obj.rotateX( angleInRad );

			assert.numEqual( obj.rotation.x, angleInRad, 'x is equal' );

		} );

		QUnit.test( 'rotateY', ( assert ) => {

			const obj = new Object3D();
			const angleInRad = - 0.346;
			obj.rotateY( angleInRad );

			assert.numEqual( obj.rotation.y, angleInRad, 'y is equal' );

		} );

		QUnit.test( 'rotateZ', ( assert ) => {

			const obj = new Object3D();
			const angleInRad = 1;
			obj.rotateZ( angleInRad );

			assert.numEqual( obj.rotation.z, angleInRad, 'z is equal' );

		} );

		QUnit.test( 'translateOnAxis', ( assert ) => {

			const obj = new Object3D();
			obj.translateOnAxis( new Vector3( 1, 0, 0 ), 1 );
			obj.translateOnAxis( new Vector3( 0, 1, 0 ), 1.23 );
			obj.translateOnAxis( new Vector3( 0, 0, 1 ), - 4.56 );

			assert.propEqual( obj.position, {
				x: 1,
				y: 1.23,
				z: - 4.56,
			} );

		} );

		QUnit.test( 'translateX', ( assert ) => {

			const obj = new Object3D();
			obj.translateX( 1.234 );

			assert.numEqual( obj.position.x, 1.234, 'x is equal' );

		} );

		QUnit.test( 'translateY', ( assert ) => {

			const obj = new Object3D();
			obj.translateY( 1.234 );

			assert.numEqual( obj.position.y, 1.234, 'y is equal' );

		} );

		QUnit.test( 'translateZ', ( assert ) => {

			const obj = new Object3D();
			obj.translateZ( 1.234 );

			assert.numEqual( obj.position.z, 1.234, 'z is equal' );

		} );

		QUnit.test( 'localToWorld', ( assert ) => {

			const v = new Vector3();
			const expectedPosition = new Vector3( 5, - 1, - 4 );

			const parent = new Object3D();
			const child = new Object3D();

			parent.position.set( 1, 0, 0 );
			parent.rotation.set( 0, Math.PI / 2, 0 );
			parent.scale.set( 2, 1, 1 );

			child.position.set( 0, 1, 0 );
			child.rotation.set( Math.PI / 2, 0, 0 );
			child.scale.set( 1, 2, 1 );

			parent.add( child );
			parent.updateMatrixWorld();

			child.localToWorld( v.set( 2, 2, 2 ) );

			assert.ok(
				Math.abs( v.x - expectedPosition.x ) <= eps &&
				Math.abs( v.y - expectedPosition.y ) <= eps &&
				Math.abs( v.z - expectedPosition.z ) <= eps,
				'local vector is converted to world'
			);

		} );

		QUnit.test( 'worldToLocal', ( assert ) => {

			const v = new Vector3();
			const expectedPosition = new Vector3( - 1, 0.5, - 1 );

			const parent = new Object3D();
			const child = new Object3D();

			parent.position.set( 1, 0, 0 );
			parent.rotation.set( 0, Math.PI / 2, 0 );
			parent.scale.set( 2, 1, 1 );

			child.position.set( 0, 1, 0 );
			child.rotation.set( Math.PI / 2, 0, 0 );
			child.scale.set( 1, 2, 1 );

			parent.add( child );
			parent.updateMatrixWorld();

			child.worldToLocal( v.set( 2, 2, 2 ) );

			assert.ok(
				Math.abs( v.x - expectedPosition.x ) <= eps &&
				Math.abs( v.y - expectedPosition.y ) <= eps &&
				Math.abs( v.z - expectedPosition.z ) <= eps,
				'world vector is converted to local'
			);

		} );

		QUnit.test( 'lookAt', ( assert ) => {

			const obj = new Object3D();
			obj.lookAt( new Vector3( 0, - 1, 1 ) );

			assert.numEqual( obj.rotation.x * RadToDeg, 45, 'x is equal' );

		} );

		QUnit.test( 'add/remove/removeFromParent/clear', ( assert ) => {

			const a = new Object3D();
			const child1 = new Object3D();
			const child2 = new Object3D();

			assert.strictEqual( a.children.length, 0, 'Starts with no children' );

			a.add( child1 );
			assert.strictEqual( a.children.length, 1, 'The first child was added' );
			assert.strictEqual( a.children[ 0 ], child1, 'It\'s the right one' );

			a.add( child2 );
			assert.strictEqual( a.children.length, 2, 'The second child was added' );
			assert.strictEqual( a.children[ 1 ], child2, 'It\'s the right one' );
			assert.strictEqual( a.children[ 0 ], child1, 'The first one is still there' );

			a.remove( child1 );
			assert.strictEqual( a.children.length, 1, 'The first child was removed' );
			assert.strictEqual( a.children[ 0 ], child2, 'The second one is still there' );

			a.add( child1 );
			a.remove( child1, child2 );
			assert.strictEqual( a.children.length, 0, 'Both children were removed at once' );

			child1.add( child2 );
			assert.strictEqual( child1.children.length, 1, 'The second child was added to the first one' );
			a.add( child2 );
			assert.strictEqual( a.children.length, 1, 'The second one was added to the parent (no remove)' );
			assert.strictEqual( a.children[ 0 ], child2, 'The second one is now the parent\'s child again' );
			assert.strictEqual( child1.children.length, 0, 'The first one no longer has any children' );

			a.add( child1 );
			assert.strictEqual( a.children.length, 2, 'The first child was added to the parent' );
			a.clear();
			assert.strictEqual( a.children.length, 0, 'All childrens were removed' );
			assert.strictEqual( child1.parent, null, 'First child has no parent' );
			assert.strictEqual( child2.parent, null, 'Second child has no parent' );

			a.add( child1 );
			assert.strictEqual( a.children.length, 1, 'The child was added to the parent' );
			child1.removeFromParent();
			assert.strictEqual( a.children.length, 0, 'The child was removed' );
			assert.strictEqual( child1.parent, null, 'Child has no parent' );

		} );

		QUnit.test( 'attach', ( assert ) => {

			const object = new Object3D();
			const oldParent = new Object3D();
			const newParent = new Object3D();
			const expectedMatrixWorld = new Matrix4();

			// Attach to a parent

			object.position.set( 1, 2, 3 );
			object.rotation.set( Math.PI / 2, Math.PI / 3, Math.PI / 4 );
			object.scale.set( 2, 3, 4 );
			newParent.position.set( 4, 5, 6 );
			newParent.rotation.set( Math.PI / 5, Math.PI / 6, Math.PI / 7 );
			newParent.scale.set( 5, 5, 5 );

			object.updateMatrixWorld();
			newParent.updateMatrixWorld();
			expectedMatrixWorld.copy( object.matrixWorld );

			newParent.attach( object );

			assert.ok( object.parent && object.parent == newParent &&
				oldParent.children.indexOf( object ) === - 1,
			'object is a child of a new parent' );

			assert.ok( matrixEquals4( expectedMatrixWorld, object.matrixWorld ), 'object\'s world matrix is maintained' );

			// Attach to a new parent from an old parent

			object.position.set( 1, 2, 3 );
			object.rotation.set( Math.PI / 2, Math.PI / 3, Math.PI / 4 );
			object.scale.set( 2, 3, 4 );
			oldParent.position.set( 4, 5, 6 );
			oldParent.rotation.set( Math.PI / 5, Math.PI / 6, Math.PI / 7 );
			oldParent.scale.set( 5, 5, 5 );
			newParent.position.set( 7, 8, 9 );
			newParent.rotation.set( Math.PI / 8, Math.PI / 9, Math.PI / 10 );
			newParent.scale.set( 6, 6, 6 );

			oldParent.add( object );
			oldParent.updateMatrixWorld();
			newParent.updateMatrixWorld();
			expectedMatrixWorld.copy( object.matrixWorld );

			newParent.attach( object );

			assert.ok( object.parent && object.parent == newParent &&
				newParent.children.indexOf( object ) !== - 1 &&
				oldParent.children.indexOf( object ) === - 1,
			'object is no longer a child of an old parent and is a child of a new parent now' );

			assert.ok( matrixEquals4( expectedMatrixWorld, object.matrixWorld ),
				'object\'s world matrix is maintained even it had a parent' );

		} );

		QUnit.test( 'getObjectById/getObjectByName/getObjectByProperty', ( assert ) => {

			const parent = new Object3D();
			const childName = new Object3D();
			const childId = new Object3D(); // id = parent.id + 2
			const childNothing = new Object3D();

			parent.prop = true;
			childName.name = 'foo';
			parent.add( childName, childId, childNothing );

			assert.strictEqual( parent.getObjectByProperty( 'prop', true ), parent, 'Get parent by its own property' );
			assert.strictEqual( parent.getObjectByName( 'foo' ), childName, 'Get child by name' );
			assert.strictEqual( parent.getObjectById( parent.id + 2 ), childId, 'Get child by Id' );
			assert.strictEqual(
				parent.getObjectByProperty( 'no-property', 'no-value' ), undefined,
				'Unknown property results in undefined'
			);

		} );

		QUnit.test( 'getObjectsByProperty', ( assert ) => {

			const parent = new Object3D();
			const childName = new Object3D();
			const childNothing = new Object3D();
			const childName2 = new Object3D();
			const childName3 = new Object3D();

			parent.prop = true;
			childName.name = 'foo';
			childName2.name = 'foo';
			childName3.name = 'foo';
			childName2.add( childName3 );
			childName.add( childName2 );
			parent.add( childName, childNothing );

			assert.strictEqual( parent.getObjectsByProperty( 'name', 'foo' ).length, 3, 'Get amount of all childs by name "foo"' );
			assert.strictEqual( parent.getObjectsByProperty( 'name', 'foo' ).some( obj => obj.name !== 'foo' ), false, 'Get all childs by name "foo"' );

		} );

		QUnit.test( 'getWorldPosition', ( assert ) => {

			const a = new Object3D();
			const b = new Object3D();
			const expectedSingle = new Vector3( x, y, z );
			const expectedParent = new Vector3( x, y, 0 );
			const expectedChild = new Vector3( x, y, 7 );
			const position = new Vector3();

			a.translateX( x );
			a.translateY( y );
			a.translateZ( z );

			assert.deepEqual( a.getWorldPosition( position ), expectedSingle, 'WorldPosition as expected for single object' );

			// translate child and then parent
			b.translateZ( 7 );
			a.add( b );
			a.translateZ( - z );

			assert.deepEqual( a.getWorldPosition( position ), expectedParent, 'WorldPosition as expected for parent' );
			assert.deepEqual( b.getWorldPosition( position ), expectedChild, 'WorldPosition as expected for child' );

		} );

		QUnit.todo( 'getWorldQuaternion', ( assert ) => {

			assert.ok( false, 'everything\'s gonna be alright' );

		} );

		QUnit.test( 'getWorldScale', ( assert ) => {

			const a = new Object3D();
			const m = new Matrix4().makeScale( x, y, z );
			const expected = new Vector3( x, y, z );

			a.applyMatrix4( m );

			assert.deepEqual( a.getWorldScale( new Vector3() ), expected, 'WorldScale as expected' );

		} );

		QUnit.test( 'getWorldDirection', ( assert ) => {

			const a = new Object3D();
			const expected = new Vector3( 0, - 0.5 * Math.sqrt( 2 ), 0.5 * Math.sqrt( 2 ) );
			const direction = new Vector3();

			a.lookAt( new Vector3( 0, - 1, 1 ) );
			a.getWorldDirection( direction );

			assert.ok(
				Math.abs( direction.x - expected.x ) <= eps &&
				Math.abs( direction.y - expected.y ) <= eps &&
				Math.abs( direction.z - expected.z ) <= eps,
				'Direction has the expected values'
			);

		} );

		QUnit.test( 'localTransformVariableInstantiation', ( assert ) => {

			const a = new Object3D();
			const b = new Object3D();
			const c = new Object3D();
			const d = new Object3D();

			a.getWorldDirection( new Vector3() );
			a.lookAt( new Vector3( 0, - 1, 1 ) );

			assert.ok( true, 'Calling lookAt after getWorldDirection does not create errors' );

			b.getWorldPosition( new Vector3() );
			b.lookAt( new Vector3( 0, - 1, 1 ) );

			assert.ok( true, 'Calling lookAt after getWorldPosition does not create errors' );

			c.getWorldQuaternion( new Quaternion() );
			c.lookAt( new Vector3( 0, - 1, 1 ) );

			assert.ok( true, 'Calling lookAt after getWorldQuaternion does not create errors' );

			d.getWorldScale( new Vector3() );
			d.lookAt( new Vector3( 0, - 1, 1 ) );

			assert.ok( true, 'Calling lookAt after getWorldScale does not create errors' );

		} );

		QUnit.todo( 'raycast', ( assert ) => {

			assert.ok( false, 'everything\'s gonna be alright' );

		} );

		QUnit.test( 'traverse/traverseVisible/traverseAncestors', ( assert ) => {

			const a = new Object3D();
			const b = new Object3D();
			const c = new Object3D();
			const d = new Object3D();
			let names = [];
			const expectedNormal = [ 'parent', 'child', 'childchild 1', 'childchild 2' ];
			const expectedVisible = [ 'parent', 'child', 'childchild 2' ];
			const expectedAncestors = [ 'child', 'parent' ];

			a.name = 'parent';
			b.name = 'child';
			c.name = 'childchild 1';
			c.visible = false;
			d.name = 'childchild 2';

			b.add( c );
			b.add( d );
			a.add( b );

			a.traverse( function ( obj ) {

				names.push( obj.name );

			} );
			assert.deepEqual( names, expectedNormal, 'Traversed objects in expected order' );

			names = [];
			a.traverseVisible( function ( obj ) {

				names.push( obj.name );

			} );
			assert.deepEqual( names, expectedVisible, 'Traversed visible objects in expected order' );

			names = [];
			c.traverseAncestors( function ( obj ) {

				names.push( obj.name );

			} );
			assert.deepEqual( names, expectedAncestors, 'Traversed ancestors in expected order' );

		} );

		QUnit.test( 'updateMatrix', ( assert ) => {

			const a = new Object3D();
			a.position.set( 2, 3, 4 );
			a.quaternion.set( 5, 6, 7, 8 );
			a.scale.set( 9, 10, 11 );

			assert.deepEqual( a.matrix.elements, [
				1, 0, 0, 0,
				0, 1, 0, 0,
				0, 0, 1, 0,
				0, 0, 0, 1
			], 'Updating position, quaternion, or scale has no effect to matrix until calling updateMatrix()' );

			a.updateMatrix();

			assert.deepEqual( a.matrix.elements, [
				- 1521, 1548, - 234, 0,
				- 520, - 1470, 1640, 0,
				1826, 44, - 1331, 0,
				2, 3, 4, 1
			], 'matrix is calculated from position, quaternion, and scale' );

			assert.equal( a.matrixWorldNeedsUpdate, true, 'The flag indicating world matrix needs to be updated should be true' );

		} );

		QUnit.test( 'updateMatrixWorld', ( assert ) => {

			const parent = new Object3D();
			const child = new Object3D();

			// -- Standard usage test

			parent.position.set( 1, 2, 3 );
			child.position.set( 4, 5, 6 );
			parent.add( child );

			parent.updateMatrixWorld();

			assert.deepEqual( parent.matrix.elements, [
				1, 0, 0, 0,
				0, 1, 0, 0,
				0, 0, 1, 0,
				1, 2, 3, 1
			], 'updateMatrixWorld() updates local matrix' );

			assert.deepEqual( parent.matrixWorld.elements, [
				1, 0, 0, 0,
				0, 1, 0, 0,
				0, 0, 1, 0,
				1, 2, 3, 1
			], 'updateMatrixWorld() updates world matrix' );

			assert.deepEqual( child.matrix.elements, [
				1, 0, 0, 0,
				0, 1, 0, 0,
				0, 0, 1, 0,
				4, 5, 6, 1
			], 'updateMatrixWorld() updates children\'s local matrix' );

			assert.deepEqual( child.matrixWorld.elements, [
				1, 0, 0, 0,
				0, 1, 0, 0,
				0, 0, 1, 0,
				5, 7, 9, 1
			], 'updateMatrixWorld() updates children\'s world matrices from their parent world matrix and their local matrices' );

			assert.equal( parent.matrixWorldNeedsUpdate || child.matrixWorldNeedsUpdate, false, 'The flag indicating world matrix needs to be updated should be false after updating world matrix' );

			// -- No sync between local position/quaternion/scale/matrix and world matrix test

			parent.position.set( 0, 0, 0 );
			parent.updateMatrix();

			assert.deepEqual( parent.matrixWorld.elements, [
				1, 0, 0, 0,
				0, 1, 0, 0,
				0, 0, 1, 0,
				1, 2, 3, 1
			], 'Updating position, quaternion, scale, or local matrix has no effect to world matrix until calling updateWorldMatrix()' );

			// -- matrixAutoUpdate = false test

			// Resetting local and world matrices to the origin
			child.position.set( 0, 0, 0 );
			parent.updateMatrixWorld();

			parent.position.set( 1, 2, 3 );
			parent.matrixAutoUpdate = false;
			child.matrixAutoUpdate = false;
			parent.updateMatrixWorld();

			assert.deepEqual( parent.matrix.elements, [
				1, 0, 0, 0,
				0, 1, 0, 0,
				0, 0, 1, 0,
				0, 0, 0, 1
			], 'updateMatrixWorld() doesn\'t update local matrix if matrixAutoUpdate is false' );

			assert.deepEqual( parent.matrixWorld.elements, [
				1, 0, 0, 0,
				0, 1, 0, 0,
				0, 0, 1, 0,
				0, 0, 0, 1
			], 'World matrix isn\'t updated because local matrix isn\'t updated and the flag indicating world matrix needs to be updated didn\'t rise' );

			assert.deepEqual( child.matrixWorld.elements, [
				1, 0, 0, 0,
				0, 1, 0, 0,
				0, 0, 1, 0,
				0, 0, 0, 1
			], 'No effect to child world matrix if parent local and world matrices and child local matrix are not updated' );

			// -- matrixWorldAutoUpdate = false test

			parent.position.set( 3, 2, 1 );
			parent.updateMatrix();

			parent.matrixAutoUpdate = true;
			child.matrixAutoUpdate = true;
			parent.matrixWorldNeedsUpdate = true;
			child.matrixWorldAutoUpdate = false;
			parent.updateMatrixWorld();

			assert.deepEqual( child.matrixWorld.elements, [
				1, 0, 0, 0,
				0, 1, 0, 0,
				0, 0, 1, 0,
				0, 0, 0, 1
			], 'No effect to child world matrix when matrixWorldAutoUpdate is set to false' );

			// -- Propagation to children world matrices test

			child.position.set( 0, 0, 0 );
			parent.position.set( 1, 2, 3 );
			child.matrixWorldAutoUpdate = true;
			parent.updateMatrixWorld();

			assert.deepEqual( child.matrixWorld.elements, [
				1, 0, 0, 0,
				0, 1, 0, 0,
				0, 0, 1, 0,
				1, 2, 3, 1
			], 'Updating parent world matrix has effect to children world matrices even if children local matrices aren\'t changed' );

			// -- force argument test

			// Resetting the local and world matrices to the origin
			child.position.set( 0, 0, 0 );
			child.matrixAutoUpdate = true;
			parent.updateMatrixWorld();

			parent.position.set( 1, 2, 3 );
			parent.updateMatrix();
			parent.matrixAutoUpdate = false;
			parent.matrixWorldNeedsUpdate = false;

			parent.updateMatrixWorld( true );

			assert.deepEqual( parent.matrixWorld.elements, [
				1, 0, 0, 0,
				0, 1, 0, 0,
				0, 0, 1, 0,
				1, 2, 3, 1
			], 'force = true forces to update world matrix even if local matrix is not changed' );

			// -- Restriction test: No effect to parent matrices

			// Resetting the local and world matrices to the origin
			parent.position.set( 0, 0, 0 );
			child.position.set( 0, 0, 0 );
			parent.matrixAutoUpdate = true;
			child.matrixAutoUpdate = true;
			parent.updateMatrixWorld();

			parent.position.set( 1, 2, 3 );
			child.position.set( 4, 5, 6 );

			child.updateMatrixWorld();

			assert.deepEqual( parent.matrix.elements, [
				1, 0, 0, 0,
				0, 1, 0, 0,
				0, 0, 1, 0,
				0, 0, 0, 1
			], 'updateMatrixWorld() doesn\'t update parent local matrix' );

			assert.deepEqual( parent.matrixWorld.elements, [
				1, 0, 0, 0,
				0, 1, 0, 0,
				0, 0, 1, 0,
				0, 0, 0, 1
			], 'updateMatrixWorld() doesn\'t update parent world matrix' );

			assert.deepEqual( child.matrixWorld.elements, [
				1, 0, 0, 0,
				0, 1, 0, 0,
				0, 0, 1, 0,
				4, 5, 6, 1
			], 'updateMatrixWorld() calculates world matrix from the current parent world matrix' );

		} );

		QUnit.test( 'updateWorldMatrix', ( assert ) => {

			const object = new Object3D();
			const parent = new Object3D();
			const child = new Object3D();

			const m = new Matrix4();
			const v = new Vector3();

			parent.add( object );
			object.add( child );

			parent.position.set( 1, 2, 3 );
			object.position.set( 4, 5, 6 );
			child.position.set( 7, 8, 9 );

			// Update the world matrix of an object

			object.updateWorldMatrix();

			assert.deepEqual( parent.matrix.elements,
				m.elements,
				'No effect to parents\' local matrices' );

			assert.deepEqual( parent.matrixWorld.elements,
				m.elements,
				'No effect to parents\' world matrices' );

			assert.deepEqual( object.matrix.elements,
				m.setPosition( object.position ).elements,
				'Object\'s local matrix is updated' );

			assert.deepEqual( object.matrixWorld.elements,
				m.setPosition( object.position ).elements,
				'Object\'s world matrix is updated' );

			assert.deepEqual( child.matrix.elements,
				m.identity().elements,
				'No effect to children\'s local matrices' );

			assert.deepEqual( child.matrixWorld.elements,
				m.elements,
				'No effect to children\'s world matrices' );

			// Update the world matrices of an object and its parents

			object.matrix.identity();
			object.matrixWorld.identity();

			object.updateWorldMatrix( true, false );

			assert.deepEqual( parent.matrix.elements,
				m.setPosition( parent.position ).elements,
				'Parents\' local matrices are updated' );

			assert.deepEqual( parent.matrixWorld.elements,
				m.setPosition( parent.position ).elements,
				'Parents\' world matrices are updated' );

			assert.deepEqual( object.matrix.elements,
				m.setPosition( object.position ).elements,
				'Object\'s local matrix is updated' );

			assert.deepEqual( object.matrixWorld.elements,
				m.setPosition( v.copy( parent.position ).add( object.position ) ).elements,
				'Object\'s world matrix is updated' );

			assert.deepEqual( child.matrix.elements,
				m.identity().elements,
				'No effect to children\'s local matrices' );

			assert.deepEqual( child.matrixWorld.elements,
				m.identity().elements,
				'No effect to children\'s world matrices' );

			// Update the world matrices of an object and its children

			parent.matrix.identity();
			parent.matrixWorld.identity();
			object.matrix.identity();
			object.matrixWorld.identity();

			object.updateWorldMatrix( false, true );

			assert.deepEqual( parent.matrix.elements,
				m.elements,
				'No effect to parents\' local matrices' );

			assert.deepEqual( parent.matrixWorld.elements,
				m.elements,
				'No effect to parents\' world matrices' );

			assert.deepEqual( object.matrix.elements,
				m.setPosition( object.position ).elements,
				'Object\'s local matrix is updated' );

			assert.deepEqual( object.matrixWorld.elements,
				m.setPosition( object.position ).elements,
				'Object\'s world matrix is updated' );

			assert.deepEqual( child.matrix.elements,
				m.setPosition( child.position ).elements,
				'Children\'s local matrices are updated' );

			assert.deepEqual( child.matrixWorld.elements,
				m.setPosition( v.copy( object.position ).add( child.position ) ).elements,
				'Children\'s world matrices are updated' );

			// Update the world matrices of an object and its parents and children

			object.matrix.identity();
			object.matrixWorld.identity();
			child.matrix.identity();
			child.matrixWorld.identity();

			object.updateWorldMatrix( true, true );

			assert.deepEqual( parent.matrix.elements,
				m.setPosition( parent.position ).elements,
				'Parents\' local matrices are updated' );

			assert.deepEqual( parent.matrixWorld.elements,
				m.setPosition( parent.position ).elements,
				'Parents\' world matrices are updated' );

			assert.deepEqual( object.matrix.elements,
				m.setPosition( object.position ).elements,
				'Object\'s local matrix is updated' );

			assert.deepEqual( object.matrixWorld.elements,
				m.setPosition( v.copy( parent.position ).add( object.position ) ).elements,
				'Object\'s world matrix is updated' );

			assert.deepEqual( child.matrix.elements,
				m.setPosition( child.position ).elements,
				'Children\'s local matrices are updated' );

			assert.deepEqual( child.matrixWorld.elements,
				m.setPosition( v.copy( parent.position ).add( object.position ).add( child.position ) ).elements,
				'Children\'s world matrices are updated' );

			// object.matrixAutoUpdate = false test

			object.matrix.identity();
			object.matrixWorld.identity();

			object.matrixAutoUpdate = false;
			object.updateWorldMatrix( true, false );

			assert.deepEqual( object.matrix.elements,
				m.identity().elements,
				'No effect to object\'s local matrix if matrixAutoUpdate is false' );

			assert.deepEqual( object.matrixWorld.elements,
				m.setPosition( parent.position ).elements,
				'object\'s world matrix is updated even if matrixAutoUpdate is false' );

			// object.matrixWorldAutoUpdate = false test

			parent.matrixWorldAutoUpdate = false;
			child.matrixWorldAutoUpdate = false;

			child.matrixWorld.identity();
			parent.matrixWorld.identity();

			child.updateWorldMatrix( true, true );

			assert.deepEqual( child.matrixWorld.elements,
				m.identity().elements,
				'No effect to child\'s world matrix if matrixWorldAutoUpdate is false' );

			assert.deepEqual( parent.matrixWorld.elements,
				m.identity().elements,
				'No effect to parent\'s world matrix if matrixWorldAutoUpdate is false' );

		} );

		QUnit.test( 'toJSON', ( assert ) => {

			const a = new Object3D();
			const child = new Object3D();
			const childChild = new Object3D();

			a.name = 'a\'s name';
			a.matrix.set( 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1 );
			a.visible = false;
			a.castShadow = true;
			a.receiveShadow = true;
			a.userData[ 'foo' ] = 'bar';
			a.up.set( 1, 0, 0 );

			child.uuid = '5D4E9AE8-DA61-4912-A575-71A5BE3D72CD';
			childChild.uuid = 'B43854B3-E970-4E85-BD41-AAF8D7BFA189';
			child.add( childChild );
			a.add( child );

			const gold = {
				'metadata': {
					'version': 4.6,
					'type': 'Object',
					'generator': 'Object3D.toJSON'
				},
				'object': {
					'uuid': '0A1E4F43-CB5B-4097-8F82-DC2969C0B8C2',
					'type': 'Object3D',
					'name': 'a\'s name',
					'castShadow': true,
					'receiveShadow': true,
					'visible': false,
					'userData': { 'foo': 'bar' },
					'layers': 1,
					'matrix': [ 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1 ],
					'children': [
						{
							'uuid': '5D4E9AE8-DA61-4912-A575-71A5BE3D72CD',
							'type': 'Object3D',
							'layers': 1,
							'matrix': [ 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1 ],
							'children': [
								{
									'uuid': 'B43854B3-E970-4E85-BD41-AAF8D7BFA189',
									'type': 'Object3D',
									'layers': 1,
									'matrix': [ 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1 ],
									'up': [ 0, 1, 0 ]
								}
							],
							'up': [ 0, 1, 0 ]
						}
					],
					'up': [ 1, 0, 0 ]
				}
			};

			// hacks
			const out = a.toJSON();
			out.object.uuid = '0A1E4F43-CB5B-4097-8F82-DC2969C0B8C2';

			assert.deepEqual( out, gold, 'JSON is as expected' );

		} );

		QUnit.test( 'clone', ( assert ) => {

			let a;
			const b = new Object3D();

			assert.strictEqual( a, undefined, 'Undefined pre-clone()' );

			a = b.clone();
			assert.notStrictEqual( a, b, 'Defined but seperate instances post-clone()' );

			a.uuid = b.uuid;
			assert.deepEqual( a, b, 'But identical properties' );

		} );

		QUnit.test( 'copy', ( assert ) => {

			const a = new Object3D();
			const b = new Object3D();
			const child = new Object3D();
			const childChild = new Object3D();

			a.name = 'original';
			b.name = 'to-be-copied';

			b.position.set( x, y, z );
			b.quaternion.set( x, y, z, w );
			b.scale.set( 2, 3, 4 );

			// bogus QUnit.test values
			b.matrix.set( 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1 );
			b.matrixWorld.set( 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2 );

			b.matrixAutoUpdate = false;
			b.matrixWorldNeedsUpdate = true;

			b.layers.mask = 2;
			b.visible = false;

			b.castShadow = true;
			b.receiveShadow = true;

			b.frustumCulled = false;
			b.renderOrder = 1;

			b.userData[ 'foo' ] = 'bar';

			child.add( childChild );
			b.add( child );

			assert.notDeepEqual( a, b, 'Objects are not equal pre-copy()' );
			a.copy( b, true );

			// check they're all unique instances
			assert.ok(
				a.uuid !== b.uuid &&
				a.children[ 0 ].uuid !== b.children[ 0 ].uuid &&
				a.children[ 0 ].children[ 0 ].uuid !== b.children[ 0 ].children[ 0 ].uuid,
				'UUIDs are all different'
			);

			// and now fix that
			a.uuid = b.uuid;
			a.children[ 0 ].uuid = b.children[ 0 ].uuid;
			a.children[ 0 ].children[ 0 ].uuid = b.children[ 0 ].children[ 0 ].uuid;

			assert.deepEqual( a, b, 'Objects are equal post-copy()' );

		} );

	} );

} );
