'use client';

import styles from '../AuthGuide.module.css';

/** HTTP durum kodlari ve anlamlari */
const STATUS_CODES = [
  { code: '200', kind: 'success', meaning: 'Token başarıyla alındı' },
  { code: '400', kind: 'error', meaning: 'Geçersiz istek parametreleri' },
  { code: '401', kind: 'error', meaning: 'Kimlik doğrulama hatası (yanlış kullanıcı/şifre)' },
  { code: '403', kind: 'error', meaning: 'Yetkisiz erişim (firma yetkisi yok)' },
  { code: '500', kind: 'error', meaning: 'Sunucu hatası' }
];

/**
 * Onemli notlar ve HTTP durum kodlari bolumleri
 */
export default function AuthNotes() {
  return (
    <>
      {/* Önemli Notlar */}
      <div className={styles.notes}>
        <h3>
          <i className="fas fa-exclamation-circle"></i>
          Önemli Notlar
        </h3>
        <ul className={styles.notesList}>
          <li>
            <i className="fas fa-clock"></i>
            <div>
              <strong>Token Süresi:</strong> Token&apos;lar belirli bir süre sonra geçersiz olur.
              <code>expires_in</code> değerini kontrol edin ve süre dolmadan yeni token alın.
            </div>
          </li>
          <li>
            <i className="fas fa-shield-alt"></i>
            <div>
              <strong>Güvenlik:</strong> Token&apos;ları asla client-side kodda veya public repository&apos;lerde saklamayın.
              Sunucu tarafında güvenli bir şekilde yönetin.
            </div>
          </li>
          <li>
            <i className="fas fa-sync"></i>
            <div>
              <strong>Token Yenileme:</strong> Token süresi dolduğunda 401 Unauthorized hatası alırsınız.
              Bu durumda yeni bir token almanız gerekir.
            </div>
          </li>
          <li>
            <i className="fas fa-server"></i>
            <div>
              <strong>HTTPS:</strong> Tüm API isteklerini HTTPS üzerinden yapın.
              HTTP kullanmak token&apos;ınızın çalınmasına neden olabilir.
            </div>
          </li>
        </ul>
      </div>

      {/* HTTP Durum Kodları */}
      <div className={styles.statusCodes}>
        <h3>
          <i className="fas fa-list-ol"></i>
          HTTP Durum Kodları
        </h3>
        <div className={styles.codesList}>
          {STATUS_CODES.map(item => (
            <div key={item.code} className={styles.statusCode}>
              <span className={`${styles.code} ${styles[item.kind]}`}>{item.code}</span>
              <span className={styles.meaning}>{item.meaning}</span>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
