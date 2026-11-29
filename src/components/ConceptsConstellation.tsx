'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  Network,
  BookOpen,
  Layers,
  Maximize2,
  Minimize2,
  RotateCcw,
  Move,
  ArrowUpRight,
  Info,
} from 'lucide-react';

export interface ConstellationNode {
  id: string;
  name: string;
  shortName: string;
  tradition: 'budo' | 'zen' | 'dao' | 'chado';
  type: 'concept' | 'chapter';
  chapterSlug?: string;
  chapterNumber?: number | number[];
  chapterTitle?: string;
  summary: string;
  // Coordenadas base normalizadas (0 a 100) dispostas em espiral / órbitas concêntricas
  baseX: number;
  baseY: number;
}

export interface ConstellationEdge {
  from: string;
  to: string;
  relationType: 'pillar' | 'intersection' | 'opposition' | 'origin';
  label: string;
  explanation: string;
}

// Disposição em espiral harmônica com o Budō no centro gravitacional (50%, 50%)
export const NODES: ConstellationNode[] = [
  // 1. Centro Gravitacional: Budō & Zen (Núcleo)
  {
    id: 'budo',
    name: 'Budō (武道)',
    shortName: 'Budō',
    tradition: 'budo',
    type: 'concept',
    chapterSlug: 'capitulo-2',
    chapterNumber: 2,
    summary: 'O Caminho das Artes Marciais. A evolução da técnica de combate em disciplina de autoconhecimento, dissolução do ego e preservação da harmonia.',
    baseX: 50,
    baseY: 48,
  },
  {
    id: 'zen',
    name: 'Zen (禅)',
    shortName: 'Zen',
    tradition: 'zen',
    type: 'concept',
    chapterSlug: 'capitulo-1',
    chapterNumber: [1, 2, 4],
    summary: 'Experiência direta da realidade presente e transcendência da dualidade ilusória de "vencer ou perder", unindo o Chado à arte marcial.',
    baseX: 42,
    baseY: 34,
  },
  {
    id: 'mushin',
    name: 'Mushin (無心)',
    shortName: 'Mushin',
    tradition: 'zen',
    type: 'concept',
    chapterSlug: 'capitulo-2',
    chapterNumber: 2,
    summary: 'Mente sem mente. Clareza pura livre de apego, medo ou raiva. Como a água tranquila (Mizu no Kokoro), reflete e responde espontaneamente.',
    baseX: 62,
    baseY: 42,
  },
  {
    id: 'zanshin',
    name: 'Zanshin (残心)',
    shortName: 'Zanshin',
    tradition: 'budo',
    type: 'concept',
    chapterSlug: 'capitulo-1',
    chapterNumber: [1, 4],
    summary: 'A mente que permanece. Alerta relaxado e vigilância plena sustentada antes, durante e mesmo após a flecha ou a espada cumprirem sua ação.',
    baseX: 46,
    baseY: 66,
  },
  {
    id: 'shoshin',
    name: 'Shoshin (初心)',
    shortName: 'Shoshin',
    tradition: 'zen',
    type: 'concept',
    chapterSlug: 'capitulo-4',
    chapterNumber: 4,
    summary: 'Mente de principiante. A humildade de despir-se da arrogância técnica dos anos de treino e agir com a pureza e abertura do primeiro dia.',
    baseX: 32,
    baseY: 62,
  },
  {
    id: 'gokui',
    name: 'Gokui (極意)',
    shortName: 'Gokui',
    tradition: 'budo',
    type: 'concept',
    chapterSlug: 'capitulo-2',
    chapterNumber: 2,
    summary: 'A Essência Secreta. A maestria suprema da espada não é matar com perícia, mas dissolver o confronto sem precisar desembainhá-la.',
    baseX: 65,
    baseY: 28,
  },
  {
    id: 'seichodo',
    name: 'Sei-chō-dō',
    shortName: 'Sei-chō-dō',
    tradition: 'budo',
    type: 'concept',
    chapterSlug: 'capitulo-2',
    chapterNumber: 2,
    summary: 'Harmonia no movimento: redirecionar a fúria e ímpeto do agressor de forma calma e estratégica, mudando o terreno da disputa.',
    baseX: 74,
    baseY: 52,
  },

  // 2. Anel Externo: Capítulos (Pilares da Narrativa)
  {
    id: 'cap-1',
    name: 'Capítulo 1: O Mestre de Chá e o Samurai',
    shortName: 'Cap. 1: Mestre de Chá',
    tradition: 'chado',
    type: 'chapter',
    chapterSlug: 'capitulo-1',
    chapterNumber: 1,
    chapterTitle: 'O Mestre de Chá e o Samurai',
    summary: 'A postura serena e a presença meditativa do ritual do chá transposta para o manejo da katana diante de um ronin.',
    baseX: 20,
    baseY: 26,
  },
  {
    id: 'cap-2',
    name: 'Capítulo 2: A Balsa de Tsukahara Bokuden',
    shortName: 'Cap. 2: Tsukahara Bokuden',
    tradition: 'budo',
    type: 'chapter',
    chapterSlug: 'capitulo-2',
    chapterNumber: 2,
    chapterTitle: 'A Balsa de Tsukahara Bokuden',
    summary: 'A Arte da Vitória sem Espadas (Mutekatsu-ryu). Desarmar a arrogância no Lago Biwa com astúcia e serenidade interior.',
    baseX: 52,
    baseY: 15,
  },
  {
    id: 'cap-4',
    name: 'Capítulo 4: A Flecha e o Silêncio',
    shortName: 'Cap. 4: A Flecha e o Silêncio',
    tradition: 'budo',
    type: 'chapter',
    chapterSlug: 'capitulo-4',
    chapterNumber: 4,
    chapterTitle: 'A Flecha e o Silêncio',
    summary: 'O disparo no breu absoluto (Kyudo). Quando o ego e o medo se apagam, a intenção pura encontra o alvo sem referências visuais.',
    baseX: 24,
    baseY: 82,
  },
  {
    id: 'cap-3',
    name: 'Capítulo 3: A Alegria dos Peixes, Yin Yang',
    shortName: 'Cap. 3: Alegria dos Peixes',
    tradition: 'dao',
    type: 'chapter',
    chapterSlug: 'capitulo-3',
    chapterNumber: 3,
    chapterTitle: 'A Alegria dos Peixes, Yin Yang',
    summary: 'O diálogo sobre a ponte do rio Hao: a razão conceitual de Huizi em confronto e equilíbrio com a intuição livre de Zhuangzi.',
    baseX: 84,
    baseY: 30,
  },

  // 3. Eixo Taoísta (China Antiga)
  {
    id: 'yinyang',
    name: 'Yin Yang (陰陽)',
    shortName: 'Yin Yang',
    tradition: 'dao',
    type: 'concept',
    chapterSlug: 'capitulo-3',
    chapterNumber: 3,
    summary: 'Equilíbrio dinâmico entre forças complementares: a análise lógica (Yang) e a sensibilidade intuitiva (Yin).',
    baseX: 80,
    baseY: 52,
  },
  {
    id: 'ziran',
    name: 'Ziran (自然)',
    shortName: 'Ziran (Fluxo Natural)',
    tradition: 'dao',
    type: 'concept',
    chapterSlug: 'capitulo-3',
    chapterNumber: 3,
    summary: 'Espontaneidade e curso natural. Fluir em sintonia com a vida sem impor réguas e prazos artificiais da mente.',
    baseX: 88,
    baseY: 70,
  },
  {
    id: 'wei',
    name: 'Wei (為)',
    shortName: 'Wei (Ação Rígida)',
    tradition: 'dao',
    type: 'concept',
    chapterSlug: 'capitulo-3',
    chapterNumber: 3,
    summary: 'Ação forçada, artificial e obstinada. O impulso compulsivo de controlar, rotular e coagir a realidade à própria régua.',
    baseX: 68,
    baseY: 82,
  },
];

