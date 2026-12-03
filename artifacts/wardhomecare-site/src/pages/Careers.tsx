import { useEffect, useRef } from 'react';
import { CalendarCheck, Car, IdCard, Languages, PiggyBank, ShieldCheck, Stethoscope, type LucideIcon } from 'lucide-react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { SEO } from '@/components/SEO';
import { ApplicationForm } from '@/components/careers/ApplicationForm';
import { CurveDefs, OrganicSectionBottom, OrganicSectionTop } from '@/components/home/curves';
import { PageProgress } from '@/components/home/experience';
import { RevealText } from '@/components/home/motion';
import { CAREERS } from '@/lib/brand';

const IVORY = '#f3efe6';
const FOREST = '#24302a';

const PERK_ICONS: Record<(typeof CAREERS.perks)[number], LucideIcon> = {
  '401K Retirement and Savings': PiggyBank,
  'Paid Time Off & Sick Pay': CalendarCheck,
  'Medical, Dental, Vision insurance': Stethoscope,
};

const REQUIREMENT_ICONS: Record<(typeof CAREERS.requirements)[number], LucideIcon> = {
  'Must be at least 18 years old': IdCard,
  'Pass a Department of Human Services background check': ShieldCheck,
  'Be able to read, write and speak fluent English': Languages,
  'A clean DMV driving record check (optional depending on position)': Car,
};

export default function Careers() {
  useEffect(() => {
    const links = [
      { href: '/images/careers/workspace.webp', media: '(max-width: 1023px)' },
      { href: '/images/careers/desk.webp', media: '(min-width: 1024px)' },
    ].map(({ href, media }) => {
      const link = document.createElement('link');
      link.rel = 'preload';
      link.as = 'image';
      link.href = href;
      link.type = 'image/webp';
      link.media = media;
      document.head.appendChild(link);
      return link;
    });
    return () => links.forEach((link) => link.remove());
  }, []);

  return (
    <>
      <SEO
        title="Careers"
        description="Ward Home Care is hiring Direct Support Professionals in Salem, Oregon. Review the perks and requirements, then complete the employment application."
      />
      <PageProgress />
      <CurveDefs />
      <CareersHero />
      <Role />
      <Application />
    </>
  );
}

function CareersHero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion() === true;
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const imageY = useTransform(scrollYProgress, [0, 1], reduce ? ['0%', '0%'] : ['0%', '8%']);
  const waveY = useTransform(scrollYProgress, [0, 1], reduce ? ['0%', '0%'] : ['18%', '-28%']);

  return (
    <section ref={ref} className="relative min-h-[100svh] overflow-hidden bg-night text-paper">
      <motion.div className="absolute inset-[-6%]" style={{ y: imageY }}>
        <picture className="block h-full w-full lg:hidden">
          <source srcSet="/images/careers/workspace.webp" type="image/webp" />
          <img
            src="/images/careers/workspace.jpg"
            alt="A laptop on a wooden desk, its screen showing a team icon"
            className="h-full w-full object-cover object-center"
            loading="eager"
            decoding="async"
            fetchPriority="high"
            draggable={false}
          />
        </picture>
        <picture className="hidden h-full w-full lg:block">
          <source srcSet="/images/careers/desk.webp" type="image/webp" />
          <img
            src="/images/careers/desk.jpg"
            alt=""
            className="h-full w-full object-cover object-[68%_center]"
            decoding="async"
            draggable={false}
          />
        </picture>
      </motion.div>
      <div className="absolute inset-0 bg-gradient-to-t from-night/80 via-night/10 to-night/25" />
      <div className="relative z-10 flex min-h-[100svh] items-end">
        <div className="container-wide w-full pb-28 pt-32">
          <p className="hero-eyebrow font-sans">Careers</p>
          <h1 className="mt-5 whitespace-nowrap font-serif text-[clamp(40px,8vw,104px)] leading-none tracking-tight">
            <RevealText immediate className="inline">
              Join the{' '}
            </RevealText>
            <RevealText immediate delay={0.12} className="inline italic text-ivory">
              WHC team.
            </RevealText>
          </h1>
        </div>
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20">
        <div className="absolute inset-x-0 bottom-0 h-20 bg-ivory" />
        <motion.div style={{ y: waveY }} className="relative">
          <OrganicSectionBottom fill={IVORY} variant="wave" />
        </motion.div>
      </div>
    </section>
  );
}

function Role() {
  return (
    <section className="overflow-hidden bg-ivory pb-24 pt-8 text-ink lg:pb-32 lg:pt-12">
      <div className="container-wide grid gap-16 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <p className="font-sans text-[11px] font-medium uppercase tracking-[0.28em] text-moss">Now hiring</p>
          <h2 className="mt-4 font-serif text-[clamp(40px,5vw,72px)] leading-[0.95] tracking-tight">
            <RevealText>Direct Support</RevealText>
            <RevealText delay={0.1} className="italic">
              Professionals.
            </RevealText>
          </h2>
          <p className="mt-8 max-w-xl text-base font-light leading-relaxed text-ink-soft">{CAREERS.intro}</p>
        </div>
        <div className="grid gap-12 sm:grid-cols-2 lg:col-span-5 lg:col-start-8">
          <div>
            <p className="font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-moss">Perks</p>
            <ul className="mt-5 space-y-4">
              {CAREERS.perks.map((perk) => {
                const Icon = PERK_ICONS[perk];
                return (
                  <li key={perk} className="flex items-start gap-3 text-base font-light leading-relaxed">
                    <Icon className="mt-0.5 h-5 w-5 shrink-0 text-moss" strokeWidth={1.5} aria-hidden />
                    <span>{perk}</span>
                  </li>
                );
              })}
            </ul>
          </div>
          <div>
            <p className="font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-moss">Requirements</p>
            <ul className="mt-5 space-y-4">
              {CAREERS.requirements.map((item) => {
                const Icon = REQUIREMENT_ICONS[item];
                return (
                  <li key={item} className="flex items-start gap-3 text-base font-light leading-relaxed">
                    <Icon className="mt-0.5 h-5 w-5 shrink-0 text-moss" strokeWidth={1.5} aria-hidden />
                    <span>{item}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

function Application() {
  return (
    <section id="apply" className="relative scroll-mt-24 bg-forest text-ivory">
      <OrganicSectionTop fill={FOREST} variant="swoop" className="-mt-16 md:-mt-28" />
      <div className="container-wide grid gap-12 pb-28 lg:grid-cols-12 lg:pb-36">
        <div className="lg:sticky lg:top-28 lg:col-span-4 lg:self-start">
          <p className="font-sans text-[11px] font-medium uppercase tracking-[0.28em] text-sand">Application</p>
          <h2 className="mt-4 font-serif text-[clamp(40px,4.5vw,64px)] leading-[0.95] tracking-tight">
            <RevealText>Application for</RevealText>
            <RevealText delay={0.1} className="italic">
              employment.
            </RevealText>
          </h2>
          <p className="mt-6 max-w-sm text-base font-light leading-relaxed text-ivory/75">
            The same questions as the paper application, one part at a time. Your answers are emailed to the office. They are not saved on this website.
          </p>
        </div>
        <div className="lg:col-span-8">
          <ApplicationForm />
        </div>
      </div>
    </section>
  );
}
