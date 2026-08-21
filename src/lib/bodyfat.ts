export type Sex = 'male' | 'female';

export type Protocol = 'jp3' | 'jp7' | 'dw';

export type Formula = 'siri' | 'brozek' | 'behnke';

export interface FoldData {
  key: string;
  label: string;
  view: 'front' | 'back';
  group: 'trunk' | 'arms' | 'legs';
  description: string;
}

export const FOLDS: FoldData[] = [
  { key: 'peitoral', label: 'Peitoral', view: 'front', group: 'trunk', description: 'diagonal entre axila e mamilo' },
  { key: 'axilar', label: 'Axilar média', view: 'front', group: 'trunk', description: 'linha axilar média, altura do processo xifoide' },
  { key: 'abdominal', label: 'Abdominal', view: 'front', group: 'trunk', description: 'vertical, 2cm à direita do umbigo' },
  { key: 'supraespinhal', label: 'Supraespinhal', view: 'front', group: 'trunk', description: 'onde a linha axilar anterior cruza a borda do ilíaco (ISAK)' },
  { key: 'suprailiaca', label: 'Supra-ilíaca', view: 'front', group: 'trunk', description: 'oblíqua, logo acima da crista ilíaca' },
  { key: 'subescapular', label: 'Subescapular', view: 'back', group: 'trunk', description: 'oblíqua, 2cm abaixo do ângulo inferior da escápula' },
  { key: 'biceps', label: 'Bíceps', view: 'front', group: 'arms', description: 'vertical, face anterior do braço, ponto médio' },
  { key: 'triceps', label: 'Tríceps', view: 'back', group: 'arms', description: 'vertical, face posterior do braço, ponto médio' },
  { key: 'coxa', label: 'Coxa', view: 'front', group: 'legs', description: 'vertical, ponto médio entre quadril e joelho' },
  { key: 'panturrilha', label: 'Panturrilha', view: 'front', group: 'legs', description: 'vertical, maior circunferência, face medial' },
];

export const PROTOCOL_FOLDS: Record<Protocol, Record<Sex, string[]>> = {
  jp3: {
    male: ['peitoral', 'abdominal', 'coxa'],
    female: ['triceps', 'suprailiaca', 'coxa'],
  },
  jp7: {
    male: ['peitoral', 'axilar', 'triceps', 'subescapular', 'abdominal', 'suprailiaca', 'coxa'],
    female: ['peitoral', 'axilar', 'triceps', 'subescapular', 'abdominal', 'suprailiaca', 'coxa'],
  },
  dw: {
    male: ['biceps', 'triceps', 'subescapular', 'suprailiaca'],
    female: ['biceps', 'triceps', 'subescapular', 'suprailiaca'],
  },
};

export interface DWCoefficients {
  C: number;
  M: number;
}

const DW_TABLE: Record<string, Record<Sex, DWCoefficients>> = {
  '<=19': { male: { C: 1.1620, M: 0.0630 }, female: { C: 1.1549, M: 0.0678 } },
  '<=29': { male: { C: 1.1631, M: 0.0632 }, female: { C: 1.1599, M: 0.0717 } },
  '<=39': { male: { C: 1.1422, M: 0.0544 }, female: { C: 1.1423, M: 0.0632 } },
  '<=49': { male: { C: 1.1620, M: 0.0700 }, female: { C: 1.1333, M: 0.0612 } },
  '50+': { male: { C: 1.1715, M: 0.0779 }, female: { C: 1.1339, M: 0.0645 } },
};

function getDWCoefficients(age: number, sex: Sex): DWCoefficients {
  if (age <= 19) return DW_TABLE['<=19'][sex];
  if (age <= 29) return DW_TABLE['<=29'][sex];
  if (age <= 39) return DW_TABLE['<=39'][sex];
  if (age <= 49) return DW_TABLE['<=49'][sex];
  return DW_TABLE['50+'][sex];
}

export interface DensityResult {
  density: number;
  protocol: Protocol;
  sex: Sex;
  age: number;
  sumFolds: number;
}

export function calculateDensity(
  protocol: Protocol,
  sex: Sex,
  age: number,
  folds: Record<string, number>
): DensityResult {
  const protocolFolds = PROTOCOL_FOLDS[protocol];
  if (!protocolFolds) {
    throw new Error(`Protocolo desconhecido: ${protocol}`);
  }
  const requiredFolds = protocolFolds[sex];
  const sumFolds = requiredFolds.reduce((sum, key) => sum + (folds[key] || 0), 0);

  let density: number;

  switch (protocol) {
    case 'jp3': {
      if (sex === 'male') {
        density = 1.10938 - 0.0008267 * sumFolds + 0.0000016 * sumFolds ** 2 - 0.0002574 * age;
      } else {
        density = 1.0994921 - 0.0009929 * sumFolds + 0.0000023 * sumFolds ** 2 - 0.0001392 * age;
      }
      break;
    }
    case 'jp7': {
      if (sex === 'male') {
        density = 1.112 - 0.00043499 * sumFolds + 0.00000055 * sumFolds ** 2 - 0.00028826 * age;
      } else {
        density = 1.097 - 0.00046971 * sumFolds + 0.00000056 * sumFolds ** 2 - 0.00012828 * age;
      }
      break;
    }
    case 'dw': {
      const { C, M } = getDWCoefficients(age, sex);
      density = C - M * Math.log10(sumFolds);
      break;
    }
    default:
      throw new Error(`Protocolo desconhecido: ${protocol}`);
  }

  return { density, protocol, sex, age, sumFolds };
}

