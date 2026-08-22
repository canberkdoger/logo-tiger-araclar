'use client';

import styles from '../QueryBuilder.module.css';

/**
 * Ek secenekler: DISTINCT ve TOP (limit)
 * @param {Object} props
 * @param {boolean} props.distinct - DISTINCT secili mi
 * @param {Function} props.onDistinctChange - (checked) => void
 * @param {string} props.limit - TOP degeri (string)
 * @param {Function} props.onLimitChange - (value) => void
 */
export default function QueryOptions({ distinct, onDistinctChange, limit, onLimitChange }) {
  return (
    <div className={styles.optionsSection}>
      <label className={styles.option}>
        <input
          type="checkbox"
          checked={distinct}
          onChange={(e) => onDistinctChange(e.target.checked)}
        />
        <span>DISTINCT</span>
      </label>

      <div className={styles.limitOption}>
        <label>TOP</label>
        <input
          type="number"
          placeholder="100"
          value={limit}
          onChange={(e) => onLimitChange(e.target.value)}
          min="1"
        />
      </div>
    </div>
  );
}
