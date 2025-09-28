
import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import InvoiceForm from './components/InvoiceForm';
import InvoiceTable from './components/InvoiceTable';
import InvoiceActions from './components/InvoiceActions';
import LanguageSelector from '../../components/LanguageSelector';

export interface InvoiceItem {
  id: string;
  name: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  date: string;
}

export interface CompanyInfo {
  companyName: string;
  contactPerson: string;
  contactPhone: string;
  invoiceIssuer: string;
}

export interface CompanyData {
  companyInfo: CompanyInfo;
  items: InvoiceItem[];
  createdDate: string;
  lastModified: string;
}

export default function Invoice() {
  const { t } = useTranslation();

  const [items, setItems] = useState<InvoiceItem[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [companyInfo, setCompanyInfo] = useState<CompanyInfo>({
    companyName: '',
    contactPerson: '',
    contactPhone: '',
    invoiceIssuer: ''
  });

  // New state for controlling visibility of sections
  const [showStatements, setShowStatements] = useState(false);
  const [showInvoices, setShowInvoices] = useState(false);
  const [showMonthlyReports, setShowMonthlyReports] = useState(false);

  // Load company info and items from localStorage on component mount
  useEffect(() => {
    try {
      const savedCompanyInfo = localStorage.getItem('companyInfo');
      if (savedCompanyInfo) {
        const parsedInfo = JSON.parse(savedCompanyInfo);
        setCompanyInfo({
          companyName: parsedInfo?.companyName ?? '',
          contactPerson: parsedInfo?.contactPerson ?? '',
          contactPhone: parsedInfo?.contactPhone ?? '',
          invoiceIssuer: parsedInfo?.invoiceIssuer ?? ''
        });

        // 회사별 데이터 로드
        if (parsedInfo.companyName) {
          loadCompanyData(parsedInfo.companyName);
        }
      }
    } catch (error) {
      console.error('Failed to parse companyInfo from localStorage:', error);
    }
  }, []);

  // 회사별 데이터 로드
  const loadCompanyData = (companyName: string) => {
    try {
      const companyDataKey = `company_${companyName}`;
      const savedData = localStorage.getItem(companyDataKey);
      
      if (savedData) {
        const parsedData: CompanyData = JSON.parse(savedData);
        setItems(parsedData.items || []);
      } else {
        // 새로운 회사면 빈 배열로 시작
        setItems([]);
      }
    } catch (error) {
      console.error('Failed to load company data:', error);
      setItems([]);
    }
  };

  // 회사별 데이터 저장
  const saveCompanyData = (updatedItems: InvoiceItem[]) => {
    if (!companyInfo.companyName) return;

    try {
      const companyDataKey = `company_${companyInfo.companyName}`;
      const companyData: CompanyData = {
        companyInfo,
        items: updatedItems,
        createdDate: localStorage.getItem(`${companyDataKey}_created`) || new Date().toISOString(),
        lastModified: new Date().toISOString()
      };

      localStorage.setItem(companyDataKey, JSON.stringify(companyData));
      
      // 생성일이 없으면 저장
      if (!localStorage.getItem(`${companyDataKey}_created`)) {
        localStorage.setItem(`${companyDataKey}_created`, new Date().toISOString());
      }

      // 회사 목록 업데이트
      updateCompanyList(companyInfo.companyName);
    } catch (error) {
      console.error('Failed to save company data:', error);
    }
  };

  // 회사 목록 업데이트
  const updateCompanyList = (companyName: string) => {
    try {
      const companiesList = JSON.parse(localStorage.getItem('companiesList') || '[]');
      if (!companiesList.includes(companyName)) {
        companiesList.push(companyName);
        localStorage.setItem('companiesList', JSON.stringify(companiesList));
      }
    } catch (error) {
      console.error('Failed to update companies list:', error);
    }
  };

  const addItem = (item: Omit<InvoiceItem, 'id' | 'date'>) => {
    const newItem: InvoiceItem = {
      ...item,
      id: Date.now().toString(),
      date: new Date().toISOString()
    };
    const updatedItems = [...items, newItem];
    setItems(updatedItems);
    saveCompanyData(updatedItems);
  };

  const updateItem = (id: string, updatedItem: Omit<InvoiceItem, 'id' | 'date'>) => {
    const updatedItems = items.map(item => 
      item.id === id 
        ? { ...updatedItem, id, date: item.date } 
        : item
    );
    setItems(updatedItems);
    saveCompanyData(updatedItems);
    setEditingId(null);
  };

  const deleteItem = (id: string) => {
    const updatedItems = items.filter(item => item.id !== id);
    setItems(updatedItems);
    saveCompanyData(updatedItems);
  };

  const resetAll = () => {
    if (companyInfo.companyName) {
      const companyDataKey = `company_${companyInfo.companyName}`;
      localStorage.removeItem(companyDataKey);
      localStorage.removeItem(`${companyDataKey}_created`);
    }
    
    setItems([]);
    setCompanyInfo({
      companyName: '',
      contactPerson: '',
      contactPhone: '',
      invoiceIssuer: ''
    });
    localStorage.removeItem('companyInfo');
    localStorage.removeItem('currentCompany');
  };

  // 월별 회사별 리포트 데이터 가져오기
  const getMonthlyReports = () => {
    try {
      const companiesList = JSON.parse(localStorage.getItem('companiesList') || '[]');
      const reports: { [key: string]: CompanyData[] } = {};

      companiesList.forEach((companyName: string) => {
        const companyDataKey = `company_${companyName}`;
        const savedData = localStorage.getItem(companyDataKey);
        
        if (savedData) {
          const parsedData: CompanyData = JSON.parse(savedData);
          const month = new Date(parsedData.createdDate).toLocaleDateString('ko-KR', { 
            year: 'numeric', 
            month: 'long' 
          });
          
          if (!reports[month]) {
            reports[month] = [];
          }
          reports[month].push(parsedData);
        }
      });

      return reports;
    } catch (error) {
      console.error('Failed to get monthly reports:', error);
      return {};
    }
  };

  const totalAmount = items.reduce((sum, item) => sum + item.totalPrice, 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center space-x-4">
            <Link
              to="/"
              className="flex items-center px-4 py-2 bg-white hover:bg-gray-50 border border-gray-200 rounded-lg text-gray-700 hover:text-gray-900 transition-colors"
            >
              <i className="ri-arrow-left-line mr-2"></i>
              {t('home')}
            </Link>
            <h1 className="text-2xl font-bold text-gray-900">{t('invoice_title')}</h1>
          </div>
          <LanguageSelector />
        </div>

        {/* Auto-filled Company Information Display */}
        {(companyInfo.companyName ||
          companyInfo.contactPerson ||
          companyInfo.contactPhone ||
          companyInfo.invoiceIssuer) && (
          <div className="bg-white rounded-xl shadow-sm p-6 mb-6 border-l-4 border-blue-500">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <i className="ri-building-line mr-2 text-blue-600"></i>
              {t('customer_info')}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-3">
                {companyInfo.companyName && (
                  <div className="flex items-center">
                    <span className="text-sm font-medium text-gray-600 w-24">{t('company_name_label')}</span>
                    <span className="text-gray-900 font-semibold">{companyInfo.companyName}</span>
                  </div>
                )}
                {companyInfo.contactPerson && (
                  <div className="flex items-center">
                    <span className="text-sm font-medium text-gray-600 w-24">{t('contact_person_label')}</span>
                    <span className="text-gray-900">{companyInfo.contactPerson}</span>
                  </div>
                )}
              </div>
              <div className="space-y-3">
                {companyInfo.contactPhone && (
                  <div className="flex items-center">
                    <span className="text-sm font-medium text-gray-600 w-24">{t('contact_phone_label')}</span>
                    <span className="text-gray-900">{companyInfo.contactPhone}</span>
                  </div>
                )}
                {companyInfo.invoiceIssuer && (
                  <div className="flex items-center">
                    <span className="text-sm font-medium text-gray-600 w-24">{t('invoice_issuer_label')}</span>
                    <span className="text-gray-900">{companyInfo.invoiceIssuer}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        <div className="space-y-6">
          {/* Company & Item Form */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Item Form */}
              <InvoiceForm
                onAddItem={addItem}
                companyInfo={companyInfo}
                setCompanyInfo={setCompanyInfo}
              />
            </div>
          </div>

          {/* Invoice Table */}
          <InvoiceTable
            items={items}
            editingId={editingId}
            onEdit={setEditingId}
            onUpdate={updateItem}
            onDelete={deleteItem}
            totalAmount={totalAmount}
          />

          {/* Toggle Buttons for Statements, Invoices, and Monthly Reports */}
          <div className="flex gap-4 justify-center flex-wrap">
            <button
              onClick={() => setShowStatements(prev => !prev)}
              className={`px-6 py-3 rounded-lg font-semibold transition-colors flex items-center ${
                showStatements
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-blue-600 border border-blue-600 hover:bg-blue-50'
              }`}
            >
              <i className={`ri-file-list-line mr-2 ${showStatements ? 'rotate-180' : ''} transition-transform`}></i>
              {showStatements ? t('hide_transaction_history') : t('transaction_history')}
            </button>

            <button
              onClick={() => setShowInvoices(prev => !prev)}
              className={`px-6 py-3 rounded-lg font-semibold transition-colors flex items-center ${
                showInvoices
                  ? 'bg-green-600 text-white'
                  : 'bg-white text-green-600 border border-green-600 hover:bg-green-50'
              }`}
            >
              <i className={`ri-bill-line mr-2 ${showInvoices ? 'rotate-180' : ''} transition-transform`}></i>
              {showInvoices ? t('hide_invoice_summary') : t('invoice_summary')}
            </button>

            <button
              onClick={() => setShowMonthlyReports(prev => !prev)}
              className={`px-6 py-3 rounded-lg font-semibold transition-colors flex items-center ${
                showMonthlyReports
                  ? 'bg-purple-600 text-white'
                  : 'bg-white text-purple-600 border border-purple-600 hover:bg-purple-50'
              }`}
            >
              <i className={`ri-calendar-line mr-2 ${showMonthlyReports ? 'rotate-180' : ''} transition-transform`}></i>
              {showMonthlyReports ? t('hide_monthly_reports') : t('monthly_reports')}
            </button>
          </div>

          {/* Complete Transaction History (Statements) */}
          {showStatements && (
            <div className="bg-white rounded-xl shadow-sm p-6 animate-fadeIn">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <i className="ri-history-line mr-2 text-green-600"></i>
                {t('transaction_history_title')} - {companyInfo.companyName || t('no_company_name')}
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200 bg-gray-50">
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">{t('date')}</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">{t('item_name_table')}</th>
                      <th className="text-center py-3 px-4 font-semibold text-gray-900">{t('quantity_table')}</th>
                      <th className="text-right py-3 px-4 font-semibold text-gray-900">{t('unit_price_table')}</th>
                      <th className="text-right py-3 px-4 font-semibold text-gray-900">{t('total_price')}</th>
                      <th className="text-center py-3 px-4 font-semibold text-gray-900">{t('status')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map(item => (
                      <tr key={item.id} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="py-3 px-4 text-gray-700">
                          {new Date(item.date).toLocaleDateString('ko-KR')}
                        </td>
                        <td className="py-3 px-4 text-gray-900 font-medium">{item.name}</td>
                        <td className="py-3 px-4 text-center text-gray-700">{item.quantity}</td>
                        <td className="py-3 px-4 text-right text-gray-700">{item.unitPrice.toLocaleString()}</td>
                        <td className="py-3 px-4 text-right font-semibold text-gray-900">{item.totalPrice.toLocaleString()}</td>
                        <td className="py-3 px-4 text-center">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                            <i className="ri-check-line mr-1"></i>
                            {t('completed')}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="bg-blue-50 border-t-2 border-blue-200">
                      <td colSpan={4} className="py-4 px-4 text-right font-bold text-gray-900">
                        {t('total_sum')}
                      </td>
                      <td className="py-4 px-4 text-right font-bold text-blue-900 text-lg">
                        {totalAmount.toLocaleString()}
                      </td>
                      <td className="py-4 px-4 text-center">
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                          <i className="ri-file-list-3-line mr-1"></i>
                          {items.length} {t('items_count')}
                        </span>
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              {/* Transaction Summary */}
              <div className="mt-6 grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-gradient-to-r from-blue-500 to-blue-600 p-4 rounded-lg text-white">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-blue-100 text-sm">{t('total_items')}</p>
                      <p className="text-2xl font-bold">{items.length}</p>
                    </div>
                    <i className="ri-shopping-cart-line text-3xl text-blue-200"></i>
                  </div>
                </div>

                <div className="bg-gradient-to-r from-green-500 to-green-600 p-4 rounded-lg text-white">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-green-100 text-sm">{t('total_quantity')}</p>
                      <p className="text-2xl font-bold">{items.reduce((sum, item) => sum + item.quantity, 0)}</p>
                    </div>
                    <i className="ri-stack-line text-3xl text-green-200"></i>
                  </div>
                </div>

                <div className="bg-gradient-to-r from-purple-500 to-purple-600 p-4 rounded-lg text-white">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-purple-100 text-sm">{t('average_unit_price')}</p>
                      <p className="text-2xl font-bold">
                        {items.length > 0
                          ? Math.round(
                              items.reduce((sum, item) => sum + item.unitPrice, 0) /
                                items.length
                            ).toLocaleString()
                          : 0}
                      </p>
                    </div>
                    <i className="ri-price-tag-3-line text-3xl text-purple-200"></i>
                  </div>
                </div>

                <div className="bg-gradient-to-r from-orange-500 to-orange-600 p-4 rounded-lg text-white">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-orange-100 text-sm">{t('invoice_date')}</p>
                      <p className="text-lg font-bold">{new Date().toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' })}</p>
                    </div>
                    <i className="ri-calendar-line text-3xl text-orange-200"></i>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Invoice Summary Section */}
          {showInvoices && (
            <div className="bg-white rounded-xl shadow-sm p-6 animate-fadeIn">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <i className="ri-bill-line mr-2 text-purple-600"></i>
                {t('invoice_summary_title')} - {companyInfo.companyName || t('no_company_name')}
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Invoice Details */}
                <div className="space-y-4">
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h4 className="font-semibold text-gray-900 mb-3">{t('invoice_info')}</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">{t('invoice_date')}:</span>
                        <span className="font-medium">{new Date().toLocaleDateString('ko-KR')}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">{t('invoice_number')}</span>
                        <span className="font-medium">INV-{Date.now().toString().slice(-8)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">{t('total_items_label')}</span>
                        <span className="font-medium">{items.length}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">{t('payment_status')}</span>
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                          {t('pending')}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-blue-50 p-4 rounded-lg">
                    <h4 className="font-semibold text-blue-900 mb-3">{t('customer_info_title')}</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-blue-600">{t('company_name')}:</span>
                        <span className="font-medium text-blue-900">{companyInfo.companyName || t('na')}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-blue-600">{t('contact_person')}:</span>
                        <span className="font-medium text-blue-900">{companyInfo.contactPerson || t('na')}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-blue-600">{t('phone_number')}:</span>
                        <span className="font-medium text-blue-900">{companyInfo.contactPhone || t('na')}</span>
                      </div>
                      {companyInfo.invoiceIssuer && (
                        <div className="flex justify-between">
                          <span className="text-blue-600">{t('invoice_issuer')}:</span>
                          <span className="font-medium text-blue-900">{companyInfo.invoiceIssuer}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Amount Breakdown */}
                <div className="space-y-4">
                  <div className="bg-green-50 p-4 rounded-lg">
                    <h4 className="font-semibold text-green-900 mb-3">{t('amount_breakdown')}</h4>
                    <div className="space-y-3">
                      <div className="flex justify-between text-sm">
                        <span className="text-green-600">{t('subtotal')}</span>
                        <span className="font-medium">{Math.round(totalAmount / 1.1).toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-green-600">{t('vat')}</span>
                        <span className="font-medium">{Math.round(totalAmount - totalAmount / 1.1).toLocaleString()}</span>
                      </div>
                      <div className="border-t border-green-200 pt-2">
                        <div className="flex justify-between">
                          <span className="font-bold text-green-900">{t('total_amount_label')}</span>
                          <span className="font-bold text-green-900 text-lg">{totalAmount.toLocaleString()}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-orange-50 p-4 rounded-lg">
                    <h4 className="font-semibold text-orange-900 mb-3">{t('payment_terms')}</h4>
                    <div className="space-y-2 text-sm text-orange-800">
                      <p>{t('payment_within_30_days')}</p>
                      <p>{t('late_fee')}</p>
                      <p>{t('vat_included')}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Monthly Reports Section */}
          {showMonthlyReports && (
            <div className="bg-white rounded-xl shadow-sm p-6 animate-fadeIn">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <i className="ri-calendar-line mr-2 text-purple-600"></i>
                {t('monthly_company_reports')}
              </h3>
              
              {(() => {
                const monthlyReports = getMonthlyReports();
                const months = Object.keys(monthlyReports).sort().reverse();
                
                if (months.length === 0) {
                  return (
                    <div className="text-center py-8">
                      <i className="ri-file-list-line text-4xl text-gray-300 mb-4"></i>
                      <p className="text-gray-600">{t('no_saved_data')}</p>
                    </div>
                  );
                }

                return months.map(month => (
                  <div key={month} className="mb-6">
                    <h4 className="text-lg font-semibold text-gray-800 mb-3 flex items-center">
                      <i className="ri-calendar-2-line mr-2 text-blue-600"></i>
                      {month}
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {monthlyReports[month].map((companyData, index) => {
                        const totalAmount = companyData.items.reduce((sum, item) => sum + item.totalPrice, 0);
                        return (
                          <div key={index} className="bg-gradient-to-br from-blue-50 to-indigo-50 p-4 rounded-lg border border-blue-200">
                            <div className="flex items-center justify-between mb-3">
                              <h5 className="font-semibold text-gray-900">{companyData.companyInfo.companyName}</h5>
                              <span className="text-xs text-gray-500">
                                {new Date(companyData.createdDate).toLocaleDateString('ko-KR')}
                              </span>
                            </div>
                            <div className="space-y-2 text-sm">
                              <div className="flex justify-between">
                                <span className="text-gray-600">{t('items_count')}:</span>
                                <span className="font-medium">{companyData.items.length}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-gray-600">{t('total_quantity')}:</span>
                                <span className="font-medium">{companyData.items.reduce((sum, item) => sum + item.quantity, 0)}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-gray-600">{t('total_amount_short')}</span>
                                <span className="font-bold text-blue-900">{totalAmount.toLocaleString()}</span>
                              </div>
                              {companyData.companyInfo.contactPerson && (
                                <div className="flex justify-between">
                                  <span className="text-gray-600">{t('manager')}:</span>
                                  <span className="font-medium">{companyData.companyInfo.contactPerson}</span>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ));
              })()}
            </div>
          )}

          {/* Actions */}
          {items.length > 0 && companyInfo.companyName && (
            <InvoiceActions
              items={items}
              totalAmount={totalAmount}
              companyInfo={companyInfo}
              onReset={resetAll}
            />
          )}

          {items.length > 0 && !companyInfo.companyName && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex items-center">
                <i className="ri-alert-line text-yellow-600 mr-2"></i>
                <p className="text-sm text-yellow-800">{t('company_name_required')}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
