export function getBandColor(classification: string): string {
  const colors: Record<string, string> = {
    low: '#6E8FA8',
    ideal: '#0C7E54',
    overweight: '#C2810C',
    high: '#C2410C',
  };
  return colors[classification] ?? '#A8AA9C';
}

export function getBandLabel(classification: string): string {
  const labels: Record<string, string> = {
    low: 'Baixo',
    ideal: 'Ideal',
    overweight: 'Sobrepeso',
    high: 'Elevado',
  };
  return labels[classification] ?? classification;
}
