import { getAllTables, getCategoryById } from '@/lib/schema-loader';
import { filterByCategory } from '@/lib/search-engine';
import { jsonOk, handleRouteError, ApiError } from '@/lib/api-response';

/**
 * GET /api/schema/tables
 * Tum tablolarin listesi (temel bilgilerle)
 *
 * Query Parameters:
 * - category: Kategori filtresi (opsiyonel)
 */
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');

    let tables = getAllTables();

    if (category && category !== 'all') {
      if (!getCategoryById(category)) {
        throw new ApiError(400, `Bilinmeyen kategori: ${category}`, {
          tip: "Kategori listesi icin /api/schema/categories endpoint'ini kullanin",
        });
      }
      tables = filterByCategory(tables, category);
    }

    const simplifiedTables = tables.map((table) => ({
      tableName: table.tableName,
      displayName: table.displayName,
      description: table.description,
      category: table.category,
      type: table.type,
      placeholders: table.placeholders,
      fieldCount: table.fields?.length || 0,
      indexCount: table.indexCount || table.indexes?.length || 0,
      relatedTableCount: table.relatedTables?.length || 0,
      detailUrl: `/api/schema/tables/${table.tableName}`,
    }));

    return jsonOk({ count: simplifiedTables.length, tables: simplifiedTables });
  } catch (error) {
    return handleRouteError(error);
  }
}
