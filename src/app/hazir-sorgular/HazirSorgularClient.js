'use client';

import { useState, useMemo } from 'react';
import { resolveSQL } from '@/lib/placeholder-resolver';
import { useSettings } from '@/hooks/useSettings';
import PlaceholderConfig from '@/components/config/PlaceholderConfig';
import SQLPreview from '@/components/query/SQLPreview';
import styles from './page.module.css';

/** Bilinen sorgu parametreleri icin aciklamalar */
const PARAMETER_LABELS = {
  cariKod: 'Cari hesap kodu',
  stokKod: 'Stok kodu',
  faturaNo: 'Fatura numarasi',
  kasaKod: 'Kasa kodu',
};

/**
 * SQL icindeki {parametre} ifadelerini (tekrarsiz) cikarir
 * @param {string} sql - SQL metni
 * @returns {string[]} Parametre adlari
 */
function extractParameters(sql) {
  return [...new Set(Array.from(sql.matchAll(/\{(\w+)\}/g), (m) => m[1]))];
}

/**
 * Hazir Sorgular - etkilesimli bolum (istemci)
 * @param {Object} props
 * @param {Object} props.hazirSorgular - Kategori ve sorgu verisi (sunucudan gelir)
 */
export default function HazirSorgularClient({ hazirSorgular }) {
  const settings = useSettings();
  const [selectedCategory, setSelectedCategory] = useState(hazirSorgular.categories[0] || null);
  const [selectedQuery, setSelectedQuery] = useState(null);
  const [copied, setCopied] = useState(false);


  // SQL'i placeholder'larla coz
  const resolvedSQL = useMemo(() => {
    if (!selectedQuery) return '';

    return resolveSQL(selectedQuery.sql, {
      firmNo: settings.firmNo,
      donemNo: settings.periodNo
    });
  }, [selectedQuery, settings]);

  // Kullanicinin elle doldurmasi gereken parametreler (firma/donem zaten cozuldu)
  const parameters = useMemo(() => extractParameters(resolvedSQL), [resolvedSQL]);

  // Kopyalama
  const handleCopy = () => {
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={styles.container}>
      {/* Ust Bar */}
      <div className={styles.topBar}>
        <h1 className={styles.pageTitle}>
          <i className="fas fa-list"></i>
          Hazir Sorgular
        </h1>
        <PlaceholderConfig />
      </div>

      <div className={styles.mainContent}>
        {/* Sol Panel - Kategori ve Sorgular */}
        <aside className={styles.sidebar}>
          {hazirSorgular.categories.map(category => (
            <div key={category.id} className={styles.categoryGroup}>
              <button
                className={`${styles.categoryHeader} ${selectedCategory?.id === category.id ? styles.active : ''}`}
                onClick={() => {
                  setSelectedCategory(category);
                  setSelectedQuery(null);
                }}
              >
                <i className={`fas ${category.icon}`}></i>
                <span>{category.name}</span>
                <span className={styles.queryCount}>{category.queries.length}</span>
              </button>

              {selectedCategory?.id === category.id && (
                <div className={styles.queryList}>
                  {category.queries.map(query => (
                    <button
                      key={query.id}
                      className={`${styles.queryItem} ${selectedQuery?.id === query.id ? styles.selected : ''}`}
                      onClick={() => setSelectedQuery(query)}
                    >
                      <span className={styles.queryName}>{query.name}</span>
                      <span className={styles.queryDesc}>{query.description}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </aside>

        {/* Sag Panel - Sorgu Detayi */}
        <main className={styles.detail}>
          {selectedQuery ? (
            <div className={styles.queryDetail}>
              <div className={styles.queryHeader}>
                <h2>{selectedQuery.name}</h2>
                <p>{selectedQuery.description}</p>
              </div>

              <div className={styles.previewContainer}>
                <SQLPreview
                  sql={resolvedSQL}
                  onCopy={handleCopy}
                />
                {copied && (
                  <div className={styles.copiedToast}>
                    <i className="fas fa-check"></i>
                    Kopyalandi!
                  </div>
                )}
              </div>

              {/* Placeholder bilgisi */}
              {parameters.length > 0 && (
                <div className={styles.placeholderInfo}>
                  <h4>
                    <i className="fas fa-info-circle"></i>
                    Parametreler
                  </h4>
                  <p>
                    Bu sorgu parametre icermektedir. Sorguda yer alan{' '}
                    <code>{'{parametre}'}</code> ifadelerini kendi degerlerinizle degistirin.
                  </p>
                  <div className={styles.parameterList}>
                    {parameters.map((name) => (
                      <span key={name} className={styles.parameter}>
                        {`{${name}}`} → {PARAMETER_LABELS[name] || name}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className={styles.empty}>
              <i className="fas fa-hand-pointer"></i>
              <h3>Sorgu Secin</h3>
              <p>Detaylarini gormek icin sol panelden bir sorgu secin</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
