'use client';

import { resolveTableName } from '@/lib/placeholder-resolver';
import styles from '../JoinBuilder.module.css';

/**
 * Tek bir JOIN satiri: tip secimi, tablo adi, ON kosulu alanlari, oneri bilgisi
 * @param {Object} props
 * @param {Object} props.joinedTable - {id, table, alias, joinConfig}
 * @param {Object} props.mainTable - Ana tablo (sol alan listesi icin)
 * @param {string} props.mainAlias - Ana tablo alias'i
 * @param {Object} props.settings - Placeholder ayarlari
 * @param {Function} props.onTypeChange - (id, type) => void
 * @param {Function} props.onFieldChange - (id, 'left'|'right', field) => void
 * @param {Function} props.onRemove - (id) => void
 */
export default function JoinItem({
  joinedTable: jt,
  mainTable,
  mainAlias,
  settings,
  onTypeChange,
  onFieldChange,
  onRemove
}) {
  return (
    <div className={styles.joinItem}>
      <div className={styles.joinRow}>
        <select
          className={styles.joinTypeSelect}
          value={jt.joinConfig.type}
          onChange={(e) => onTypeChange(jt.id, e.target.value)}
        >
          <option value="INNER">INNER JOIN</option>
          <option value="LEFT">LEFT JOIN</option>
          <option value="RIGHT">RIGHT JOIN</option>
        </select>

        <code className={styles.tableCode}>
          {resolveTableName(jt.table.tableName, settings.firmNo, settings.periodNo)}
        </code>
        <span className={styles.alias}>{jt.alias}</span>

        <button
          className={styles.removeButton}
          onClick={() => onRemove(jt.id)}
          title="Kaldir"
        >
          <i className="fas fa-times"></i>
        </button>
      </div>

      <div className={styles.joinCondition}>
        <span className={styles.onLabel}>ON</span>

        {/* Sol tablo - alan secimi */}
        <select
          className={styles.fieldSelect}
          value={jt.joinConfig.leftField}
          onChange={(e) => onFieldChange(jt.id, 'left', e.target.value)}
        >
          {mainTable.fields?.map(f => (
            <option key={f.name} value={f.name}>
              {mainAlias}.{f.name}
            </option>
          ))}
        </select>

        <span className={styles.equals}>=</span>

        {/* Sag tablo - alan secimi */}
        <select
          className={styles.fieldSelect}
          value={jt.joinConfig.rightField}
          onChange={(e) => onFieldChange(jt.id, 'right', e.target.value)}
        >
          {jt.table.fields?.map(f => (
            <option key={f.name} value={f.name}>
              {jt.alias}.{f.name}
            </option>
          ))}
        </select>
      </div>

      {/* Otomatik oneri bilgisi */}
      {jt.joinConfig.autoSuggested && jt.joinConfig.description && (
        <div className={styles.suggestion}>
          <i className="fas fa-lightbulb"></i>
          {jt.joinConfig.description}
        </div>
      )}
    </div>
  );
}
