import test from 'node:test';import assert from 'node:assert/strict';
import * as one from '@jeong-engine/pillars-core/natal-contact-climate-strength';
import * as many from '@jeong-engine/pillars-core/multiple-contact-climate-strength';
import * as compare from '@jeong-engine/pillars-core/contact-frontier';
test('contact sensitivity, shared witnesses and exact frontier are available through isolated package subpaths',()=>{assert.equal(typeof one.prepareNatalContactClimateStrength,'function');assert.equal(typeof many.prepareMultipleNatalContactClimateStrength,'function');assert.equal(typeof compare.compareContactFrontier,'function');assert.equal(typeof compare.readContactFrontierClaim,'function');});
