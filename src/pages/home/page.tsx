
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import LanguageSelector from '../../components/LanguageSelector';

export default function Home() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [companyInfo, setCompanyInfo] = useState({
    companyName: '',
    contactPerson: '',
    contactPhone: '',
    invoiceIssuer: ''
  });

  const formatPhoneNumber = (value: string) => {
    const numbers = value.replace(/[^\d]/g, '');
    
    if (numbers.length <= 3) {
      return numbers;
    } else if (numbers.length <= 7) {
      return `${numbers.slice(0, 3)}-${numbers.slice(3)}`;
    } else if (numbers.length <= 11) {
      return `${numbers.slice(0, 3)}-${numbers.slice(3, 7)}-${numbers.slice(7)}`;
    } else {
      return `${numbers.slice(0, 3)}-${numbers.slice(3, 7)}-${numbers.slice(7, 11)}`;
    }
  };

  const handlePhoneChange = (value: string) => {
    const formatted = formatPhoneNumber(value);
    setCompanyInfo({ ...companyInfo, contactPhone: formatted });
  };

  const handleCreateInvoice = () => {
    if (!companyInfo.companyName.trim()) {
      alert(t('company_name_required'));
      return;
    }
    
    // 회사 정보를 localStorage에 저장하여 인보이스 페이지에서 사용
    localStorage.setItem('companyInfo', JSON.stringify(companyInfo));
    
    // 새로운 회사명이면 기존 품목 데이터 초기화
    const currentCompany = localStorage.getItem('currentCompany');
    if (currentCompany !== companyInfo.companyName) {
      localStorage.setItem('currentCompany', companyInfo.companyName);
      localStorage.removeItem('invoiceItems'); // 기존 품목 데이터 삭제
    }
    
    navigate('/invoice');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex flex-col items-center justify-center px-4">
      <div className="absolute top-4 right-4">
        <LanguageSelector />
      </div>

      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <i className="ri-file-list-3-line text-3xl text-white"></i>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">{t('invoice_creation')}</h1>
          <p className="text-gray-600">{t('simple_description')}</p>
        </div>

        {/* 회사 정보 입력 폼 */}
        <div className="bg-white/90 backdrop-blur-sm rounded-xl p-6 shadow-sm mb-6">
          <h3 className="font-semibold text-gray-900 mb-4">{t('company_info')}</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {t('company_name')} *
              </label>
              <input
                type="text"
                value={companyInfo.companyName}
                onChange={(e) => setCompanyInfo({ ...companyInfo, companyName: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder={t('company_name_required')}
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {t('contact_person_name')}
              </label>
              <input
                type="text"
                value={companyInfo.contactPerson}
                onChange={(e) => setCompanyInfo({ ...companyInfo, contactPerson: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder={t('contact_person_name_placeholder')}
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {t('phone_number')}
              </label>
              <input
                type="text"
                value={companyInfo.contactPhone}
                onChange={(e) => handlePhoneChange(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder={t('phone_placeholder')}
                maxLength={13}
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {t('invoice_issuer')}
              </label>
              <input
                type="text"
                value={companyInfo.invoiceIssuer}
                onChange={(e) => setCompanyInfo({ ...companyInfo, invoiceIssuer: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder={t('invoice_issuer_placeholder')}
              />
            </div>
          </div>
        </div>

        {/* 명세표 작성 버튼 */}
        <button 
          onClick={handleCreateInvoice}
          className="w-full bg-blue-600 text-white py-4 px-6 rounded-xl text-center font-medium hover:bg-blue-700 transition-colors flex items-center justify-center mb-6"
        >
          <i className="ri-file-edit-line mr-2 text-xl"></i>
          {t('create_invoice_button')}
        </button>

        <div className="bg-white/80 backdrop-blur-sm rounded-xl p-6 shadow-sm">
          <h3 className="font-semibold text-gray-900 mb-3">{t('main_features')}</h3>
          <ul className="space-y-2 text-sm text-gray-600">
            <li className="flex items-center">
              <i className="ri-check-line text-green-500 mr-2"></i>
              {t('feature_quantity_price')}
            </li>
            <li className="flex items-center">
              <i className="ri-check-line text-green-500 mr-2"></i>
              {t('feature_auto_calc')}
            </li>
            <li className="flex items-center">
              <i className="ri-check-line text-green-500 mr-2"></i>
              {t('feature_file_save')}
            </li>
            <li className="flex items-center">
              <i className="ri-check-line text-green-500 mr-2"></i>
              {t('feature_print')}
            </li>
            <li className="flex items-center">
              <i className="ri-check-line text-green-500 mr-2"></i>
              {t('company_data_management')}
            </li>
            <li className="flex items-center">
              <i className="ri-check-line text-green-500 mr-2"></i>
              {t('monthly_company_output')}
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
