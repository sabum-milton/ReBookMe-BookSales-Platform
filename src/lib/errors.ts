/**
 * An error whose message was written by this app for a person to read.
 * Anything that is NOT a UserFacingError (a database, network or storage error)
 * must never have its message shown in the interface, because those messages
 * leak internal details such as table, column and policy names.
 */
export class UserFacingError extends Error {}
