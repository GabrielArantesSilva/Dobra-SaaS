import { describe, it, expect } from 'vitest';
import { calculateDensity, densityToBodyFat, classifyBodyFat, calculateAssessment, getWeightRange, PROTOCOL_FOLDS, FOLDS } from './bodyfat';
import { getBandColor, getBandLabel } from './classification';

describe('bodyfat calculations', () => {
  describe('calculateDensity', () => {
    it('JP3 male: known reference values', () => { const folds = { peitoral: 10, abdominal: 20, coxa: 15 }; const result = calculateDensity('jp3', 'male', 30, folds); expect(result.sumFolds).toBe(45); expect(result.density).toBeCloseTo(1.0676965, 4); });
    it('JP3 female: known reference values', () => { const folds = { triceps: 15, suprailiaca: 20, coxa: 25 }; const result = calculateDensity('jp3', 'female', 25, folds); expect(result.sumFolds).toBe(60); expect(result.density).toBeCloseTo(1.0447181, 4); });
    it('JP7 male: uses 7 folds', () => { const folds = { peitoral: 8, axilar: 10, triceps: 12, subescapular: 14, abdominal: 16, suprailiaca: 18, coxa: 20 }; const result = calculateDensity('jp7', 'male', 35, folds); expect(result.sumFolds).toBe(98); expect(result.density).toBeGreaterThan(1.0); expect(result.density).toBeLessThan(1.2); });
    it('JP7 female: same folds as male', () => { const folds = { peitoral: 10, axilar: 12, triceps: 15, subescapular: 18, abdominal: 20, suprailiaca: 22, coxa: 25 }; const result = calculateDensity('jp7', 'female', 28, folds); expect(result.sumFolds).toBe(122); expect(result.density).toBeGreaterThan(1.0); expect(result.density).toBeLessThan(1.2); });
    it('DW male: age bracket <=29', () => { const folds = { biceps: 8, triceps: 12, subescapular: 15, suprailiaca: 18 }; const result = calculateDensity('dw', 'male', 25, folds); expect(result.sumFolds).toBe(53); expect(result.density).toBeGreaterThan(1.0); expect(result.density).toBeLessThan(1.2); });
    it('DW female: age bracket 50+', () => { const folds = { biceps: 10, triceps: 18, subescapular: 22, suprailiaca: 25 }; const result = calculateDensity('dw', 'female', 55, folds); expect(result.sumFolds).toBe(75); expect(result.density).toBeGreaterThan(1.0); expect(result.density).toBeLessThan(1.2); });
    it('throws on unknown protocol', () => { expect(() => calculateDensity('unknown' as any, 'male', 30, {})).toThrow('Protocolo desconhecido'); });
  });

  describe('densityToBodyFat', () => {
    it('Siri formula', () => { const bf = densityToBodyFat(1.05, 'siri'); expect(bf).toBeCloseTo(495 / 1.05 - 450, 2); });
    it('Brozek formula', () => { const bf = densityToBodyFat(1.05, 'brozek'); expect(bf).toBeCloseTo(457 / 1.05 - 414.2, 2); });
    it('Behnke formula', () => { const bf = densityToBodyFat(1.05, 'behnke'); expect(bf).toBeCloseTo(498 / 1.05 - 450, 2); });
    it('clamps at 2% minimum', () => { const bf = densityToBodyFat(1.15, 'siri'); expect(bf).toBe(2); });
    it('clamps at 60% maximum', () => { const bf = densityToBodyFat(0.9, 'siri'); expect(bf).toBe(60); });
    it('throws on unknown formula', () => { expect(() => densityToBodyFat(1.05, 'unknown' as any)).toThrow('Fórmula desconhecida'); });
  });

  describe('classifyBodyFat', () => {
    describe('male', () => {
      it('Baixo: < 10%', () => { expect(classifyBodyFat(5, 'male')).toBe('low'); expect(classifyBodyFat(9.9, 'male')).toBe('low'); });
      it('Ideal: 10–15%', () => { expect(classifyBodyFat(10, 'male')).toBe('ideal'); expect(classifyBodyFat(12, 'male')).toBe('ideal'); expect(classifyBodyFat(14.9, 'male')).toBe('ideal'); });
      it('Sobrepeso: 15–25%', () => { expect(classifyBodyFat(15, 'male')).toBe('overweight'); expect(classifyBodyFat(20, 'male')).toBe('overweight'); expect(classifyBodyFat(24.9, 'male')).toBe('overweight'); });
      it('Elevado: >= 25%', () => { expect(classifyBodyFat(25, 'male')).toBe('high'); expect(classifyBodyFat(30, 'male')).toBe('high'); });
    });
    describe('female', () => {
      it('Baixo: < 20%', () => { expect(classifyBodyFat(15, 'female')).toBe('low'); expect(classifyBodyFat(19.9, 'female')).toBe('low'); });
      it('Ideal: 20–25%', () => { expect(classifyBodyFat(20, 'female')).toBe('ideal'); expect(classifyBodyFat(22, 'female')).toBe('ideal'); expect(classifyBodyFat(24.9, 'female')).toBe('ideal'); });
      it('Sobrepeso: 25–39%', () => { expect(classifyBodyFat(25, 'female')).toBe('overweight'); expect(classifyBodyFat(33, 'female')).toBe('overweight'); expect(classifyBodyFat(38.9, 'female')).toBe('overweight'); });
      it('Elevado: >= 39%', () => { expect(classifyBodyFat(39, 'female')).toBe('high'); expect(classifyBodyFat(45, 'female')).toBe('high'); });
    });
    it('returns the band key, not a presentation object', () => { expect(classifyBodyFat(12, 'male')).toBe('ideal'); });

    // O fallback cinza (#A8AA9C) denuncia band órfã em classification.ts.
    it('every band it can return is resolvable by classification.ts', () => {
      const samples: Array<[number, 'male' | 'female']> = [
        [5, 'male'], [12, 'male'], [20, 'male'], [30, 'male'],
        [15, 'female'], [22, 'female'], [30, 'female'], [45, 'female'],
      ];
      for (const [bodyFat, sex] of samples) {
        const band = classifyBodyFat(bodyFat, sex);
        expect(getBandColor(band)).not.toBe('#A8AA9C');
        expect(getBandLabel(band)).not.toBe(band);
      }
    });
  });

  describe('getWeightRange', () => {
    it('matches the 1.75m reference range (56.7–76.6 kg)', () => {
      const r = getWeightRange(175, 70);
      expect(r.idealMin).toBeCloseTo(56.7, 1);
      expect(r.idealMax).toBeCloseTo(76.6, 1);
    });
    it('classifies by weight against the cutoffs', () => {
      expect(getWeightRange(175, 50).band).toBe('low');
      expect(getWeightRange(175, 70).band).toBe('ideal');
      expect(getWeightRange(175, 80).band).toBe('overweight');
      expect(getWeightRange(175, 100).band).toBe('high');
    });
    it('is boundary-inclusive at the lower edge of each band', () => {
      const r = getWeightRange(175, 0);
      expect(getWeightRange(175, r.idealMin).band).toBe('ideal');
      expect(getWeightRange(175, r.idealMax).band).toBe('overweight');
      expect(getWeightRange(175, r.overweightMax).band).toBe('high');
    });
    it('reuses bands that classification.ts can resolve', () => {
      const band = getWeightRange(175, 70).band;
      expect(getBandColor(band)).not.toBe('#A8AA9C');
      expect(getBandLabel(band)).toBe('Ideal');
    });
  });

  describe('calculateAssessment (integration)', () => {
    it('JP3 male full calculation', () => { const input = { sex: 'male' as const, age: 30, weight: 80, height: 180, protocol: 'jp3' as const, formula: 'siri' as const, folds: { peitoral: 10, abdominal: 20, coxa: 15 } }; const result = calculateAssessment(input); expect(result.bodyFat).toBeGreaterThan(0); expect(result.bodyFat).toBeLessThan(60); expect(result.fatMass).toBeCloseTo(input.weight * result.bodyFat / 100, 1); expect(result.leanMass).toBeCloseTo(input.weight - result.fatMass, 1); expect(result.bmi).toBeCloseTo(80 / (1.8 * 1.8), 1); expect(result.classification).toBeDefined(); expect(result.density).toBeGreaterThan(1.0); expect(result.sumFolds).toBe(45); });
    it('DW female full calculation', () => { const input = { sex: 'female' as const, age: 25, weight: 60, height: 165, protocol: 'dw' as const, formula: 'brozek' as const, folds: { biceps: 10, triceps: 18, subescapular: 20, suprailiaca: 22 } }; const result = calculateAssessment(input); expect(result.bodyFat).toBeGreaterThan(0); expect(result.bodyFat).toBeLessThan(60); expect(result.protocol).toBe('dw'); expect(result.formula).toBe('brozek'); expect(result.sex).toBe('female'); });
    it('includes all input fields in result', () => { const input = { sex: 'male' as const, age: 30, weight: 80, height: 180, protocol: 'jp7' as const, formula: 'behnke' as const, folds: { peitoral: 8, axilar: 10, triceps: 12, subescapular: 14, abdominal: 16, suprailiaca: 18, coxa: 20 } }; const result = calculateAssessment(input); expect(result.age).toBe(30); expect(result.weight).toBe(80); expect(result.height).toBe(180); expect(result.protocol).toBe('jp7'); expect(result.formula).toBe('behnke'); expect(result.sex).toBe('male'); });
  });

  describe('constants', () => {
    it('FOLDS has 10 entries', () => { expect(FOLDS.length).toBe(10); });
    it('PROTOCOL_FOLDS has correct fold counts', () => { expect(PROTOCOL_FOLDS.jp3.male.length).toBe(3); expect(PROTOCOL_FOLDS.jp3.female.length).toBe(3); expect(PROTOCOL_FOLDS.jp7.male.length).toBe(7); expect(PROTOCOL_FOLDS.jp7.female.length).toBe(7); expect(PROTOCOL_FOLDS.dw.male.length).toBe(4); expect(PROTOCOL_FOLDS.dw.female.length).toBe(4); });
    it('supraespinhal and panturrilha not in any active protocol', () => { const allProtocolFolds = new Set(); Object.values(PROTOCOL_FOLDS).forEach(proto => { Object.values(proto).forEach(folds => folds.forEach(f => allProtocolFolds.add(f))); }); expect(allProtocolFolds.has('supraespinhal')).toBe(false); expect(allProtocolFolds.has('panturrilha')).toBe(false); });
  });
});
