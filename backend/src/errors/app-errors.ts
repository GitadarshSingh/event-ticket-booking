/** Base class for expected errors: each one knows which HTTP status to send. */
export class AppError extends Error {
  readonly statusCode: number;

  constructor(message: string, statusCode: number) {
    super(message);
    this.name = new.target.name;
    this.statusCode = statusCode;
  }
}

/** 400: the request data is invalid. */
export class ValidationError extends AppError {
  constructor(message: string) {
    super(message, 400);
  }
}

/** 401: not logged in, or wrong credentials. */
export class UnauthorizedError extends AppError {
  constructor(message = "Unauthorized") {
    super(message, 401);
  }
}

/** 409: the data clashes with something that already exists. */
export class ConflictError extends AppError {
  constructor(message: string) {
    super(message, 409);
  }
}