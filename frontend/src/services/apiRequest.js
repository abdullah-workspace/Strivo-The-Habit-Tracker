import { getApiErrorMessage, getFieldErrors } from '../utils/apiError';

export async function apiRequest(request) {
  try {
    const response = await request();
    return response.data;
  } catch (error) {
    const apiError = new Error(getApiErrorMessage(error));
    apiError.name = 'ApiRequestError';
    apiError.cause = error;
    apiError.response = error?.response;
    apiError.fieldErrors = getFieldErrors(error);
    throw apiError;
  }
}
