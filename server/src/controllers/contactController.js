import mongoose from 'mongoose';
import { Message } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { cleanText } from '../middleware/sanitize.js';

export const submitContact = asyncHandler(async (req, res) => {
  const doc = await Message.create({
    name: cleanText(req.body.name),
    email: req.body.email.trim().toLowerCase(),
    subject: cleanText(req.body.subject),
    message: cleanText(req.body.message),
  });
  res.status(201).json({
    success: true,
    message: 'Message received. Thank you for reaching out!',
    data: { id: doc._id, createdAt: doc.createdAt },
  });
});

export const listMessages = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.unread === 'true') filter.isRead = false;
  if (req.query.status && ['new', 'in-progress', 'replied', 'closed'].includes(req.query.status)) {
    filter.status = req.query.status;
  }
  const [items, total, unread] = await Promise.all([
    Message.find(filter).sort({ createdAt: -1 }).limit(100).lean(),
    Message.countDocuments(filter),
    Message.countDocuments({ isRead: false }),
  ]);
  res.json({ success: true, data: items, meta: { total, unread } });
});

export const updateMessage = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new ApiError(400, 'Invalid message ID');
  const patch = {};
  if (typeof req.body.isRead === 'boolean') patch.isRead = req.body.isRead;
  if (req.body.status) patch.status = req.body.status;
  const updated = await Message.findByIdAndUpdate(req.params.id, patch, { new: true, runValidators: true }).lean();
  if (!updated) throw new ApiError(404, 'Message not found');
  res.json({ success: true, data: updated });
});

export const deleteMessage = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new ApiError(400, 'Invalid message ID');
  const deleted = await Message.findByIdAndDelete(req.params.id);
  if (!deleted) throw new ApiError(404, 'Message not found');
  res.json({ success: true, message: 'Message deleted' });
});
