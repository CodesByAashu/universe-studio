import test from 'node:test'
import assert from 'node:assert'
import {sample,parse,universe} from '../src/data.js'
test('round trip',()=>{const u=sample();assert.deepStrictEqual(parse(JSON.stringify(u)),u)})
test('rejects bad input',()=>{
 assert.throws(()=>parse('{'));assert.throws(()=>parse('x'.repeat(500001)));assert.throws(()=>universe({...sample(),version:2}))
 const a=sample();a.bodies[1].radius=1e9;assert.throws(()=>universe(a))
 const b=sample();b.bodies.find(x=>x.type==='moon').parent=b.bodies[0].id;assert.throws(()=>universe(b))
})
test('drops unknown keys',()=>{const u=parse(JSON.stringify(sample()).replace('{','{"__proto__":{"x":1},'));assert.equal(u.x,undefined)})
