import Breadcrumbs from '@/components/ui/Breadcrumbs';
import SceneSearchClient from '@/components/search/SceneSearchClient';
import { Camera } from 'lucide-react';

export const metadata = {
  title: 'Descobrir Anime por Imagem (Buscar Cena) | Anime House',
  description:
    'Descubra o nome do anime, o episódio e o minuto exato enviando um print ou URL de imagem com reconhecimento visual via Trace.moe.',
};

export default function BuscarCenaPage() {
  return (
    <main className="min-h-screen bg-slate-950 pt-24 pb-20">
      <div className="container mx-auto px-4 max-w-5xl">
        <Breadcrumbs items={[{ label: 'Buscar por Cena' }]} />

        <header className="mb-10 pb-8 border-b border-white/10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-blue-600/10 border border-blue-500/20 text-blue-400 text-[10px] font-black uppercase tracking-widest mb-4">
            <Camera className="w-3.5 h-3.5" />
            Reconhecimento Visual • Trace.moe
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-white uppercase tracking-tight mb-4">
            Descobrir Anime por <span className="text-blue-500">Imagem</span>
          </h1>
          <p className="text-slate-400 text-sm md:text-base max-w-2xl leading-relaxed">
            Tem um print de anime e não sabe o nome? Envie a imagem, cole com <strong className="text-slate-200">Ctrl+V</strong> ou informe a URL para identificar o anime, o episódio e o segundo exato da cena.
          </p>
        </header>

        <SceneSearchClient />
      </div>
    </main>
  );
}
