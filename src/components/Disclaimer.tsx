import { AlertTriangle } from 'lucide-react';

export function Disclaimer() {
  return (
    <div className="flex items-start gap-3 p-4 bg-band-over/10 border border-band-over/30 rounded-xl text-sm text-band-over">
      <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
      <div className="space-y-1">
        <p className="font-semibold">Aviso importante</p>
        <p>
          Esta calculadora é uma ferramenta de estimativa baseada em equações de
          predição de composição corporal por dobras cutâneas. Os resultados
          possuem margem de erro inerente e <strong>não substituem avaliação
          profissional presencial</strong>. Consulte um profissional de educação
          física ou nutrição para interpretação dos dados.
        </p>
        <p className="text-band-over/70">
          Referências: Jackson &amp; Pollock (1978), Durnin &amp; Womersley (1974),
          Siri (1961), Brozek et al. (1963). A conversão atribuída a Behnke é
          oferecida sem fonte primária verificada e não deve ser usada como
          referência clínica.
        </p>
      </div>
    </div>
  );
}
