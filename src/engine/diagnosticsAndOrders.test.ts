import test from 'node:test';
import assert from 'node:assert/strict';
import { decodeObdCode } from '../data/diagnosticsData';

test('decodeObdCode decodes known and unknown OBD-II codes cleanly', () => {
  const known = decodeObdCode('p0171');
  assert.equal(known.isValid, true);
  assert.equal(known.code, 'P0171');
  assert.ok(known.matchedRecord !== null);
  assert.equal(known.matchedRecord?.code, 'P0171');

  const customCan = decodeObdCode('U0155');
  assert.equal(customCan.isValid, true);
  assert.ok(customCan.category.includes('Red de Comunicación'));
  assert.equal(customCan.matchedRecord, null);

  const invalid = decodeObdCode('XYZ');
  assert.equal(invalid.isValid, false);
});
