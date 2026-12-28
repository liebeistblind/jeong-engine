import test from 'node:test';import assert from 'node:assert/strict';
import * as p from '@jeong-engine/pillars-core/mediation-reasoning-bundle';
import * as c from '@jeong-engine/pillars-core/common-mediation-ir';
import * as b from '@jeong-engine/pillars-core/booking-common-mediation-read';
test('all three explicit package subpaths resolve same checked APIs',()=>{assert.equal(typeof p.projectMediationReasoningBundle,'function');assert.equal(typeof p.readMediationReasoningClaim,'function');assert.equal(typeof c.projectCommonMediation,'function');assert.equal(typeof c.readCommonMediationClaim,'function');assert.equal(typeof b.projectBookingCommonMediation,'function');assert.equal(typeof b.readBookingCommonMediationClaim,'function');});
