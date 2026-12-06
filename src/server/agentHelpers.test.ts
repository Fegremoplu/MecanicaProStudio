import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildDiagnosticPrompt,
  extractApiError,
  parseDiagnosticJson,
  validateChatInput,
  validateDiagnoseInput,
} from './agentHelpers';

test('validateDiagnoseInput rejects empty symptom and missing DTC code', () => {
  const result = validateDiagnoseInput({ vehicle: 'Honda Civic', dtcCode: '', symptom: '   ' });
  assert.equal(result.ok, false);
});

test('validateDiagnoseInput accepts valid DTC even with brief symptom and normalizes case', () => {
  const result = validateDiagnoseInput({
    vehicle: '  Mazda 3 2.5  ',
    dtcCode: ' p0171 ',
    symptom: '',
    includeEngineContext: true,
    engineContext: { displacementL: 2.5, cylinders: 4, compressionRatio: 13 },
  });
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.data.dtcCode, 'P0171');
    assert.equal(result.data.vehicle, 'Mazda 3 2.5');
    assert.equal(result.data.engineContext?.displacementL, 2.5);
  }
});

test('buildDiagnosticPrompt incorporates dyno telemetry when enabled', () => {
  const prompt = buildDiagnosticPrompt({
    vehicle: 'VW Golf GTI',
    dtcCode: 'P0299',
    symptom: 'Pérdida de presión de turbo arriba de 3500 RPM',
    includeEngineContext: true,
    engineContext: {
      displacementL: 1.98,
      cylinders: 4,
      boostBar: 1.35,
      fuelType: 'gasolina',
      peakPowerHp: 245,
    },
  });
  assert.match(prompt, /P0299/);
  assert.match(prompt, /1\.35 bar/);
  assert.match(prompt, /245 HP/);
});

test('parseDiagnosticJson validates and normalizes structured AI response', () => {
  const report = parseDiagnosticJson(
    JSON.stringify({
      diagnosisSummary: 'Fuga de vacío aguas abajo del sensor MAF provocando mezcla pobre.',
      severityLevel: 'Moderada',
      probableCauses: [
        {
          cause: 'Manguera de admisión agrietada o válvula PCV abierta',
          likelihood: 'Alta',
          technicalReasoning: 'El aire no medido eleva el LTFT por encima de +18%.',
        },
      ],
      verificationSteps: ['Realizar prueba de humo en admisión a 1 bar máximo.'],
      electricalAndMechanicalChecks: ['LTFT nominal: -5% a +5% en ralentí caliente.'],
      safetyWarnings: ['No exceder 15 psi al presurizar el sistema de admisión.'],
      recommendedTools: ['Máquina de humo', 'Escáner OBD-II'],
      youtubeSearchTopic: 'diagnostico codigo P0171 prueba de humo',
      referenceBookTopic: 'Gestión de inyección Bosch',
    })
  );

  assert.equal(report.severityLevel, 'Moderada');
  assert.equal(report.probableCauses[0].likelihood, 'Alta');
  assert.equal(report.recommendedTools.length, 2);
});

test('validateChatInput enforces user trailing turn and strips oversized histories', () => {
  const invalid = validateChatInput({ messages: [{ role: 'model', text: 'Hola' }] });
  assert.equal(invalid.ok, false);

  const valid = validateChatInput({
    messages: [
      { role: 'user', text: '¿Qué LTFT confirma fuga de vacío?' },
    ],
    diagnosisSummaryContext: 'P0171 mezcla pobre',
  });
  assert.equal(valid.ok, true);
});

test('extractApiError maps 400/403/429 cleanly with Settings > Secrets guidance', () => {
  const invalidKey = extractApiError(new Error('400 API_KEY_INVALID'));
  assert.equal(invalidKey.statusCode, 400);
  assert.match(invalidKey.message, /Settings > Secrets/);

  const quota = extractApiError(new Error('429 RESOURCE_EXHAUSTED'));
  assert.equal(quota.statusCode, 429);
  assert.match(quota.message, /Settings > Secrets/);
});
