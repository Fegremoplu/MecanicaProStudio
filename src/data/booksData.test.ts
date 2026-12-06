import test from 'node:test';
import assert from 'node:assert/strict';
import { ENGINEERING_BOOKS, filterEngineeringBooks } from './booksData';

test('ENGINEERING_BOOKS catalog includes experienced authors and valid external links', () => {
  assert.ok(ENGINEERING_BOOKS.length >= 8);
  for (const book of ENGINEERING_BOOKS) {
    assert.ok(book.title.length > 5);
    assert.ok(book.authors.length > 3);
    assert.ok(book.authorCredentials.length > 15);
    assert.ok(book.technicalExcerpt.length >= 2);
    assert.ok(book.primaryBookUrl.startsWith('https://'));
    assert.ok(book.secondaryRefUrl.startsWith('https://'));
  }
});

test('filterEngineeringBooks filters accurately by category and author/keyword query', () => {
  const heywood = filterEngineeringBooks(ENGINEERING_BOOKS, 'Heywood', 'Todas');
  assert.equal(heywood.length, 1);
  assert.equal(heywood[0].id, 'heywood-ice');

  const thermo = filterEngineeringBooks(ENGINEERING_BOOKS, '', 'Motores y Termodinámica');
  assert.equal(thermo.length, 2);

  const spanishBooks = filterEngineeringBooks(ENGINEERING_BOOKS, 'Arias-Paz', 'Manuales de Taller');
  assert.equal(spanishBooks.length, 1);
});
