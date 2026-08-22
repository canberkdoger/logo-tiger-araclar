import { getAllTables } from '@/lib/schema-loader';
import { jsonOk, handleRouteError, parseIntParam, parseEnumParam, parseTextParam } from '@/lib/api-response';

/**
 * GET /api/schema/search
 * Tablolar ve alanlar icerisinde arama yapar
 *
 * Query Parameters:
 * - q: Arama terimi (zorunlu, 2-100 karakter)
 * - type: Arama tipi - 'tables', 'fields', 'all' (varsayilan: 'all')
 * - limit: Maksimum sonuc sayisi (varsayilan: 50, max: 500)
 */
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const query = parseTextParam(searchParams.get('q'), { name: 'q', minLength: 2, maxLength: 100 });
    const type = parseEnumParam(searchParams.get('type'), { name: 'type', allowed: ['tables', 'fields', 'all'], fallback: 'all' });
    const limit = parseIntParam(searchParams.get('limit'), { name: 'limit', min: 1, max: 500, fallback: 50 });

    const tables = getAllTables();
    const searchLower = query.toLowerCase();
    const results = {
      tables: [],
      fields: []
    };

    // Tablolarda ara
    if (type === 'all' || type === 'tables') {
      for (const table of tables) {
        const matchScore = calculateTableMatchScore(table, searchLower);
        if (matchScore > 0) {
          results.tables.push({
            tableName: table.tableName,
            displayName: table.displayName,
            category: table.category,
            description: table.description,
            matchScore,
            detailUrl: `/api/schema/tables/${table.tableName}`
          });
        }
      }

      // Skora gore sirala
      results.tables.sort((a, b) => b.matchScore - a.matchScore);
      results.tables = results.tables.slice(0, limit);
    }

    // Alanlarda ara
    if (type === 'all' || type === 'fields') {
      for (const table of tables) {
        for (const field of table.fields || []) {
          const matchScore = calculateFieldMatchScore(field, searchLower);
          if (matchScore > 0) {
            results.fields.push({
              tableName: table.tableName,
              tableDisplayName: table.displayName,
              fieldName: field.name,
              displayName: field.displayName,
              description: field.description,
              dataType: field.dataType,
              matchScore,
              hasEnumValues: !!(field.values && field.values.length > 0),
              enumValues: field.values || null,
              isReferenceField: !!(table.relatedTables?.find(r => r.field === field.name))
            });
          }
        }
      }

      // Skora gore sirala
      results.fields.sort((a, b) => b.matchScore - a.matchScore);
      results.fields = results.fields.slice(0, limit);
    }

    return jsonOk({
      query,
      type,
      results: {
        tables: type === 'fields' ? [] : results.tables,
        fields: type === 'tables' ? [] : results.fields,
        totalTableMatches: results.tables.length,
        totalFieldMatches: results.fields.length
      },
      tips: [
        'Tablo adlarinda XXX firma numarasini, XX donem numarasini temsil eder',
        'Alan aciklamalarinda Turkce terimler kullanilmistir',
        'Detayli bilgi icin detailUrl adresini kullanin'
      ]
    });

  } catch (error) {
    return handleRouteError(error);
  }
}

/**
 * Tablo icin esleme skoru hesapla
 */
function calculateTableMatchScore(table, searchLower) {
  let score = 0;

  // Tablo adi tam esleme
  if (table.tableName.toLowerCase() === searchLower) {
    score += 100;
  }
  // Tablo adi icerme
  else if (table.tableName.toLowerCase().includes(searchLower)) {
    score += 50;
  }

  // Goruntuleme adi
  if (table.displayName?.toLowerCase().includes(searchLower)) {
    score += 40;
  }

  // Aciklama
  if (table.description?.toLowerCase().includes(searchLower)) {
    score += 20;
  }

  // Kategori
  if (table.category?.toLowerCase().includes(searchLower)) {
    score += 10;
  }

  return score;
}

/**
 * Alan icin esleme skoru hesapla
 */
function calculateFieldMatchScore(field, searchLower) {
  let score = 0;

  // Alan adi tam esleme
  if (field.name.toLowerCase() === searchLower) {
    score += 100;
  }
  // Alan adi icerme
  else if (field.name.toLowerCase().includes(searchLower)) {
    score += 50;
  }

  // Goruntuleme adi
  if (field.displayName?.toLowerCase().includes(searchLower)) {
    score += 40;
  }

  // Aciklama
  if (field.description?.toLowerCase().includes(searchLower)) {
    score += 30;
  }

  // Enum degerlerinde ara
  if (field.values && field.values.length > 0) {
    for (const val of field.values) {
      if (val.label?.toLowerCase().includes(searchLower)) {
        score += 15;
        break;
      }
    }
  }

  return score;
}
