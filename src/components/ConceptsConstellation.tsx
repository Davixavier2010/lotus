'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Sparkles, ArrowUpRight, Compass, Network, BookOpen, Layers } from 'lucide-react';

interface ConstellationNode {
  id: string;
  name: string;
  tradition: 'budo' | 'zen' | 'dao' | 'chado';
  type: 'concept' | 'chapter';
  chapterSlug?: string;
  chapterNumber?: number | number[];
  chapterTitle?: string;
  summary: string;
  x: number; // porcentagem 0-100 para coordenadas no plano
  y: number;
}

interface ConstellationEdge {
  from: string;
  to: string;
  relationType: 'pillar' | 'intersection' | 'opposition' | 'origin';
  label: string;
  explanation: string;
}

const NODES: ConstellationNode[] = [
  // Capítulos (Âncoras de narrativas)
  {
    id: 'cap-1',
    name: 'Capítulo 1: O Mestre de Chá e o Samurai',
    tradition: 'chado',
    type: 'chapter',
    chapterSlug: 'capitulo-1',
    chapterNumber: 1,
    chapterTitle: 'O Mestre de Chá e o Samurai',
    summary: 'A postura serena e a presença do preparo do chá transposta para o manejo da katana diante de um ronin.',
    x: 18,
    y: 35,
  },
  {
    id: 'cap-2',
    name: 'Capítulo 2: A Balsa de Tsukahara Bokuden',
    tradition: 'budo',
    type: 'chapter',
    chapterSlug: 'capitulo-2',
    chapterNumber: 2,
    chapterTitle: 'A Balsa de Tsukahara Bokuden',
    summary: 'A arte da vitória sem espadas (Mutekatsu-ryu). Dissolver a provocação e o conflito antes mesmo que ele comece.',
    x: 48,
    y: 20,
  },
  {
    id: 'cap-3',
    name: 'Capítulo 3: A Alegria dos Peixes, Yin Yang',
    tradition: 'dao',
    type: 'chapter',
    chapterSlug: 'capitulo-3',
    chapterNumber: 3,
    chapterTitle: 'A Alegria dos Peixes, Yin Yang',
    summary: 'O diálogo entre Zhuangzi e Huizi sobre a ponte do rio Hao: a razão analítica versus a intuição sensível.',
    x: 82,
    y: 50,
  },
  {
    id: 'cap-4',
    name: 'Capítulo 4: A Flecha e o Silêncio',
    tradition: 'budo',
    type: 'chapter',
    chapterSlug: 'capitulo-4',
    chapterNumber: 4,
    chapterTitle: 'A Flecha e o Silêncio',
    summary: 'O tiro com arco no breu absoluto (Kyudo). Abandonar a vaidade técnica e atuar em estado de pureza e intenção.',
    x: 32,
    y: 78,
  },

  // Conceitos do Budō e Zen
  {
    id: 'budo',
    name: 'Budō (武道)',
    tradition: 'budo',
    type: 'concept',
    chapterSlug: 'capitulo-2',
    chapterNumber: 2,
    summary: 'O Caminho das Artes Marciais. A evolução da técnica de guerra em um caminho espiritual de lapidação do caráter e supressão do ego.',
    x: 38,
    y: 42,
  },
  {
    id: 'zen',
    name: 'Zen (禅)',
    tradition: 'zen',
    type: 'concept',
    chapterSlug: 'capitulo-1',
    chapterNumber: [1, 2, 4],
    summary: 'Experiência direta do momento presente e superação da dualidade ("ganhar vs. perder", "vida vs. morte"). Conecta o Chado ao Budō.',
    x: 34,
    y: 24,
  },
  {
    id: 'mushin',
    name: 'Mushin (無心)',
    tradition: 'zen',
    type: 'concept',
    chapterSlug: 'capitulo-2',
    chapterNumber: 2,
    summary: 'Mente sem mente. Clareza pura livre de medo, raiva ou vaidade. A mente flui como água reflexiva (Mizu no Kokoro) sem apego.',
    x: 52,
    y: 40,
  },
  {
    id: 'zanshin',
    name: 'Zanshin (残心)',
    tradition: 'budo',
    type: 'concept',
    chapterSlug: 'capitulo-1',
    chapterNumber: [1, 4],
    summary: 'A mente que permanece. Sustentação de alerta relaxado, presença e integridade antes, durante e após qualquer ação.',
    x: 22,
    y: 58,
  },
  {
    id: 'shoshin',
    name: 'Shoshin (初心)',
    tradition: 'zen',
    type: 'concept',
    chapterSlug: 'capitulo-4',
    chapterNumber: 4,
    summary: 'A mente de principiante. Abordar cada desafio com humildade e frescor de aprendiz, esvaziando os anos de apego ao ego.',
    x: 46,
    y: 82,
  },
  {
    id: 'gokui',
    name: 'Gokui (極意)',
    tradition: 'budo',
    type: 'concept',
    chapterSlug: 'capitulo-2',
    chapterNumber: 2,
    summary: 'A Essência Secreta da maestria: a verdadeira vitória é não precisar sacar a espada.',
    x: 64,
    y: 26,
  },
  {
    id: 'seichodo',
    name: 'Sei-chō-dō',
    tradition: 'budo',
    type: 'concept',
    chapterSlug: 'capitulo-2',
    chapterNumber: 2,
    summary: 'Harmonia no movimento: redirecionar a força hostil do adversário sem colidir contra ela frontalmente.',
    x: 62,
    y: 46,
  },

  // Tradição Taoísta (China Antiga)
  {
    id: 'yinyang',
    name: 'Yin Yang (陰陽)',
    tradition: 'dao',
    type: 'concept',
    chapterSlug: 'capitulo-3',
    chapterNumber: 3,
    summary: 'Dualidade e interdependência de forças complementares: a mente analítica (Yang) e a sensibilidade intuitiva (Yin).',
    x: 76,
    y: 34,
  },
  {
    id: 'ziran',
    name: 'Ziran (自然)',
    tradition: 'dao',
    type: 'concept',
    chapterSlug: 'capitulo-3',
    chapterNumber: 3,
    summary: 'Espontaneidade e curso natural. Fluir sem impor réguas artificiais ou acelerar o tempo das coisas.',
    x: 88,
    y: 38,
  },
  {
    id: 'wei',
    name: 'Wei (為)',
    tradition: 'dao',
    type: 'concept',
    chapterSlug: 'capitulo-3',
    chapterNumber: 3,
    summary: 'Ação forçada, artificial e rígida. O esforço humano obstinado em controlar e microgerenciar o fluxo da vida.',
    x: 86,
    y: 68,
  },
];

