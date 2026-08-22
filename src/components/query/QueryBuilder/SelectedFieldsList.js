'use client';

import { useState } from 'react';
import styles from '../QueryBuilder.module.css';

/**
 * Tek bir secili sutun satiri (sira butonlari, ad, alias, kaldir)
 * @param {Object} props
 * @param {Object} props.field - Secili alan {id, fullName, alias}
 * @param {number} props.index - Listedeki sira
 * @param {boolean} props.isLast - Son satir mi
 * @param {string} [props.description] - Alan aciklamasi
 * @param {boolean} props.isEditing - Alias duzenleme modunda mi
 * @param {Function} props.onEditStart - () => void
 * @param {Function} props.onEditEnd - () => void
 * @param {Function} props.onMove - (index, 'up'|'down') => void
 * @param {Function} props.onAliasChange - (id, alias) => void
 * @param {Function} props.onRemove - (id) => void
 */
function SelectedFieldRow({
  field, index, isLast, description, isEditing,
  onEditStart, onEditEnd, onMove, onAliasChange, onRemove
}) {
  return (
    <div className={styles.selectedFieldRow}>
      <div className={styles.fieldOrderControls}>
        <button
          className={styles.orderButton}
          onClick={() => onMove(index, 'up')}
          disabled={index === 0}
          title="Yukari tasi"
        >
          <i className="fas fa-chevron-up"></i>
        </button>
        <span className={styles.fieldIndex}>{index + 1}</span>
        <button
          className={styles.orderButton}
          onClick={() => onMove(index, 'down')}
          disabled={isLast}
          title="Asagi tasi"
        >
          <i className="fas fa-chevron-down"></i>
        </button>
      </div>

      <div className={styles.selectedFieldInfo}>
        <span className={styles.selectedFieldName}>
          {field.fullName}
        </span>
        {description && (
          <span className={styles.selectedFieldDesc}>
            {description}
          </span>
        )}
      </div>

      <div className={styles.fieldAliasSection}>
        {isEditing ? (
          <input
            type="text"
            className={styles.aliasInput}
            placeholder="Ozel isim (alias)..."
            value={field.alias}
            onChange={(e) => onAliasChange(field.id, e.target.value)}
            onBlur={onEditEnd}
            onKeyDown={(e) => {
              if (e.key === 'Enter') onEditEnd();
            }}
            autoFocus
          />
        ) : (
          <button
            className={styles.aliasButton}
            onClick={onEditStart}
            title={field.alias ? 'Alias\'i duzenle' : 'Alias ekle'}
          >
            {field.alias ? (
              <>
                <i className="fas fa-tag"></i>
                <span>{field.alias}</span>
              </>
            ) : (
              <>
                <i className="fas fa-plus"></i>
                <span>AS</span>
              </>
            )}
          </button>
        )}
      </div>

      <button
        className={styles.removeFieldButton}
        onClick={() => onRemove(field.id)}
        title="Kaldir"
      >
        <i className="fas fa-times"></i>
      </button>
    </div>
  );
}

/**
 * Secili sutunlar yonetimi: siralama, alias duzenleme, kaldirma, tumunu temizle
 * Parent yalnizca selectedFields doluyken render eder; bu sayede
 * alias duzenleme state'i liste bosaldiginda otomatik sifirlanir.
 * @param {Object} props
 * @param {Array} props.selectedFields - Secili alanlar [{id, fullName, alias}]
 * @param {Array} props.allFields - Tum alanlar (aciklama icin)
 * @param {Function} props.onMoveField - (index, direction) => void
 * @param {Function} props.onAliasChange - (id, alias) => void
 * @param {Function} props.onRemoveField - (id) => void
 * @param {Function} props.onClearAll - () => void
 */
export default function SelectedFieldsList({
  selectedFields,
  allFields,
  onMoveField,
  onAliasChange,
  onRemoveField,
  onClearAll
}) {
  // Alias duzenlenen alanin id'si
  const [editingFieldId, setEditingFieldId] = useState(null);

  /**
   * Alani kaldir ve duzenleme modundan cik
   * @param {number} id - Alan id'si
   */
  const handleRemove = (id) => {
    onRemoveField(id);
    setEditingFieldId(null);
  };

  return (
    <div className={styles.selectedFieldsSection}>
      <div className={styles.sectionHeader}>
        <h4>
          <i className="fas fa-columns"></i>
          Secili Sutunlar ({selectedFields.length})
        </h4>
        <button
          className={styles.clearAllButton}
          onClick={onClearAll}
          title="Tumunu temizle"
        >
          <i className="fas fa-trash"></i>
        </button>
      </div>
      <div className={styles.selectedFieldsList}>
        {selectedFields.map((field, index) => {
          const fieldInfo = allFields.find(f => f.fullName === field.fullName);
          return (
            <SelectedFieldRow
              key={field.id}
              field={field}
              index={index}
              isLast={index === selectedFields.length - 1}
              description={fieldInfo?.description}
              isEditing={editingFieldId === field.id}
              onEditStart={() => setEditingFieldId(field.id)}
              onEditEnd={() => setEditingFieldId(null)}
              onMove={onMoveField}
              onAliasChange={onAliasChange}
              onRemove={handleRemove}
            />
          );
        })}
      </div>
    </div>
  );
}
