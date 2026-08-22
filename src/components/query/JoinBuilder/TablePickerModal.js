'use client';

import styles from '../JoinBuilder.module.css';

/**
 * JOIN icin tablo secici modal (arama + onerilen tablolar one cikarilmis liste)
 * @param {Object} props
 * @param {string} props.searchTerm - Arama terimi
 * @param {Function} props.onSearchTermChange - (term) => void
 * @param {Array} props.filteredTables - Listelenecek tablolar
 * @param {Array} props.suggestedTablesInfo - [{tableName, sourceField, targetField, description}]
 * @param {Function} props.onSelect - (table) => void
 * @param {Function} props.onClose - () => void
 */
export default function TablePickerModal({
  searchTerm,
  onSearchTermChange,
  filteredTables,
  suggestedTablesInfo,
  onSelect,
  onClose
}) {
  return (
    <div className={styles.pickerOverlay} onClick={onClose}>
      <div className={styles.pickerModal} onClick={e => e.stopPropagation()}>
        <div className={styles.pickerHeader}>
          <h4>Tablo Sec</h4>
          <button onClick={onClose}>
            <i className="fas fa-times"></i>
          </button>
        </div>

        <div className={styles.pickerSearch}>
          <i className="fas fa-search"></i>
          <input
            type="text"
            placeholder="Tablo ara..."
            value={searchTerm}
            onChange={(e) => onSearchTermChange(e.target.value)}
            autoFocus
          />
        </div>

        <div className={styles.pickerList}>
          {suggestedTablesInfo.length > 0 && !searchTerm && (
            <div className={styles.suggestedSection}>
              <span className={styles.sectionLabel}>
                <i className="fas fa-star"></i>
                Onerilen Tablolar
              </span>
            </div>
          )}

          {filteredTables.map(table => {
            const suggestionInfo = suggestedTablesInfo.find(s => s.tableName === table.tableName);
            const isSuggested = !!suggestionInfo;
            return (
              <button
                key={table.tableName}
                className={`${styles.tableOption} ${isSuggested ? styles.suggested : ''}`}
                onClick={() => onSelect(table)}
              >
                <div className={styles.tableOptionInfo}>
                  <code>{table.tableName}</code>
                  <span>{table.displayName}</span>
                  {suggestionInfo && (
                    <div className={styles.relationInfo}>
                      <i className="fas fa-link"></i>
                      <span className={styles.relationFields}>
                        {suggestionInfo.sourceField} → {suggestionInfo.targetField}
                      </span>
                      {suggestionInfo.description && (
                        <span className={styles.relationDesc}>({suggestionInfo.description})</span>
                      )}
                    </div>
                  )}
                </div>
                {isSuggested && (
                  <span className={styles.suggestedBadge}>
                    <i className="fas fa-star"></i>
                  </span>
                )}
              </button>
            );
          })}

          {filteredTables.length === 0 && (
            <div className={styles.noResults}>
              Tablo bulunamadi
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
