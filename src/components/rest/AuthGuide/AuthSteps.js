'use client';

import CodeBlock from './CodeBlock';
import {
  TOKEN_REQUEST_BODY,
  CURL_EXAMPLE,
  RESPONSE_EXAMPLE,
  AUTH_HEADER_EXAMPLE
} from './samples';
import styles from '../AuthGuide.module.css';

/**
 * Numarali adim kutusu
 * @param {Object} props
 * @param {number} props.number - Adim numarasi
 * @param {string} props.title - Adim basligi
 * @param {React.ReactNode} props.children - Adim icerigi
 */
function Step({ number, title, children }) {
  return (
    <div className={styles.step}>
      <div className={styles.stepHeader}>
        <span className={styles.stepNumber}>{number}</span>
        <h3>{title}</h3>
      </div>
      <div className={styles.stepContent}>
        {children}
      </div>
    </div>
  );
}

/**
 * Token alma adimlari (1-5): endpoint, parametreler, cURL, yanit, kullanim
 * @param {Object} props
 * @param {string|null} props.copied - Kopyalanmis kod kutusu id'si
 * @param {Function} props.onCopy - (text, id) => void
 */
export default function AuthSteps({ copied, onCopy }) {
  return (
    <>
      {/* Adım 1: Token Endpoint */}
      <Step number={1} title="Token Endpoint">
        <div className={styles.endpoint}>
          <span className={styles.methodBadge} style={{ background: '#f0c674' }}>POST</span>
          <code>/api/v1/token</code>
        </div>
        <p className={styles.description}>
          Token almak için bu endpoint&apos;e POST isteği göndermeniz gerekir.
        </p>
      </Step>

      {/* Adım 2: İstek Parametreleri */}
      <Step number={2} title="İstek Parametreleri">
        <table className={styles.paramTable}>
          <thead>
            <tr>
              <th>Parametre</th>
              <th>Değer</th>
              <th>Açıklama</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><code>grant_type</code></td>
              <td><code>password</code></td>
              <td>OAuth2 grant tipi (sabit değer)</td>
            </tr>
            <tr>
              <td><code>username</code></td>
              <td><code>ADMIN</code></td>
              <td>Logo kullanıcı adı</td>
            </tr>
            <tr>
              <td><code>firmno</code></td>
              <td><code>1</code></td>
              <td>Firma numarası</td>
            </tr>
            <tr>
              <td><code>password</code></td>
              <td><code>****</code></td>
              <td>Kullanıcı şifresi</td>
            </tr>
          </tbody>
        </table>

        <CodeBlock
          label="Request Body (x-www-form-urlencoded)"
          code={TOKEN_REQUEST_BODY}
          copyId="body"
          copied={copied}
          onCopy={onCopy}
        />
      </Step>

      {/* Adım 3: cURL Örneği */}
      <Step number={3} title="cURL Örneği">
        <CodeBlock
          label="Terminal"
          code={CURL_EXAMPLE}
          copyId="curl"
          copied={copied}
          onCopy={onCopy}
        />
      </Step>

      {/* Adım 4: Token Yanıtı */}
      <Step number={4} title="Token Yanıtı">
        <CodeBlock
          label="Response (JSON)"
          code={RESPONSE_EXAMPLE}
          copyId="response"
          copied={copied}
          onCopy={onCopy}
        />

        <div className={styles.responseFields}>
          <div className={styles.field}>
            <code>access_token</code>
            <span>API isteklerinde kullanılacak JWT token</span>
          </div>
          <div className={styles.field}>
            <code>token_type</code>
            <span>Token tipi (bearer)</span>
          </div>
          <div className={styles.field}>
            <code>expires_in</code>
            <span>Token geçerlilik süresi (saniye)</span>
          </div>
        </div>
      </Step>

      {/* Adım 5: Token Kullanımı */}
      <Step number={5} title="Token Kullanımı">
        <p className={styles.description}>
          Aldığınız token&apos;ı her API isteğinde <code>Authorization</code> header&apos;ında göndermeniz gerekir:
        </p>
        <CodeBlock
          label="HTTP Header"
          code={AUTH_HEADER_EXAMPLE}
          copyId="header"
          copied={copied}
          onCopy={onCopy}
        />
      </Step>
    </>
  );
}
