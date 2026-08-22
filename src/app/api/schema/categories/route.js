import { getCategories, getAllTables } from '@/lib/schema-loader';
import { filterByCategory } from '@/lib/search-engine';
import { jsonOk, handleRouteError } from '@/lib/api-response';

/**
 * GET /api/schema/categories
 * Mevcut tablo kategorileri ve her kategorideki tablolar
 */
export async function GET() {
  try {
    const categories = getCategories();
    const tables = getAllTables();

    const enrichedCategories = categories.map((cat) => {
      const categoryTables = filterByCategory(tables, cat.id);
      return {
        ...cat,
        tableCount: categoryTables.length,
        tables: categoryTables.map((t) => ({
          tableName: t.tableName,
          displayName: t.displayName,
        })),
      };
    });

    return jsonOk({ count: enrichedCategories.length, categories: enrichedCategories });
  } catch (error) {
    return handleRouteError(error);
  }
}