export const EDGES: ConstellationEdge[] = [
  // Núcleo Budō & Zen conectando capítulos
  {
    from: 'budo',
    to: 'zen',
    relationType: 'origin',
    label: 'Espírito do Caminho',
    explanation: 'O Budō nasce da união da perícia corporal com a iluminação Zen: vencer a si mesmo antes de vencer qualquer outro.',
  },
  {
    from: 'budo',
    to: 'mushin',
    relationType: 'pillar',
    label: 'Mente Imperturbável',
    explanation: 'No combate, o Mushin (mente livre de cálculos e vaidade) permite reagir sem a paralisia do medo.',
  },
  {
    from: 'budo',
    to: 'zanshin',
    relationType: 'pillar',
    label: 'Presença Contínua',
    explanation: 'No Budō, a postura e a energia nunca caem após o golpe; a mente permanece atenta e desperta.',
  },
  {
    from: 'budo',
    to: 'cap-2',
    relationType: 'pillar',
    label: 'Cap. 2 (Bokuden)',
    explanation: 'Tsukahara Bokuden personifica o mestre do Budō que vence sem desembainhar sua katana.',
  },
  {
    from: 'budo',
    to: 'cap-4',
    relationType: 'pillar',
    label: 'Cap. 4 (Kyudo)',
    explanation: 'O tiro com arco no escuro é o teste supremo do Budō: o alvo não está na palha, mas na superação do próprio ego.',
  },
  {
    from: 'zen',
    to: 'cap-1',
    relationType: 'intersection',
    label: 'Mente do Chá',
    explanation: 'O mestre de esgrima reconhece que a serenidade do chá (Zen) é a mesma necessária para enfrentar a morte com honra.',
  },
  {
    from: 'zen',
    to: 'cap-2',
    relationType: 'intersection',
    label: 'Não-Dualidade',
    explanation: 'O Zen destrói a ilusão de ganhar e perder; Bokuden nem sequer aceita entrar nessa disputa ilusória.',
  },
  {
    from: 'zen',
    to: 'shoshin',
    relationType: 'origin',
    label: 'Origem Zen',
    explanation: 'Shoshin ("Mente de Principiante") é um dos ensinamentos mais puros do Zen para manter a humildade perpétua.',
  },
  {
    from: 'shoshin',
    to: 'cap-4',
    relationType: 'pillar',
    label: 'O Aprendiz do 1º Dia',
    explanation: 'Kenji acerta no breu apenas quando esquece seus sete anos de treino e recupera a intenção pura do Shoshin.',
  },
  {
    from: 'zanshin',
    to: 'cap-1',
    relationType: 'intersection',
    label: 'Alerta Relaxado',
    explanation: 'No Capítulo 1, Zanshin é o estado sereno que assusta o ronin experiente.',
  },
  {
    from: 'zanshin',
    to: 'cap-4',
    relationType: 'intersection',
    label: 'Foco no Disparo',
    explanation: 'Kenji sustenta o corpo e mente imóveis mesmo após a flecha sumir no escuro, mantendo o Zanshin total.',
  },
  {
    from: 'mushin',
    to: 'gokui',
    relationType: 'intersection',
    label: 'Vitória Sem Luta',
    explanation: 'A mente sem ego de Bokuden encontra instantaneamente o Gokui: deixar o adversário isolado na ilha.',
  },
  {
    from: 'mushin',
    to: 'seichodo',
    relationType: 'pillar',
    label: 'Redirecionamento',
    explanation: 'Para aplicar o Sei-chō-dō sem ódio, a mente precisa do Mushin, neutralizando a energia hostil.',
  },
  {
    from: 'gokui',
    to: 'cap-2',
    relationType: 'pillar',
    label: 'Essência Secreta',
    explanation: 'Bokuden revela que o maior segredo da esgrima é saber quando não lutar.',
  },

  // Eixo Taoísta (Cap. 3)
  {
    from: 'cap-3',
    to: 'yinyang',
    relationType: 'pillar',
    label: 'Diálogo na Ponte',
    explanation: 'Zhuangzi (Yin/intuição) e Huizi (Yang/lógica) personificam o equilíbrio cósmico do Yin Yang.',
  },
  {
    from: 'yinyang',
    to: 'ziran',
    relationType: 'intersection',
    label: 'Fluidez Natural',
    explanation: 'Ziran é a sensibilidade de se integrar aos peixes no rio sem a necessidade de dissecar tudo pela razão.',
  },
  {
    from: 'yinyang',
    to: 'wei',
    relationType: 'intersection',
    label: 'Excesso Racional',
    explanation: 'A cobrança obsessiva de Huizi por explicações lógicas espelha o esforço artificial humano (Wei).',
  },
  {
    from: 'ziran',
    to: 'wei',
    relationType: 'opposition',
    label: 'Oposição Direta',
    explanation: 'Ziran é fluir com a natureza espontânea; Wei é a coerção rígida de forçar o mundo aos nossos moldes.',
  },
];

