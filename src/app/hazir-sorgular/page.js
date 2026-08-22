import hazirSorgular from '@/data/queries/hazir-sorgular.json';
import HazirSorgularClient from './HazirSorgularClient';

export const metadata = {
  title: 'Hazir Sorgular | Logo Tiger 3 Araclari',
  description:
    'Logo Tiger 3 icin hazir SQL sorgulari: cari, stok, fatura, kasa ve daha fazlasi. Firma ve donem numaranizi girin, sorguyu kopyalayin.',
};

/**
 * Hazir Sorgular Sayfasi (sunucu bileseni)
 * Veri build'de sabitlenir; etkilesim HazirSorgularClient icinde.
 */
export default function HazirSorgularPage() {
  return <HazirSorgularClient hazirSorgular={hazirSorgular} />;
}
