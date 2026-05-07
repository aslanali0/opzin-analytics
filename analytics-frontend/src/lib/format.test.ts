import { describe, it, expect } from 'vitest';
import { fmtMoney, initials, avatarColor } from './format';

describe('format lib', () => {
    describe('fmtMoney', () => {
        it('should format numbers as currency', () => {
            expect(fmtMoney(100)).toContain('$100.00');
        });

        it('should handle zero decimals for large numbers', () => {
            expect(fmtMoney(2000)).toContain('$2,000');
        });
    });

    describe('initials', () => {
        it('should return initials from a name', () => {
            expect(initials('John Doe')).toBe('JD');
        });

        it('should handle single name', () => {
            expect(initials('John')).toBe('J');
        });

        it('should handle empty name', () => {
            expect(initials('')).toBe('');
        });
    });

    describe('avatarColor', () => {
        it('should return an oklch color string', () => {
            const color = avatarColor('John Doe');
            expect(color).toContain('oklch');
        });
    });
});
