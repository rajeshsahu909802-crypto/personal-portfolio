import { useState } from 'react';
import { certifications } from '../data/certifications';
import { education } from '../data/education';
import { journey } from '../data/journey';
import { Curl } from './Decor';

const MARQUEE = ['React.js', 'Node.js', 'MongoDB', 'Express.js', 'AWS Academy', 'Cisco Cyber', 'Tailwind CSS', 'Generative AI'];
const CARD = 'flex min-w-0 flex-col justify-between rounded-[18px] border border-white/10 bg-white/[0.11] p-6 sm:p-8';
const TAG = 'inline-block rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.06em]';

export default function Certifications() {
  const [tab, setTab] = useState('certs');
  const [all, setAll] = useState(false);
  const shown = all ? certifications : certifications.slice(0, 4);
  const tabClass = (on) => `border px-4 py-2.5 text-[13px] font-medium transition-colors ${on ? 'border-white bg-white text-cobalt' : 'border-white/50 hover:border-white'}`;

  return (
    <section id="certifications" className="scroll-mt-16 border-t border-hairline bg-cobalt text-white">
      <div className="px-6 pb-12 pt-16 sm:px-10 md:px-14 md:pt-20">
        <div className="mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <h2 className="h-section">
            See My<br />
            <span className="inline-flex items-center gap-4">Credentials <Curl className="mt-2 h-8 w-12 text-white/80" /></span>
          </h2>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Choose content">
            <button type="button" aria-pressed={tab === 'certs'} onClick={() => setTab('certs')} className={tabClass(tab === 'certs')}>Certifications ({certifications.length})</button>
            <button type="button" aria-pressed={tab === 'journey'} onClick={() => setTab('journey')} className={tabClass(tab === 'journey')}>Education &amp; Journey</button>
          </div>
        </div>

        {tab === 'certs' ? (
          <>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {shown.map((c) => (
                <article key={c.id} className={CARD}>
                  <div>
                    <p className={TAG}>{c.category}</p>
                    <h3 className="mt-5 text-[20px] font-normal leading-[1.4] sm:text-[23px]">{c.title}</h3>
                  </div>
                  <div className="mt-7 flex items-end justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-[14px] font-semibold">{c.issuer}</p>
                      <p className="mt-0.5 text-[12px] text-white/80">{c.date}{c.hours ? ` · ${c.hours}` : ''}</p>
                      {c.credentialUrl && (
                        <a href={c.credentialUrl} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-[13px] font-semibold underline underline-offset-4">Verify ↗</a>
                      )}
                    </div>
                    {c.image && (
                      <a href={c.image} target="_blank" rel="noopener noreferrer" aria-label={`View certificate: ${c.title}`} className="shrink-0">
                        <img src={c.image} alt="" loading="lazy" className="h-14 w-14 rounded-full border-2 border-white/50 object-cover transition-transform hover:scale-110" />
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </div>
            {certifications.length > 4 && (
              <div className="mt-8 flex justify-center">
                <button type="button" aria-expanded={all} onClick={() => setAll((v) => !v)} className={tabClass(false)}>{all ? 'Show less' : 'Explore All'} <span aria-hidden="true">↗</span></button>
              </div>
            )}
          </>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {education.map((ed) => (
              <article key={ed.id} className={CARD}>
                <div>
                  <p className={TAG}>Education</p>
                  <h3 className="mt-5 text-[21px] font-medium leading-[1.35]">{ed.degree}</h3>
                  <p className="mt-2 text-[14px] text-white/85">{ed.institution} · {ed.place}</p>
                </div>
                <p className="mt-6 border-t border-white/15 pt-4 text-[12px] text-white/80">{ed.coursework.join(' · ')}</p>
              </article>
            ))}
            {journey.filter((j) => !j.placeholder).map((j) => (
              <article key={j.id} className={CARD}>
                <div>
                  <p className={TAG}>{j.type}</p>
                  <h3 className="mt-5 text-[21px] font-medium leading-[1.35]">{j.title}</h3>
                  <p className="mt-3 text-[14px] leading-[1.7] text-white/85">{j.text}</p>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      <div className="select-none overflow-hidden pb-10 pt-4" aria-hidden="true">
        <div className="marquee-track font-display text-[28px] sm:text-[38px]">
          {[...MARQUEE, ...MARQUEE].map((item, i) => (
            <span key={i} className="inline-flex items-center whitespace-nowrap">
              <span className={i % 2 ? 'italic text-white/40' : ''}>{item}</span>
              <span className="mx-8 text-sm">✦</span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
