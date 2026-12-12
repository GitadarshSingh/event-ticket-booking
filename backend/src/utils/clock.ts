/** Source of "the current time". Injected so tests can freeze time. */
export interface Clock {
  now(): Date;
}

/** The real clock, used in production. */
export class SystemClock implements Clock {
  now(): Date {
    return new Date();
  }
}