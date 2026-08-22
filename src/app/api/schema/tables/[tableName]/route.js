import { getAllTables } from '@/lib/schema-loader';
import { jsonOk, handleRouteError, ApiError, parseTableNameParam } from '@/lib/api-response';
import { enrichRelations, analyzeFields, generatePlaceholderUsage } from '@/lib/table-analysis';

/**
 * GET /api/schema/tables/[tableName]
 * Belirli bir tablonun detayli bilgileri (alanlar, indexler, iliskiler, analiz)
 */
export async function GET(request, { params }) {
  try {
    const { tableName: rawName } = await params;
    const tableName = parseTableNameParam(rawName);

    const tables = getAllTables();
    const table = tables.find((t) => t.tableName.toLowerCase() === tableName.toLowerCase());

    if (!table) {
      throw new ApiError(404, `Tablo bulunamadi: ${tableName}`, {
        suggestion: "Mevcut tablolar icin /api/schema/tables endpoint'ini kullanin",
      });
    }

    const tableMap = new Map(tables.map((t) => [t.tableName, t]));

    return jsonOk({
      table: {
        tableName: table.tableName,
        displayName: table.displayName,
        description: table.description,
        category: table.category,
        type: table.type,
        placeholders: table.placeholders,
        placeholderUsage: generatePlaceholderUsage(table),
        fields: table.fields,
        fieldCount: table.fields?.length || 0,
        indexes: table.indexes,
        indexCount: table.indexes?.length || 0,
        relatedTables: enrichRelations(table, tableMap),
        commonQueries: table.commonQueries,
        analysis: analyzeFields(table),
      },
    });
  } catch (error) {
    return handleRouteError(error);
  }
}
