'use client';

import styles from '../QueryBuilder.module.css';

/**
 * ORDER BY bolumu: tablo/alan/yon secimli satirlar
 * @param {Object} props
 * @param {Array} props.orderBy - [{id, tableAlias, field, direction}]
 * @param {Array} props.uniqueTables - [{alias, tableName, isMainTable}]
 * @param {Function} props.getFieldsForTable - (tableAlias) => Array
 * @param {Function} props.onAdd - () => void
 * @param {Function} props.onRemove - (id) => void
 * @param {Function} props.onChange - (id, key, value) => void
 */
export default function OrderBySection({
  orderBy,
  uniqueTables,
  getFieldsForTable,
  onAdd,
  onRemove,
  onChange
}) {
  return (
    <div className={styles.orderBySection}>
      <div className={styles.sectionHeader}>
        <h4>
          <i className="fas fa-sort"></i>
          ORDER BY
        </h4>
        <button
          className={styles.addButton}
          onClick={onAdd}
        >
          <i className="fas fa-plus"></i>
        </button>
      </div>

      {orderBy.length > 0 && (
        <div className={styles.orderByList}>
          {orderBy.map(order => {
            const tableFields = getFieldsForTable(order.tableAlias);
            return (
              <div key={order.id} className={styles.orderByRow}>
                {/* Tablo Dropdown */}
                <select
                  className={styles.orderByTableSelect}
                  value={order.tableAlias || ''}
                  onChange={(e) => onChange(order.id, 'tableAlias', e.target.value)}
                >
                  <option value="">Tablo...</option>
                  {uniqueTables.map(t => (
                    <option key={t.alias} value={t.alias}>
                      {t.alias} {t.isMainTable ? '(Ana)' : ''}
                    </option>
                  ))}
                </select>

                {/* Alan Dropdown */}
                <select
                  className={styles.orderByFieldSelect}
                  value={order.field || ''}
                  onChange={(e) => onChange(order.id, 'field', e.target.value)}
                  disabled={!order.tableAlias}
                  title={tableFields.find(f => f.name === order.field)?.description || ''}
                >
                  <option value="">Alan sec...</option>
                  {tableFields.map(f => (
                    <option key={f.name} value={f.name} title={f.description || ''}>
                      {f.name}{f.description ? ` - ${f.description}` : ''}
                    </option>
                  ))}
                </select>

                {/* Yon Dropdown */}
                <select
                  value={order.direction}
                  onChange={(e) => onChange(order.id, 'direction', e.target.value)}
                >
                  <option value="ASC">ASC</option>
                  <option value="DESC">DESC</option>
                </select>

                <button onClick={() => onRemove(order.id)}>
                  <i className="fas fa-times"></i>
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
