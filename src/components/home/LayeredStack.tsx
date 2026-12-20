import type { PointerEvent } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { AudioWaveform, BrainCircuit, Container, Cpu } from 'lucide-react';
import type { Lang } from '../../i18n/config';
import type { SkillLayer } from '../../data/profile';
import { ui } from '../../i18n/ui';

interface LayeredStackProps {
  lang: Lang;
  layers: SkillLayer[];
}

const LAYER_ICONS = [BrainCircuit, AudioWaveform, Cpu, Container];

const EASE = [0.22, 1, 0.36, 1] as const;

function trackSpotlight(event: PointerEvent<HTMLElement>) {
  const el = event.currentTarget;
  const rect = el.getBoundingClientRect();
  el.style.setProperty('--sx', `${event.clientX - rect.left}px`);
  el.style.setProperty('--sy', `${event.clientY - rect.top}px`);
}

export default function LayeredStack({ lang, layers }: LayeredStackProps) {
  const t = ui[lang];
  const section = t.sections.stack;
  const reduceMotion = useReducedMotion();

  const gridVariants = {
    hidden: {},
    show: {
      transition: { staggerChildren: reduceMotion ? 0 : 0.09 },
    },
  };

  const cardVariants = {
    hidden: { opacity: 0, y: reduceMotion ? 0 : 22 },
    show: {
      opacity: 1,
      y: 0,
      transition: { duration: reduceMotion ? 0 : 0.55, ease: EASE },
    },
  };

  return (
    <section
      id="stack"
      data-section="stack"
      className="relative scroll-mt-24 py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10">
        <header className="max-w-3xl" data-section-header>
          <div className="section-eyebrow">
            <span dir="ltr" className="section-index">
              02<span className="section-slash"> //</span>
            </span>
            <span className="section-label">{section.eyebrow}</span>
            <span className="section-rule" aria-hidden="true" />
          </div>
          <h2 className="section-title">{section.title}</h2>
          <p className="section-lead">{section.lead}</p>
        </header>

        <motion.div
          variants={gridVariants}
          initial={reduceMotion ? false : 'hidden'}
          whileInView="show"
          viewport={{ once: true, amount: 0.15 }}
          className="mt-12 grid gap-4 sm:gap-5 lg:grid-cols-2"
        >
          {layers.map((layer, index) => {
            const Icon = LAYER_ICONS[index % LAYER_ICONS.length] ?? BrainCircuit;
            const tag = `${t.stack.layerPrefix}${Number(layer.index)}`;
            return (
              <motion.article
                key={layer.id}
                variants={cardVariants}
                onPointerMove={trackSpotlight}
                data-layer-card={layer.id}
                className="spot-card group flex h-full flex-col rounded-2xl border border-border-subtle bg-bg-surface p-6 transition-[background-color,border-color] duration-300 hover:bg-bg-elevated/35 sm:p-7"
              >
                <span aria-hidden="true" className="spot-border" />
                <span aria-hidden="true" className="spot-surface" />

                <div className="relative flex items-start gap-3.5">
                  <span
                    aria-hidden="true"
                    className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-border-subtle bg-bg-elevated/70 text-accent-primary transition-colors duration-300 group-hover:border-accent-primary/40"
                  >
                    <Icon className="h-5 w-5" strokeWidth={1.7} />
                  </span>
                  <div className="min-w-0">
                    <p
                      dir="ltr"
                      className="font-mono text-[10.5px] font-semibold leading-none tracking-[0.2em] text-accent-primary"
                    >
                      {tag}
                    </p>
                    <h3 className="mt-1.5 text-lg font-semibold leading-snug tracking-[-0.015em] text-text-primary sm:text-xl">
                      {layer.title[lang]}
                    </h3>
                  </div>
                </div>

                <p className="relative mt-4 max-w-[52ch] text-[14px] leading-relaxed text-text-secondary">
                  {layer.description[lang]}
                </p>

                <ul
                  className="relative mt-6 flex flex-wrap gap-2"
                  aria-label={t.stack.toolsLabel}
                >
                  {layer.tools[lang].map((tool) => (
                    <li key={tool}>
                      <span className="inline-flex items-center rounded-md border border-border-subtle bg-bg-primary/60 px-2 py-1 font-mono text-[11px] leading-none text-text-secondary transition-[color,border-color,background-color] duration-200 group-hover:border-border-strong hover:border-accent-primary/50 hover:bg-accent-primary/10 hover:text-text-primary">
                        {tool}
                      </span>
                    </li>
                  ))}
                </ul>
              </motion.article>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
