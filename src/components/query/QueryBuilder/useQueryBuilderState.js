'use client';

import { useState, useMemo, useCallback, useEffect } from 'react';
import { resolveTableName } from '@/lib/placeholder-resolver';
import { generateAlias } from '@/lib/alias-generator';
import {
  collectAllFields,
  buildJoinConfigs,
  buildSql,
  groupFieldsByTable,
  getUniqueTables
} from './QueryBuilder.helpers';
import { useSelectedFields } from './useSelectedFields';
import { useOrderBy } from './useOrderBy';

/**
 * QueryBuilder'in tum state'ini, turetilmis degerlerini ve handler'larini yonetir
 * @param {Object|null} table - Secili ana tablo
 * @param {Object} settings - Placeholder ayarlari {firmNo, periodNo}
 * @returns {Object} Alt bilesenlere dagitilacak state ve handler'lar
 */
export function useQueryBuilderState(table, settings) {
  const fieldsState = useSelectedFields();
  const { selectedFields, setSelectedFields } = fieldsState;

  const [whereConditions, setWhereConditions] = useState([]);
  const [distinct, setDistinct] = useState(false);
  const [limit, setLimit] = useState('');
  const [copied, setCopied] = useState(false);

  // JOIN icin state
  const [joinedTables, setJoinedTables] = useState([]);

  // Alan listesi icin secili tablo (dropdown) ve arama
  const [selectedFieldTable, setSelectedFieldTable] = useState('main');
  const [fieldSearchTerm, setFieldSearchTerm] = useState('');

  // Ana tablo alias'i
  const mainAlias = useMemo(() => {
    if (!table) return '';
    return generateAlias(table.tableName);
  }, [table]);

  const orderByState = useOrderBy(mainAlias);
  const { orderBy, setOrderBy } = orderByState;

  // Not: Ana tablo degistiginde state sifirlama, sayfada <QueryBuilder key={tableName}>
  // ile remount edilerek yapilir (effect icinde setState gerekmez).

  // Tablo adi coz
  const resolvedTableName = useMemo(() => {
    if (!table) return '';
    return resolveTableName(table.tableName, settings.firmNo, settings.periodNo);
  }, [table, settings]);

  // Tum secili tablolardan alanlari birlestir
  const allFields = useMemo(
    () => collectAllFields(table, mainAlias, joinedTables),
    [table, mainAlias, joinedTables]
  );

  // JOIN config'lerini olustur
  const joins = useMemo(
    () => buildJoinConfigs(joinedTables, settings),
    [joinedTables, settings]
  );

  // SQL sorgusu olustur
  const sql = useMemo(
    () => buildSql({
      table, resolvedTableName, mainAlias, selectedFields,
      joins, whereConditions, orderBy, limit, distinct
    }),
    [table, resolvedTableName, mainAlias, selectedFields, joins, whereConditions, orderBy, limit, distinct]
  );

  // Tablolari alias'a gore grupla
  const groupedFields = useMemo(
    () => groupFieldsByTable(table, mainAlias, joinedTables),
    [table, mainAlias, joinedTables]
  );

  // Benzersiz tablo listesi (WHERE ve ORDER BY icin)
  const uniqueTables = useMemo(() => getUniqueTables(allFields), [allFields]);

  /**
   * Belirli bir tablo icin alanlari getir (sirali)
   * @param {string} tableAlias - Tablo alias'i
   * @returns {Array} Alanlar
   */
  const getFieldsForTable = useCallback((tableAlias) => {
    if (!tableAlias) return [];
    return allFields
      .filter(f => f.tableAlias === tableAlias)
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [allFields]);

  /**
   * Alan secici dropdown'da tablo degistiginde (arama sifirlanir)
   * @param {string} groupId - Secilen grup id'si
   */
  const handleFieldTableChange = useCallback((groupId) => {
    setSelectedFieldTable(groupId);
    setFieldSearchTerm('');
  }, []);

  /**
   * SQL kopyalandiginda toast goster
   */
  const handleCopy = useCallback(() => {
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, []);

  return {
    // Turetilmis
    mainAlias,
    resolvedTableName,
    allFields,
    groupedFields,
    uniqueTables,
    getFieldsForTable,
    sql,
    copied,
    handleCopy,

    // Secili alanlar
    ...fieldsState,
    selectedFieldTable,
    handleFieldTableChange,
    fieldSearchTerm,
    setFieldSearchTerm,

    // JOIN
    joinedTables,
    setJoinedTables,

    // WHERE
    whereConditions,
    setWhereConditions,

    // ORDER BY
    ...orderByState,

    // Secenekler
    distinct,
    setDistinct,
    limit,
    setLimit
  };
}
