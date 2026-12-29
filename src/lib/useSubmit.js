import { useRef, useState } from 'react';

export default function useSubmit() {
  const inFlight = useRef(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  function clearError() {
    setError(null);
  }

  function createSubmitHandler(action) {
    return async (values) => {
      // Two form validations can finish before React renders the disabled controls.
      if (inFlight.current) return;
      inFlight.current = true;
      setIsSubmitting(true);
      clearError();
      try {
        await action(values);
      } catch (requestError) {
        setError(requestError);
      } finally {
        inFlight.current = false;
        setIsSubmitting(false);
      }
    };
  }

  return { isSubmitting, error, clearError, createSubmitHandler };
}
