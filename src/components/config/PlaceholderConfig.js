'use client';

import { useState, useCallback } from 'react';
import { saveSettings, formatFirmNo, formatPeriodNo, padFirmNo, padPeriodNo } from '@/lib/placeholder-resolver';
import { useSettings } from '@/hooks/useSettings';
import styles from './PlaceholderConfig.module.css';

/**
 * Firma ve Donem numarasi ayarlari componenti.
 * Kayitli deger useSettings() ile gelir; kullanici yazarken gecici "taslak"
 * tutulur, blur'da tamamlanip kaydedilir.
 * @param {Object} props
 * @param {Function} [props.onChange] - Ayarlar kaydedildiginde callback
 */
export default function PlaceholderConfig({ onChange }) {
  const settings = useSettings();
  const [firmDraft, setFirmDraft] = useState(null);
  const [periodDraft, setPeriodDraft] = useState(null);

  const firmNo = firmDraft ?? settings.firmNo;
  const periodNo = periodDraft ?? settings.periodNo;

  /**
   * Yeni ayarlari kaydeder ve taslaklari temizler
   * @param {{firmNo: string, periodNo: string}} newSettings
   */
  const commit = useCallback(
    (newSettings) => {
      saveSettings(newSettings);
      setFirmDraft(null);
      setPeriodDraft(null);
      if (onChange) onChange(newSettings);
    },
    [onChange]
  );

  const handleFirmNoChange = useCallback((e) => {
    setFirmDraft(formatFirmNo(e.target.value));
  }, []);

  const handleFirmNoBlur = useCallback(() => {
    commit({ firmNo: padFirmNo(firmNo), periodNo });
  }, [commit, firmNo, periodNo]);

  const handlePeriodNoChange = useCallback((e) => {
    setPeriodDraft(formatPeriodNo(e.target.value));
  }, []);

  const handlePeriodNoBlur = useCallback(() => {
    commit({ firmNo, periodNo: padPeriodNo(periodNo) });
  }, [commit, firmNo, periodNo]);

  return (
    <div className={styles.container}>
      <div className={styles.field}>
        <label className={styles.label}>
          <span className={styles.labelText}>Firma No</span>
          <span className={styles.placeholder}>XXX</span>
        </label>
        <input
          type="text"
          className={styles.input}
          value={firmNo}
          onChange={handleFirmNoChange}
          onBlur={handleFirmNoBlur}
          maxLength={3}
          placeholder="001"
        />
      </div>

      <div className={styles.field}>
        <label className={styles.label}>
          <span className={styles.labelText}>Donem No</span>
          <span className={styles.placeholder}>XX</span>
        </label>
        <input
          type="text"
          className={styles.input}
          value={periodNo}
          onChange={handlePeriodNoChange}
          onBlur={handlePeriodNoBlur}
          maxLength={2}
          placeholder="01"
        />
      </div>
    </div>
  );
}
