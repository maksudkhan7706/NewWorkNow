import {useState, useCallback} from 'react';

export interface ConfirmationOptions {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: 'danger' | 'warning' | 'info';
  icon?: string;
  onConfirm: () => void | Promise<void>;
}

export const useConfirmationDialog = () => {
  const [visible, setVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [options, setOptions] = useState<ConfirmationOptions | null>(null);

  const showConfirmation = useCallback((opts: ConfirmationOptions) => {
    setOptions(opts);
    setVisible(true);
  }, []);

  const hideConfirmation = useCallback(() => {
    if (!loading) {
      setVisible(false);
      setOptions(null);
    }
  }, [loading]);

  const handleConfirm = useCallback(async () => {
    if (!options || loading) return;

    try {
      setLoading(true);
      await options.onConfirm();
      setVisible(false);
      setOptions(null);
    } catch (error) {
      // Error handling is done by the caller
      console.error('Confirmation action error:', error);
    } finally {
      setLoading(false);
    }
  }, [options, loading]);

  return {
    visible,
    loading,
    options,
    showConfirmation,
    hideConfirmation,
    handleConfirm,
  };
};

