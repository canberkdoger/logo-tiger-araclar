import { getAllTables } from '@/lib/schema-loader';
import { jsonOk, handleRouteError, ApiError, parseIntParam, parseTableNameParam } from '@/lib/api-response';
import {
  buildRelationshipTree,
  generateJoinSuggestions,
  generateSqlExamples,
  summarizeAllRelationships,
} from '@/lib/relationship-graph';

/**
 * GET /api/schema/relationships
 * Tablo iliskilerini ve JOIN onerilerini getirir
 *
 * Query Parameters:
 * - table: Ana tablo adi (opsiyonel - belirtilmezse tum iliskiler)
 * - depth: Iliski derinligi (varsayilan: 1, max: 3)
 */
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const rawTable = searchParams.get('table');
    const depth = parseIntParam(searchParams.get('depth'), { name: 'depth', min: 1, max: 3, fallback: 1 });

    const tables = getAllTables();
    const tableMap = new Map(tables.map((t) => [t.tableName, t]));

    if (!rawTable) {
      const allRelationships = summarizeAllRelationships(tables, tableMap);
      return jsonOk({
        totalTablesWithRelations: allRelationships.length,
        relationships: allRelationships,
        tips: [
          'Belirli bir tablo icin ?table=TABLO_ADI parametresi kullanin',
          'Derin iliski agaci icin ?depth=2 veya ?depth=3 kullanin',
          'Tum tablolarda LOGICALREF birincil anahtar olarak kullanilir',
        ],
      });
    }

    const tableName = parseTableNameParam(rawTable);
    const table = tableMap.get(tableName);
    if (!table) {
      throw new ApiError(404, `Tablo bulunamadi: ${tableName}`, {
        availableTables: tables.map((t) => t.tableName).slice(0, 20),
        tip: 'Tablo listesi icin /api/schema/tables adresini kullanin',
      });
    }

    const relationships = buildRelationshipTree(table, tableMap, depth);

    return jsonOk({
      table: { tableName: table.tableName, displayName: table.displayName, category: table.category },
      depth,
      relationships,
      joinSuggestions: generateJoinSuggestions(table, tableMap),
      sqlExamples: generateSqlExamples(table, relationships),
    });
  } catch (error) {
    return handleRouteError(error);
  }
}
