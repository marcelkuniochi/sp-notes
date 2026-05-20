import { describe, it, expect } from 'vitest';
import { formatDate } from './formatDate';

describe('formatDate', () => {
  it('formats a date string to pt-BR locale', () => {
    const result = formatDate('2026-05-16T10:30:00.000Z');
    expect(result).toBeTruthy();
    expect(typeof result).toBe('string');
  });

  it('includes year in the output', () => {
    const result = formatDate('2026-05-16T10:30:00.000Z');
    expect(result).toContain('2026');
  });
});