const EDGES: ConstellationEdge[] = [
  // Intersecção Central: Budō e Zen unindo Cap. 1, 2 e 4
  {
    from: 'zen',
    to: 'cap-1',
    relationType: 'intersection',
    label: 'Mente Presente',
    explanation: 'O mestre de chá aplica a mente Zen despojada de medo para erguer a katana como se servisse chá.',
  },
  {
    from: 'zen',
    to: 'cap-2',
    relationType: 'intersection',
    label: 'Desapego da Dualidade',
    explanation: 'No Cap. 2, Bokuden transcende a ilusão de "ganhar ou perder", ensinamento clássico do Zen.',
  },
  {
    from: 'budo',
    to: 'cap-2',
    relationType: 'pillar',
    label: 'Origem Marcial',
    explanation: 'O Budō transforma a esgrima em filosofia prática de preservação da paz e inteligência intrapessoal.',
  },
  {
    from: 'budo',
    to: 'mushin',
    relationType: 'pillar',
    label: 'Estado de Ação',
    explanation: 'No Budō, o Mushin (mente livre de pensamentos e ego) é o motor da reação fluida e imediata.',
  },
  {
    from: 'budo',
    to: 'zanshin',
    relationType: 'pillar',
    label: 'Vigilância Contínua',
    explanation: 'No Budō, o golpe só se completa quando o guerreiro mantém a mente desperta (Zanshin) após o impacto.',
  },
  {
    from: 'budo',
    to: 'cap-4',
    relationType: 'intersection',
    label: 'Kyudo (Caminho do Arco)',
    explanation: 'No Cap. 4, o arqueiro Kenji treina o Kyudo, vertente sagrada do Budō onde o alvo é o próprio ego.',
  },
  {
    from: 'zanshin',
    to: 'cap-1',
    relationType: 'intersection',
    label: 'Cap. 1',
    explanation: 'No Cap. 1, Zanshin é o estado de alerta relaxado e sereno que impressiona o ronin.',
  },
  {
    from: 'zanshin',
    to: 'cap-4',
    relationType: 'intersection',
    label: 'Cap. 4',
    explanation: 'No Cap. 4, Zanshin é manter a postura e mente inteiras no disparo mesmo após a flecha sumir na escuridão.',
  },
  {
    from: 'shoshin',
    to: 'cap-4',
    relationType: 'pillar',
    label: 'Humildade Inicial',
    explanation: 'Kenji só acerta no escuro quando esquece os sete anos de vaidade e volta a ser o principiante (Shoshin).',
  },
  {
    from: 'shoshin',
    to: 'zen',
    relationType: 'origin',
    label: 'Raiz Zen',
    explanation: 'Shoshin é a mente aberta pregada pelo mestre Shunryu Suzuki: "Na mente de principiante há muitas possibilidades, na do perito poucas".',
  },
  {
    from: 'mushin',
    to: 'gokui',
    relationType: 'intersection',
    label: 'Estratégia Sem Espada',
    explanation: 'A mente vazia (Mushin) permite a Bokuden aplicar o Gokui: dissolver o perigo no lago sem sacar a espada.',
  },
  {
    from: 'mushin',
    to: 'seichodo',
    relationType: 'pillar',
    label: 'Não-Colisão',
    explanation: 'Para redirecionar a fúria do oponente (Sei-chō-dō), é imperativo que a mente não seja contaminada pela raiva (Mushin).',
  },

  // Eixo Taoísta: Cap. 3 e a oposição Ziran vs. Wei
  {
    from: 'cap-3',
    to: 'yinyang',
    relationType: 'pillar',
    label: 'Harmonia dos Opostos',
    explanation: 'Zhuangzi e Huizi representam a complementaridade do Yin (intuição) e Yang (lógica rigorosa).',
  },
  {
    from: 'yinyang',
    to: 'ziran',
    relationType: 'intersection',
    label: 'Fluxo Yin',
    explanation: 'O Ziran conecta-se ao Yin: contemplar os peixes e sentir a vida sem precisar dissecá-la conceitualmente.',
  },
  {
    from: 'yinyang',
    to: 'wei',
    relationType: 'opposition',
    label: 'Tensão Yang Rígida',
    explanation: 'A mente de Huizi exige provas silogísticas rígidas, aproximando-se do excesso de controle (Wei).',
  },
  {
    from: 'ziran',
    to: 'wei',
    relationType: 'opposition',
    label: 'Oposição Fundamental',
    explanation: 'Ziran é o curso natural espontâneo; Wei é o artifício humano obstinado em coagir a realidade à sua vontade.',
  },
];

