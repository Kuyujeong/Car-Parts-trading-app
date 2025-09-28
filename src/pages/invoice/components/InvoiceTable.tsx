
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { InvoiceItem } from '../page';

interface InvoiceTableProps {
  items: InvoiceItem[];
  editingId: string | null;
  onEdit: (id: string | null) => void;
  onUpdate: (id: string, item: Omit<InvoiceItem, 'id' | 'date'>) => void;
  onDelete: (id: string) => void;
  totalAmount: number;
}

export default function InvoiceTable({ 
  items, 
  editingId, 
  onEdit, 
  onUpdate, 
  onDelete, 
  totalAmount 
}: InvoiceTableProps) {
  const { t } = useTranslation();
  
  const [editForm, setEditForm] = useState({
    name: '',
    quantity: '',
    unitPrice: ''
  });

  const handleEdit = (item: InvoiceItem) => {
    onEdit(item.id);
    setEditForm({
      name: item.name,
      quantity: item.quantity.toString(),
      unitPrice: item.unitPrice.toString()
    });
  };

  const handleUpdate = (id: string) => {
    if (!editForm.name.trim() || !editForm.quantity || !editForm.unitPrice) {
      alert(t('fill_required_fields'));
      return;
    }

    const quantity = parseInt(editForm.quantity);
    const unitPrice = parseFloat(editForm.unitPrice);
    
    if (quantity <= 0 || unitPrice <= 0) {
      alert(t('fill_required_fields'));
      return;
    }

    onUpdate(id, {
      name: editForm.name.trim(),
      quantity,
      unitPrice,
      totalPrice: quantity * unitPrice
    });
  };

  const handleCancel = () => {
    onEdit(null);
    setEditForm({ name: '', quantity: '', unitPrice: '' });
  };

  if (items.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-8 text-center">
        <i className="ri-file-list-line text-4xl text-gray-300 mb-4"></i>
        <p className="text-gray-600">{t('no_items_added')}</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 flex items-center">
          <i className="ri-file-list-3-line mr-2 text-green-600"></i>
          {t('invoice_items')}
        </h3>
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="text-left py-3 px-6 font-semibold text-gray-900">{t('item_name')}</th>
              <th className="text-center py-3 px-6 font-semibold text-gray-900">{t('quantity')}</th>
              <th className="text-right py-3 px-6 font-semibold text-gray-900">{t('unit_price')}</th>
              <th className="text-right py-3 px-6 font-semibold text-gray-900">{t('total_price')}</th>
              <th className="text-center py-3 px-6 font-semibold text-gray-900">{t('actions')}</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id} className="border-b border-gray-100 hover:bg-gray-50">
                {editingId === item.id ? (
                  <>
                    <td className="py-3 px-6">
                      <input
                        type="text"
                        value={editForm.name}
                        onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                        className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                      />
                    </td>
                    <td className="py-3 px-6 text-center">
                      <input
                        type="number"
                        min="1"
                        value={editForm.quantity}
                        onChange={(e) => setEditForm({ ...editForm, quantity: e.target.value })}
                        className="w-20 px-2 py-1 border border-gray-300 rounded text-sm text-center"
                      />
                    </td>
                    <td className="py-3 px-6 text-right">
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={editForm.unitPrice}
                        onChange={(e) => setEditForm({ ...editForm, unitPrice: e.target.value })}
                        className="w-24 px-2 py-1 border border-gray-300 rounded text-sm text-right"
                      />
                    </td>
                    <td className="py-3 px-6 text-right font-semibold text-gray-900">
                      {(parseInt(editForm.quantity || '0') * parseFloat(editForm.unitPrice || '0')).toLocaleString()}
                    </td>
                    <td className="py-3 px-6 text-center">
                      <div className="flex items-center justify-center space-x-2">
                        <button
                          onClick={() => handleUpdate(item.id)}
                          className="text-green-600 hover:text-green-800 p-1"
                          title={t('save')}
                        >
                          <i className="ri-check-line"></i>
                        </button>
                        <button
                          onClick={handleCancel}
                          className="text-gray-600 hover:text-gray-800 p-1"
                          title={t('cancel')}
                        >
                          <i className="ri-close-line"></i>
                        </button>
                      </div>
                    </td>
                  </>
                ) : (
                  <>
                    <td className="py-3 px-6 text-gray-900 font-medium">{item.name}</td>
                    <td className="py-3 px-6 text-center text-gray-700">{item.quantity}</td>
                    <td className="py-3 px-6 text-right text-gray-700">{item.unitPrice.toLocaleString()}</td>
                    <td className="py-3 px-6 text-right font-semibold text-gray-900">{item.totalPrice.toLocaleString()}</td>
                    <td className="py-3 px-6 text-center">
                      <div className="flex items-center justify-center space-x-2">
                        <button
                          onClick={() => handleEdit(item)}
                          className="text-blue-600 hover:text-blue-800 p-1"
                          title={t('edit')}
                        >
                          <i className="ri-edit-line"></i>
                        </button>
                        <button
                          onClick={() => onDelete(item.id)}
                          className="text-red-600 hover:text-red-800 p-1"
                          title={t('delete')}
                        >
                          <i className="ri-delete-bin-line"></i>
                        </button>
                      </div>
                    </td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="bg-blue-50 border-t-2 border-blue-200">
              <td colSpan={3} className="py-4 px-6 text-right font-bold text-gray-900">
                {t('total_amount')}:
              </td>
              <td className="py-4 px-6 text-right font-bold text-blue-900 text-lg">
                {totalAmount.toLocaleString()}
              </td>
              <td className="py-4 px-6"></td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
