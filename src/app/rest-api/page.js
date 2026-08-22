import restSchema from '@/data/rest-schema.json';
import RestApiClient from './RestApiClient';

export const metadata = {
  title: 'REST API Rehberi | Logo Tiger 3 Araclari',
  description:
    'Logo Tiger 3 REST API (Logo Objects REST Service) endpoint listesi, HTTP metodlari ve kimlik dogrulama rehberi.',
};

/**
 * REST API Dokumantasyon Sayfasi (sunucu bileseni)
 * Veri build'de sabitlenir; etkilesim RestApiClient icinde.
 */
export default function RestApiPage() {
  return <RestApiClient restSchema={restSchema} />;
}
