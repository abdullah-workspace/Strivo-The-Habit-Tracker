export function getApiErrorMessage(error, fallback = 'Please try again in a moment.') {
  const message = error?.response?.data?.error?.message;
  return typeof message === 'string' ? message : fallback;
}

export function getFieldErrors(error) {
  const details = error?.response?.data?.error?.details;
  if (!Array.isArray(details)) {
    return {};
  }
  return details.reduce((fieldErrors, detail) => {
    if (detail.field && !fieldErrors[detail.field]) {
      fieldErrors[detail.field] = detail.message;
    }
    return fieldErrors;
  }, {});
}
