'use client';

import WhereClauseBuilder from './WhereClauseBuilder';
import JoinBuilder from './JoinBuilder';
import SQLPreview from './SQLPreview';
import FieldSelector from './QueryBuilder/FieldSelector';
import SelectedFieldsList from './QueryBuilder/SelectedFieldsList';
import OrderBySection from './QueryBuilder/OrderBySection';
import QueryOptions from './QueryBuilder/QueryOptions';
import { useQueryBuilderState } from './QueryBuilder/useQueryBuilderState';
import styles from './QueryBuilder.module.css';

/**
 * Sorgu olusturucu ana component
 * State ve turetilmis degerler useQueryBuilderState hook'unda,
 * panel icerikleri QueryBuilder/ altindaki alt bilesenlerdedir.
 * @param {Object} props
 * @param {Object} props.table - Secili tablo
 * @param {Array} props.allTables - Tum tablolar (JOIN icin)
 * @param {Object} props.settings - Placeholder ayarlari
 */
export default function QueryBuilder({
  table,
  allTables = [],
  settings = { firmNo: '001', periodNo: '01' }
}) {
  const qb = useQueryBuilderState(table, settings);

  if (!table) {
    return (
      <div className={styles.empty}>
        <i className="fas fa-database"></i>
        <h3>Tablo Secin</h3>
        <p>Sorgu olusturmak icin bir tablo secin</p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      {/* Tablo Bilgisi */}
      <div className={styles.tableInfo}>
        <code className={styles.tableName}>{qb.resolvedTableName}</code>
        <span className={styles.displayName}>{table.displayName}</span>
        {qb.joinedTables.length > 0 && (
          <span className={styles.joinCount}>
            +{qb.joinedTables.length} tablo
          </span>
        )}
      </div>

      {/* JOIN Builder */}
      <JoinBuilder
        mainTable={table}
        joinedTables={qb.joinedTables}
        allTables={allTables}
        onJoinedTablesChange={qb.setJoinedTables}
        settings={settings}
      />

      <div className={styles.builderGrid}>
        {/* Sol Panel - Alan Secimi */}
        <FieldSelector
          groupedFields={qb.groupedFields}
          selectedFields={qb.selectedFields}
          selectedFieldTable={qb.selectedFieldTable}
          onFieldTableChange={qb.handleFieldTableChange}
          fieldSearchTerm={qb.fieldSearchTerm}
          onFieldSearchTermChange={qb.setFieldSearchTerm}
          onFieldToggle={qb.toggleField}
          onSelectAllForTable={qb.selectAllForTable}
        />

        {/* Sag Panel - Kosullar */}
        <div className={styles.conditionsSection}>
          {/* Secili Sutunlar Yonetimi */}
          {qb.selectedFields.length > 0 && (
            <SelectedFieldsList
              selectedFields={qb.selectedFields}
              allFields={qb.allFields}
              onMoveField={qb.moveField}
              onAliasChange={qb.changeAlias}
              onRemoveField={qb.removeField}
              onClearAll={qb.clearAll}
            />
          )}

          {/* WHERE */}
          <WhereClauseBuilder
            conditions={qb.whereConditions}
            onChange={qb.setWhereConditions}
            fields={qb.allFields}
            useFullName={true}
          />

          {/* ORDER BY */}
          <OrderBySection
            orderBy={qb.orderBy}
            uniqueTables={qb.uniqueTables}
            getFieldsForTable={qb.getFieldsForTable}
            onAdd={qb.addOrderBy}
            onRemove={qb.removeOrderBy}
            onChange={qb.changeOrderBy}
          />

          {/* Ek Secenekler */}
          <QueryOptions
            distinct={qb.distinct}
            onDistinctChange={qb.setDistinct}
            limit={qb.limit}
            onLimitChange={qb.setLimit}
          />
        </div>
      </div>

      {/* SQL Onizleme */}
      <div className={styles.previewSection}>
        <SQLPreview
          sql={qb.sql}
          onCopy={qb.handleCopy}
        />
        {qb.copied && (
          <div className={styles.copiedToast}>
            <i className="fas fa-check"></i>
            Kopyalandi!
          </div>
        )}
      </div>
    </div>
  );
}
