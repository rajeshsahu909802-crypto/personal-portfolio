import { Certificate, Feedback, Message, Project, Visit } from '../models/index.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Every number here is computed from MongoDB at request time. Nothing is hardcoded.
export const overview = asyncHandler(async (_req, res) => {
  const now = new Date();
  const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 11, 1)); // first day, 11 months ago

  const [
    pageViews,
    uniqueVisitorsAgg,
    projectTotals,
    projectsByCategory,
    certTotals,
    certsByCategory,
    feedbackTotal,
    feedbackNew,
    ratingAgg,
    messagesTotal,
    messagesUnread,
    recentVisits,
    recentFeedback,
    monthlyAgg,
  ] = await Promise.all([
    Visit.countDocuments(),
    Visit.aggregate([{ $group: { _id: '$visitorHash' } }, { $count: 'n' }]),
    Project.aggregate([
      { $group: { _id: null, total: { $sum: 1 }, published: { $sum: { $cond: ['$published', 1, 0] } }, featured: { $sum: { $cond: ['$featured', 1, 0] } } } },
    ]),
    Project.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }, { $sort: { count: -1 } }]),
    Certificate.aggregate([{ $group: { _id: null, total: { $sum: 1 }, published: { $sum: { $cond: ['$published', 1, 0] } } } }]),
    Certificate.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }, { $sort: { count: -1 } }]),
    Feedback.countDocuments(),
    Feedback.countDocuments({ status: 'new' }),
    Feedback.aggregate([{ $group: { _id: null, avg: { $avg: '$rating' } } }]),
    Message.countDocuments(),
    Message.countDocuments({ isRead: false }),
    Visit.find().sort({ createdAt: -1 }).limit(8).select('path section device referrer createdAt').lean(), // no hashes, no IPs
    Feedback.find().sort({ createdAt: -1 }).limit(5).select('name category rating subject status createdAt').lean(),
    Visit.aggregate([
      { $match: { createdAt: { $gte: start } } },
      { $group: { _id: { y: { $year: '$createdAt' }, m: { $month: '$createdAt' } }, views: { $sum: 1 }, visitors: { $addToSet: '$visitorHash' } } },
      { $project: { views: 1, visitors: { $size: '$visitors' } } },
    ]),
  ]);

  // Build a full 12-month series (months with no visits show 0 instead of being missing).
  const byKey = new Map(monthlyAgg.map((r) => [`${r._id.y}-${r._id.m}`, r]));
  const monthlyVisitors = Array.from({ length: 12 }, (_, i) => {
    const d = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + i, 1));
    const hit = byKey.get(`${d.getUTCFullYear()}-${d.getUTCMonth() + 1}`);
    return { month: `${MONTHS[d.getUTCMonth()]} ${String(d.getUTCFullYear()).slice(2)}`, views: hit?.views ?? 0, visitors: hit?.visitors ?? 0 };
  });

  const p = projectTotals[0] ?? { total: 0, published: 0, featured: 0 };
  const c = certTotals[0] ?? { total: 0, published: 0 };

  res.json({
    success: true,
    data: {
      stats: {
        visitors: uniqueVisitorsAgg[0]?.n ?? 0,
        pageViews,
        projects: p.total,
        projectsPublished: p.published,
        projectsFeatured: p.featured,
        certificates: c.total,
        certificatesPublished: c.published,
        feedback: feedbackTotal,
        feedbackNew,
        averageRating: ratingAgg[0] ? Math.round(ratingAgg[0].avg * 10) / 10 : null,
        messages: messagesTotal,
        unreadMessages: messagesUnread,
      },
      monthlyVisitors,
      projectsByCategory: projectsByCategory.map((r) => ({ name: r._id, count: r.count })),
      certificatesByCategory: certsByCategory.map((r) => ({ name: r._id, count: r.count })),
      recentVisits,
      recentFeedback,
      generatedAt: new Date().toISOString(),
    },
  });
});
