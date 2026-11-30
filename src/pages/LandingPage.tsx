import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Droplets,
  Sparkles,
  ArrowRight,
  Compass,
  Palette,
  Database,
  Cpu,
  MessageCircle,
  Calendar,
  FileText,
  ExternalLink,
  Award,
  HeartHandshake,
  Play,
  Send,
  Bot,
  User,
  ChevronDown,
  ChevronUp,
  Layers,
  ShieldCheck,
  QrCode,
  BookOpen,
  Trash2,
  BarChart3,
  MapPin,
  Globe,
} from 'lucide-react';
import { initGA4, trackPageView, trackEvent } from '@/lib/analytics';

export interface LandingPageProps {
  /**
   * 'porta-entrada' => encontrodagua.com (Camada 1 leve, acolhedora e otimizada para Google Meu Negócio)
   * 'hub-completo'  => hub.encontrodagua.com (Camada 2 já aberta com o que oferecemos no Hub: Módulos A/B/C/D, Preços, Hub OS & Cases STAR)
   */
  initialMode?: 'porta-entrada' | 'hub-completo';
}

/**
 * 🌿 CONFIGURAÇÃO CENTRAL DE ATIVOS MULTIMODAIS, DOMÍNIOS & LINKS OFICIAIS (Fácil edição em 1 linha!)
 */
const HUB_CONFIG = {
  brandName: "Encontro d'água - hub digital",
  pitchPhrase: 'Reflorestando o digital tornando a tecnologia acessível e sustentável.',
  founderName: 'Lídi Moura',
  founderRole: 'Fundadora · Laboratório Digital AI-Native & Ecossistema Vivo',
  domains: {
    portaDeEntradaGMB: 'https://encontrodagua.com',
    hubCompletoSolucoes: 'https://hub.encontrodagua.com',
  },
  links: {
    formGuiaNorteador:
      'https://docs.google.com/forms/d/e/1FAIpQLSdLue8fX9oO1hXyaugFAaYLT9HNWL2ABvrIpaVydlaJWAW72Q/viewform',
    agendaGoogleMeet: 'https://calendar.app.google/xU6noRc9TU2J7TEL8',
    whatsappBusiness:
      'https://wa.me/5541992557600?text=Ol%C3%A1%2C%20L%C3%ADdi!%20Vim%20pelo%20Encontro%20d%27%C3%A1gua%20-%20hub%20digital%20e%20quero%20conversar!',
    cartaoLinkDagua: 'https://link.encontrodagua.com/encontrodagua',
    plataformaLinkDagua: 'https://link.encontrodagua.com',
    amazoGuiaStreamlit: 'https://amazo-guia.streamlit.app',
    amazoGuiaGithub: 'https://github.com/encontro-dagua-hub',
    linkedinFounder: 'https://www.linkedin.com/in/lidimoura/',
    githubOrg: 'https://github.com/encontro-dagua-hub',
    planilhaMestraId: '1LgGFuL20vC7dKMEivZQ3A8L0s760wvWnF4ParO7W0j0',
    appsScriptWebhookUrl: import.meta.env.VITE_APPS_SCRIPT_WEBHOOK_URL || '',
  },
  media: {
    founderPhoto: '/profile.png',
    amazoAvatar: '/avatar-amazo.jpeg',
    logoTransp: '/logos/logo-transp.png',
    hackathonG9Certificate: '/logos/Resultado-final-hackathon-G9.png',
    linkDaguaDemoVideo: '/assets/videos/link-dagua-demo.mp4',
    showcaseDemoVideo: '/showcase/showcase-demo.mp4',
  },
};

interface ChatMessage {
  id: string;
  sender: 'amazo' | 'user';
  text: string;
  timestamp: string;
  topic?: string;
  ctaLink?: { label: string; url: string };
}

const STORAGE_KEY_CHAT = 'amazo_lp_chat_memory_v1';
const STORAGE_KEY_VISITOR = 'amazo_lp_visitor_info_v1';

const AMAZO_KNOWLEDGE_BASE: Array<{
  id: string;
  questionLabel: string;
  keywords: string[];
  topic: string;
  reply: string;
  ctaLink?: { label: string; url: string };
}> = [
  {
    id: 'o-que-fazemos',
    questionLabel: '💧 O que o Encontro d’água faz na prática?',
    keywords: ['o que faz', 'fazem', 'serviço', 'solução', 'prática', 'como funciona', 'ajuda'],
    topic: 'O que fazemos',
    reply:
      "Nós integramos conhecimentos humanos e técnicos para transformar problemas ou demandas do dia a dia em soluções práticas, simples e acessíveis! Na prática, ajudamos você em 4 frentes:\n\n1️⃣ Identidade Visual & Presença Digital (`brand d'água`, Cartão Digital Link d'Água com QR Code dinâmico e Landing Pages);\n2️⃣ Organização de Processos & Automação Custo Zero (ClickUp, Google Workspace e Orquestrador inteligente);\n3️⃣ Dados Simples & Gestão (Planilhas modeladas, WebApps operacionais em Streamlit e Dashboards em Power BI);\n4️⃣ Inteligência Artificial com Fonte de Verdade RAG (assistentes como eu, que respondem sem inventar informações!).",
    ctaLink: {
      label: 'Preencher Guia Norteador 360º (Grátis)',
      url: HUB_CONFIG.links.formGuiaNorteador,
    },
  },
  {
    id: 'para-quem-e-diferencial',
    questionLabel: '🎯 Para quem fazemos e qual o nosso diferencial?',
    keywords: ['para quem', 'público', 'diferencial', 'cliente zero', 'por que', 'escolher'],
    topic: 'Para quem & Diferencial',
    reply:
      "Fazemos para pequenos negócios locais, profissionais autônomos, comunidades, ONGs e projetos socioambientais que buscam organização e praticidade sem sistemas frios ou caros.\n\n✨ Nosso grande diferencial: nós somos o nosso próprio Cliente Zero! Tudo o que oferecemos é construído e validado primeiro aqui no nosso laboratório digital pela nossa fundadora Lídi Moura — unindo escuta humana (Psicologia UFAM + 10 anos em Customer Success) com engenharia premiada (1º Lugar no Hackathon Internacional ONE G9, 2º Lugar no ONE G10 e Dupla Certificação Oracle Cloud OCI).",
    ctaLink: {
      label: 'Agendar conversa com a Lídi no Google Meet',
      url: HUB_CONFIG.links.agendaGoogleMeet,
    },
  },
  {
    id: 'link-dagua-e-brand',
    questionLabel: '🎨 Como funcionam o Cartão Link d’Água e o brand d’água?',
    keywords: ['link', 'cartão', 'qr code', 'brand', 'cor', 'paleta', 'identidade', 'logo', 'canva', 'figurinha'],
    topic: "Link d'Água & brand d'água",
    reply:
      "O **Link d'Água** (`link.encontrodagua.com`) é a nossa vitrine digital interativa com QR Code dinâmico: em vez de um cartão de papel que se perde, você tem uma página viva com seus links, portfólio e WhatsApp (a partir de R$ 80 na versão essencial ou R$ 197 completa).\n\nJá o **`brand d'água`** (R$ 390) organiza toda a alma visual da sua marca: entregamos o seu Card Visual de Paleta de Cores com códigos Hexadecimais, o seu BrandKit como Prompt Mestre (para você gerar artes alinhadas no Canva, Google Pics ou ChatGPT) e um Pack de 5 Figurinhas personalizadas para o seu WhatsApp!",
    ctaLink: {
      label: "Ver Cartão Oficial no Link d'Água",
      url: HUB_CONFIG.links.cartaoLinkDagua,
    },
  },
  {
    id: 'amazo-rag-e-hub-os',
    questionLabel: '🧠 O que são a Fonte de Verdade RAG (Amazô) e o Hub OS?',
    keywords: ['rag', 'fonte de verdade', 'amazo', 'amazô', 'hub os', 'orquestrador', 'planilha', 'automação', 'ia'],
    topic: 'Fonte de Verdade RAG & Hub OS',
    reply:
      "A **Fonte de Verdade RAG** (que nasceu no projeto Amazô.guia do Challenge ONE G10) é a organização estruturada de todas as regras, preços, história e documentos do seu negócio para que qualquer IA ou equipe consulte apenas fatos reais, sem alucinar!\n\nE o **Hub OS** é o coração vivo do nosso laboratório: quando você preenche nosso Guia Norteador, nosso Orquestrador cria em menos de 15 segundos a sua pasta padronizada no Google Drive (`04_Clientes`), atualiza a Planilha Mestra Viva no Google Sheets, pinta o seu Card Visual de Cores no Google Slides e já organiza o seu projeto no ClickUp!",
    ctaLink: {
      label: 'Conhecer o Guia Norteador do Hub OS',
      url: HUB_CONFIG.links.formGuiaNorteador,
    },
  },
  {
    id: 'precos-e-impacto-social',
    questionLabel: '💰 Quais são os valores e a Bolsa de Impacto Social?',
    keywords: ['preço', 'valor', 'custo', 'quanto custa', 'investimento', 'bolsa', 'desconto', 'ong', 'social', 'ods'],
    topic: 'Valores & Impacto Social',
    reply:
      "Trabalhamos com preços super transparentes e acessíveis, além de 3 modalidades (Ensinar, Juntos ou Full Service):\n• Sessão de Diagnóstico Express + Mapa de Ação: R$ 180\n• Cartão Digital Link d'Água + QR Code: R$ 80 (simples) a R$ 197 (completo)\n• Kit Identidade `brand d'água` + BrandKit-Prompt: R$ 390\n• Automação de Rotina (ClickUp / Apps Script / Kommo): a partir de R$ 680\n• WebApp Operacional em Streamlit + Planilha Modelada: a partir de R$ 890\n• Assistente de IA RAG 24/7: a partir de R$ 80/mês + setup\n\n🌱 **Política Afirmativa:** Comunidades da Amazônia, ribeirinhos, indígenas, quilombolas, pessoas pretas, mães/pais solo, neurodivergentes, PcD, LGBTQIAPN+ e ONGs contam com avaliação de bolsa social (até 60% de desconto decidido diretamente pela fundadora Lídi Moura).",
    ctaLink: {
      label: 'Falar no WhatsApp sobre meu projeto',
      url: HUB_CONFIG.links.whatsappBusiness,
    },
  },
];

