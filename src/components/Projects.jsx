import { lazy, Suspense, useCallback, useMemo, useState } from 'react';
import { projectCategories } from '../data/projects';
import useProjects from '../hooks/useProjects';
import { Curl } from './Decor';

const ProjectModal = lazy(() => import('./ProjectModal'));

export default function Projects() {
  const { status, projects } = useProjects();
  const [filter, setFilter] = useState('All');
  const [selected, setSelected] = useState(null);

  const visibleProjects = useMemo(() => {
    const base = projects.filter((p) => !p.sample);
    const list = base.length ? base : projects;
    return filter === 'All' ? list : list.filter((p) => p.category === filter);
  }, [filter, projects]);

  const categories = useMemo(
    () => projectCategories.filter((c) => c === 'All' || projects.some((p) => !p.sample && p.category === c)),
    [projects]
  );

  const close = useCallback(() => setSelected(null), []);

  return (
    <section id="projects" className="scroll-mt-16 bg-white">
      <div className="border-b border-hairline px-6 pb-10 pt-16 sm:px-10 md:px-14 md:pt-20">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <h2 className="h-section">
            Explore My Top<br />
            <span className="inline-flex items-center gap-4">Creations <Curl className="mt-2 h-8 w-12 text-ink/70" /></span>
          </h2>

          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter projects">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                aria-pressed={filter === cat}
                onClick={() => setFilter(cat)}
                className={
                  filter === cat
                    ? 'bg-cobalt px-4 py-2 text-[13px] font-medium text-white transition-colors'
                    : 'border border-hairline px-4 py-2 text-[13px] font-medium text-ink transition-colors hover:border-cobalt hover:text-cobalt'
                }
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {status === 'loading' ? (
        <div className="p-12 text-center text-sm text-muted">Loading projects…</div>
      ) : !visibleProjects.length ? (
        <div className="p-12 text-center text-sm text-muted">No projects published yet. Check back soon.</div>
      ) : (
        <div className="divide-y divide-hairline">
          {visibleProjects.map((proj, idx) => {
            const reversed = idx % 2 === 1;
            return (
              <article key={proj.id} className="grid grid-cols-1 items-center gap-8 px-6 py-12 sm:px-10 md:px-14 md:py-16 lg:grid-cols-12 lg:gap-10">
                <div className={`lg:col-span-5 ${reversed ? 'lg:order-2 lg:pl-10' : 'lg:order-1 lg:pr-10'}`}>
                  <p className="text-[13px] font-medium text-muted">{proj.category}</p>
                  <h3 className="mt-3 text-[32px] font-medium leading-[1.15] tracking-[-0.015em] sm:text-[40px]">
                    {proj.title}
                  </h3>
                  <p className="mt-4 max-w-[420px] text-[14.5px] leading-[1.65] text-muted">{proj.description}</p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {(proj.stack || []).map((s) => (
                      <span key={s} className="rounded-full bg-ice px-2.5 py-1 text-[11.5px] font-medium text-ink/80">{s}</span>
                    ))}
                  </div>
                  <div className="mt-7 flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setSelected(proj)}
                      aria-label={`View details for ${proj.title}`}
                      className="inline-flex h-10 w-16 items-center justify-center rounded-full border border-ink/60 text-[15px] text-ink transition-all hover:border-cobalt hover:bg-cobalt hover:text-white"
                    >
                      ↗
                    </button>
                    {proj.live && (
                      <a href={proj.live} target="_blank" rel="noopener noreferrer" className="text-[13px] font-semibold text-cobalt hover:underline">
                        Live Demo ↗
                      </a>
                    )}
                  </div>
                </div>

                <div className={`lg:col-span-7 ${reversed ? 'lg:order-1' : 'lg:order-2'}`}>
                  <button
                    type="button"
                    onClick={() => setSelected(proj)}
                    className={`group flex min-h-[260px] w-full items-center justify-center rounded-[8px] p-5 text-left sm:min-h-[360px] sm:p-10 ${reversed ? 'project-stage-bl' : 'project-stage-br'}`}
                  >
                    {proj.image ? (
                      <img src={proj.image} alt={proj.title} className="aspect-video w-full rounded-xl object-cover shadow-2xl transition-transform duration-500 group-hover:scale-[1.02]" />
                    ) : (
                      <div className="mx-auto w-full max-w-[440px] -rotate-[2.5deg] rounded-xl bg-[#0D1322] p-6 text-white shadow-2xl transition-transform duration-500 group-hover:rotate-0">
                        <div className="flex items-center justify-between border-b border-white/10 pb-3 text-[11px] text-white/60">
                          <span className="font-semibold text-white">{proj.category}</span>
                          
                        </div>
                        <p className="mt-4 text-[22px] font-semibold leading-snug">{proj.title}</p>
                        <p className="mt-2 text-[12.5px] leading-relaxed text-white/70">{proj.description}</p>
                        <div className="mt-5 flex flex-wrap gap-2">
                          {(proj.stack || []).slice(0, 3).map((s) => (
                            <span key={s} className="rounded-md bg-white/10 px-2.5 py-1 text-[11px] font-medium text-white/90">{s}</span>
                          ))}
                        </div>
                      </div>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {selected && (
        <Suspense fallback={null}>
          <ProjectModal project={selected} onClose={close} />
        </Suspense>
      )}
    </section>
  );
}
