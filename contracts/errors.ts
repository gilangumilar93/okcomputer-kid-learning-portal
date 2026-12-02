export class AppError extends Error {
  public statusCode: number;
  public code?: string;

  constructor(
    message: string,
    statusCode: number = 500,
    code?: string,
  ) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.code = code;
  }
}

export const Errors = {
  unauthorized: (message = "Unauthorized") => new AppError(message, 401, "UNAUTHORIZED"),
  forbidden: (message = "Forbidden") => new AppError(message, 403, "FORBIDDEN"),
  notFound: (message = "Not found") => new AppError(message, 404, "NOT_FOUND"),
  badRequest: (message = "Bad request") => new AppError(message, 400, "BAD_REQUEST"),
};
