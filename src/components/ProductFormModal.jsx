import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  PackagePlus,
  Save,
  AlertCircle,
  Image as ImageIcon,
  Upload,
  Camera,
  Trash2,
  Loader2,
  CheckCircle2
} from 'lucide-react';
import { formatRupiah } from '../utils/formatters';
import { compressImageFile } from '../utils/imageUpload';
import ProductImage from './ProductImage';

const CATEGORIES = ['Makanan', 'Minuman', 'Sembako', 'Perlengkapan', 'Rokok', 'Lainnya'];

export default function ProductFormModal({ isOpen, onClose, onSave, productToEdit }) {
  const [formData, setFormData] = useState({
    name: '',
    category: 'Makanan',
    cost_price: '',
    sell_price: '',
    stock: '',
    min_stock: '5',
    image_url: ''
  });

  const [error, setError] = useState('');
  const [isProcessingImage, setIsProcessingImage] = useState(false);
  const [isDraggingImage, setIsDraggingImage] = useState(false);
  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);

  useEffect(() => {
    if (productToEdit) {
      setFormData({
        name: productToEdit.name || '',
        category: productToEdit.category || 'Makanan',
        cost_price: productToEdit.cost_price !== undefined ? String(productToEdit.cost_price) : '',
        sell_price: productToEdit.sell_price !== undefined ? String(productToEdit.sell_price) : '',
        stock: productToEdit.stock !== undefined ? String(productToEdit.stock) : '',
        min_stock: productToEdit.min_stock !== undefined ? String(productToEdit.min_stock) : '5',
        image_url: productToEdit.image_url || ''
      });
    } else {
      setFormData({
        name: '',
        category: 'Makanan',
        cost_price: '',
        sell_price: '',
        stock: '10',
        min_stock: '5',
        image_url: ''
      });
    }
    setError('');
    setIsProcessingImage(false);
    setIsDraggingImage(false);
  }, [productToEdit, isOpen]);

  if (!isOpen) return null;

  const isUploadedDataUrl = formData.image_url.startsWith('data:image/');

  const processSelectedImage = async (file) => {
    if (!file) return;
    setError('');
    setIsProcessingImage(true);
    try {
      const compressedDataUrl = await compressImageFile(file);
      setFormData((prev) => ({ ...prev, image_url: compressedDataUrl }));
    } catch (err) {
      setError(err.message || 'Gagal memproses gambar.');
    } finally {
      setIsProcessingImage(false);
    }
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    await processSelectedImage(file);
  };

  const handleDropImage = async (e) => {
    e.preventDefault();
    setIsDraggingImage(false);
    const file = e.dataTransfer.files?.[0];
    await processSelectedImage(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.name.trim()) {
      setError('Nama barang tidak boleh kosong.');
      return;
    }

    const costPrice = Number(formData.cost_price);
    const sellPrice = Number(formData.sell_price);
    const stock = Number(formData.stock);
    const minStock = Number(formData.min_stock);

    if (isNaN(costPrice) || costPrice < 0) {
      setError('Harga modal harus berupa angka 0 atau lebih.');
      return;
    }
    if (isNaN(sellPrice) || sellPrice < 0) {
      setError('Harga jual harus berupa angka 0 atau lebih.');
      return;
    }
    if (isNaN(stock) || stock < 0) {
      setError('Stok harus berupa angka 0 atau lebih.');
      return;
    }
    if (isNaN(minStock) || minStock < 0) {
      setError('Minimal stok harus berupa angka 0 atau lebih.');
      return;
    }

    try {
      await onSave({
        ...formData,
        cost_price: costPrice,
        sell_price: sellPrice,
        stock: stock,
        min_stock: minStock
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Gagal menyimpan barang.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden border border-slate-100 my-8">
        {/* Header */}
        <div className="bg-slate-900 px-6 py-4 flex items-center justify-between text-white">
          <div className="flex items-center space-x-2">
            <div className="p-2 bg-emerald-500/20 text-emerald-400 rounded-lg">
              <PackagePlus className="w-5 h-5" />
            </div>
            <h2 className="font-bold text-lg">
              {productToEdit ? 'Edit Barang' : 'Tambah Barang Baru'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="flex items-center space-x-2 bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl text-sm">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Gambar Barang Preview & Upload / URL Input */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDraggingImage(true);
            }}
            onDragLeave={() => setIsDraggingImage(false)}
            onDrop={handleDropImage}
            className={`p-3.5 rounded-2xl border transition space-y-3 ${
              isDraggingImage
                ? 'bg-emerald-50 border-emerald-400 border-dashed'
                : 'bg-slate-50 border-slate-200'
            }`}
          >
            <div className="flex items-start space-x-3.5">
              <div className="relative shrink-0">
                <ProductImage
                  src={formData.image_url}
                  alt={formData.name || 'Preview'}
                  className="w-20 h-20 rounded-xl border border-slate-200 bg-white"
                  iconClassName="w-8 h-8 text-slate-400"
                />
                {isProcessingImage && (
                  <div className="absolute inset-0 rounded-xl bg-slate-900/50 flex items-center justify-center">
                    <Loader2 className="w-5 h-5 text-white animate-spin" />
                  </div>
                )}
                {formData.image_url && !isProcessingImage && (
                  <button
                    type="button"
                    onClick={() => setFormData((prev) => ({ ...prev, image_url: '' }))}
                    title="Hapus gambar"
                    className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-rose-600 hover:bg-rose-700 text-white flex items-center justify-center shadow-md transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="flex-1 min-w-0 space-y-2">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center space-x-1">
                  <ImageIcon className="w-3.5 h-3.5 text-slate-500" />
                  <span>Gambar / Foto Barang (Opsional)</span>
                </label>

                {/* Hidden File Inputs */}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <input
                  ref={cameraInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handleFileChange}
                  className="hidden"
                />

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={isProcessingImage}
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold shadow-sm transition active:scale-95"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Gambar</span>
                  </button>
                  <button
                    type="button"
                    disabled={isProcessingImage}
                    onClick={() => cameraInputRef.current?.click()}
                    className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-900 disabled:opacity-50 text-white text-xs font-bold shadow-sm transition active:scale-95"
                  >
                    <Camera className="w-3.5 h-3.5" />
                    <span>Ambil Foto</span>
                  </button>
                </div>

                {isUploadedDataUrl ? (
                  <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 text-emerald-800 px-2.5 py-1.5 rounded-xl text-[11px] font-semibold">
                    <span className="flex items-center space-x-1 truncate">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span className="truncate">Foto dari perangkat siap disimpan</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setFormData((prev) => ({ ...prev, image_url: '' }))}
                      className="text-rose-600 hover:text-rose-700 font-bold ml-2 shrink-0"
                    >
                      Hapus
                    </button>
                  </div>
                ) : (
                  <p className="text-[11px] text-slate-500">
                    Pilih dari galeri/komputer, kamera, tarik file ke sini, atau tempel URL di bawah.
                  </p>
                )}
              </div>
            </div>

            <input
              type="url"
              placeholder={
                isUploadedDataUrl
                  ? 'Atau tempel URL gambar (https://...) untuk mengganti foto'
                  : 'Atau tempel URL gambar: https://domain.com/gambar.jpg'
              }
              value={isUploadedDataUrl ? '' : formData.image_url}
              onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
              className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {/* Nama Barang */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Nama Barang <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              placeholder="Contoh: Indomie Goreng"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition font-medium text-slate-800"
              required
            />
          </div>

          {/* Kategori */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Kategori Barang
            </label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFormData({ ...formData, category: cat })}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                    formData.category === cat
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <input
              type="text"
              placeholder="Atau ketik kategori lain..."
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm font-medium"
            />
          </div>

          {/* Harga Modal & Harga Jual Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Harga Modal (Rp) <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                min="0"
                placeholder="0"
                value={formData.cost_price}
                onChange={(e) => setFormData({ ...formData, cost_price: e.target.value })}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 font-semibold text-slate-800"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Harga Jual (Rp) <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                min="0"
                placeholder="0"
                value={formData.sell_price}
                onChange={(e) => setFormData({ ...formData, sell_price: e.target.value })}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 font-bold text-emerald-700"
                required
              />
            </div>
          </div>

          {/* Profit info helper */}
          {formData.sell_price && formData.cost_price && (
            <div className="bg-emerald-50 border border-emerald-100 rounded-xl px-4 py-2 text-xs font-medium text-emerald-800 flex justify-between items-center">
              <span>Perkiraan Keuntungan:</span>
              <span className="font-bold">
                {formatRupiah(Math.max(0, Number(formData.sell_price) - Number(formData.cost_price)))} / unit
              </span>
            </div>
          )}

          {/* Stok & Minimal Stok Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Jumlah Stok Saat Ini <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                min="0"
                placeholder="0"
                value={formData.stock}
                onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 font-bold text-slate-800"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Batas Minimal Stok (Alert) <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                min="0"
                placeholder="5"
                value={formData.min_stock}
                onChange={(e) => setFormData({ ...formData, min_stock: e.target.value })}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 font-bold text-amber-700"
                required
              />
              <p className="text-[11px] text-slate-500 mt-1">Peringatan muncul jika stok ≤ batas ini.</p>
            </div>
          </div>

          {/* Actions */}
          <div className="pt-4 flex items-center justify-end space-x-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-3 rounded-xl border border-slate-300 font-semibold text-slate-700 hover:bg-slate-100 transition text-sm"
            >
              Batal
            </button>

            <button
              type="submit"
              disabled={isProcessingImage}
              className="flex items-center space-x-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold shadow-lg shadow-emerald-600/25 transition active:scale-95 text-sm"
            >
              <Save className="w-4 h-4" />
              <span>{isProcessingImage ? 'Memproses Gambar...' : 'Simpan Barang'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
