import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createJourney, visibleSegments, segmentSeed, clampLook } from '../src/journey.js';
test('pause and hidden time cannot advance the train or cause a catch-up leap', () => {
  const j = createJourney(); j.step(1, false); assert.equal(j.distance, .05 * 12);
  const beforePause = j.distance;
  j.paused = true; j.step(1, false); assert.equal(j.distance, beforePause);
  j.paused = false; j.step(500, true); assert.equal(j.distance, beforePause);
});
test('segments remain bounded and deterministic after a long ride', () => {
  assert.deepEqual(visibleSegments(0), [-2,-1,0,1,2,3,4,5,6]);
  for (const distance of [1200, 1000000, 1e9]) {
    const ids = visibleSegments(distance); assert.equal(ids.length, 9);
    assert.equal(new Set(ids).size, 9);
  }
  assert.equal(segmentSeed(7), segmentSeed(7)); assert.notEqual(segmentSeed(7), segmentSeed(8));
});
test('look angles cannot leave the seated camera bounds', () => {
  assert.deepEqual(clampLook(90,-90), {yaw:1.05,pitch:-.5});
  assert.deepEqual(clampLook(-90,90), {yaw:-1.05,pitch:.5});
});