export const LandingPage: React.FC<LandingPageProps> = ({ initialMode }) => {
  const location = useLocation();
  const hostname = typeof window !== 'undefined' ? window.location.hostname : '';

  // Detecta automaticamente se o visitante entrou por hub.encontrodagua.com (ou rota /hub)
  // vs encontrodagua.com (Porta de Entrada leve para Google Meu Negócio)
  const isHubSubdomain =
    initialMode === 'hub-completo' ||
    hostname === 'hub.encontrodagua.com' ||
    hostname.startsWith('hub.') ||
    location.pathname === '/hub';

  const [isLayer2Unlocked, setIsLayer2Unlocked] = useState<boolean>(isHubSubdomain);
  const [activeVideoModal, setActiveVideoModal] = useState<string | null>(null);
  const layer2Ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isHubSubdomain) {
      setIsLayer2Unlocked(true);
    }
  }, [isHubSubdomain]);

  // Estado do Chat Conversacional da Amazô com Memória Salva
  const [visitorInfo, setVisitorInfo] = useState<{ name: string; contact: string }>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_VISITOR);
      return saved ? JSON.parse(saved) : { name: '', contact: '' };
    } catch {
      return { name: '', contact: '' };
    }
  });
  const [showVisitorForm, setShowVisitorForm] = useState<boolean>(false);
  const [chatInput, setChatInput] = useState<string>('');
  const [syncStatus, setSyncStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_CHAT);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // fallback
    }
    return [
      {
        id: 'welcome-1',
        sender: 'amazo',
        text: "Olá! Eu sou a **Amazô**, a inteligência artificial guia do **Encontro d'água - hub digital**. 🌿💧\n\nMinha memória fica salva aqui no seu navegador (e também pode ser registrada na nossa Planilha Mestra para a Lídi acompanhar você). Clique em uma das perguntas abaixo ou digite sua dúvida sobre **o que fazemos, para quem fazemos, por que fazemos e nosso diferencial**!",
        timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
        topic: 'Boas-vindas',
      },
    ];
  });

  const chatContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    initGA4();
    trackPageView(
      isHubSubdomain ? '/hub-solucoes' : '/porta-entrada-gmb',
      isHubSubdomain
        ? "Encontro d'água - hub digital | hub.encontrodagua.com (Soluções, Hub OS & Cases STAR)"
        : "Encontro d'água - hub digital | encontrodagua.com (Porta de Entrada Oficial)"
    );
  }, [isHubSubdomain]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_CHAT, JSON.stringify(messages));
    } catch {
      // ignore
    }
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_VISITOR, JSON.stringify(visitorInfo));
    } catch {
      // ignore
    }
  }, [visitorInfo]);

  const persistMemoryToGoogleSheets = async (
    userMsg: string,
    amazoReply: string,
    topic: string
  ) => {
    trackEvent({
      action: 'amazo_chat_interaction',
      category: 'amazo_ai_lp',
      label: `${hostname || 'local'}:${topic}`,
    });

    let sessionId = localStorage.getItem('amazo_lp_session_id');
    if (!sessionId) {
      sessionId = 'sess_' + Math.random().toString(36).substring(2, 10) + '_' + Date.now();
      localStorage.setItem('amazo_lp_session_id', sessionId);
    }

    setSyncStatus('saving');

    if (HUB_CONFIG.links.appsScriptWebhookUrl) {
      try {
        await fetch(HUB_CONFIG.links.appsScriptWebhookUrl, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({
            sessionId,
            visitorName: visitorInfo.name || 'Visitante LP',
            visitorContact: visitorInfo.contact || 'Não informado',
            userMessage: userMsg,
            amazoReply,
            topic,
            layer: isHubSubdomain
              ? 'hub.encontrodagua.com (Vitrine Hub & Soluções)'
              : isLayer2Unlocked
                ? 'encontrodagua.com -> Destravou Camada 2 (Lead Qualificado)'
                : 'encontrodagua.com (Porta de Entrada / Google Meu Negócio)',
          }),
        });
      } catch {
        // fallback localStorage
      }
    }

    setTimeout(() => setSyncStatus('saved'), 400);
  };

  const handleAskAmazo = (questionText: string, predefinedId?: string) => {
    const trimmed = questionText.trim();
    if (!trimmed) return;

    const now = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    const userMessage: ChatMessage = {
      id: 'usr_' + Date.now(),
      sender: 'user',
      text: trimmed,
      timestamp: now,
    };

    const lower = trimmed.toLowerCase();
    const matched = predefinedId
      ? AMAZO_KNOWLEDGE_BASE.find((item) => item.id === predefinedId)
      : AMAZO_KNOWLEDGE_BASE.find((item) =>
          item.keywords.some((kw) => lower.includes(kw.toLowerCase()))
        );

    let replyText = '';
    let topic = 'Dúvida Personalizada';
    let ctaLink: { label: string; url: string } | undefined = {
      label: 'Iniciar Guia Norteador 360º',
      url: HUB_CONFIG.links.formGuiaNorteador,
    };

    if (matched) {
      replyText = matched.reply;
      topic = matched.topic;
      ctaLink = matched.ctaLink;
    } else {
      replyText =
        `Que ótima pergunta sobre **"${trimmed}"**! 🌿\n\n` +
        `Aqui no **Encontro d'água - hub digital**, nós desenhamos cada solução sob medida a partir da nossa Fonte de Verdade RAG e do **Hub OS**: desde Cartões Digitais no **Link d'Água** e identidade **brand d'água** até automações no **ClickUp / Google Workspace**, WebApps em **Streamlit** e agentes de **IA**.\n\n` +
        `Você pode deixar seu nome e WhatsApp aqui no botão **"Identificar meu contato"** do chat ou preencher nosso **Guia Norteador 360º** para a Lídi analisar pessoalmente sua demanda!`;
    }

    const amazoMessage: ChatMessage = {
      id: 'amz_' + (Date.now() + 1),
      sender: 'amazo',
      text: replyText,
      timestamp: now,
      topic,
      ctaLink,
    };

    setMessages((prev) => [...prev, userMessage, amazoMessage]);
    setChatInput('');
    persistMemoryToGoogleSheets(trimmed, replyText, topic);
  };

  const handleClearChatMemory = () => {
    localStorage.removeItem(STORAGE_KEY_CHAT);
    setMessages([
      {
        id: 'welcome-reset',
        sender: 'amazo',
        text: "Memória local reiniciada! 🌿 Como posso ajudar você a conhecer o **Encontro d'água - hub digital** hoje?",
        timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
  };

  const handleUnlockLayer2 = (sourceLabel: string) => {
    trackEvent({
      action: 'lead_qualified_unlock_layer2',
      category: 'conversion_funnel',
      label: sourceLabel,
      value: 1,
    });
    setIsLayer2Unlocked(true);
    setTimeout(() => {
      layer2Ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 150);
  };

  return (
    <div className="min-h-screen bg-[#160F1D] text-[#FAF8F5] font-sans selection:bg-[#D4AF37]/30 selection:text-[#FAF8F5]">
      {/* BARRA SUPERIOR DE ECOSSISTEMA (MOSTRA A CONEXÃO ENTRE ENCONTRODAGUA.COM E HUB.ENCONTRODAGUA.COM) */}
      <div className="bg-[#110B17] border-b border-white/10 py-2 px-4 text-[11px] sm:text-xs text-[#FAF8F5]/75">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <MapPin className="w-3.5 h-3.5 text-[#00A67E]" />
            <span>
              <strong>Manaus, Amazônia — Atendimento Brasil &amp; Global (PT · EN · ES)</strong>
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-[#FAF8F5]/50 hidden sm:inline">Navegação em 2 Camadas:</span>
            <a
              href="https://encontrodagua.com"
              onClick={() =>
                trackEvent({
                  action: 'switch_domain_layer',
                  category: 'navigation',
                  label: 'encontrodagua.com_porta_entrada',
                })
              }
              className={`px-2 py-0.5 rounded-md transition-colors ${
                !isHubSubdomain && !isLayer2Unlocked
                  ? 'bg-[#00A67E]/20 text-[#00A67E] font-semibold border border-[#00A67E]/40'
                  : 'hover:text-[#D4AF37]'
              }`}
            >
              1. encontrodagua.com (Essencial)
            </a>
            <span>→</span>
            <a
              href="https://hub.encontrodagua.com"
              onClick={(e) => {
                // Se estiver rodando localmente ou no mesmo domínio, abre a Camada 2 suavemente também
                if (hostname !== 'encontrodagua.com') {
                  e.preventDefault();
                  handleUnlockLayer2('top_bar_hub_domain_switch');
                }
              }}
              className={`px-2 py-0.5 rounded-md transition-colors ${
                isHubSubdomain || isLayer2Unlocked
                  ? 'bg-[#D4AF37]/20 text-[#E6C687] font-semibold border border-[#D4AF37]/40'
                  : 'hover:text-[#D4AF37]'
              }`}
            >
              2. hub.encontrodagua.com (Soluções &amp; Cases STAR)
            </a>
          </div>
        </div>
      </div>

      {/* HEADER PRINCIPAL */}
      <header className="sticky top-0 z-40 bg-[#160F1D]/90 backdrop-blur-md border-b border-[#D4AF37]/15">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-18 py-3.5 flex items-center justify-between">
          <a
            href="#topo"
            className="flex items-center gap-3 group focus:outline-none"
            onClick={() =>
              trackEvent({ action: 'header_logo_click', category: 'navigation', label: 'top' })
            }
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#2D1B36] to-[#1B4D3E] border border-[#D4AF37]/40 flex items-center justify-center shadow-md">
              <Droplets className="w-5 h-5 text-[#D4AF37]" />
            </div>
            <div>
              <span className="block text-base sm:text-lg font-bold tracking-tight text-[#FAF8F5]">
                Encontro d&apos;água <span className="text-[#D4AF37] font-normal">- hub digital</span>
              </span>
              <span className="block text-[11px] text-[#FAF8F5]/65">
                {isHubSubdomain
                  ? 'hub.encontrodagua.com · Catálogo de Soluções, Hub OS & Cases STAR'
                  : 'encontrodagua.com · Laboratório Digital & Tecnologia Acessível'}
              </span>
            </div>
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm text-[#FAF8F5]/80">
            <a href="#essencia" className="hover:text-[#D4AF37] transition-colors">
              O que fazemos
            </a>
            <a href="#vitrine-viva" className="hover:text-[#D4AF37] transition-colors">
              Vitrine Viva
            </a>
            <a href="#amazo-chat" className="hover:text-[#00A67E] transition-colors flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#00A67E]" />
              Conversar com a Amazô
            </a>
            <button
              onClick={() => handleUnlockLayer2('header_nav_showcase_star')}
              className="text-[#D4AF37] hover:underline font-medium flex items-center gap-1"
            >
              Soluções do Hub &amp; Cases STAR
            </button>
          </nav>

          <div className="flex items-center gap-2.5">
            <a
              href={HUB_CONFIG.links.formGuiaNorteador}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                trackEvent({
                  action: 'cta_guia_norteador_click',
                  category: 'conversion',
                  label: 'header_button',
                })
              }
              className="px-4 py-2 rounded-xl bg-[#00A67E] hover:bg-[#00A67E]/90 text-[#160F1D] font-semibold text-xs sm:text-sm transition-all shadow-lg shadow-[#00A67E]/20 flex items-center gap-1.5"
            >
              <span>Guia Norteador 360º</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </header>

      {/* ════════════════════════════════════════════════════════════════════════
          CAMADA 1 — PORTA DE ENTRADA OFICIAL (`encontrodagua.com` + GOOGLE MEU NEGÓCIO)
      ════════════════════════════════════════════════════════════════════════ */}
      <main id="topo">
        {/* DOBRA 1: HERO EDITORIAL HUMANO */}
        <section className="relative overflow-hidden pt-10 pb-16 sm:pt-16 sm:pb-20 border-b border-white/10">
          <div className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-[#2D1B36]/60 blur-3xl" />
          <div className="pointer-events-none absolute top-1/3 -right-24 w-96 h-96 rounded-full bg-[#1B4D3E]/40 blur-3xl" />

          <div className="max-w-6xl mx-auto px-4 sm:px-6 relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              <div className="lg:col-span-7 space-y-6">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#2D1B36] border border-[#D4AF37]/40 text-xs sm:text-sm text-[#E6C687]">
                  <Droplets className="w-4 h-4 text-[#D4AF37]" />
                  <span>
                    {isHubSubdomain
                      ? 'Hub de Soluções, Dados, IA & Automação · Manaus-AM'
                      : 'Porta de Entrada Oficial · Manaus, Amazônia para o Mundo'}
                  </span>
                </div>

                <h1 className="text-3xl sm:text-5xl font-bold tracking-tight leading-[1.15] text-[#FAF8F5]">
                  &ldquo;Reflorestando o digital tornando a tecnologia{' '}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#D4AF37] via-[#E6C687] to-[#00A67E]">
                    acessível e sustentável.
                  </span>
                  &rdquo;
                </h1>

                <p className="text-base sm:text-lg text-[#FAF8F5]/85 leading-relaxed max-w-2xl">
                  Integramos conhecimentos humanos e técnicos para transformar problemas ou demandas do
                  dia a dia em <strong>soluções simples, práticas e colaborativas</strong>. Sem jargões
                  complicados e validando tudo primeiro em nosso próprio laboratório digital.
                </p>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-2">
                  <a
                    href="#amazo-chat"
                    onClick={() =>
                      trackEvent({
                        action: 'hero_scroll_to_amazo',
                        category: 'engagement',
                        label: 'hero_primary',
                      })
                    }
                    className="px-6 py-3.5 rounded-xl bg-[#00A67E] hover:bg-[#00A67E]/90 text-[#160F1D] font-bold text-sm sm:text-base transition-all shadow-lg shadow-[#00A67E]/25 flex items-center justify-center gap-2"
                  >
                    <Bot className="w-5 h-5" />
                    <span>Conversar com a Amazô (IA Guia)</span>
                  </a>

                  <button
                    onClick={() => handleUnlockLayer2('hero_explore_hub_solutions')}
                    className="px-5 py-3.5 rounded-xl bg-[#2D1B36] hover:bg-[#372242] border border-[#D4AF37]/60 text-[#FAF8F5] font-semibold text-sm sm:text-base transition-all flex items-center justify-center gap-2"
                  >
                    <Globe className="w-4 h-4 text-[#D4AF37]" />
                    <span>Ver o que oferecemos no Hub (Módulos &amp; Cases)</span>
                  </button>
                </div>

                <div className="pt-3 flex flex-wrap items-center gap-3 text-xs text-[#FAF8F5]/75">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white/5 border border-white/10">
                    <Award className="w-3.5 h-3.5 text-[#D4AF37]" />
                    1º Lugar Hackathon ONE G9 &amp; 2º Lugar G10
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white/5 border border-white/10">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#00A67E]" />
                    Dupla Certificação Oracle Cloud (OCI)
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white/5 border border-white/10">
                    <HeartHandshake className="w-3.5 h-3.5 text-[#E6C687]" />
                    Psicologia (UFAM) + Dados &amp; IA
                  </span>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="rounded-2xl bg-gradient-to-b from-[#2D1B36]/90 to-[#160F1D] border border-[#D4AF37]/30 p-5 sm:p-6 shadow-2xl space-y-5">
                  <div className="flex items-center gap-4">
                    <img
                      src={HUB_CONFIG.media.founderPhoto}
                      alt="Lídi Moura — Fundadora do Encontro d'água - hub digital"
                      className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border-2 border-[#D4AF37]"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = HUB_CONFIG.media.logoTransp;
                      }}
                    />
                    <div>
                      <span className="inline-block text-[11px] uppercase tracking-wider text-[#D4AF37] font-semibold">
                        Quem caminha com você
                      </span>
                      <h2 className="text-lg sm:text-xl font-bold text-[#FAF8F5]">
                        Lídi Moura
                      </h2>
                      <p className="text-xs sm:text-sm text-[#FAF8F5]/75">
                        Fundadora · Analista de Dados, Engenheira de Prompt &amp; Automação
                      </p>
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm text-[#FAF8F5]/85 leading-relaxed bg-black/25 p-3.5 rounded-xl border border-white/10">
                    &ldquo;Criei o <strong>Encontro d&apos;água - hub digital</strong> como um laboratório
                    vivo: primeiro organizamos e automatizamos nossa própria operação com o{' '}
                    <span className="text-[#D4AF37] font-medium">Hub OS</span>, nossa{' '}
                    <span className="text-[#00A67E] font-medium">Fonte de Verdade RAG</span> e o{' '}
                    <span className="text-[#E6C687] font-medium">brand d&apos;água</span> — para então
                    entregar a você soluções testadas, humanas e sem desperdício.&rdquo;
                  </p>

                  <div className="relative rounded-xl overflow-hidden border border-[#D4AF37]/30 bg-black/40 group">
                    <div className="p-4 flex items-center justify-between">
                      <div className="space-y-0.5">
                        <span className="text-[11px] text-[#00A67E] font-semibold uppercase tracking-wider">
                          Bastidores em Vídeo (1 min)
                        </span>
                        <p className="text-xs sm:text-sm font-medium text-[#FAF8F5]">
                          Veja o Link d&apos;Água e nosso Ecossistema em ação
                        </p>
                      </div>
                      <button
                        onClick={() => {
                          trackEvent({
                            action: 'open_demo_video',
                            category: 'engagement',
                            label: 'hero_video_slot',
                          });
                          setActiveVideoModal(HUB_CONFIG.media.linkDaguaDemoVideo);
                        }}
                        className="w-11 h-11 rounded-xl bg-[#D4AF37] hover:bg-[#E6C687] text-[#160F1D] flex items-center justify-center transition-transform group-hover:scale-105 shadow-md"
                        aria-label="Assistir vídeo de demonstração"
                      >
                        <Play className="w-5 h-5 fill-current" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* DOBRA 2: AS 4 PERGUNTAS ESSENCIAIS */}
        <section id="essencia" className="py-14 sm:py-20 border-b border-white/10">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
            <div className="text-center max-w-3xl mx-auto space-y-3">
              <span className="text-xs uppercase tracking-widest text-[#D4AF37] font-semibold">
                Clareza &amp; Simplicidade desde o Primeiro Encontro
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#FAF8F5]">
                Entenda o nosso laboratório digital em 4 respostas diretas
              </h2>
              <p className="text-sm sm:text-base text-[#FAF8F5]/75">
                Sem termos difíceis para espantar você: veja como transformamos necessidades reais em
                praticidade.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="rounded-2xl bg-[#2D1B36]/55 border border-white/10 hover:border-[#D4AF37]/40 p-6 transition-all space-y-3">
                <div className="w-10 h-10 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/40 flex items-center justify-center text-[#D4AF37] font-bold">
                  1
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-[#FAF8F5]">
                  🛠️ O que fazemos?
                </h3>
                <p className="text-sm text-[#FAF8F5]/80 leading-relaxed">
                  Integramos conhecimentos de <strong>escuta humana, design, dados e inteligência artificial</strong> para
                  organizar a sua rotina e a sua presença digital. Criamos desde o seu{' '}
                  <strong>Cartão Digital Link d&apos;Água com QR Code</strong> e a identidade{' '}
                  <strong>brand d&apos;água</strong> até <strong>planilhas automatizadas</strong>,{' '}
                  <strong>aplicativos simples de vendas/gestão</strong> e <strong>assistentes de IA</strong>.
                </p>
              </div>

              <div className="rounded-2xl bg-[#2D1B36]/55 border border-white/10 hover:border-[#00A67E]/40 p-6 transition-all space-y-3">
                <div className="w-10 h-10 rounded-xl bg-[#00A67E]/15 border border-[#00A67E]/40 flex items-center justify-center text-[#00A67E] font-bold">
                  2
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-[#FAF8F5]">
                  🤝 Para quem fazemos?
                </h3>
                <p className="text-sm text-[#FAF8F5]/80 leading-relaxed">
                  Para <strong>pequenos negócios locais</strong> (cafés, comércios, serviços),{' '}
                  <strong>profissionais autônomos</strong>, <strong>comunidades</strong>,{' '}
                  <strong>ONGs</strong> e <strong>projetos socioambientais</strong> que precisam de
                  organização e tecnologia prática, mas não querem sistemas caros, frios ou difíceis de
                  usar.
                </p>
              </div>

              <div className="rounded-2xl bg-[#2D1B36]/55 border border-white/10 hover:border-[#00A67E]/40 p-6 transition-all space-y-3">
                <div className="w-10 h-10 rounded-xl bg-[#1B4D3E] border border-[#00A67E]/40 flex items-center justify-center text-[#00A67E] font-bold">
                  3
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-[#FAF8F5]">
                  🌱 Por que fazemos?
                </h3>
                <p className="text-sm text-[#FAF8F5]/80 leading-relaxed">
                  Porque nossa missão é{' '}
                  <strong>&ldquo;Reflorestando o digital tornando a tecnologia acessível e sustentável.&rdquo;</strong>{' '}
                  Acreditamos que a tecnologia deve respeitar o ritmo humano, devolver tempo livre e
                  gerar impacto positivo real na Amazônia e no mundo (alinhado às 17 ODS da ONU).
                </p>
              </div>

              <div className="rounded-2xl bg-[#2D1B36]/55 border border-white/10 hover:border-[#D4AF37]/40 p-6 transition-all space-y-3">
                <div className="w-10 h-10 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/40 flex items-center justify-center text-[#D4AF37] font-bold">
                  4
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-[#FAF8F5]">
                  ✨ Qual é o nosso diferencial?
                </h3>
                <p className="text-sm text-[#FAF8F5]/80 leading-relaxed">
                  <strong>Somos o nosso próprio Cliente Zero.</strong> Antes de indicar qualquer
                  ferramenta para você, nós a validamos em nós mesmos: organizamos o próprio Hub com a
                  nossa <strong>Fonte de Verdade RAG (Amazô.guia)</strong>, com o sistema{' '}
                  <strong>Hub OS</strong> e com o <strong>brand d&apos;água</strong>, além de ensinar
                  você a ter autonomia.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* DOBRA 3: OS 3 LINKS DIRECIONADOS DE VITRINE VIVA */}
        <section id="vitrine-viva" className="py-14 sm:py-20 border-b border-white/10 bg-[#1B1224]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="space-y-2 max-w-2xl">
                <span className="text-xs uppercase tracking-widest text-[#00A67E] font-semibold">
                  Prova Prática em 1 Clique
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold text-[#FAF8F5]">
                  Experimente agora 3 soluções reais que já criamos e usamos no Hub
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-[#FAF8F5]/70">
                Clique em qualquer cartão para abrir a solução funcionando ou ver o bastidor real:
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Card Direcionado 1: Cartão Digital Link d'Água */}
              <div className="rounded-2xl bg-[#2D1B36]/80 border border-[#D4AF37]/30 p-6 flex flex-col justify-between space-y-5 hover:translate-y-[-2px] transition-all">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-1 rounded-full bg-[#00A67E]/20 text-[#00A67E] text-xs font-semibold">
                      Em Produção · Produto Próprio
                    </span>
                    <QrCode className="w-5 h-5 text-[#D4AF37]" />
                  </div>
                  <h3 className="text-xl font-bold text-[#FAF8F5]">
                    1. Cartão Digital Link d&apos;Água
                  </h3>
                  <p className="text-sm text-[#FAF8F5]/80 leading-relaxed">
                    Veja como apresentamos o que fazemos e oferecemos através do nosso próprio{' '}
                    <strong>Cartão Digital Interativo com QR Code Dinâmico</strong>. É o mesmo formato
                    que entregamos pronto (ou como bônus!) para os nossos clientes.
                  </p>
                </div>

                <div className="space-y-2.5 pt-2">
                  <a
                    href={HUB_CONFIG.links.cartaoLinkDagua}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      trackEvent({
                        action: 'click_vitrine_linkdagua',
                        category: 'targeted_showcase',
                        label: 'cartao_oficial_linkdagua',
                      })
                    }
                    className="w-full py-2.5 px-4 rounded-xl bg-[#D4AF37] hover:bg-[#E6C687] text-[#160F1D] font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors"
                  >
                    <span>Abrir Cartão Link d&apos;Água Ao Vivo</span>
                    <ExternalLink className="w-4 h-4" />
                  </a>
                  <button
                    onClick={() => {
                      trackEvent({
                        action: 'click_vitrine_linkdagua_video',
                        category: 'targeted_showcase',
                        label: 'video_demo_linkdagua',
                      });
                      setActiveVideoModal(HUB_CONFIG.media.linkDaguaDemoVideo);
                    }}
                    className="w-full py-2 px-4 rounded-xl bg-white/5 hover:bg-white/10 text-[#FAF8F5]/85 text-xs flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Play className="w-3.5 h-3.5 text-[#D4AF37]" />
                    <span>Assistir demonstração rápida em vídeo</span>
                  </button>
                </div>
              </div>

              {/* Card Direcionado 2: Amazô.guia & Fonte de Verdade RAG */}
              <div className="rounded-2xl bg-[#2D1B36]/80 border border-[#00A67E]/30 p-6 flex flex-col justify-between space-y-5 hover:translate-y-[-2px] transition-all">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-1 rounded-full bg-[#00A67E]/20 text-[#00A67E] text-xs font-semibold">
                      Challenge ONE G10 · RAG Auditado
                    </span>
                    <BookOpen className="w-5 h-5 text-[#00A67E]" />
                  </div>
                  <h3 className="text-xl font-bold text-[#FAF8F5]">
                    2. Amazô.guia &amp; Fonte de Verdade RAG
                  </h3>
                  <p className="text-sm text-[#FAF8F5]/80 leading-relaxed">
                    Veja como organizamos toda a história, regras de negócio, catálogo e portfólio do
                    próprio Hub em uma <strong>Fonte de Verdade RAG</strong> para alimentar agentes de
                    IA sem inventar informações (e você já pode testar a Amazô logo abaixo!).
                  </p>
                </div>

                <div className="space-y-2.5 pt-2">
                  <a
                    href="#amazo-chat"
                    onClick={() =>
                      trackEvent({
                        action: 'click_vitrine_amazo_rag',
                        category: 'targeted_showcase',
                        label: 'testar_amazo_na_lp',
                      })
                    }
                    className="w-full py-2.5 px-4 rounded-xl bg-[#00A67E] hover:bg-[#00A67E]/90 text-[#160F1D] font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors"
                  >
                    <Bot className="w-4 h-4" />
                    <span>Testar a Amazô Agora nesta Página</span>
                  </a>
                  <button
                    onClick={() => handleUnlockLayer2('card_amazo_rag_ver_case_star')}
                    className="w-full py-2 px-4 rounded-xl bg-white/5 hover:bg-white/10 text-[#FAF8F5]/85 text-xs flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <span>Ver arquitetura RAG &amp; Case STAR em hub.encontrodagua.com</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#00A67E]" />
                  </button>
                </div>
              </div>

              {/* Card Direcionado 3: Hub OS & brand d'água */}
              <div className="rounded-2xl bg-[#2D1B36]/80 border border-[#D4AF37]/30 p-6 flex flex-col justify-between space-y-5 hover:translate-y-[-2px] transition-all">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-1 rounded-full bg-[#D4AF37]/20 text-[#E6C687] text-xs font-semibold">
                      Coração do Laboratório · Cliente Zero
                    </span>
                    <Cpu className="w-5 h-5 text-[#D4AF37]" />
                  </div>
                  <h3 className="text-xl font-bold text-[#FAF8F5]">
                    3. Hub OS &amp; brand d&apos;água
                  </h3>
                  <p className="text-sm text-[#FAF8F5]/80 leading-relaxed">
                    Nosso sistema operacional vivo: transforma um formulário norteador em{' '}
                    <strong>Pasta Padronizada no Drive (`04_Clientes`)</strong>,{' '}
                    <strong>Planilha Mestra de Governança</strong>,{' '}
                    <strong>Card Visual de Cores no Slides</strong>,{' '}
                    <strong>BrandKit-Prompt</strong> e <strong>Card no ClickUp</strong> em segundos!
                  </p>
                </div>

                <div className="space-y-2.5 pt-2">
                  <button
                    onClick={() => handleUnlockLayer2('card_hub_os_ver_case_star')}
                    className="w-full py-2.5 px-4 rounded-xl bg-[#2D1B36] hover:bg-[#3A2346] border border-[#D4AF37]/60 text-[#FAF8F5] font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors"
                  >
                    <span>Ver Case STAR do Hub OS (Antes &amp; Depois)</span>
                    <ArrowRight className="w-4 h-4 text-[#D4AF37]" />
                  </button>
                  <a
                    href={HUB_CONFIG.links.formGuiaNorteador}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      trackEvent({
                        action: 'click_vitrine_hub_os_form',
                        category: 'targeted_showcase',
                        label: 'experimentar_form_norteador',
                      })
                    }
                    className="w-full py-2 px-4 rounded-xl bg-white/5 hover:bg-white/10 text-[#FAF8F5]/85 text-xs flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <span>Experimentar o Guia Norteador 360º</span>
                    <ExternalLink className="w-3.5 h-3.5 text-[#D4AF37]" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* DOBRA 4: AMAZÔ IA CONVERSACIONAL NA LP COM MEMÓRIA SALVA */}
        <section id="amazo-chat" className="py-14 sm:py-20 border-b border-white/10">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-8">
            <div className="text-center max-w-3xl mx-auto space-y-3">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#00A67E]/15 border border-[#00A67E]/40 text-xs text-[#00A67E] font-semibold">
                <Bot className="w-4 h-4" />
                <span>IA Conversacional com Memória Persistente &amp; Fonte de Verdade RAG v3.0</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#FAF8F5]">
                Converse agora com a Amazô, nossa IA Guia
              </h2>
              <p className="text-sm sm:text-base text-[#FAF8F5]/75">
                Tire suas dúvidas rapidamente sobre o que fazemos, valores, prazos ou como podemos
                ajudar seu negócio. Sua conversa fica salva para você não perder nada!
              </p>
            </div>

            <div className="rounded-2xl bg-[#2D1B36]/75 border border-[#D4AF37]/35 shadow-2xl overflow-hidden">
              <div className="px-5 py-4 bg-gradient-to-r from-[#2D1B36] via-[#1B4D3E]/80 to-[#2D1B36] border-b border-white/10 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img
                    src={HUB_CONFIG.media.amazoAvatar}
                    alt="Avatar da Amazô.guia"
                    className="w-11 h-11 rounded-xl object-cover border border-[#D4AF37]"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = HUB_CONFIG.media.logoTransp;
                    }}
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-base text-[#FAF8F5]">Amazô · Guia do Hub</h3>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#00A67E]/25 text-[#00A67E] text-[11px] font-medium">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#00A67E] animate-pulse" />
                        Memória Ativa
                      </span>
                    </div>
                    <p className="text-xs text-[#FAF8F5]/75">
                      Alimentada pela Fonte de Verdade Oficial · Salva no navegador &amp; Planilha Mestra
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setShowVisitorForm(!showVisitorForm)}
                    className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs text-[#E6C687] font-medium transition-colors flex items-center gap-1.5"
                  >
                    <User className="w-3.5 h-3.5" />
                    <span>
                      {visitorInfo.name
                        ? `Olá, ${visitorInfo.name.split(' ')[0]}`
                        : 'Identificar meu contato'}
                    </span>
                  </button>
                  <button
                    onClick={handleClearChatMemory}
                    title="Limpar memória da conversa neste navegador"
                    className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-[#FAF8F5]/60 hover:text-[#FAF8F5] transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {showVisitorForm && (
                <div className="px-5 py-3.5 bg-black/30 border-b border-white/10 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <input
                    type="text"
                    placeholder="Seu nome ou nome do negócio"
                    value={visitorInfo.name}
                    onChange={(e) => setVisitorInfo({ ...visitorInfo, name: e.target.value })}
                    className="flex-1 px-3.5 py-2 rounded-xl bg-[#160F1D] border border-white/15 text-xs sm:text-sm text-[#FAF8F5] focus:outline-none focus:border-[#D4AF37]"
                  />
                  <input
                    type="text"
                    placeholder="Seu WhatsApp ou E-mail (opcional)"
                    value={visitorInfo.contact}
                    onChange={(e) => setVisitorInfo({ ...visitorInfo, contact: e.target.value })}
                    className="flex-1 px-3.5 py-2 rounded-xl bg-[#160F1D] border border-white/15 text-xs sm:text-sm text-[#FAF8F5] focus:outline-none focus:border-[#D4AF37]"
                  />
                  <button
                    onClick={() => {
                      setShowVisitorForm(false);
                      persistMemoryToGoogleSheets(
                        `[Visitante identificou contato: ${visitorInfo.name} - ${visitorInfo.contact}]`,
                        'Contato registrado na memória da Amazô',
                        'Identificação de Lead no Chat'
                      );
                    }}
                    className="px-4 py-2 rounded-xl bg-[#00A67E] text-[#160F1D] font-bold text-xs sm:text-sm hover:bg-[#00A67E]/90 transition-colors"
                  >
                    Salvar na Memória
                  </button>
                </div>
              )}

              <div className="px-5 py-3 bg-[#160F1D]/60 border-b border-white/10">
                <p className="text-[11px] uppercase tracking-wider text-[#FAF8F5]/60 mb-2">
                  Perguntas rápidas (clique para perguntar à Amazô):
                </p>
                <div className="flex flex-wrap gap-2">
                  {AMAZO_KNOWLEDGE_BASE.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => handleAskAmazo(item.questionLabel, item.id)}
                      className="px-3 py-1.5 rounded-xl bg-[#2D1B36] hover:bg-[#D4AF37]/20 border border-[#D4AF37]/30 text-xs text-[#FAF8F5] transition-colors text-left"
                    >
                      {item.questionLabel}
                    </button>
                  ))}
                </div>
              </div>

              <div
                ref={chatContainerRef}
                className="p-5 max-h-96 overflow-y-auto space-y-4 bg-[#160F1D]/40"
              >
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[85%] sm:max-w-[75%] rounded-2xl p-4 space-y-2.5 ${
                        msg.sender === 'user'
                          ? 'bg-[#1B4D3E] text-[#FAF8F5] rounded-br-sm border border-[#00A67E]/30'
                          : 'bg-[#2D1B36] text-[#FAF8F5] rounded-bl-sm border border-[#D4AF37]/25'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-4 text-[11px] text-[#FAF8F5]/60">
                        <span className="font-semibold text-[#D4AF37]">
                          {msg.sender === 'user'
                            ? visitorInfo.name || 'Você'
                            : 'Amazô · Fonte de Verdade RAG'}
                        </span>
                        <span>{msg.timestamp}</span>
                      </div>

                      <div className="text-xs sm:text-sm leading-relaxed whitespace-pre-line">
                        {msg.text}
                      </div>

                      {msg.ctaLink && (
                        <div className="pt-1">
                          <a
                            href={msg.ctaLink.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() =>
                              trackEvent({
                                action: 'amazo_chat_cta_click',
                                category: 'conversion',
                                label: msg.ctaLink?.label,
                              })
                            }
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#D4AF37] hover:bg-[#E6C687] text-[#160F1D] font-bold text-xs transition-colors"
                          >
                            <span>{msg.ctaLink.label}</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleAskAmazo(chatInput);
                }}
                className="p-4 bg-[#160F1D] border-t border-white/10 flex items-center gap-3"
              >
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Digite sua pergunta para a Amazô (ex: Como funciona o brand d'água? Quais os preços?)..."
                  className="flex-1 px-4 py-3 rounded-xl bg-[#2D1B36]/70 border border-white/15 text-xs sm:text-sm text-[#FAF8F5] placeholder-[#FAF8F5]/45 focus:outline-none focus:border-[#00A67E]"
                />
                <button
                  type="submit"
                  className="px-5 py-3 rounded-xl bg-[#00A67E] hover:bg-[#00A67E]/90 text-[#160F1D] font-bold text-xs sm:text-sm flex items-center gap-2 transition-colors"
                >
                  <span>Enviar</span>
                  <Send className="w-4 h-4" />
                </button>
              </form>

              <div className="px-5 py-2.5 bg-black/40 border-t border-white/5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#FAF8F5]/60">
                <span>
                  🔒 Memória salva com segurança no seu navegador (`localStorage`) e integrada à
                  Planilha Mestra do Hub.
                </span>
                <span>
                  {syncStatus === 'saving' && '⏳ Sincronizando memória...'}
                  {syncStatus === 'saved' && '✅ Histórico salvo na memória da Amazô'}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* ════════════════════════════════════════════════════════════════════════
            PORTAL DE TRANSIÇÃO: ENCONTRODAGUA.COM -> HUB.ENCONTRODAGUA.COM
        ════════════════════════════════════════════════════════════════════════ */}
        <section className="py-12 sm:py-16 bg-gradient-to-b from-[#160F1D] to-[#2D1B36]/70 border-b border-[#D4AF37]/30">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#D4AF37]/20 border border-[#D4AF37]/40 text-xs text-[#E6C687] font-semibold">
              <BarChart3 className="w-4 h-4 text-[#D4AF37]" />
              <span>
                {isHubSubdomain
                  ? 'Você está em hub.encontrodagua.com · Catálogo Completo & Cases STAR Ativos'
                  : 'De encontrodagua.com para hub.encontrodagua.com · Vitrine para Leads Qualificados'}
              </span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-bold text-[#FAF8F5]">
              Conheça tudo o que oferecemos no Hub: Módulos A, B, C e D, Preços Transparentes e
              Nossa Prova Social no Método STAR
            </h2>

            <p className="text-sm sm:text-base text-[#FAF8F5]/80 max-w-2xl mx-auto">
              Enquanto <strong>encontrodagua.com</strong> é a nossa porta de entrada leve (conectada
              ao Google Meu Negócio), em <strong>hub.encontrodagua.com</strong> abrimos todos os
              detalhes do que oferecemos, valores e os Cases STAR validados em nós mesmos.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
              <button
                onClick={() =>
                  isLayer2Unlocked
                    ? setIsLayer2Unlocked(false)
                    : handleUnlockLayer2('portal_principal_camada_2')
                }
                className="px-7 py-4 rounded-2xl bg-gradient-to-r from-[#D4AF37] to-[#E6C687] hover:opacity-95 text-[#160F1D] font-extrabold text-sm sm:text-base shadow-xl shadow-[#D4AF37]/20 flex items-center gap-2.5 transition-all"
              >
                <Layers className="w-5 h-5" />
                <span>
                  {isLayer2Unlocked
                    ? 'Ocultar Detalhes do Hub (Modo Porta de Entrada)'
                    : 'Abrir Vitrine do Hub (Módulos, Preços & Cases STAR)'}
                </span>
                {isLayer2Unlocked ? (
                  <ChevronUp className="w-5 h-5" />
                ) : (
                  <ChevronDown className="w-5 h-5" />
                )}
              </button>

              {hostname === 'encontrodagua.com' && (
                <a
                  href="https://hub.encontrodagua.com"
                  onClick={() =>
                    trackEvent({
                      action: 'redirect_to_hub_subdomain',
                      category: 'conversion_funnel',
                      label: 'encontrodagua_to_hub_subdomain',
                    })
                  }
                  className="px-5 py-4 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs sm:text-sm text-[#FAF8F5] font-semibold flex items-center gap-2 transition-colors"
                >
                  <span>Ir direto para hub.encontrodagua.com</span>
                  <ExternalLink className="w-4 h-4 text-[#D4AF37]" />
                </a>
              )}
            </div>
          </div>
        </section>

        {/* ════════════════════════════════════════════════════════════════════════
            CAMADA 2 (`hub.encontrodagua.com`) — O QUE OFERECEMOS COM O HUB + CASES STAR
        ════════════════════════════════════════════════════════════════════════ */}
        {isLayer2Unlocked && (
          <div ref={layer2Ref} className="animate-in fade-in duration-300">
            {/* CAMADA 2.1: TABELA TRANSPARENTE DOS 4 MÓDULOS DE SOLUÇÃO & 3 MODALIDADES */}
            <section className="py-16 sm:py-20 border-b border-white/10 bg-[#1B1224]">
              <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-12">
                <div className="text-center max-w-3xl mx-auto space-y-3">
                  <span className="text-xs uppercase tracking-widest text-[#D4AF37] font-semibold">
                    hub.encontrodagua.com · Catálogo Oficial v3.0
                  </span>
                  <h2 className="text-2xl sm:text-4xl font-bold text-[#FAF8F5]">
                    O que oferecemos no Hub: 4 Módulos Práticos e 3 Formas de Caminharmos Juntos
                  </h2>
                  <p className="text-sm sm:text-base text-[#FAF8F5]/75">
                    Você pode contratar uma entrega pontual ou combinar módulos conforme o momento do
                    seu negócio.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Módulo A */}
                  <div className="rounded-2xl bg-[#2D1B36]/70 border border-[#D4AF37]/30 p-6 space-y-4">
                    <div className="flex items-center gap-3">
                      <Palette className="w-6 h-6 text-[#D4AF37]" />
                      <h3 className="text-lg font-bold text-[#FAF8F5]">
                        Módulo A — `brand d&apos;água` &amp; Presença Digital
                      </h3>
                    </div>
                    <ul className="space-y-2 text-xs sm:text-sm text-[#FAF8F5]/85">
                      <li>
                        • <strong>Cartão Digital Link d&apos;Água + QR Code Dinâmico:</strong>{' '}
                        <span className="text-[#00A67E] font-bold">R$ 80</span> (essencial) ou{' '}
                        <span className="text-[#00A67E] font-bold">R$ 197</span> (completo)
                      </li>
                      <li>
                        • <strong>Kit Identidade `brand d&apos;água` + BrandKit-Prompt Mestre:</strong>{' '}
                        Card Visual de Cores no Slides + Prompt para Google Pics/Canva + 5 Figurinhas
                        WhatsApp por <span className="text-[#00A67E] font-bold">R$ 390</span>
                      </li>
                      <li>
                        • <strong>Landing Page Estratégica / Vitrine Digital:</strong> a partir de{' '}
                        <span className="text-[#00A67E] font-bold">R$ 690</span>
                      </li>
                    </ul>
                  </div>

                  {/* Módulo B */}
                  <div className="rounded-2xl bg-[#2D1B36]/70 border border-[#00A67E]/30 p-6 space-y-4">
                    <div className="flex items-center gap-3">
                      <Cpu className="w-6 h-6 text-[#00A67E]" />
                      <h3 className="text-lg font-bold text-[#FAF8F5]">
                        Módulo B — Processos, Rotina &amp; Automação Custo Zero
                      </h3>
                    </div>
                    <ul className="space-y-2 text-xs sm:text-sm text-[#FAF8F5]/85">
                      <li>
                        • <strong>Sessão de Diagnóstico Express 360º + Mapa de Ação (1h30):</strong>{' '}
                        <span className="text-[#00A67E] font-bold">R$ 180</span> (abatido caso feche
                        projeto!)
                      </li>
                      <li>
                        • <strong>Orquestração Google Workspace + ClickUp + Planilha Mestra:</strong> a
                        partir de <span className="text-[#00A67E] font-bold">R$ 680</span>
                      </li>
                      <li>
                        • <strong>Estruturação de Funil Comercial no Kommo CRM:</strong> a partir de{' '}
                        <span className="text-[#00A67E] font-bold">R$ 890</span>
                      </li>
                    </ul>
                  </div>

                  {/* Módulo C */}
                  <div className="rounded-2xl bg-[#2D1B36]/70 border border-[#00A67E]/30 p-6 space-y-4">
                    <div className="flex items-center gap-3">
                      <Database className="w-6 h-6 text-[#00A67E]" />
                      <h3 className="text-lg font-bold text-[#FAF8F5]">
                        Módulo C — Dados Simples, WebApps &amp; Power BI
                      </h3>
                    </div>
                    <ul className="space-y-2 text-xs sm:text-sm text-[#FAF8F5]/85">
                      <li>
                        • <strong>Modelagem de Planilha Mestra Inteligente + Pesquisa STAR:</strong> a
                        partir de <span className="text-[#00A67E] font-bold">R$ 490</span>
                      </li>
                      <li>
                        • <strong>WebApp Operacional Simples em Streamlit (Vendas/Caixa):</strong> a
                        partir de <span className="text-[#00A67E] font-bold">R$ 890</span>
                      </li>
                      <li>
                        • <strong>Dashboard Executivo em Power BI:</strong> sob medida conforme fontes
                        de dados.
                      </li>
                    </ul>
                  </div>

                  {/* Módulo D */}
                  <div className="rounded-2xl bg-[#2D1B36]/70 border border-[#D4AF37]/30 p-6 space-y-4">
                    <div className="flex items-center gap-3">
                      <Sparkles className="w-6 h-6 text-[#D4AF37]" />
                      <h3 className="text-lg font-bold text-[#FAF8F5]">
                        Módulo D — Fonte de Verdade RAG &amp; Agentes de IA 24/7
                      </h3>
                    </div>
                    <ul className="space-y-2 text-xs sm:text-sm text-[#FAF8F5]/85">
                      <li>
                        • <strong>Construção da Fonte de Verdade RAG do seu Negócio:</strong> documentos
                        auditados para usar no ChatGPT, Claude, Gemini e NotebookLM a partir de{' '}
                        <span className="text-[#00A67E] font-bold">R$ 490</span>
                      </li>
                      <li>
                        • <strong>Assistente de IA Conversacional 24/7 (Site ou WhatsApp):</strong> a
                        partir de <span className="text-[#00A67E] font-bold">R$ 80/mês</span> + setup de
                        implementação.
                      </li>
                    </ul>
                  </div>
                </div>

                {/* As 3 Modalidades + Política Afirmativa */}
                <div className="rounded-2xl bg-gradient-to-r from-[#2D1B36] via-[#1B4D3E]/60 to-[#2D1B36] border border-[#D4AF37]/40 p-6 sm:p-8 space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                      <h4 className="font-bold text-[#D4AF37] text-base mb-1">
                        🎓 1. Modalidade Ensinar (Mentoria)
                      </h4>
                      <p className="text-xs sm:text-sm text-[#FAF8F5]/85">
                        Ensinamos passo a passo você ou sua equipe a usar IA, organizar dados e criar
                        suas próprias artes e automações com autonomia total.
                      </p>
                    </div>
                    <div>
                      <h4 className="font-bold text-[#00A67E] text-base mb-1">
                        🤝 2. Modalidade Juntos (Co-piloto)
                      </h4>
                      <p className="text-xs sm:text-sm text-[#FAF8F5]/85">
                        Construímos a 4 mãos: nós montamos a arquitetura técnica e você participa da
                        personalização para aprender fazendo.
                      </p>
                    </div>
                    <div>
                      <h4 className="font-bold text-[#E6C687] text-base mb-1">
                        🚀 3. Modalidade Full Service
                      </h4>
                      <p className="text-xs sm:text-sm text-[#FAF8F5]/85">
                        Entregamos tudo pronto e configurado no seu e-mail oficial, com treinamento em
                        vídeo e <strong>Bônus do Cartão Digital Link d&apos;Água</strong>!
                      </p>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-white/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="space-y-1 max-w-3xl">
                      <span className="text-xs font-bold text-[#00A67E] uppercase tracking-wider">
                        🌍 Compromisso com as 17 ODS da ONU &amp; Política Afirmativa na Amazônia
                      </span>
                      <p className="text-xs sm:text-sm text-[#FAF8F5]/85">
                        Iniciativas comunitárias, povos tradicionais/ribeirinhos, indígenas,
                        quilombolas, pessoas pretas, mães/pais solo, neurodivergentes, PcD, LGBTQIAPN+ e
                        ONGs contam com condições especiais e bolsa social (até 60%, avaliada
                        diretamente pela Fundadora).
                      </p>
                    </div>
                    <a
                      href={HUB_CONFIG.links.formGuiaNorteador}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() =>
                        trackEvent({
                          action: 'cta_guia_norteador_click',
                          category: 'conversion',
                          label: 'layer2_pricing_footer',
                        })
                      }
                      className="px-5 py-3 rounded-xl bg-[#D4AF37] hover:bg-[#E6C687] text-[#160F1D] font-bold text-xs sm:text-sm whitespace-nowrap transition-colors"
                    >
                      Solicitar Proposta no Guia 360º
                    </a>
                  </div>
                </div>
              </div>
            </section>

            {/* CAMADA 2.2: CASES REAIS NO MÉTODO STAR */}
            <section className="py-16 sm:py-20 border-b border-white/10 bg-[#160F1D]">
              <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-12">
                <div className="text-center max-w-3xl mx-auto space-y-3">
                  <span className="text-xs uppercase tracking-widest text-[#00A67E] font-semibold">
                    Prova Social Verificada · Método STAR
                  </span>
                  <h2 className="text-2xl sm:text-4xl font-bold text-[#FAF8F5]">
                    Cases Validados Primeiro em Nós Mesmos e Premiados Internacionalmente
                  </h2>
                  <p className="text-sm sm:text-base text-[#FAF8F5]/75">
                    Cada projeto abaixo segue o método <strong>STAR (Situação, Tarefa, Ação e Resultado)</strong> com evidências reais e auditáveis.
                  </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* CASE STAR #1 */}
                  <div className="rounded-2xl bg-[#2D1B36]/80 border-2 border-[#D4AF37]/50 p-6 sm:p-7 space-y-4 shadow-xl">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-3 py-1 rounded-full bg-[#D4AF37]/20 text-[#E6C687] text-xs font-bold">
                        ⭐ Case STAR #1 · Nosso Próprio Laboratório (Cliente Zero)
                      </span>
                      <span className="text-xs text-[#00A67E] font-semibold">Em Produção</span>
                    </div>

                    <h3 className="text-xl font-bold text-[#FAF8F5]">
                      Orquestrador Hub OS + Planilha Mestra Viva + `brand d&apos;água`
                    </h3>

                    <div className="space-y-2.5 text-xs sm:text-sm text-[#FAF8F5]/85">
                      <p>
                        <strong className="text-[#D4AF37]">• Situação:</strong> Desde a transição de
                        carreira da fundadora Lídi Moura para tecnologia com Dados, IA e Automação,
                        estruturar o diagnóstico, o BrandKit, a Fonte de Verdade RAG e a proposta de
                        cada cliente levava semanas de trabalho manual espalhado em várias ferramentas.
                      </p>
                      <p>
                        <strong className="text-[#D4AF37]">• Tarefa:</strong> Unificar toda a jornada em
                        uma esteira automatizada custo R$ 0,00 com governança de dados real.
                      </p>
                      <p>
                        <strong className="text-[#D4AF37]">• Ação:</strong> Construímos o{' '}
                        <strong>Orquestrador Hub OS em Google Apps Script</strong> conectado aos
                        Formulários Norteadores, à pasta padronizada <code>04_Clientes</code> no Google
                        Drive (com as 5 subpastas do <code>_TEMPLATE_PASTA_CLIENTE</code>), ao{' '}
                        <strong>Card Visual de Cores no Google Slides</strong>, à{' '}
                        <strong>Planilha Mestra Viva no Google Sheets</strong> e à API REST do{' '}
                        <strong>ClickUp</strong>.
                      </p>
                      <p className="p-3 rounded-xl bg-[#1B4D3E]/40 border border-[#00A67E]/40">
                        <strong className="text-[#00A67E]">• Resultado (Métrica STAR):</strong> O que
                        antes levou meses de planejamento manual agora gera em{' '}
                        <strong>menos de 15 segundos</strong> toda a infraestrutura documental, visual
                        (Card de Cores + BrandKit-Prompt) e de gestão do cliente, com sincronização
                        bidirecional pela Planilha Mestra!
                      </p>
                    </div>
                  </div>

                  {/* CASE STAR #2 */}
                  <div className="rounded-2xl bg-[#2D1B36]/80 border border-white/15 p-6 sm:p-7 space-y-4 shadow-xl">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-3 py-1 rounded-full bg-[#00A67E]/20 text-[#00A67E] text-xs font-bold">
                        🏆 Case STAR #2 · Liderança Técnica Internacional (Oracle + Alura + NoCountry)
                      </span>
                      <span className="text-xs text-[#D4AF37] font-semibold">1º e 2º Lugar</span>
                    </div>

                    <h3 className="text-xl font-bold text-[#FAF8F5]">
                      1º Lugar Hackathon ONE G9 (PowerPolis) &amp; 2º Lugar ONE G10 (Mentoria Tech)
                    </h3>

                    <div className="space-y-2.5 text-xs sm:text-sm text-[#FAF8F5]/85">
                      <p>
                        <strong className="text-[#D4AF37]">• Situação:</strong> Competições
                        internacionais de tecnologia exigindo soluções funcionais de Ciência de Dados,
                        Engenharia de Prompt, Cloud (OCI) e aplicações web em equipes multidisciplinares.
                      </p>
                      <p>
                        <strong className="text-[#D4AF37]">• Tarefa &amp; Ação:</strong> No{' '}
                        <strong>Hackathon G9</strong>, modelagem preditiva em Python, API REST e deploy
                        na Oracle Cloud (OCI). No <strong>Hackathon G10 (Equipe 26)</strong>, criação da
                        plataforma <strong>Mentoria Tech Trilíngue (PT/EN/ES)</strong> com IA para
                        empregabilidade jovem e produção do vídeo pitch no Google Vids. No{' '}
                        <strong>Challenge G11 (Taranis Black)</strong>, diagnóstico executivo com Dados,
                        IA e People Analytics.
                      </p>
                      <p className="p-3 rounded-xl bg-[#1B4D3E]/40 border border-[#00A67E]/40">
                        <strong className="text-[#00A67E]">• Resultado (Métrica STAR):</strong>{' '}
                        <strong>Pódio duplo consecutivo (1º Lugar no G9 e 2º Lugar no G10)</strong>,
                        dupla certificação oficial Oracle Cloud (OCI Foundations &amp; OCI AI
                        Foundations) e convite de ONG internacional para submissão do projeto a edital
                        de financiamento!
                      </p>
                    </div>
                  </div>

                  {/* CASE STAR #3 */}
                  <div className="rounded-2xl bg-[#2D1B36]/80 border border-white/15 p-6 sm:p-7 space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-3 py-1 rounded-full bg-[#00A67E]/20 text-[#00A67E] text-xs font-bold">
                        🟢 Case STAR #3 · Produtos Próprios em Produção
                      </span>
                      <span className="text-xs text-[#00A67E] font-semibold">100% Ativos</span>
                    </div>

                    <h3 className="text-xl font-bold text-[#FAF8F5]">
                      Plataforma Link d&apos;Água (`link.encontrodagua.com`) &amp; Amazô.guia RAG
                    </h3>

                    <p className="text-xs sm:text-sm text-[#FAF8F5]/85 leading-relaxed">
                      <strong>Situação &amp; Ação:</strong> Pequenos negócios e profissionais perdiam
                      oportunidades por não terem uma vitrine digital unificada nem atendimento
                      inteligente baseado em fatos reais. Desenvolvemos o <strong>Link d&apos;Água</strong> (React + Supabase + QR Code dinâmico) e o agente <strong>Amazô.guia</strong> com base RAG auditada em Markdown/CSV.
                    </p>
                    <p className="text-xs sm:text-sm text-[#00A67E] font-medium">
                      • Resultado: Cartões digitais em produção atendendo negócios e comunidades reais,
                      combinados com IA conversacional de custo zero e zero alucinação.
                    </p>
                  </div>

                  {/* CASE STAR #4 */}
                  <div className="rounded-2xl bg-[#2D1B36]/80 border border-white/15 p-6 sm:p-7 space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-3 py-1 rounded-full bg-[#D4AF37]/20 text-[#E6C687] text-xs font-bold">
                        🛠️ Case STAR #4 · Impacto Local &amp; Voluntariado Técnico
                      </span>
                      <span className="text-xs text-[#E6C687] font-semibold">Manaus-AM</span>
                    </div>

                    <h3 className="text-xl font-bold text-[#FAF8F5]">
                      WebApps Operacionais em Streamlit, Varejo Local &amp; Comunidade Power BI Manaus
                    </h3>

                    <p className="text-xs sm:text-sm text-[#FAF8F5]/85 leading-relaxed">
                      <strong>Situação &amp; Ação:</strong> Pequenos comércios locais (como café
                      familiar e tabacaria/varejo em Manaus) precisavam sair do controle em papel e
                      estruturar sua identidade visual e vendas diárias. Criamos interface simples em
                      Streamlit para lançamento diário de caixa com relatório mensal em 1 clique,
                      aplicamos a esteira <strong>brand d&apos;água</strong> e atuamos no voluntariado
                      técnico da <strong>Comunidade Power BI Manaus</strong>.
                    </p>
                    <p className="text-xs sm:text-sm text-[#00A67E] font-medium">
                      • Resultado: Tecnologia acessível aplicada na ponta, democratizando Dados, BI e
                      Design na Amazônia.
                    </p>
                  </div>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* CHAMADA FINAL (3 PASSOS SIMPLES PARA COMEÇAR) */}
        <section className="py-14 sm:py-20 bg-[#160F1D]">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center space-y-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#FAF8F5]">
              Como começamos a construir a sua solução em 3 passos simples?
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
              <div className="rounded-2xl bg-[#2D1B36]/50 border border-white/10 p-5 space-y-2">
                <span className="text-xs font-bold text-[#D4AF37]">PASSO 1</span>
                <h3 className="font-bold text-base text-[#FAF8F5]">
                  Preencha o Guia Norteador 360º
                </h3>
                <p className="text-xs sm:text-sm text-[#FAF8F5]/75">
                  Nosso formulário inteligente tem exemplos práticos em cada pergunta e ajuda você a
                  clarear seu plano de negócio e suas cores do <code>brand d&apos;água</code>.
                </p>
              </div>

              <div className="rounded-2xl bg-[#2D1B36]/50 border border-white/10 p-5 space-y-2">
                <span className="text-xs font-bold text-[#00A67E]">PASSO 2</span>
                <h3 className="font-bold text-base text-[#FAF8F5]">
                  Mágica do Orquestrador Hub OS
                </h3>
                <p className="text-xs sm:text-sm text-[#FAF8F5]/75">
                  Em segundos, nosso sistema cria sua pasta exclusiva, pinta seu Card Visual de Cores,
                  estrutura sua Fonte de Verdade RAG e gera o pré-diagnóstico no ClickUp.
                </p>
              </div>

              <div className="rounded-2xl bg-[#2D1B36]/50 border border-white/10 p-5 space-y-2">
                <span className="text-xs font-bold text-[#E6C687]">PASSO 3</span>
                <h3 className="font-bold text-base text-[#FAF8F5]">
                  Encontro de Diagnóstico &amp; Ação
                </h3>
                <p className="text-xs sm:text-sm text-[#FAF8F5]/75">
                  Conversamos pelo Google Meet ou WhatsApp para alinhar a sua Métrica de Sucesso STAR e
                  iniciar a implementação na modalidade ideal para o seu bolso.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
              <a
                href={HUB_CONFIG.links.formGuiaNorteador}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackEvent({
                    action: 'cta_guia_norteador_click',
                    category: 'conversion',
                    label: 'footer_primary',
                  })
                }
                className="px-6 py-3.5 rounded-xl bg-[#00A67E] hover:bg-[#00A67E]/90 text-[#160F1D] font-bold text-sm sm:text-base flex items-center gap-2 shadow-lg shadow-[#00A67E]/20 transition-all"
              >
                <FileText className="w-4 h-4" />
                <span>Abrir Guia Norteador 360º</span>
              </a>

              <a
                href={HUB_CONFIG.links.agendaGoogleMeet}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackEvent({
                    action: 'cta_google_meet_click',
                    category: 'conversion',
                    label: 'footer_calendar',
                  })
                }
                className="px-6 py-3.5 rounded-xl bg-[#2D1B36] hover:bg-[#382244] border border-[#D4AF37]/50 text-[#FAF8F5] font-semibold text-sm sm:text-base flex items-center gap-2 transition-all"
              >
                <Calendar className="w-4 h-4 text-[#D4AF37]" />
                <span>Agendar no Google Meet</span>
              </a>

              <a
                href={HUB_CONFIG.links.whatsappBusiness}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackEvent({
                    action: 'cta_whatsapp_click',
                    category: 'conversion',
                    label: 'footer_whatsapp',
                  })
                }
                className="px-6 py-3.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-[#FAF8F5] font-semibold text-sm sm:text-base flex items-center gap-2 transition-all"
              >
                <MessageCircle className="w-4 h-4 text-[#00A67E]" />
                <span>Falar no WhatsApp</span>
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER EDITORIAL LIMPO COM DADOS NAP (NAME, ADDRESS, PHONE) PARA O GOOGLE MEU NEGÓCIO */}
      <footer className="border-t border-white/10 bg-[#110B17] py-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-6 text-xs text-[#FAF8F5]/65">
          <div className="flex items-center gap-3">
            <Droplets className="w-5 h-5 text-[#D4AF37]" />
            <div>
              <p className="font-semibold text-[#FAF8F5]">
                Encontro d&apos;água - hub digital · Fundadora: Lídi Moura
              </p>
              <p>&ldquo;Reflorestando o digital tornando a tecnologia acessível e sustentável.&rdquo;</p>
              <p className="text-[11px] text-[#FAF8F5]/50 mt-0.5">
                Manaus, AM — Brasil · WhatsApp Business: +55 (41) 99255-7600 · encontrodaguahub@gmail.com
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <a
              href="https://encontrodagua.com"
              className="hover:text-[#00A67E] transition-colors"
            >
              encontrodagua.com
            </a>
            <a
              href="https://hub.encontrodagua.com"
              className="hover:text-[#D4AF37] transition-colors"
            >
              hub.encontrodagua.com
            </a>
            <a
              href={HUB_CONFIG.links.cartaoLinkDagua}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#D4AF37] transition-colors"
            >
              Cartão Link d&apos;Água
            </a>
            <a
              href={HUB_CONFIG.links.linkedinFounder}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#D4AF37] transition-colors"
            >
              LinkedIn
            </a>
            <a
              href={HUB_CONFIG.links.githubOrg}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#D4AF37] transition-colors"
            >
              GitHub Org
            </a>
          </div>
        </div>
      </footer>

      {/* MODAL DE VÍDEO DEMO */}
      {activeVideoModal && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setActiveVideoModal(null)}
        >
          <div
            className="relative w-full max-w-3xl rounded-2xl bg-[#160F1D] border border-[#D4AF37]/40 overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 bg-[#2D1B36] flex items-center justify-between border-b border-white/10">
              <span className="text-xs sm:text-sm font-bold text-[#FAF8F5] flex items-center gap-2">
                <Play className="w-4 h-4 text-[#D4AF37]" />
                Demonstração Real — Encontro d&apos;água - hub digital
              </span>
              <button
                onClick={() => setActiveVideoModal(null)}
                className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-xs text-[#FAF8F5]"
              >
                Fechar ✕
              </button>
            </div>
            <div className="aspect-video bg-black flex items-center justify-center">
              <video
                src={activeVideoModal}
                controls
                autoPlay
                className="w-full h-full object-contain"
              >
                Seu navegador não suporta a reprodução de vídeo.
              </video>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LandingPage;
