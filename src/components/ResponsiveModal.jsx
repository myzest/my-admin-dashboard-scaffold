import { Modal } from '@arco-design/web-react';
import styles from './ResponsiveModal.module.css';

export default function ResponsiveModal({ className, wrapClassName, style, ...props }) {
  const { confirmLoading } = props;
  return (
    <Modal
      focusLock
      autoFocus
      maskClosable={false}
      onMouseDownCapture={(event) => {
        // Keep Escape inside Arco's focus lock when clicking the backdrop.
        if (event.target === event.currentTarget) event.preventDefault();
      }}
      closable={!confirmLoading}
      escToExit={!confirmLoading}
      getChildrenPopupContainer={() => document.body}
      {...props}
      cancelButtonProps={{ disabled: confirmLoading, ...props.cancelButtonProps }}
      alignCenter={false}
      className={[styles.modal, className].filter(Boolean).join(' ')}
      wrapClassName={[styles.overlay, wrapClassName].filter(Boolean).join(' ')}
      style={{ width: 'min(480px, calc(100vw - 32px))', ...style }}
    />
  );
}