const TRADITION_COLORS = {
  budo: {
    badge: 'bg-[#C82E36]/15 text-[#C82E36] border-[#C82E36]/30 dark:text-[#FFAAB0]',
    dot: 'bg-[#C82E36]',
    border: 'border-[#C82E36]',
    label: 'Budō (Caminho Marcial)',
  },
  zen: {
    badge: 'bg-amber-500/15 text-amber-800 border-amber-500/30 dark:text-amber-300',
    dot: 'bg-amber-600',
    border: 'border-amber-600',
    label: 'Zen-Budismo',
  },
  dao: {
    badge: 'bg-teal-600/15 text-teal-800 border-teal-600/30 dark:text-teal-300',
    dot: 'bg-teal-600',
    border: 'border-teal-600',
    label: 'Taoísmo (China)',
  },
  chado: {
    badge: 'bg-stone-500/15 text-stone-800 border-stone-500/30 dark:text-stone-300',
    dot: 'bg-stone-600',
    border: 'border-stone-600',
    label: 'Chado (Caminho do Chá)',
  },
};

export function ConceptsConstellation() {
  const shouldReduceMotion = useReducedMotion();
  const [selectedNode, setSelectedNode] = useState<ConstellationNode>(NODES[4]); // Inicializa no Budō
  const [activeFilter, setActiveFilter] = useState<'all' | 'budo' | 'zen' | 'dao'>('all');

  const filteredNodes = NODES.filter(
    (n) => activeFilter === 'all' || n.tradition === activeFilter
  );

  // Arestas conectadas ao nó selecionado
  const connectedEdges = EDGES.filter(
    (e) => e.from === selectedNode.id || e.to === selectedNode.id
  );

  return (
    <section id="constelacao" className="border-t border-[#141416]/12 py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        {/* Cabeçalho da Seção */}
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <div className="mb-2 flex items-center gap-2">
              <Network className="h-4 w-4 text-[#C82E36]" />
              <span className="text-xs font-semibold uppercase tracking-widest text-[#C82E36]">
                Mapa de Conexões Vivas
              </span>
            </div>
            <h2 className="font-serif-editorial text-3xl font-medium tracking-[-0.02em] text-[#000000] sm:text-4xl dark:text-[#FAF6EB]">
              Constelação de Conceitos
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#4A463F] dark:text-[#A8A092]">
              Veja como os conceitos filosóficos do livro não existem isolados: o <strong>Budō</strong> une o <strong>Zanshin</strong> e o <strong>Mushin</strong> do Capítulo 1 ao 2 e 4, enquanto o <strong>Ziran</strong> e o <strong>Wei</strong> se polarizam no Capítulo 3. Clique em qualquer nó para abrir o trecho exato no livro.
            </p>
          </div>

          {/* Filtros por Tradição Filosófica */}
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

        {/* Diagrama Interativo e Painel de Detalhes */}
        <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:items-start">
          {/* Plano Gráfico Interativo com Nós e Linhas SVG */}
          <div className="relative h-[480px] w-full overflow-hidden rounded-2xl border border-[#141416]/15 bg-[#FAF6EB] p-4 shadow-inner sm:h-[540px] lg:col-span-8 dark:border-[#FAF6EB]/15 dark:bg-[#1A1A1E]">
            {/* Grid sutil de coordenadas e papel Washi */}
            <div
              className="absolute inset-0 opacity-[0.03] dark:opacity-[0.07]"
              style={{
                backgroundImage: `radial-gradient(#141416 1px, transparent 1px)`,
                backgroundSize: '24px 24px',
              }}
            />

            {/* Linhas de Conexão SVG */}
            <svg className="absolute inset-0 h-full w-full pointer-events-none">
              <defs>
                <linearGradient id="edgeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#C82E36" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#8A8275" stopOpacity="0.2" />
                </linearGradient>
              </defs>
              {EDGES.map((edge, i) => {
                const fromNode = NODES.find((n) => n.id === edge.from);
                const toNode = NODES.find((n) => n.id === edge.to);
                if (!fromNode || !toNode) return null;

                const isConnectedToSelected =
                  selectedNode.id === edge.from || selectedNode.id === edge.to;
                const isOpposition = edge.relationType === 'opposition';

                return (
                  <g key={i}>
                    <line
                      x1={`${fromNode.x}%`}
                      y1={`${fromNode.y}%`}
                      x2={`${toNode.x}%`}
                      y2={`${toNode.y}%`}
                      stroke={
                        isConnectedToSelected
                          ? isOpposition
                            ? '#D94149'
                            : '#C82E36'
                          : '#8A8275'
                      }
                      strokeWidth={isConnectedToSelected ? 2.5 : 1}
                      strokeOpacity={isConnectedToSelected ? 0.9 : 0.22}
                      strokeDasharray={isOpposition ? '4 4' : undefined}
                    />
                  </g>
                );
              })}
            </svg>

            {/* Nós Interativos */}
            {filteredNodes.map((node) => {
              const isSelected = selectedNode.id === node.id;
              const isChapter = node.type === 'chapter';
              const isConnected = EDGES.some(
                (e) =>
                  (e.from === selectedNode.id && e.to === node.id) ||
                  (e.to === selectedNode.id && e.from === node.id)
              );

              return (
                <motion.div
                  key={node.id}
                  style={{
                    left: `${node.x}%`,
                    top: `${node.y}%`,
                    transform: 'translate(-50%, -50%)',
                  }}
                  className="absolute z-10"
                  whileHover={shouldReduceMotion ? undefined : { scale: 1.08 }}
                  whileTap={shouldReduceMotion ? undefined : { scale: 0.96 }}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedNode(node)}
                    className={`group relative flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-all shadow-sm ${
                      isSelected
                        ? 'border-2 border-[#C82E36] bg-[#141416] text-[#FAF6EB] shadow-lg ring-4 ring-[#C82E36]/20'
                        : isChapter
                          ? 'border border-[#141416]/30 bg-[#F4EEDE] text-[#000000] hover:border-[#C82E36] dark:border-[#FAF6EB]/30 dark:bg-[#25252A] dark:text-[#FAF6EB]'
                          : isConnected
                            ? 'border border-[#C82E36]/50 bg-[#FAF6EB] text-[#141416] dark:border-[#FFAAB0]/40 dark:bg-[#25252A] dark:text-[#FAF6EB]'
                            : 'border border-[#141416]/15 bg-[#FAF6EB]/80 text-[#4A463F] hover:border-[#141416]/40 dark:border-[#FAF6EB]/15 dark:bg-[#1E1E22] dark:text-[#A8A092]'
                    }`}
                  >
                    <span
                      className={`h-2 w-2 rounded-full ${
                        TRADITION_COLORS[node.tradition]?.dot || 'bg-[#C82E36]'
                      }`}
                    />
                    <span className="whitespace-nowrap font-sans font-medium">
                      {node.name}
                    </span>
                  </button>
                </motion.div>
              );
            })}

            {/* Legenda do Diagrama */}
            <div className="absolute bottom-3 left-3 flex flex-wrap items-center gap-3 rounded-lg border border-[#141416]/10 bg-[#F4EEDE]/90 px-3 py-1.5 text-[10px] text-[#4A463F] backdrop-blur dark:border-[#FAF6EB]/10 dark:bg-[#1A1A1E]/90 dark:text-[#A8A092]">
              <span className="flex items-center gap-1">
                <span className="h-1.5 w-4 bg-[#C82E36] rounded" /> Conexão viva
              </span>
              <span className="flex items-center gap-1">
                <span className="h-1.5 w-4 border-b border-dashed border-[#D94149]" /> Oposição (Ziran vs Wei)
              </span>
              <span className="flex items-center gap-1 font-semibold text-[#141416] dark:text-[#FAF6EB]">
                ● Clique para explorar
              </span>
            </div>
          </div>

          {/* Painel Lateral: Detalhamento da Conexão e Link Direto ao Livro */}
          <div className="rounded-2xl border border-[#141416]/15 bg-[#F4EEDE] p-6 shadow-sm lg:col-span-4 dark:border-[#FAF6EB]/15 dark:bg-[#1E1E22]">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span
                  className={`inline-block rounded border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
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
            <div className="mt-6 border-t border-[#141416]/10 pt-4 dark:border-[#FAF6EB]/10">
              <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#141416] dark:text-[#FAF6EB]">
                <Layers className="h-3.5 w-3.5 text-[#C82E36]" />
                <span>Conexões no Livro ({connectedEdges.length})</span>
              </h4>

              <div className="mt-3 space-y-2.5 max-h-[190px] overflow-y-auto pr-1 text-xs">
                {connectedEdges.map((edge, idx) => {
                  const otherNodeId = edge.from === selectedNode.id ? edge.to : edge.from;
                  const otherNode = NODES.find((n) => n.id === otherNodeId);
                  return (
                    <div
                      key={idx}
                      className="rounded-lg border border-[#141416]/10 bg-[#FAF6EB] p-2.5 transition-colors hover:border-[#C82E36]/40 dark:border-[#FAF6EB]/10 dark:bg-[#25252A]"
                    >
                      <div className="flex items-center justify-between font-medium text-[#141416] dark:text-[#FAF6EB]">
                        <span>{edge.label}</span>
                        <span className="text-[10px] text-[#C82E36] font-semibold">
                          ↔ {otherNode?.name}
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
              <div className="mt-6 border-t border-[#141416]/10 pt-4 dark:border-[#FAF6EB]/10">
                <Link
                  href={`/capitulos/${selectedNode.chapterSlug}#reflexao`}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#C82E36] px-4 py-3 text-xs font-medium text-[#FAF6EB] shadow-sm transition-all hover:bg-[#A82229] hover:shadow dark:bg-[#D94149] dark:hover:bg-[#C82E36]"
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
