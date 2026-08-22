'use client';

import { useState, useCallback, useMemo } from 'react';
import { resolveTableName } from '@/lib/placeholder-resolver';
import { generateAlias } from '@/lib/alias-generator';
import {
  getSuggestedTablesInfo,
  filterAvailableTables,
  createJoinedTable
} from './JoinBuilder/JoinBuilder.helpers';
import JoinItem from './JoinBuilder/JoinItem';
import TablePickerModal from './JoinBuilder/TablePickerModal';
import styles from './JoinBuilder.module.css';

/**
 * JOIN yonetim komponenti
 * @param {Object} props
 * @param {Object} props.mainTable - Ana tablo objesi
 * @param {Array} props.joinedTables - Eklenmis tablolar [{table, alias, joinConfig}]
 * @param {Array} props.allTables - Tum tablolar (secim icin)
 * @param {Function} props.onJoinedTablesChange - Eklenen tablolar degistiginde
 * @param {Object} props.settings - Placeholder ayarlari
 */
export default function JoinBuilder({
  mainTable,
  joinedTables = [],
  allTables = [],
  onJoinedTablesChange,
  settings = { firmNo: '001', periodNo: '01' }
}) {
  const [showTablePicker, setShowTablePicker] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Onerilen tablolar (iliskili olanlar) - alan baglanti bilgisiyle
  const suggestedTablesInfo = useMemo(() => getSuggestedTablesInfo(mainTable), [mainTable]);

  // Sadece tablo isimleri
  const suggestedTableNames = useMemo(() => {
    return suggestedTablesInfo.map(info => info.tableName);
  }, [suggestedTablesInfo]);

  // Filtrelenmis tablolar (arama icin)
  const filteredTables = useMemo(
    () => filterAvailableTables({ allTables, mainTable, joinedTables, searchTerm, suggestedTableNames }),
    [allTables, mainTable, joinedTables, searchTerm, suggestedTableNames]
  );

  /**
   * Tablo ekle (benzersiz alias ve otomatik JOIN onerisiyle)
   * @param {Object} table - Eklenecek tablo
   */
  const handleAddTable = useCallback((table) => {
    const newJoinedTable = createJoinedTable(mainTable, table, joinedTables);
    onJoinedTablesChange([...joinedTables, newJoinedTable]);
    setShowTablePicker(false);
    setSearchTerm('');
  }, [mainTable, joinedTables, onJoinedTablesChange]);

  /**
   * Tablo kaldir
   * @param {number} id - JOIN kaydi id'si
   */
  const handleRemoveTable = useCallback((id) => {
    onJoinedTablesChange(joinedTables.filter(jt => jt.id !== id));
  }, [joinedTables, onJoinedTablesChange]);

  /**
   * JOIN tipini degistir
   * @param {number} id - JOIN kaydi id'si
   * @param {string} type - INNER | LEFT | RIGHT
   */
  const handleJoinTypeChange = useCallback((id, type) => {
    onJoinedTablesChange(joinedTables.map(jt =>
      jt.id === id ? { ...jt, joinConfig: { ...jt.joinConfig, type } } : jt
    ));
  }, [joinedTables, onJoinedTablesChange]);

  /**
   * JOIN alanlarini degistir (elle degisince autoSuggested kapanir)
   * @param {number} id - JOIN kaydi id'si
   * @param {'left'|'right'} side - Taraf
   * @param {string} field - Alan adi
   */
  const handleJoinFieldChange = useCallback((id, side, field) => {
    onJoinedTablesChange(joinedTables.map(jt => {
      if (jt.id !== id) return jt;

      const newConfig = { ...jt.joinConfig, autoSuggested: false };
      if (side === 'left') {
        newConfig.leftField = field;
      } else {
        newConfig.rightField = field;
      }
      return { ...jt, joinConfig: newConfig };
    }));
  }, [joinedTables, onJoinedTablesChange]);

  if (!mainTable) {
    return null;
  }

  const mainAlias = generateAlias(mainTable.tableName);

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h4>
          <i className="fas fa-link"></i>
          JOIN Tablolari
        </h4>
        <button
          className={styles.addButton}
          onClick={() => setShowTablePicker(true)}
          title="Tablo ekle"
        >
          <i className="fas fa-plus"></i>
        </button>
      </div>

      {/* Ana Tablo Gosterimi */}
      <div className={styles.mainTableInfo}>
        <span className={styles.mainLabel}>FROM</span>
        <code className={styles.tableCode}>
          {resolveTableName(mainTable.tableName, settings.firmNo, settings.periodNo)}
        </code>
        <span className={styles.alias}>{mainAlias}</span>
      </div>

      {/* Eklenmis Tablolar ve JOIN'ler */}
      {joinedTables.length > 0 && (
        <div className={styles.joinList}>
          {joinedTables.map((jt) => (
            <JoinItem
              key={jt.id}
              joinedTable={jt}
              mainTable={mainTable}
              mainAlias={mainAlias}
              settings={settings}
              onTypeChange={handleJoinTypeChange}
              onFieldChange={handleJoinFieldChange}
              onRemove={handleRemoveTable}
            />
          ))}
        </div>
      )}

      {/* Tablo Secici Modal */}
      {showTablePicker && (
        <TablePickerModal
          searchTerm={searchTerm}
          onSearchTermChange={setSearchTerm}
          filteredTables={filteredTables}
          suggestedTablesInfo={suggestedTablesInfo}
          onSelect={handleAddTable}
          onClose={() => setShowTablePicker(false)}
        />
      )}
    </div>
  );
}
