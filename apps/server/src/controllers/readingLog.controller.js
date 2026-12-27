import * as readingLogService from '../services/readingLog.service.js';

export const createReadingLog = async (req, res, next) => {
  try { res.status(201).json({ success: true, data: await readingLogService.logReading(req.userId, req.body) }); } catch (error) { next(error); }
};
export const getReadingProgress = async (req, res, next) => {
  try { res.json({ success: true, data: await readingLogService.getProgress(req.userId) }); } catch (error) { next(error); }
};
