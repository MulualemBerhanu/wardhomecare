import { Link } from 'wouter';
import { TriangleAlert } from 'lucide-react';
import { SEO } from '@/components/SEO';
import { CurveDefs } from '@/components/home/curves';
import { PageProgress } from '@/components/home/experience';
import { PosterHero } from '@/components/home/PosterHero';
import { RevealText } from '@/components/home/motion';
import { CONTACT, SAFETY } from '@/lib/brand';

const PLACES = [
  {
    index: '01',
    title: 'Crisis support',
    body: 'Ward Home Care is not a crisis center. If you or a loved one are experiencing an immediate medical or psychiatric emergency, please use these national resources.',
  },
  {
    index: '02',
    title: 'Referrals',
    body: 'We accept referrals through Marion County IDD. Admission decisions consider individual needs, preferences, home capacity, and applicable state requirements.',
  },
  {
    index: '03',
    title: 'Main office',
    body: '',
  },
  {
    index: '04',
    title: 'Complaints & concerns',
    body: '',
  },
  {
    index: '05',
    title: 'Report suspected abuse',
    body: '',
  },
] as const;

export default function Resources() {
  return (
    <>
      <SEO
        title="Resources & Support"
        description="Crisis lines, Marion County complaint contacts, and how to report suspected abuse of an adult with I/DD."
      />
      <PageProgress />
      <CurveDefs />
      <PosterHero
        label="Resources"
        folder="life"
        name="books"
        alt="A stack of books and a sprig of leaves on a wooden table in a sunlit living room"
        title={
          <>
            <RevealText immediate>Information</RevealText>
            <RevealText immediate delay={0.12} className="italic text-ivory">
              & Support
            </RevealText>
          </>
        }
      />
      <section className="bg-ivory pb-28 pt-8 text-ink lg:pb-40 lg:pt-12">
        <div className="container-wide">
          <p className="max-w-xl text-base font-light leading-relaxed text-ink-soft">
            Finding the right support can feel overwhelming. Below are crisis lines, the Marion County office that handles concerns about these services, and how to report suspected abuse.
          </p>
          <ol className="mt-16">
            {PLACES.map((place) => (
              <li key={place.index} className="grid gap-6 border-t border-ink/10 py-10 lg:grid-cols-12 lg:py-14">
                <p className="font-serif text-xl text-ink/30 lg:col-span-2">{place.index}</p>
                <h2 className="font-serif text-[clamp(32px,4vw,52px)] leading-[0.95] tracking-tight lg:col-span-4">{place.title}</h2>
                <div className="lg:col-span-5 lg:col-start-8">
                  {place.index === '01' ? <Crisis /> : null}
                  {place.index === '02' ? <Referrals body={place.body} /> : null}
                  {place.index === '03' ? <Office /> : null}
                  {place.index === '04' ? <Complaints /> : null}
                  {place.index === '05' ? <AbuseReport /> : null}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}

function Crisis() {
  return (
    <>
      <p className="text-base font-light leading-relaxed text-ink-soft">
        Ward Home Care is not a crisis center. If you or a loved one are experiencing an immediate medical or psychiatric emergency, please use these national resources.
      </p>
      <ul className="mt-6 space-y-4 text-base font-light leading-relaxed">
        <li>
          <a className="link-editorial pb-1" href="tel:988">
            988
          </a>
          <span className="text-ink-soft"> — National Suicide & Crisis Lifeline</span>
        </li>
        <li>
          <a className="link-editorial pb-1" href="tel:911">
            911
          </a>
          <span className="text-ink-soft"> — Emergency Services</span>
        </li>
        <li>
          <a className="link-editorial pb-1" href="sms:741741?body=HOME">
            Text HOME to 741741
          </a>
          <span className="text-ink-soft"> — Crisis Text Line</span>
        </li>
      </ul>
    </>
  );
}

function Referrals({ body }: { body: string }) {
  return (
    <>
      <p className="text-base font-light leading-relaxed text-ink-soft">{body}</p>
      <Link href="/admissions" className="mt-6 inline-block font-sans text-[11px] font-medium uppercase tracking-[0.2em] link-editorial pb-1">
        Admissions details
      </Link>
    </>
  );
}

function Office() {
  return (
    <>
      <p className="text-base font-light leading-relaxed text-ink-soft">
        {CONTACT.addressLines[0]}
        <br />
        {CONTACT.addressLines[1]}
      </p>
      <a href={CONTACT.emailHref} className="mt-4 inline-block text-base font-light link-editorial pb-1">
        {CONTACT.email}
      </a>
      <Link href="/connect" className="mt-6 block font-sans text-[11px] font-medium uppercase tracking-[0.2em] link-editorial pb-1">
        Contact us
      </Link>
    </>
  );
}

function Complaints() {
  return (
    <>
      <p className="text-base font-light leading-relaxed text-ink-soft">
        You may bring a concern about care, services, or a decision to Ward Home Care. You may also contact the county or the state directly. You do not have to speak with Ward Home Care first.
      </p>
      <div className="mt-6 space-y-5 text-base font-light leading-relaxed">
        <p>
          <span className="block text-ink">{SAFETY.county.name}</span>
          <a className="link-editorial pb-1" href={SAFETY.county.phoneHref}>
            {SAFETY.county.phone}
          </a>
          <span className="mt-1 block text-ink-soft">
            {SAFETY.county.addressLines[0]}
            <br />
            {SAFETY.county.addressLines[1]}
          </span>
        </p>
        <p>
          <span className="block text-ink">{SAFETY.licensing.name}</span>
          <a className="link-editorial pb-1" href={SAFETY.licensing.phoneHref}>
            {SAFETY.licensing.phone}
          </a>
          <span className="mt-2 block">
            <a className="break-all link-editorial pb-1" href={SAFETY.licensing.emailHref}>
              {SAFETY.licensing.email}
            </a>
          </span>
        </p>
      </div>
      <a
        href={SAFETY.county.complaintUrl}
        className="mt-6 inline-block font-sans text-[11px] font-medium uppercase tracking-[0.2em] link-editorial pb-1"
        target="_blank"
        rel="noopener noreferrer"
      >
        Marion County complaint form
      </a>
    </>
  );
}

function AbuseReport() {
  return (
    <div className="border border-clay/30 bg-paper px-6 py-6 sm:px-7">
      <div className="flex items-start gap-3">
        <TriangleAlert className="mt-0.5 h-5 w-5 shrink-0 text-clay" strokeWidth={1.5} aria-hidden />
        <div>
          <p className="font-sans text-sm font-medium text-clay">Mandatory abuse reporting</p>
          <p className="mt-3 text-base font-light leading-relaxed text-ink-soft">
            Ward Home Care staff are mandatory reporters of suspected abuse, neglect, wrongful restraint, financial exploitation, or verbal, physical, or sexual abuse of adults with intellectual or developmental disabilities.
          </p>
          <p className="mt-3 text-base font-light leading-relaxed text-ink-soft">
            If you suspect abuse, call the statewide hotline immediately. Reports can be made at any time, including anonymously. If someone is in danger now, call{' '}
            <a className="text-ink link-editorial pb-0.5" href="tel:911">
              911
            </a>{' '}
            or local law enforcement.
          </p>
          <a className="mt-4 inline-block text-ink link-editorial pb-1" href={SAFETY.abuse.phoneHref}>
            {SAFETY.abuse.phone}
          </a>
          <div className="mt-4">
            <a
              href={SAFETY.abuse.noticeUrl}
              className="font-sans text-[11px] font-medium uppercase tracking-[0.2em] link-editorial pb-1"
              target="_blank"
              rel="noopener noreferrer"
            >
              Oregon mandatory reporting notice
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
