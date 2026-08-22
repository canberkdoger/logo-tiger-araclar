'use client';

import { useMemo } from 'react';
import { filterAndSortFields } from './QueryBuilder.helpers';
import styles from '../QueryBuilder.module.css';

/**
 * Tek bir alan satiri (checkbox + ad/tip/aciklama/enum degerleri)
 * @param {Object} props
 * @param {Object} props.field - Alan tanimi
 * @param {string} props.fullName - alias.ALAN
 * @param {boolean} props.checked - Secili mi
 * @param {Function} props.onToggle - Secim degistiginde
 */
function FieldItem({ field, fullName, checked, onToggle }) {
  return (
    <label className={styles.fieldItem}>
      <input
        type="checkbox"
        checked={checked}
        onChange={() => onToggle(fullName)}
      />
      <div className={styles.fieldInfo}>
        <div className={styles.fieldNameRow}>
          <span className={styles.fieldName}>{field.name}</span>
          <span className={styles.fieldType}>{field.type}</span>
        </div>
        {field.description && (
          <span className={styles.fieldDescription}>{field.description}</span>
        )}
        {field.values && field.values.length > 0 && (
          <div className={styles.fieldValues}>
            {field.values.map((v, i) => (
              <span key={i} className={styles.fieldValueItem}>
                {v.value}: {v.label}
              </span>
            ))}
          </div>
        )}
      </div>
    </label>
  );
}

/**
 * Sol panel - SELECT alan secimi (tablo dropdown, arama kutusu, alan listesi)
 * @param {Object} props
 * @param {Array} props.groupedFields - Tablo bazli alan gruplari
 * @param {Array} props.selectedFields - Secili alanlar [{id, fullName, alias}]
 * @param {string} props.selectedFieldTable - Dropdown'da secili grup id'si
 * @param {Function} props.onFieldTableChange - (groupId) => void
 * @param {string} props.fieldSearchTerm - Arama terimi
 * @param {Function} props.onFieldSearchTermChange - (term) => void
 * @param {Function} props.onFieldToggle - (fullName) => void
 * @param {Function} props.onSelectAllForTable - (alias, fields) => void
 */
export default function FieldSelector({
  groupedFields,
  selectedFields,
  selectedFieldTable,
  onFieldTableChange,
  fieldSearchTerm,
  onFieldSearchTermChange,
  onFieldToggle,
  onSelectAllForTable
}) {
  // Secili tablo grubu (dropdown'a gore)
  const currentFieldGroup = useMemo(() => {
    if (selectedFieldTable === 'main') {
      return groupedFields.find(g => g.isMainTable);
    }
    // Dropdown string dondurur, id number olabilir - her ikisini de kontrol et
    return groupedFields.find(g => String(g.id) === String(selectedFieldTable)) || groupedFields[0];
  }, [groupedFields, selectedFieldTable]);

  // Filtrelenmis ve sirali alanlar
  const filteredAndSortedFields = useMemo(
    () => filterAndSortFields(currentFieldGroup?.fields, fieldSearchTerm),
    [currentFieldGroup, fieldSearchTerm]
  );

  const isSelected = (fullName) => selectedFields.some(sf => sf.fullName === fullName);

  return (
    <div className={styles.fieldsSection}>
      <div className={styles.sectionHeader}>
        <h4>
          <i className="fas fa-list"></i>
          SELECT Alanlari
        </h4>
        {/* Tablo dropdown */}
        <select
          className={styles.tableDropdown}
          value={selectedFieldTable}
          onChange={(e) => onFieldTableChange(e.target.value)}
        >
          {groupedFields.map(group => (
            <option key={group.id} value={group.id}>
              {group.alias} {group.isMainTable ? '(Ana)' : ''} - {selectedFields.filter(f => f.fullName.startsWith(`${group.alias}.`)).length}/{group.fields.length}
            </option>
          ))}
        </select>
      </div>

      {/* Alan Arama */}
      <div className={styles.fieldSearch}>
        <i className="fas fa-search"></i>
        <input
          type="text"
          placeholder="Alan ara..."
          value={fieldSearchTerm}
          onChange={(e) => onFieldSearchTermChange(e.target.value)}
        />
        {fieldSearchTerm && (
          <button
            className={styles.clearSearch}
            onClick={() => onFieldSearchTermChange('')}
          >
            <i className="fas fa-times"></i>
          </button>
        )}
      </div>

      <div className={styles.fieldsList}>
        {currentFieldGroup && (
          <div className={styles.tableGroup}>
            <div className={styles.tableGroupHeader}>
              <button
                className={styles.tableGroupToggle}
                onClick={() => onSelectAllForTable(currentFieldGroup.alias, filteredAndSortedFields)}
              >
                <span className={styles.tableGroupName}>
                  {currentFieldGroup.isMainTable && <i className="fas fa-star"></i>}
                  {currentFieldGroup.alias}
                </span>
                <span className={styles.tableGroupCount}>
                  {filteredAndSortedFields.filter(f => isSelected(`${currentFieldGroup.alias}.${f.name}`)).length}/{filteredAndSortedFields.length}
                  {fieldSearchTerm && ` (${currentFieldGroup.fields.length} toplam)`}
                </span>
              </button>
            </div>

            <div className={styles.tableGroupFields}>
              {filteredAndSortedFields.length > 0 ? (
                filteredAndSortedFields.map(field => {
                  const fullName = `${currentFieldGroup.alias}.${field.name}`;
                  return (
                    <FieldItem
                      key={fullName}
                      field={field}
                      fullName={fullName}
                      checked={isSelected(fullName)}
                      onToggle={onFieldToggle}
                    />
                  );
                })
              ) : (
                <div className={styles.noFieldsFound}>
                  Alan bulunamadi
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