const TRADITION_COLORS = {
  budo: {
    badge: 'bg-[#C82E36]/15 text-[#C82E36] border-[#C82E36]/30 dark:text-[#FFAAB0]',
    dot: 'bg-[#C82E36]',
    glow: 'rgba(200, 46, 54, 0.35)',
    label: 'Budō (Caminho Marcial)',
  },
  zen: {
    badge: 'bg-amber-500/15 text-amber-800 border-amber-500/30 dark:text-amber-300',
    dot: 'bg-amber-600',
    glow: 'rgba(217, 119, 6, 0.35)',
    label: 'Zen-Budismo',
  },
  dao: {
    badge: 'bg-teal-600/15 text-teal-800 border-teal-600/30 dark:text-teal-300',
    dot: 'bg-teal-600',
    glow: 'rgba(13, 148, 136, 0.35)',
    label: 'Taoísmo (China)',
  },
  chado: {
    badge: 'bg-stone-500/15 text-stone-800 border-stone-500/30 dark:text-stone-300',
    dot: 'bg-stone-600',
    glow: 'rgba(120, 113, 108, 0.35)',
    label: 'Chado (Caminho do Chá)',
  },
};

export function ConceptsConstellation() {
  const shouldReduceMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);

  const [selectedNode, setSelectedNode] = useState<ConstellationNode>(NODES[0]); // Budō
  const [activeFilter, setActiveFilter] = useState<'all' | 'budo' | 'zen' | 'dao'>('all');
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Armazena posições deslocadas (drag & drop estilo Obsidian)
  const [offsets, setOffsets] = useState<Record<string, { x: number; y: number }>>({});

  // Conjunto de nós conectados diretamente ao nó selecionado (estilo Obsidian)
  const connectedNodeIds = new Set<string>();
  connectedNodeIds.add(selectedNode.id);
  EDGES.forEach((e) => {
    if (e.from === selectedNode.id) connectedNodeIds.add(e.to);
    if (e.to === selectedNode.id) connectedNodeIds.add(e.from);
  });

  const connectedEdges = EDGES.filter(
    (e) => e.from === selectedNode.id || e.to === selectedNode.id
  );

  const filteredNodes = NODES.filter(
    (n) => activeFilter === 'all' || n.tradition === activeFilter
  );

  // Fecha tela cheia com a tecla ESC
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && isFullscreen) {
        setIsFullscreen(false);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFullscreen]);

  function handleResetPositions() {
    setOffsets({});
  }

  return (
    <section id="constelacao" className="border-t border-[#141416]/12 py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        {/* Cabeçalho da Seção */}
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <div className="mb-2 flex items-center gap-2">
              <Network className="h-4 w-4 text-[#C82E36]" />
              <span className="text-xs font-semibold uppercase tracking-widest text-[#C82E36]">
                Mapa Mental Interativo (Estilo Obsidian)
              </span>
            </div>
            <h2 className="font-serif-editorial text-3xl font-medium tracking-[-0.02em] text-[#000000] sm:text-4xl dark:text-[#FAF6EB]">
              Constelação de Conceitos
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#4A463F] dark:text-[#A8A092]">
              Explore a teia viva que interliga as obras orientais de Lótus. No centro, o <strong>Budō</strong> e o <strong>Zen</strong> orquestram o <strong>Mushin</strong>, <strong>Shoshin</strong> e <strong>Zanshin</strong> através dos Capítulos 1, 2 e 4. Na órbita oriental, o <strong>Ziran</strong> e o <strong>Wei</strong> se polarizam em Yin Yang. Você pode <strong>arrastar qualquer nó</strong>, filtrar tradições e abrir o modo <strong>Tela Cheia</strong>.
            </p>
          </div>

          {/* Filtros de Tradição */}
          <div className="flex flex-wrap gap-1.5 rounded-lg border border-[#141416]/15 bg-[#FAF6EB] p-1 text-xs dark:border-[#FAF6EB]/15 dark:bg-[#202025]">
            <button
              type="button"
              onClick={() => setActiveFilter('all')}
              className={`rounded px-2.5 py-1.5 font-medium transition-colors ${
                activeFilter === 'all'
                  ? 'bg-[#141416] text-[#FAF6EB] dark:bg-[#FAF6EB] dark:text-[#141416]'
                  : 'text-[#4A463F] hover:text-[#141416] dark:text-[#A8A092] dark:hover:text-[#FAF6EB]'
              }`}
            >
              Todas as Conexões
            </button>
            <button
              type="button"
              onClick={() => setActiveFilter('budo')}
              className={`rounded px-2.5 py-1.5 font-medium transition-colors ${
                activeFilter === 'budo'
                  ? 'bg-[#C82E36] text-[#FAF6EB]'
                  : 'text-[#4A463F] hover:text-[#141416] dark:text-[#A8A092] dark:hover:text-[#FAF6EB]'
              }`}
            >
              Budō (Marcial)
            </button>
            <button
              type="button"
              onClick={() => setActiveFilter('zen')}
              className={`rounded px-2.5 py-1.5 font-medium transition-colors ${
                activeFilter === 'zen'
                  ? 'bg-amber-600 text-[#FAF6EB]'
                  : 'text-[#4A463F] hover:text-[#141416] dark:text-[#A8A092] dark:hover:text-[#FAF6EB]'
              }`}
            >
              Zen
            </button>
            <button
              type="button"
              onClick={() => setActiveFilter('dao')}
              className={`rounded px-2.5 py-1.5 font-medium transition-colors ${
                activeFilter === 'dao'
                  ? 'bg-teal-700 text-[#FAF6EB]'
                  : 'text-[#4A463F] hover:text-[#141416] dark:text-[#A8A092] dark:hover:text-[#FAF6EB]'
              }`}
            >
              Taoísmo
            </button>
          </div>
        </div>

        {/* Bloco Principal do Diagrama + Painel Lateral */}
        <div
          className={`mt-10 transition-all ${
            isFullscreen
              ? 'fixed inset-0 z-50 flex flex-col bg-[#F4EEDE] p-4 sm:p-6 dark:bg-[#151518]'
              : 'grid gap-8 lg:grid-cols-12 lg:items-start'
          }`}
        >
          {/* Tela Gráfica (Constelação Estilo Obsidian Graph View) */}
          <div
            ref={containerRef}
            className={`relative w-full overflow-hidden rounded-2xl border border-[#141416]/15 bg-[#FAF6EB] p-4 shadow-inner dark:border-[#FAF6EB]/15 dark:bg-[#1A1A1E] ${
              isFullscreen
                ? 'flex-1 h-[calc(100vh-140px)]'
                : 'h-[520px] sm:h-[600px] lg:col-span-8'
            }`}
          >
            {/* Grid sutil de papel Washi & coordenadas de constelação */}
            <div
              className="absolute inset-0 opacity-[0.035] dark:opacity-[0.08]"
              style={{
                backgroundImage: `radial-gradient(#141416 1.5px, transparent 1.5px)`,
                backgroundSize: '28px 28px',
              }}
            />

            {/* Órbitas Radiais Concêntricas Suaves (Estilo Espiral/Harmonia) */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-20 dark:opacity-30">
              <div className="h-[220px] w-[220px] rounded-full border border-dashed border-[#141416]/30 dark:border-[#FAF6EB]/30" />
              <div className="absolute h-[420px] w-[420px] rounded-full border border-dashed border-[#141416]/20 dark:border-[#FAF6EB]/20" />
              <div className="absolute h-[620px] w-[620px] rounded-full border border-dashed border-[#141416]/10 dark:border-[#FAF6EB]/10" />
            </div>

            {/* Linhas SVG conectando os nós (Rede Dinâmica) */}
            <svg className="absolute inset-0 h-full w-full pointer-events-none">
              {EDGES.map((edge, i) => {
                const fromNode = NODES.find((n) => n.id === edge.from);
                const toNode = NODES.find((n) => n.id === edge.to);
                if (!fromNode || !toNode) return null;

                const isConnectedToSelected =
                  selectedNode.id === edge.from || selectedNode.id === edge.to;
                const isOpposition = edge.relationType === 'opposition';

                // Aplica offsets do drag se existirem
                const fromOffset = offsets[edge.from] || { x: 0, y: 0 };
                const toOffset = offsets[edge.to] || { x: 0, y: 0 };

                return (
                  <g key={i}>
                    <line
                      x1={`calc(${fromNode.baseX}% + ${fromOffset.x}px)`}
                      y1={`calc(${fromNode.baseY}% + ${fromOffset.y}px)`}
                      x2={`calc(${toNode.baseX}% + ${toOffset.x}px)`}
                      y2={`calc(${toNode.baseY}% + ${toOffset.y}px)`}
                      stroke={
                        isConnectedToSelected
                          ? isOpposition
                            ? '#D94149'
                            : '#C82E36'
                          : '#8A8275'
                      }
                      strokeWidth={isConnectedToSelected ? 2.5 : 1}
                      strokeOpacity={
                        isConnectedToSelected
                          ? 0.95
                          : connectedNodeIds.has(edge.from) || connectedNodeIds.has(edge.to)
                            ? 0.35
                            : 0.12
                      }
                      strokeDasharray={isOpposition ? '5 5' : undefined}
                      className="transition-all duration-300"
                    />
                  </g>
                );
              })}
            </svg>

            {/* Nós Interativos Arrastáveis (Draggable Nodes) */}
            {filteredNodes.map((node) => {
              const isSelected = selectedNode.id === node.id;
              const isDirectlyConnected = connectedNodeIds.has(node.id);
              const isChapter = node.type === 'chapter';
              const isDimmed = !isSelected && !isDirectlyConnected;

              return (
                <motion.div
                  key={node.id}
                  drag
                  dragConstraints={containerRef}
                  dragElastic={0.2}
                  onDragEnd={(_, info) => {
                    setOffsets((prev) => {
                      const cur = prev[node.id] || { x: 0, y: 0 };
                      return {
                        ...prev,
                        [node.id]: {
                          x: cur.x + info.offset.x,
                          y: cur.y + info.offset.y,
                        },
                      };
                    });
                  }}
                  style={{
                    left: `${node.baseX}%`,
                    top: `${node.baseY}%`,
                    transform: 'translate(-50%, -50%)',
                  }}
                  className={`absolute z-10 select-none ${
                    isDimmed ? 'opacity-35 hover:opacity-80' : 'opacity-100'
                  }`}
                  whileHover={shouldReduceMotion ? undefined : { scale: 1.06 }}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedNode(node)}
                    aria-label={`Selecionar conceito ${node.name}`}
                    className={`group relative flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium transition-all shadow-sm cursor-grab active:cursor-grabbing ${
                      isSelected
                        ? 'border-2 border-[#C82E36] bg-[#141416] text-[#FAF6EB] shadow-xl ring-4 ring-[#C82E36]/25 dark:bg-[#FAF6EB] dark:text-[#141416]'
                        : isChapter
                          ? 'border border-[#141416]/35 bg-[#F4EEDE] text-[#000000] hover:border-[#C82E36] dark:border-[#FAF6EB]/30 dark:bg-[#25252A] dark:text-[#FAF6EB]'
                          : isDirectlyConnected
                            ? 'border border-[#C82E36]/60 bg-[#FAF6EB] text-[#141416] ring-2 ring-[#C82E36]/15 dark:border-[#FFAAB0]/50 dark:bg-[#25252A] dark:text-[#FAF6EB]'
                            : 'border border-[#141416]/15 bg-[#FAF6EB]/90 text-[#4A463F] hover:border-[#141416]/40 dark:border-[#FAF6EB]/15 dark:bg-[#1E1E22] dark:text-[#A8A092]'
                    }`}
                  >
                    <span
                      className={`h-2.5 w-2.5 rounded-full shrink-0 ${
                        TRADITION_COLORS[node.tradition]?.dot || 'bg-[#C82E36]'
                      }`}
                    />
                    <span className="whitespace-nowrap font-sans font-medium text-[11px] sm:text-xs">
                      {node.shortName}
                    </span>
                    {isChapter && (
                      <span className="rounded bg-[#C82E36]/15 px-1 py-0.2 text-[9px] font-bold text-[#C82E36] dark:text-[#FFAAB0]">
                        OBRA
                      </span>
                    )}
                  </button>
                </motion.div>
              );
            })}

            {/* Toolbar Inferior: Dica de Arrastar + Botões Tela Cheia e Reset */}
            <div className="absolute bottom-3 inset-x-3 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
              {/* Dica Obsidian */}
              <div className="pointer-events-auto flex items-center gap-2 rounded-lg border border-[#141416]/15 bg-[#FAF6EB]/95 px-3 py-1.5 text-[11px] text-[#4A463F] backdrop-blur shadow-sm dark:border-[#FAF6EB]/15 dark:bg-[#1A1A1E]/95 dark:text-[#A8A092]">
                <Move className="h-3.5 w-3.5 text-[#C82E36]" />
                <span className="hidden sm:inline">
                  Clique para iluminar conexões · <strong>Arraste qualquer nó</strong> livremente
                </span>
                <span className="sm:hidden">Arraste os nós livremente</span>
              </div>

              {/* Botões de Ação */}
              <div className="pointer-events-auto flex items-center gap-1.5">
                {Object.keys(offsets).length > 0 && (
                  <button
                    type="button"
                    onClick={handleResetPositions}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#141416]/15 bg-[#FAF6EB]/95 px-3 py-1.5 text-xs font-medium text-[#4A463F] backdrop-blur transition-colors hover:border-[#C82E36] hover:text-[#C82E36] shadow-sm dark:border-[#FAF6EB]/15 dark:bg-[#1A1A1E]/95 dark:text-[#A8A092]"
                    title="Restaurar posições originais da espiral"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Resetar Órbita</span>
                  </button>
                )}

                {/* Botão Ver em Tela Cheia */}
                <button
                  type="button"
                  onClick={() => setIsFullscreen(!isFullscreen)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#C82E36]/30 bg-[#C82E36] px-3.5 py-1.5 text-xs font-medium text-[#FAF6EB] shadow-md transition-all hover:bg-[#A82229] hover:scale-102"
                  title={isFullscreen ? 'Sair da tela cheia (ESC)' : 'Expandir mapa em tela cheia'}
                >
                  {isFullscreen ? (
                    <>
                      <Minimize2 className="h-3.5 w-3.5" />
                      <span>Sair da Tela Cheia</span>
                    </>
                  ) : (
                    <>
                      <Maximize2 className="h-3.5 w-3.5" />
                      <span>Ver em Tela Cheia</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Painel Lateral: Detalhamento da Conexão e Link Direto ao Livro */}
          <div
            className={`rounded-2xl border border-[#141416]/15 bg-[#F4EEDE] p-6 shadow-sm dark:border-[#FAF6EB]/15 dark:bg-[#1E1E22] ${
              isFullscreen
                ? 'mt-3 overflow-y-auto max-h-[180px] sm:max-h-[220px]'
                : 'lg:col-span-4'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span
                  className={`inline-block rounded border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                    TRADITION_COLORS[selectedNode.tradition]?.badge
                  }`}
                >
                  {TRADITION_COLORS[selectedNode.tradition]?.label}
                </span>
                <h3 className="mt-2 font-serif-editorial text-2xl font-medium text-[#000000] dark:text-[#FAF6EB]">
                  {selectedNode.name}
                </h3>
              </div>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-[#4A463F] dark:text-[#C5BFB5]">
              {selectedNode.summary}
            </p>

            {/* Conexões Vivas Ativas */}
            <div className="mt-5 border-t border-[#141416]/10 pt-4 dark:border-[#FAF6EB]/10">
              <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#141416] dark:text-[#FAF6EB]">
                <Layers className="h-3.5 w-3.5 text-[#C82E36]" />
                <span>Nós Iluminados Conectados ({connectedEdges.length})</span>
              </h4>

              <div className="mt-3 space-y-2.5 max-h-[170px] overflow-y-auto pr-1 text-xs">
                {connectedEdges.map((edge, idx) => {
                  const otherNodeId = edge.from === selectedNode.id ? edge.to : edge.from;
                  const otherNode = NODES.find((n) => n.id === otherNodeId);
                  return (
                    <div
                      key={idx}
                      onClick={() => otherNode && setSelectedNode(otherNode)}
                      className="cursor-pointer rounded-lg border border-[#141416]/10 bg-[#FAF6EB] p-2.5 transition-colors hover:border-[#C82E36] hover:bg-[#C82E36]/5 dark:border-[#FAF6EB]/10 dark:bg-[#25252A]"
                    >
                      <div className="flex items-center justify-between font-medium text-[#141416] dark:text-[#FAF6EB]">
                        <span>{edge.label}</span>
                        <span className="text-[10px] text-[#C82E36] font-semibold">
                          → {otherNode?.shortName}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] leading-relaxed text-[#4A463F] dark:text-[#A8A092]">
                        {edge.explanation}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Botão de Ação: Acessar Trecho Exato no Capítulo */}
            {selectedNode.chapterSlug && (
              <div className="mt-5 border-t border-[#141416]/10 pt-4 dark:border-[#FAF6EB]/10">
                <Link
                  href={`/capitulos/${selectedNode.chapterSlug}#reflexao`}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#C82E36] px-4 py-2.5 text-xs font-medium text-[#FAF6EB] shadow-sm transition-all hover:bg-[#A82229] hover:shadow dark:bg-[#D94149] dark:hover:bg-[#C82E36]"
                >
                  <BookOpen className="h-4 w-4" />
                  <span>Ler explicação no {selectedNode.chapterTitle || 'Capítulo'}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
