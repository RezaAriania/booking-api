import type { ErrorRequestHandler } from 'express';
import { Prisma } from '../generated/prisma/client';
import { AppError, ValidationError } from '../common/errors';

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  // ۱. خطاهای اختصاصی برنامه (AppError)
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      error: {
        code: err.code,
        message: err.message,
        ...(err instanceof ValidationError && { details: err.details }),
      },
    });
  }

  // ۲. خطاهای دیتابیس (Prisma)
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    const meta = err.meta ?? {};
    
    const databaseCode = typeof meta.code === 'string' ? meta.code : undefined;
    const databaseError = typeof meta.database_error === 'string' ? meta.database_error : '';

    // نقض یکتایی (مثلاً ایمیل تکراری)
    const isUniqueConflict = err.code === 'P2002';

    // نقض محدودیت Exclusion (برای رزرو هم‌زمان)
    const isExclusionConflict =
      err.code === 'P2004' &&
      (err.message.includes('appointment_no_overlap') ||
        databaseError.includes('appointment_no_overlap'));

    // خطای Raw Query پستگرس
    const isRawQueryExclusionConflict =
      err.code === 'P2010' && databaseCode === '23P01';

    // ۱. خطای تداخل زمانی
    if (isExclusionConflict || isRawQueryExclusionConflict) {
      return res.status(409).json({
        error: {
          code: 'TIME_CONFLICT',
          message: 'This time slot is already booked. Please choose another time.',
        },
      });
    }

    // ۲. خطای ایمیل تکراری (بدون افشای اطلاعات دیتابیس)
    if (isUniqueConflict) {
      return res.status(409).json({
        error: {
          code: 'UNIQUE_CONFLICT',
          message: 'A record with this information already exists.',
        },
      });
    }
  }

  // ۳. خطاهای پیش‌بینی نشده
  console.error('[Unhandled Error]', err);
  return res.status(500).json({
    error: {
      code: 'INTERNAL_ERROR',
      message: 'Something went wrong',
    },
  });
};