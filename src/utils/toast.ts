import Toast from 'react-native-toast-message';

export interface ToastOptions {
  type?: 'success' | 'error' | 'info';
  position?: 'top' | 'bottom';
  visibilityTime?: number;
  autoHide?: boolean;
}

/**
 * Show a success toast message
 */
export const showSuccessToast = (message: string, details?: string) => {
  Toast.show({
    type: 'success',
    text1: message,
    text2: details,
    position: 'top',
    visibilityTime: 3000,
    autoHide: true,
  });
};

/**
 * Extract error message and details from various error response formats
 */
const extractErrorMessage = (error: any): {message: string; details?: string} => {
  if (!error) {
    return {message: 'An unexpected error occurred.'};
  }

  // Handle string errors
  if (typeof error === 'string') {
    return {message: error};
  }

  let message = '';
  let details = '';

  // Handle RTK Query error format
  if (error?.data) {
    const data = error.data;
    
    // Extract message
    if (Array.isArray(data.message)) {
      message = data.message.join(', ');
    } else if (typeof data.message === 'string' && data.message.trim()) {
      message = data.message;
    }
    
    // Extract details
    if (Array.isArray(data.details)) {
      details = data.details.join(', ');
    } else if (typeof data.details === 'string' && data.details.trim()) {
      details = data.details;
    } else if (data.details && typeof data.details === 'object') {
      // If details is an object, try to stringify it (but limit length)
      try {
        const stringified = JSON.stringify(data.details);
        if (stringified !== '{}' && stringified.length < 300) {
          details = stringified;
        }
      } catch {
        // Ignore JSON stringify errors
      }
    }
    
    // Handle validation errors (array of error objects)
    if (Array.isArray(data.errors)) {
      const errorMessages = data.errors
        .map((err: any) => {
          if (typeof err === 'string') return err;
          if (err?.message) return err.message;
          if (err?.msg) return err.msg;
          return JSON.stringify(err);
        })
        .filter(Boolean);
      if (errorMessages.length > 0) {
        message = message || errorMessages.join(', ');
      }
    }
    
    // Handle error object with message property
    if (data.error && typeof data.error === 'string') {
      message = message || data.error;
    }
  }

  // Handle direct message property
  if (!message && error?.message) {
    if (Array.isArray(error.message)) {
      message = error.message.join(', ');
    } else if (typeof error.message === 'string' && error.message.trim()) {
      message = error.message;
    }
  }

  // Handle direct details property
  if (!details && error?.details) {
    if (Array.isArray(error.details)) {
      details = error.details.join(', ');
    } else if (typeof error.details === 'string' && error.details.trim()) {
      details = error.details;
    }
  }

  // Handle error property
  if (!message && error?.error && typeof error.error === 'string') {
    message = error.error;
  }

  // Handle network errors
  if (error?.status === 'FETCH_ERROR' || error?.status === 'PARSING_ERROR') {
    if (error?.error) {
      message = message || error.error;
    }
    if (!message) {
      message = 'Network error. Please check your internet connection';
    }
  }

  // Handle HTTP status codes (only if we don't have a message from backend)
  if (typeof error?.status === 'number' && !message) {
    const statusMessages: {[key: number]: string} = {
      400: 'Bad request',
      401: 'Unauthorized',
      403: 'Access denied',
      404: 'Resource not found',
      409: 'Conflict',
      422: 'Validation error',
      429: 'Too many requests',
      500: 'Server error',
      502: 'Bad gateway',
      503: 'Service unavailable',
    };
    
    const statusMessage = statusMessages[error.status];
    if (statusMessage) {
      message = statusMessage;
    }
  }

  // Fallback: try to stringify the error data
  if (!message && error?.data && typeof error.data === 'object') {
    try {
      const stringified = JSON.stringify(error.data);
      if (stringified !== '{}' && stringified.length < 200) {
        message = stringified;
      }
    } catch {
      // Ignore JSON stringify errors
    }
  }

  // Last resort fallback (only if no message found)
  if (!message) {
    message = 'An error occurred';
  }

  return {
    message,
    ...(details ? {details} : {}),
  };
};

/**
 * Show an error toast message with details
 * @param title - The main error title/message
 * @param errorOrDetails - Can be an error object, a string message, or undefined
 */
export const showErrorToast = (title: string, errorOrDetails?: any) => {
  let errorMessage: string;
  let errorDetails: string | undefined;
  
  // If second parameter is a string, use it directly (for validation messages)
  if (typeof errorOrDetails === 'string' && errorOrDetails.trim()) {
    errorMessage = errorOrDetails;
  } else if (errorOrDetails) {
    // Otherwise, extract error message and details from error object
    const extracted = extractErrorMessage(errorOrDetails);
    errorMessage = extracted.message;
    errorDetails = extracted.details;
    
    // Get status code if available for additional context
    const statusCode = errorOrDetails?.status && typeof errorOrDetails.status === 'number' 
      ? ` (${errorOrDetails.status})` 
      : '';
    
    // Combine message with status code
    errorMessage = errorMessage + statusCode;
  } else {
    errorMessage = 'An error occurred';
  }

  // Format the text2 to show both message and details
  let text2Content = errorMessage;
  if (errorDetails) {
    // Combine message and details with a separator
    text2Content = errorMessage 
      ? `${errorMessage}\n\n${errorDetails}` 
      : errorDetails;
  }

  Toast.show({
    type: 'error',
    text1: title,
    text2: text2Content,
    position: 'top',
    visibilityTime: 6000, // Increased to 6 seconds to allow reading details
    autoHide: true,
  });
};

/**
 * Show an info toast message
 */
export const showInfoToast = (message: string, details?: string) => {
  Toast.show({
    type: 'info',
    text1: message,
    text2: details,
    position: 'top',
    visibilityTime: 3000,
    autoHide: true,
  });
};

/**
 * Generic toast function (for backward compatibility)
 */
export const showToast = (
  message: string,
  options?: ToastOptions & {details?: string | any},
) => {
  const type = options?.type || 'info';
  const details = options?.details;

  if (type === 'success') {
    showSuccessToast(message, details);
  } else if (type === 'error') {
    showErrorToast(message, details);
  } else {
    showInfoToast(message, details);
  }
};

