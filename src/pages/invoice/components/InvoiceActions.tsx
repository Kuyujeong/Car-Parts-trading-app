
import { useTranslation } from 'react-i18next';
import type { InvoiceItem, CompanyInfo } from '../page';

interface InvoiceActionsProps {
  items: InvoiceItem[];
  totalAmount: number;
  companyInfo: CompanyInfo;
  onReset: () => void;
}

export default function InvoiceActions({ items, totalAmount, companyInfo, onReset }: InvoiceActionsProps) {
  const { t } = useTranslation();

  const generateHTML = () => {
    const htmlContent = `
<!DOCTYPE html>
<html lang="ko">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${t('invoice_title')} - ${companyInfo.companyName}</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        .header { text-align: center; margin-bottom: 30px; }
        .company-info { margin-bottom: 20px; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
        th { background-color: #f2f2f2; }
        .total { font-weight: bold; background-color: #e6f3ff; }
        .text-right { text-align: right; }
        .text-center { text-align: center; }
    </style>
</head>
<body>
    <div class="header">
        <h1>${t('invoice_title')}</h1>
        <p>${t('invoice_date')}: ${new Date().toLocaleDateString('ko-KR')}</p>
    </div>
    
    <div class="company-info">
        <h3>${t('customer_info')}</h3>
        <p><strong>${t('company_name')}:</strong> ${companyInfo.companyName}</p>
        ${companyInfo.contactPerson ? `<p><strong>${t('contact_person')}:</strong> ${companyInfo.contactPerson}</p>` : ''}
        ${companyInfo.contactPhone ? `<p><strong>${t('phone_number')}:</strong> ${companyInfo.contactPhone}</p>` : ''}
        ${companyInfo.invoiceIssuer ? `<p><strong>${t('invoice_issuer')}:</strong> ${companyInfo.invoiceIssuer}</p>` : ''}
    </div>
    
    <table>
        <thead>
            <tr>
                <th>${t('item_name')}</th>
                <th class="text-center">${t('quantity')}</th>
                <th class="text-right">${t('unit_price')}</th>
                <th class="text-right">${t('total_price')}</th>
            </tr>
        </thead>
        <tbody>
            ${items.map(item => `
                <tr>
                    <td>${item.name}</td>
                    <td class="text-center">${item.quantity}</td>
                    <td class="text-right">${item.unitPrice.toLocaleString()}</td>
                    <td class="text-right">${item.totalPrice.toLocaleString()}</td>
                </tr>
            `).join('')}
        </tbody>
        <tfoot>
            <tr class="total">
                <td colspan="3" class="text-right"><strong>${t('total_amount')}</strong></td>
                <td class="text-right"><strong>${totalAmount.toLocaleString()}</strong></td>
            </tr>
        </tfoot>
    </table>
</body>
</html>`;

    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${t('invoice_title')}_${companyInfo.companyName}_${new Date().toISOString().split('T')[0]}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const generateCSV = () => {
    const headers = [t('item_name'), t('quantity'), t('unit_price'), t('total_price')];
    const csvContent = [
      headers.join(','),
      ...items.map(item => [
        `"${item.name}"`,
        item.quantity,
        item.unitPrice,
        item.totalPrice
      ].join(',')),
      `"${t('total_amount')}",,,${totalAmount}`
    ].join('\n');

    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${t('invoice_title')}_${companyInfo.companyName}_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleReset = () => {
    if (confirm(t('confirm_reset'))) {
      onReset();
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
        <i className="ri-tools-line mr-2 text-purple-600"></i>
        {t('actions')}
      </h3>
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <button
          onClick={generateHTML}
          className="flex items-center justify-center px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <i className="ri-file-code-line mr-2"></i>
          {t('save_html')}
        </button>
        
        <button
          onClick={generateCSV}
          className="flex items-center justify-center px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
        >
          <i className="ri-file-excel-line mr-2"></i>
          {t('save_csv')}
        </button>
        
        <button
          onClick={handlePrint}
          className="flex items-center justify-center px-4 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
        >
          <i className="ri-printer-line mr-2"></i>
          {t('print')}
        </button>
        
        <button
          onClick={handleReset}
          className="flex items-center justify-center px-4 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
        >
          <i className="ri-refresh-line mr-2"></i>
          {t('reset')}
        </button>
      </div>
    </div>
  );
}
