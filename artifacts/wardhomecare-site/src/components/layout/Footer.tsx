import { Link } from 'wouter';
import { BrandLogo } from '@/components/BrandLogo';
import { BRAND, CONTACT, NAV, SAFETY } from '@/lib/brand';

export function Footer() {
  return (
    <footer className="bg-night text-paper pt-28 pb-12 selection:bg-clay selection:text-paper">
      <div className="container-wide">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 lg:gap-8 mb-20">
          
          <div className="lg:col-span-5 flex flex-col items-start">
            <Link href="/" aria-label="Ward Home Care home" className="group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clay focus-visible:ring-offset-4 rounded-sm transition-colors duration-300 text-paper mb-12">
              <BrandLogo plate markClassName="h-[4.5rem] sm:h-24" className="transition-opacity group-hover:opacity-90" />
            </Link>
            <p className="font-serif text-3xl lg:text-4xl leading-snug mb-8 max-w-md text-balance text-paper">
              A place to Belong.
              <span className="block italic">A Life to Thrive.</span>
            </p>
            <p className="text-paper/60 text-lg max-w-sm leading-relaxed font-light">
              {BRAND.tagline}
            </p>
            <p className="mt-6 text-paper/50 text-sm font-light leading-relaxed">
              {CONTACT.addressLines.join(', ')}
              <span className="block mt-1">{CONTACT.email}</span>
            </p>
          </div>

          <div className="lg:col-span-2 lg:col-start-8">
            <h3 className="font-sans font-medium tracking-[0.2em] text-[10px] uppercase mb-8 text-sand">Organization</h3>
            <ul className="flex flex-col gap-5">
              {NAV.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-paper/70 hover:text-paper text-sm transition-colors link-editorial pb-1">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h3 className="font-sans font-medium tracking-[0.2em] text-[10px] uppercase mb-8 text-sand">Support</h3>
            <ul className="flex flex-col gap-5">
              <li><Link href="/resources" className="text-paper/70 hover:text-paper text-sm transition-colors link-editorial pb-1">Resources</Link></li>
              <li><Link href="/faq" className="text-paper/70 hover:text-paper text-sm transition-colors link-editorial pb-1">FAQ</Link></li>
              <li><Link href="/connect" className="text-paper/70 hover:text-paper text-sm transition-colors link-editorial pb-1">Contact us</Link></li>
            </ul>
          </div>

        </div>

        <div className="grid gap-12 border-t border-paper/15 py-12 md:grid-cols-2">
          <div>
            <h3 className="font-sans text-lg font-medium text-paper">Complaints & concerns</h3>
            <p className="mt-3 max-w-md text-sm font-light leading-relaxed text-paper/70">
              For a concern about services or a decision, contact Marion County Intellectual & Developmental Disabilities, or Oregon Department of Human Services licensing. You do not have to contact Ward Home Care first.
            </p>
            <p className="mt-4 text-sm font-light leading-relaxed text-paper/80">
              <a className="text-paper link-editorial pb-0.5" href={SAFETY.county.phoneHref}>
                {SAFETY.county.phone}
              </a>
              <span className="mt-1 block text-paper/60">Marion County IDD, Salem</span>
            </p>
            <p className="mt-3 text-sm font-light leading-relaxed text-paper/80">
              <a className="text-paper link-editorial pb-0.5" href={SAFETY.licensing.phoneHref}>
                {SAFETY.licensing.phone}
              </a>
              <span className="mt-1 block text-paper/60">ODHS Developmental Disabilities Licensing</span>
            </p>
          </div>
          <div>
            <h3 className="font-sans text-lg font-medium text-paper">Report suspected abuse</h3>
            <p className="mt-3 max-w-md text-sm font-light leading-relaxed text-paper/70">
              Ward Home Care staff are mandatory reporters of suspected abuse of adults with intellectual or developmental disabilities. If you suspect abuse, call the statewide hotline. If someone is in danger now, call 911.
            </p>
            <p className="mt-4 text-sm font-light">
              <a className="text-paper link-editorial pb-0.5" href={SAFETY.abuse.phoneHref}>
                {SAFETY.abuse.phone}
              </a>
            </p>
          </div>
        </div>

        <div className="border-t border-paper/15 pt-10 flex flex-col md:flex-row items-center justify-between gap-6 text-sm text-paper/70 font-light tracking-wide">
          <p>© {new Date().getFullYear()} {BRAND.legalName} All rights reserved.</p>
          <div className="flex gap-8">
            <Link href="/privacy" className="hover:text-paper transition-colors">Privacy Policy</Link>
            <Link href="/accessibility" className="hover:text-paper transition-colors">Accessibility</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
