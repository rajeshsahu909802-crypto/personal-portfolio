// Copies the real projects from the frontend file (src/data/projects.js) into MongoDB, as PUBLISHED.
// "Sample placeholder" entries are skipped. Safe to run many times (it updates by title).
import { assertEnv } from '../config/env.js';
import { connectDB, disconnectDB } from '../config/db.js';
import { Project } from '../models/index.js';
import { slugify } from '../utils/slug.js';
import { projects } from '../../../src/data/projects.js';

try {
  assertEnv();
  await connectDB();
  const real = projects.filter((p) => !p.sample);
  for (const [i, p] of real.entries()) {
    const doc = {
      title: p.title,
      slug: slugify(p.title),
      description: p.description,
      details: p.details || '',
      features: p.features || [],
      stack: p.stack || [],
      category: p.category,
      github: p.github || '',
      live: p.live || '',
      status: 'completed',
      published: true,
      featured: i === 0,
      order: i,
    };
    const res = await Project.updateOne({ slug: doc.slug }, { $set: doc }, { upsert: true });
    console.log(`${res.upsertedCount ? '+ added  ' : '~ updated'} ${p.title}`);
  }
  console.log(`✔ Done (${real.length} projects)`);
} catch (err) {
  console.error(`✖ ${err.message}`);
  process.exitCode = 1;
} finally {
  await disconnectDB().catch(() => {});
}
