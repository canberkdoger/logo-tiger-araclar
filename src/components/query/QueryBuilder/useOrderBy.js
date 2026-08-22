'use client';

import { useState, useCallback } from 'react';

/**
 * ORDER BY ogelerinin state'i ve islemleri
 * orderBy obje dizisidir: [{id, tableAlias, field, direction}]
 * @param {string} mainAlias - Ana tablo alias'i (yeni satir icin varsayilan tablo)
 * @returns {Object} state ve handler'lar
 */
export function useOrderBy(mainAlias) {
  const [orderBy, setOrderBy] = useState([]);

  /**
   * Yeni ORDER BY satiri ekle (varsayilan: ana tablo, ASC)
   */
  const addOrderBy = useCallback(() => {
    setOrderBy(prev => [...prev, {
      id: Date.now(),
      tableAlias: mainAlias || '',
      field: '',
      direction: 'ASC'
    }]);
  }, [mainAlias]);

  /**
   * ORDER BY satirini kaldir
   * @param {number} id - Satir id'si
   */
  const removeOrderBy = useCallback((id) => {
    setOrderBy(prev => prev.filter(o => o.id !== id));
  }, []);

  /**
   * ORDER BY satirinin bir alanini degistir
   * Tablo degistiginde field sifirlanir
   * @param {number} id - Satir id'si
   * @param {string} key - tableAlias | field | direction
   * @param {string} value - Yeni deger
   */
  const changeOrderBy = useCallback((id, key, value) => {
    setOrderBy(prev => prev.map(o => {
      if (o.id !== id) return o;

      const updated = { ...o, [key]: value };

      // Tablo degistiginde field'i sifirla
      if (key === 'tableAlias') {
        updated.field = '';
      }

      return updated;
    }));
  }, []);

  return { orderBy, setOrderBy, addOrderBy, removeOrderBy, changeOrderBy };
}
