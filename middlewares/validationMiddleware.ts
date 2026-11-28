import { Request, Response, NextFunction } from 'express';
import { AnyObjectSchema, ValidationError } from 'yup';
import { ApiErrorField, sendApiError } from '../functions/apiErrors';

export const validation =
  (schema: AnyObjectSchema) =>
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      req.body = await schema.validate(req.body, {
        stripUnknown: true, // Prevents unexpected fields from reaching controllers
      });
      next();
    } catch (error: unknown) {
      if (error instanceof ValidationError) {
        const field = error.path?.split('.').pop() as ApiErrorField | undefined;

        return sendApiError(res, 400, 'VALIDATION_ERROR', error.message, {
          field,
        });
      }

      return sendApiError(res, 400, 'VALIDATION_ERROR', 'Invalid request body');
    }
  };
