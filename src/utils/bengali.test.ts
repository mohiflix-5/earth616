import test from 'node:test';
import assert from 'node:assert/strict';
import {
  toBengaliDigits,
  getBanglaDate,
  formatHeaderDateLine,
  estimateReadTimeMinutes,
  isLeapYear,
} from './bengali';

test('toBengaliDigits converts ASCII numerals to Bengali numerals', () => {
  assert.equal(toBengaliDigits(2026), '২০২৬');
  assert.equal(toBengaliDigits('14:05'), '১৪:০৫');
});

test('getBanglaDate computes revised Bangladesh calendar accurately for 20 Dec 2026', () => {
  const result = getBanglaDate(2026, 11, 20);
  assert.equal(result.day, 5);
  assert.equal(result.monthName, 'পৌষ');
  assert.equal(result.year, 1433);
});

test('getBanglaDate handles Pohela Boishakh boundary accurately', () => {
  const pohela = getBanglaDate(2026, 3, 14);
  assert.equal(pohela.day, 1);
  assert.equal(pohela.monthName, 'বৈশাখ');
  assert.equal(pohela.year, 1433);

  const dayBefore = getBanglaDate(2026, 3, 13);
  assert.equal(dayBefore.monthName, 'চৈত্র');
  assert.equal(dayBefore.year, 1432);
});

test('formatHeaderDateLine outputs Sunday 20 Dec 2026 in Dhaka time', () => {
  const utcDate = new Date('2026-12-19T22:49:34Z');
  const line = formatHeaderDateLine(utcDate);
  assert.equal(line, 'রবিবার, ২০ ডিসেম্বর ২০২৬ | ৫ পৌষ ১৪৩৩ বঙ্গাব্দ');
});

test('isLeapYear identifies leap years properly', () => {
  assert.equal(isLeapYear(2024), true);
  assert.equal(isLeapYear(2026), false);
  assert.equal(isLeapYear(2000), true);
  assert.equal(isLeapYear(1900), false);
});

test('estimateReadTimeMinutes returns at least 1 minute', () => {
  assert.equal(estimateReadTimeMinutes(['সংক্ষিপ্ত খবর']), 1);
  const longText = new Array(360).fill('সংবাদ').join(' ');
  assert.equal(estimateReadTimeMinutes([longText]), 3);
});
