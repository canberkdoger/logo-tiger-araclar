'use client';

import { useState, useMemo, useCallback, useDeferredValue } from 'react';
import { getCategories, getAllTables } from '@/lib/schema-loader';
import { searchTables, filterByCategory } from '@/lib/search-engine';
import { useSettings } from '@/hooks/useSettings';
import SearchBar from '@/components/ui/SearchBar';
import PlaceholderConfig from '@/components/config/PlaceholderConfig';
import TableList from '@/components/tables/TableList';
import TableDetail from '@/components/tables/TableDetail';
import ProdexPromo from '@/components/promo/ProdexPromo';
import styles from './page.module.css';

/**
 * Ana sayfa - Tablo Gezgini
 */
export default function HomePage() {
  // Tablo ve kategoriler build'de sabitlenir; senkron okunur, spinner gerekmez
  const [tables] = useState(getAllTables);
  const [categories] = useState(getCategories);
  const [selectedTable, setSelectedTable] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const settings = useSettings();

  // Arama filtresi yazarken input'u bloklamasin
  const deferredQuery = useDeferredValue(searchQuery);

  // Secili tablonun verisi (turetilmis deger, state degil)
  const selectedTableData = useMemo(
    () => (selectedTable ? tables.find((t) => t.tableName === selectedTable) || null : null),
    [selectedTable, tables]
  );

  // Filtrelenmiş tablolar
  const filteredTables = useMemo(() => {
    let result = tables;

    // Kategori filtresi
    if (selectedCategory !== 'all') {
      result = filterByCategory(result, selectedCategory);
    }

    // Arama filtresi
    if (deferredQuery) {
      result = searchTables(result, deferredQuery);
    }

    return result;
  }, [tables, deferredQuery, selectedCategory]);

  // Tablo sec
  const handleSelectTable = useCallback((tableName) => {
    setSelectedTable(tableName);
  }, []);

  return (
    <div className={styles.container}>
      {/* Ust Bar */}
      <div className={styles.topBar}>
        <div className={styles.searchSection}>
          <SearchBar
            placeholder="Tablo veya alan ara..."
            value={searchQuery}
            onChange={setSearchQuery}
          />

          <select
            className={styles.categorySelect}
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            <option value="all">Tum Kategoriler</option>
            {categories.map(cat => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <PlaceholderConfig />
      </div>

      {/* Ana Icerik */}
      <div className={styles.mainContent}>
        {/* Sol Panel - Tablo Listesi */}
        <aside className={styles.sidebar}>
          <TableList
            tables={filteredTables}
            categories={categories}
            selectedTable={selectedTable}
            onSelectTable={handleSelectTable}
            settings={settings}
          />
        </aside>

        {/* Sag Panel - Tablo Detayi */}
        <main className={styles.detail}>
          <TableDetail
            table={selectedTableData}
            allTables={tables}
            onSelectTable={handleSelectTable}
            settings={settings}
          />
        </main>
      </div>

      {/* Alt Bilgi */}
      <footer className={styles.footer}>
        <div className={styles.footerInfo}>
          <span>{tables.length} tablo</span>
          <span className={styles.separator}>|</span>
          <span>Logo Tiger 3 ERP</span>
        </div>
        <div className={styles.footerLinks}>
          <ProdexPromo variant="inline" placement="footer" />
          <span className={styles.separator}>|</span>
          <a
            href="https://github.com/canberkdoger/logo-tiger-araclar"
            target="_blank"
            rel="noopener noreferrer"
          >
            <i className="fab fa-github"></i>
            GitHub
          </a>
        </div>
      </footer>
    </div>
  );
}
