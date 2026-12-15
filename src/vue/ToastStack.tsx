import React from 'react';

interface ToastStackProps {
  toasts?: any[];
  onDismiss?: (id: string | number) => void;
}

export const ToastStack: React.FC<ToastStackProps> = ({ toasts = [], onDismiss }) => {
  if (!toasts.length) return null;

  return (
    <div
      style={{
        position: 'fixed',
        right: '16px',
        bottom: '16px',
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
        maxWidth: '380px',
        zIndex: 80,
      }}
    >
      {toasts.slice(-4).map((t: any, idx: number) => {
        const tone = t?.tone || t?.type || 'info';
        const borderColor =
          tone === 'danger' || tone === 'error'
            ? '#ef4444'
            : tone === 'warning'
            ? '#f59e0b'
            : tone === 'success'
            ? '#22c55e'
            : '#22d3ee';
        const bgColor =
          tone === 'danger' || tone === 'error'
            ? '#24090d'
            : tone === 'warning'
            ? '#1e1406'
            : tone === 'success'
            ? '#062814'
            : '#071728';

        return (
          <div
            key={t?.id || idx}
            onClick={() => onDismiss && t?.id !== undefined && onDismiss(t.id)}
            style={{
              background: bgColor,
              border: `2px solid ${borderColor}`,
              boxShadow: '4px 4px 0 #04070d',
              padding: '10px 14px',
              cursor: onDismiss ? 'pointer' : 'default',
            }}
          >
            {t?.title && (
              <div
                style={{
                  fontFamily: 'var(--font-pixel)',
                  fontSize: '9px',
                  color: borderColor,
                  marginBottom: '4px',
                }}
              >
                {t.title}
              </div>
            )}
            <div style={{ fontSize: '20px', lineHeight: 1.25, color: '#f8fafc' }}>
              {t?.message || t?.text || ''}
            </div>
          </div>
        );
      })}
    </div>
  );
};