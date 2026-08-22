'use client';

import styles from '../AuthGuide.module.css';

/**
 * Basligi ve kopyala butonu olan kod kutusu
 * @param {Object} props
 * @param {string} props.label - Baslik (orn. "Terminal")
 * @param {string} props.code - Gosterilecek kod
 * @param {string} props.copyId - Kopyalama durumu icin benzersiz id
 * @param {string|null} props.copied - Su an kopyalanmis olan id
 * @param {Function} props.onCopy - (text, id) => void
 */
export default function CodeBlock({ label, code, copyId, copied, onCopy }) {
  return (
    <div className={styles.codeBlock}>
      <div className={styles.codeHeader}>
        <span>{label}</span>
        <button
          className={styles.copyBtn}
          onClick={() => onCopy(code, copyId)}
        >
          <i className={copied === copyId ? 'fas fa-check' : 'fas fa-copy'}></i>
        </button>
      </div>
      <pre><code>{code}</code></pre>
    </div>
  );
}