export function densityToBodyFat(density: number, formula: Formula): number {
  let bodyFat: number;

  switch (formula) {
    case 'siri':
      bodyFat = 495 / density - 450;
      break;
    case 'brozek':
      bodyFat = 457 / density - 414.2;
      break;
    case 'behnke':
      bodyFat = 498 / density - 450;
      break;
    default:
      throw new Error(`Fórmula desconhecida: ${formula}`);
  }

  return Math.max(2, Math.min(60, bodyFat));
}

export type ClassificationBand = 'low' | 'ideal' | 'overweight' | 'high';

// Só limites numéricos: cor e rótulo são exclusivos de lib/classification.ts.
interface ClassificationRange {
  band: ClassificationBand;
  min?: number;
  max?: number;
}

const CLASSIFICATION_TABLE: Record<Sex, ClassificationRange[]> = {
  male: [
    { band: 'low', max: 10 },
    { band: 'ideal', min: 10, max: 15 },
    { band: 'overweight', min: 15, max: 25 },
    { band: 'high', min: 25 },
  ],
  female: [
    { band: 'low', max: 20 },
    { band: 'ideal', min: 20, max: 25 },
    { band: 'overweight', min: 25, max: 39 },
    { band: 'high', min: 39 },
  ],
};

export function classifyBodyFat(bodyFat: number, sex: Sex): ClassificationBand {
  const table = CLASSIFICATION_TABLE[sex];
  for (const range of table) {
    const min = range.min ?? -Infinity;
    const max = range.max ?? Infinity;
    if (bodyFat >= min && bodyFat < max) {
      return range.band;
    }
  }
  return table[table.length - 1].band;
}

// Pontos de corte de IMC da OMS, convertidos para kg pela altura da pessoa.
const BMI_CUTOFFS = { idealMin: 18.5, idealMax: 25, overweightMax: 30 };

export interface WeightRange {
  band: ClassificationBand;
  idealMin: number;
  idealMax: number;
  overweightMax: number;
}

export function getWeightRange(heightCm: number, weightKg: number): WeightRange {
  const heightM = heightCm / 100;
  const area = heightM * heightM;
  const idealMin = BMI_CUTOFFS.idealMin * area;
  const idealMax = BMI_CUTOFFS.idealMax * area;
  const overweightMax = BMI_CUTOFFS.overweightMax * area;

  let band: ClassificationBand = 'high';
  if (weightKg < idealMin) band = 'low';
  else if (weightKg < idealMax) band = 'ideal';
  else if (weightKg < overweightMax) band = 'overweight';

  return { band, idealMin, idealMax, overweightMax };
}

export interface AssessmentInput {
  sex: Sex;
  age: number;
  weight: number;
  height: number;
  protocol: Protocol;
  formula: Formula;
  folds: Record<string, number>;
}

export interface AssessmentResult {
  bodyFat: number;
  classification: ClassificationBand;
  fatMass: number;
  leanMass: number;
  bmi: number;
  density: number;
  sumFolds: number;
  protocol: Protocol;
  formula: Formula;
  sex: Sex;
  age: number;
  weight: number;
  height: number;
}

export function calculateAssessment(input: AssessmentInput): AssessmentResult {
  const densityResult = calculateDensity(input.protocol, input.sex, input.age, input.folds);
  const bodyFat = densityToBodyFat(densityResult.density, input.formula);
  const classification = classifyBodyFat(bodyFat, input.sex);
  const fatMass = (input.weight * bodyFat) / 100;
  const leanMass = input.weight - fatMass;
  const heightM = input.height / 100;
  const bmi = input.weight / (heightM * heightM);

  return {
    bodyFat,
    classification,
    fatMass,
    leanMass,
    bmi,
    density: densityResult.density,
    sumFolds: densityResult.sumFolds,
    protocol: input.protocol,
    formula: input.formula,
    sex: input.sex,
    age: input.age,
    weight: input.weight,
    height: input.height,
  };
}

export const FORMULA_WARNINGS: Record<Formula, string | null> = {
  siri: null,
  brozek: null,
  behnke: 'Fórmula Behnke: coeficiente ainda sem verificação de fonte primária. Use com cautela.',
};

export const PROTOCOL_LABELS: Record<Protocol, string> = {
  jp3: 'Jackson/Pollock 3 dobras',
  jp7: 'Jackson/Pollock 7 dobras',
  dw: 'Durnin/Womersley 4 dobras',
};

export const FORMULA_LABELS: Record<Formula, string> = {
  siri: 'Siri (1961)',
  brozek: 'Brozek et al. (1963)',
  behnke: 'Behnke',
};

export const SEX_LABELS: Record<Sex, string> = {
  male: 'Homem',
  female: 'Mulher',
};