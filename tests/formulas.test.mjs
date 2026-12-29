import test from 'node:test';
import assert from 'node:assert/strict';
import { cortesDeLista } from '../combinatoria/motor/formulas.js';
const C = '\\allowbreak ';
test('una lista larga se puede partir tras cada coma', () => assert.equal(cortesDeLista('2, 3, 5, 7, 11, 13'), `2,${C} 3,${C} 5,${C} 7,${C} 11,${C} 13`));
test('entre ternas sí, dentro de una terna no', () => assert.equal(cortesDeLista('(0, 0, 2), (1, 2, 3), (2, 1, 3)'), `(0, 0, 2),${C} (1, 2, 3),${C} (2, 1, 3)`));
test('un conjunto se parte por dentro de sus llaves', () => assert.equal(cortesDeLista('X = \\{2, 7, 15, 19, 23\\}'), `X = \\{2,${C} 7,${C} 15,${C} 19,${C} 23\\}`));
test('las listas cortas, los índices y el texto no se tocan', () => { for (const t of ['\\{a, b, c\\}', '(a, b)', 'f(1, 2, 3, 4, 5, 6)', 'a_{1, 2, 3, 4, 5, 6}', '\\text{uno, dos, tres, cuatro, cinco, seis}', 'x \\equiv 1 \\pmod n']) assert.equal(cortesDeLista(t), t); });
test('dentro de un entorno o de \\left…\\right no se corta', () => { for (const t of ['\\begin{cases} 1, & 2, \\\\ 3, & 4, \\\\ 5, & 6, \\end{cases}', '\\left\\{1, 2, 3, 4, 5, 6\\right\\}']) assert.equal(cortesDeLista(t), t); });
