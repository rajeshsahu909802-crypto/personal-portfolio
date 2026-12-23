// An error we throw ON PURPOSE with an HTTP status, e.g. throw new ApiError(404, 'Project not found').
export class ApiError extends Error {
  constructor(status, message, errors) {
    super(message);
    this.status = status;
    this.errors = errors; // optional: per-field messages for forms
  }
}
