'use client';

import { useState, useCallback } from 'react';

/**
 * Secili SELECT alanlarinin state'i ve islemleri
 * selectedFields obje dizisidir: [{id, fullName, alias}]
 * @returns {Object} state ve handler'lar
 */
export function useSelectedFields() {
  const [selectedFields, setSelectedFields] = useState([]);

  /**
   * Alan secimini ac/kapat
   * @param {string} fullName - alias.ALAN formatinda tam ad
   */
  const toggleField = useCallback((fullName) => {
    setSelectedFields(prev => {
      const exists = prev.find(f => f.fullName === fullName);
      if (exists) {
        return prev.filter(f => f.fullName !== fullName);
      } else {
        return [...prev, { id: Date.now(), fullName, alias: '' }];
      }
    });
  }, []);

  /**
   * Tablo bazinda tumunu sec/kaldir
   * @param {string} tableAlias - Tablo alias'i
   * @param {Array} tableFields - O tablonun (filtrelenmis) alanlari
   */
  const selectAllForTable = useCallback((tableAlias, tableFields) => {
    const fieldNames = tableFields.map(f => `${tableAlias}.${f.name}`);
    const allSelected = fieldNames.every(fn => selectedFields.some(sf => sf.fullName === fn));

    if (allSelected) {
      // Tumunu kaldir
      setSelectedFields(prev => prev.filter(f => !fieldNames.includes(f.fullName)));
    } else {
      // Tumunu ekle (mevcut olmayanlari)
      setSelectedFields(prev => {
        const existingNames = prev.map(f => f.fullName);
        const newFields = fieldNames
          .filter(fn => !existingNames.includes(fn))
          .map((fn, i) => ({ id: Date.now() + i, fullName: fn, alias: '' }));
        return [...prev, ...newFields];
      });
    }
  }, [selectedFields]);

  /**
   * Secili alanin sirasini degistir
   * @param {number} index - Mevcut index
   * @param {'up'|'down'} direction - Yon
   */
  const moveField = useCallback((index, direction) => {
    setSelectedFields(prev => {
      const newFields = [...prev];
      const newIndex = direction === 'up' ? index - 1 : index + 1;

      if (newIndex < 0 || newIndex >= newFields.length) return prev;

      [newFields[index], newFields[newIndex]] = [newFields[newIndex], newFields[index]];
      return newFields;
    });
  }, []);

  /**
   * Secili alanin alias'ini degistir
   * @param {number} id - Alan id'si
   * @param {string} alias - Yeni alias
   */
  const changeAlias = useCallback((id, alias) => {
    setSelectedFields(prev =>
      prev.map(f => f.id === id ? { ...f, alias } : f)
    );
  }, []);

  /**
   * Secili alani kaldir
   * @param {number} id - Alan id'si
   */
  const removeField = useCallback((id) => {
    setSelectedFields(prev => prev.filter(f => f.id !== id));
  }, []);

  /**
   * Tum secili alanlari temizle
   */
  const clearAll = useCallback(() => {
    setSelectedFields([]);
  }, []);

  return {
    selectedFields,
    setSelectedFields,
    toggleField,
    selectAllForTable,
    moveField,
    changeAlias,
    removeField,
    clearAll
  };
}
