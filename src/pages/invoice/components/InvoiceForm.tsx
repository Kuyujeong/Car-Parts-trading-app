
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { InvoiceItem, CompanyInfo } from '../page';

interface InvoiceFormProps {
  onAddItem: (item: Omit<InvoiceItem, 'id' | 'date'>) => void;
  companyInfo: CompanyInfo;
  setCompanyInfo: (info: CompanyInfo) => void;
}

export default function InvoiceForm({ onAddItem, companyInfo, setCompanyInfo }: InvoiceFormProps) {
  const { t } = useTranslation();
  
  const [formData, setFormData] = useState({
    name: '',
    quantity: '',
    unitPrice: '',
    basePrice: '',
    selectedItem: ''
  });

  const [isCustomItem, setIsCustomItem] = useState(false);

  // 자동차 부품 품목들 (부가세 제외 가격)
  const getPredefinedItems = () => [
    { key: 'abez', unitPrice: 220 },
    { key: 'bakavoy', unitPrice: 220 },
    { key: 'balka', unitPrice: 550 },
    { key: 'bar', unitPrice: 110 },
    { key: 'benzanasos', unitPrice: 275 },
    { key: 'bagaj', unitPrice: 1375 },
    { key: 'bagaj_amalzator', unitPrice: 22 },
    { key: 'bufer_oldi', unitPrice: 959.2 },
    { key: 'bufer_orqa', unitPrice: 954.8 },
    { key: 'cherepaxa', unitPrice: 66 },
    { key: 'chilok', unitPrice: 605 },
    { key: 'damkrat', unitPrice: 66 },
    { key: 'dvornik_matorcha', unitPrice: 110 },
    { key: 'ehshik_zamok', unitPrice: 55 },
    { key: 'ehshik_abshifka', unitPrice: 660 },
    { key: 'fara', unitPrice: 385 },
    { key: 'glushtil', unitPrice: 165 },
    { key: 'granata', unitPrice: 275 },
    { key: 'kalonlka', unitPrice: 66 },
    { key: 'kans_trupka', unitPrice: 55 },
    { key: 'kardon', unitPrice: 264 },
    { key: 'kazirok', unitPrice: 22 },
    { key: 'kobra_oyna', unitPrice: 204.6 },
    { key: 'krelo', unitPrice: 165 },
    { key: 'kruz_rul', unitPrice: 495 },
    { key: 'labo_kabina', unitPrice: 6600 },
    { key: 'labo_sidena_komp', unitPrice: 880 },
    { key: 'lotka', unitPrice: 110 },
    { key: 'luk', unitPrice: 3423.2 },
    { key: 'manitor', unitPrice: 687.5 },
    { key: 'mator', unitPrice: 8250 },
    { key: 'mator_balka', unitPrice: 66 },
    { key: 'mator_stalba_18', unitPrice: 6160 },
    { key: 'mator_zbor', unitPrice: 11640.2 },
    { key: 'muylab', unitPrice: 50 },
    { key: 'oldi_balka', unitPrice: 110 },
    { key: 'oldi_bufer', unitPrice: 990 },
    { key: 'oldi_ekran', unitPrice: 440 },
    { key: 'oldi_eshik', unitPrice: 880 },
    { key: 'oldi_kapot', unitPrice: 880 },
    { key: 'oldi_lanjiro', unitPrice: 550 },
    { key: 'oldi_morda', unitPrice: 1650 },
    { key: 'oldi_qosh', unitPrice: 110 },
    { key: 'oldi_shviler', unitPrice: 220 },
    { key: 'olid_stoyka', unitPrice: 687.5 },
    { key: 'orqa_balka', unitPrice: 1375 },
    { key: 'orqa_baraban', unitPrice: 550 },
    { key: 'orqa_bufer', unitPrice: 880 },
    { key: 'orqa_eshik', unitPrice: 770 },
    { key: 'orqa_shviler', unitPrice: 203.5 },
    { key: 'orqa_zadog', unitPrice: 2200 },
    { key: 'pedal', unitPrice: 935 },
    { key: 'pechka', unitPrice: 495 },
    { key: 'pechka_kluxatel', unitPrice: 88 },
    { key: 'plasmas', unitPrice: 407 },
    { key: 'pult', unitPrice: 550 },
    { key: 'radyator', unitPrice: 880 },
    { key: 'remen', unitPrice: 22 },
    { key: 'richack', unitPrice: 165 },
    { key: 'risor', unitPrice: 330 },
    { key: 'rul', unitPrice: 440 },
    { key: 'rulivoy', unitPrice: 2007.5 },
    { key: 'shaxta', unitPrice: 412.5 },
    { key: 'shoh', unitPrice: 165 },
    { key: 'signal', unitPrice: 16.5 },
    { key: 'stoyka', unitPrice: 440 },
    { key: 'suv_bachok', unitPrice: 44 },
    { key: 'tablo', unitPrice: 165 },
    { key: 'tarpeda', unitPrice: 495 },
    { key: 'tikomator', unitPrice: 6200 },
    { key: 'tom', unitPrice: 3423.2 },
    { key: 'vozdux', unitPrice: 77 },
    { key: 'zadniy_most', unitPrice: 4180 },
    { key: 'other', unitPrice: 0 }
  ];

  const handleItemSelect = (selectedKey: string) => {
    const predefinedItems = getPredefinedItems();
    const selectedItem = predefinedItems.find(item => item.key === selectedKey);
    
    if (selectedKey === 'other') {
      setIsCustomItem(true);
      setFormData({
        ...formData,
        selectedItem: selectedKey,
        name: '',
        basePrice: '',
        unitPrice: ''
      });
    } else if (selectedItem) {
      setIsCustomItem(false);
      const priceWithVAT = Math.round(selectedItem.unitPrice * 1.1); // 10% VAT 추가
      setFormData({
        ...formData,
        selectedItem: selectedKey,
        name: t(`item_${selectedKey}`),
        basePrice: selectedItem.unitPrice.toString(),
        unitPrice: priceWithVAT.toString()
      });
    }
  };

  const handleBasePriceChange = (value: string) => {
    const basePrice = parseFloat(value) || 0;
    const priceWithVAT = Math.round(basePrice * 1.1);
    setFormData({
      ...formData,
      basePrice: value,
      unitPrice: priceWithVAT.toString()
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim() || !formData.quantity || !formData.unitPrice) {
      alert(t('fill_required_fields'));
      return;
    }

    const quantity = parseInt(formData.quantity);
    const unitPrice = parseFloat(formData.unitPrice);
    
    if (quantity <= 0 || unitPrice <= 0) {
      alert(t('fill_required_fields'));
      return;
    }

    onAddItem({
      name: formData.name.trim(),
      quantity,
      unitPrice,
      totalPrice: quantity * unitPrice
    });

    setFormData({
      name: '',
      quantity: '',
      unitPrice: '',
      basePrice: '',
      selectedItem: ''
    });
    setIsCustomItem(false);
  };

  return (
    <div>
      <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
        <i className="ri-add-box-line mr-2 text-blue-600"></i>
        {t('item_info')}
      </h3>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* 품목 선택 드롭다운 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {t('select_item')} *
          </label>
          <select
            value={formData.selectedItem}
            onChange={(e) => handleItemSelect(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">{t('select_item_placeholder')}</option>
            {getPredefinedItems().map((item) => (
              <option key={item.key} value={item.key}>
                {t(`item_${item.key}`)}
              </option>
            ))}
          </select>
        </div>

        {/* 품목명 입력 (기타 선택시 또는 선택된 품목 표시) */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {t('item_name')} *
          </label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder={isCustomItem ? t('enter_custom_item_name') : t('item_name_required')}
            disabled={!isCustomItem && formData.selectedItem !== ''}
          />
        </div>

        {/* 기본 가격 표시/입력 영역 */}
        {formData.selectedItem && (
          <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
            <h4 className="text-sm font-semibold text-blue-900 mb-2">{t('base_price_info')}</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-blue-700 mb-1">
                  {t('base_price')} ({t('vat_excluded_short')})
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.1"
                  value={formData.basePrice}
                  onChange={(e) => handleBasePriceChange(e.target.value)}
                  className="w-full px-3 py-2 border border-blue-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                  placeholder={t('enter_base_price')}
                  disabled={!isCustomItem && formData.selectedItem !== 'other'}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-blue-700 mb-1">
                  {t('final_price')} ({t('vat_included_short')})
                </label>
                <div className="px-3 py-2 bg-blue-100 border border-blue-300 rounded-lg text-sm font-semibold text-blue-900">
                  {formData.unitPrice ? parseFloat(formData.unitPrice).toLocaleString() : '0'}
                </div>
              </div>
            </div>
            {formData.basePrice && formData.unitPrice && (
              <div className="mt-3 p-2 bg-white rounded border border-blue-200">
                <div className="text-xs text-blue-600 space-y-1">
                  <div className="flex justify-between">
                    <span>{t('base_price')}:</span>
                    <span className="font-medium">{parseFloat(formData.basePrice).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>{t('vat')} (10%):</span>
                    <span className="font-medium">{Math.round(parseFloat(formData.basePrice) * 0.1).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between border-t border-blue-200 pt-1">
                    <span className="font-semibold">{t('total_with_vat')}:</span>
                    <span className="font-semibold">{parseFloat(formData.unitPrice).toLocaleString()}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('quantity')} *
            </label>
            <input
              type="number"
              min="1"
              value={formData.quantity}
              onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder={t('quantity_required')}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('unit_price')} * <span className="text-xs text-green-600">({t('vat_included_short')})</span>
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={formData.unitPrice}
              onChange={(e) => setFormData({ ...formData, unitPrice: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder={t('unit_price_required')}
              disabled={formData.selectedItem !== '' && formData.selectedItem !== 'other'}
            />
          </div>
        </div>
        
        <button
          type="submit"
          className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center"
        >
          <i className="ri-add-line mr-2"></i>
          {t('add_item')}
        </button>
      </form>
    </div>
  );
}
