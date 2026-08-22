'use client';

import { useState } from 'react';
import CodeBlock from './AuthGuide/CodeBlock';
import AuthSteps from './AuthGuide/AuthSteps';
import AuthNotes from './AuthGuide/AuthNotes';
import { FULL_EXAMPLE } from './AuthGuide/samples';
import styles from './AuthGuide.module.css';

/**
 * REST API Authentication (Token) rehberi
 * Adimlar AuthGuide/AuthSteps, notlar AuthGuide/AuthNotes icindedir.
 */
export default function AuthGuide() {
  const [copied, setCopied] = useState(null);

  /**
   * Metni panoya kopyalar ve 2 sn "kopyalandi" durumu gosterir
   * @param {string} text - Kopyalanacak metin
   * @param {string} id - Kod kutusu id'si
   */
  const copyToClipboard = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className={styles.container}>
      {/* Giriş */}
      <div className={styles.intro}>
        <h2>Token Tabanlı Kimlik Doğrulama</h2>
        <p>
          Logo REST API, OAuth 2.0 Password Grant yöntemi ile kimlik doğrulama kullanır.
          API&apos;ye erişmeden önce geçerli bir token almanız gerekmektedir.
        </p>
      </div>

      {/* Adımlar 1-5 */}
      <AuthSteps copied={copied} onCopy={copyToClipboard} />

      {/* Tam Örnek */}
      <div className={styles.fullExample}>
        <h3>
          <i className="fas fa-code"></i>
          Tam Örnek (JavaScript)
        </h3>
        <CodeBlock
          label="JavaScript"
          code={FULL_EXAMPLE}
          copyId="full"
          copied={copied}
          onCopy={copyToClipboard}
        />
      </div>

      {/* Önemli Notlar ve HTTP Durum Kodları */}
      <AuthNotes />
    </div>
  );
}
