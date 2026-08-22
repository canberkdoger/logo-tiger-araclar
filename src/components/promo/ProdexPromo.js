import Link from 'next/link';
import styles from './ProdexPromo.module.css';

const PRODEX_URL = 'https://prodexmes.com/';

/**
 * Yerlesim bazli UTM'li ProdexMES baglantisi uretir
 * @param {string} placement - utm_campaign degeri
 * @param {string} [path=''] - Site ici yol (ornek: contact.html)
 * @returns {string}
 */
export function prodexLink(placement, path = '') {
  return `${PRODEX_URL}${path}?utm_source=logo-tiger-araclar&utm_medium=referral&utm_campaign=${placement}`;
}

/**
 * Tema duyarli Prodex logosu (acik temada lacivert, koyu temada beyaz)
 * @param {Object} props
 * @param {string} [props.className]
 */
function ProdexLogo({ className = '' }) {
  return (
    <span className={`${styles.logoWrap} ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/prodex-logo.svg" alt="ProdexMES" className={styles.logoLight} width={160} height={35} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/prodex-logo-light.svg" alt="" aria-hidden="true" className={styles.logoDark} width={160} height={35} />
    </span>
  );
}

/**
 * ProdexMES tanitim bileseni. Hook kullanmaz; sunucu ve istemci bilesenlerinde calisir.
 * @param {Object} props
 * @param {'card'|'inline'} [props.variant='card'] - card: tam kart, inline: tek satir baglanti
 * @param {string} [props.placement='card'] - UTM kampanya etiketi
 */
export default function ProdexPromo({ variant = 'card', placement = 'card' }) {
  if (variant === 'inline') {
    return (
      <Link href={prodexLink(placement)} target="_blank" rel="noopener" className={styles.inline}>
        <i className="fas fa-industry"></i>
        <span>Logo ile tam entegre MES: <strong>ProdexMES</strong></span>
        <i className={`fas fa-arrow-up-right-from-square ${styles.inlineIcon}`}></i>
      </Link>
    );
  }

  return (
    <aside className={styles.card} aria-label="ProdexMES tanitimi">
      <div className={styles.header}>
        <ProdexLogo />
        <span className={styles.eyebrow}>
          <i className="fas fa-plug"></i>
          Logo Tiger ile tam entegre
        </span>
      </div>

      <h3 className={styles.title}>Üretim sahanızı Logo&apos;ya bağlayın</h3>
      <p className={styles.text}>
        ProdexMES; üretim, depo, kalite, bakım, planlama ve iş zekâsını tek platformda toplayan bir
        üretim yönetim sistemidir. Sahada girilen her veri Logo Tiger&apos;a fiş olarak işlenir;
        ana veriler Logo&apos;dan okunur.
      </p>

      <ul className={styles.list}>
        <li>
          <i className="fas fa-right-left"></i>
          Fişler, sevkiyatlar, iadeler, transferler ve sayımlar Logo&apos;ya otomatik işlenir
        </li>
        <li>
          <i className="fas fa-gauge-high"></i>
          Makine sayaçlarından canlı OEE, andon ekranları ve otomatik duruş kaydı
        </li>
        <li>
          <i className="fas fa-boxes-stacked"></i>
          Hammaddeden müşteriye FIFO lot izlenebilirliği
        </li>
        <li>
          <i className="fab fa-whatsapp"></i>
          WhatsApp üzerinden fabrikanıza soru sorabileceğiniz yapay zekâ asistanı
        </li>
      </ul>

      <div className={styles.actions}>
        <Link href={prodexLink(placement, 'contact.html')} target="_blank" rel="noopener" className={styles.primary}>
          <i className="fas fa-calendar-check"></i>
          Demo talep edin
        </Link>
        <Link href={prodexLink(placement)} target="_blank" rel="noopener" className={styles.secondary}>
          prodexmes.com
          <i className="fas fa-arrow-up-right-from-square"></i>
        </Link>
      </div>
    </aside>
  );
}
