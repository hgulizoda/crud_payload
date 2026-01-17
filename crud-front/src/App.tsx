import React, { useState, useEffect } from 'react';
import { api } from './api';
import './App.css';

interface Product {
  id: string;
  title?: string;
  name?: string;
  price?: number;
  description?: string;
  [key: string]: unknown;
}

const getProductImage = (id: string): string => {
  const hash = id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const imageId = (hash % 1000) + 1;
  return `https://picsum.photos/400/300?random=${imageId}`;
};

const App = () => {
  const [items, setItems] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Partial<Product>>({});
  const [showAddForm, setShowAddForm] = useState(false);

  const fetchItems = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.getAll();
      setItems(data);
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch items';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ 
      ...prev, 
      [name]: name === 'price' ? (value === '' ? undefined : parseFloat(value) || 0) : value 
    }));
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setError(null);
      await api.create(formData);
      setFormData({});
      setShowAddForm(false);
      await fetchItems();
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create item';
      setError(errorMessage);
    }
  };

  const handleEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingId) return;
    try {
      setError(null);
      await api.update(editingId, formData);
      setFormData({});
      setEditingId(null);
      await fetchItems();
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update item';
      setError(errorMessage);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this item?')) {
      return;
    }
    try {
      setError(null);
      await api.delete(id);
      await fetchItems();
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete item';
      setError(errorMessage);
    }
  };

  const startEdit = (item: Product) => {
    setEditingId(item.id);
    setFormData({
      title: item.title || item.name || '',
      price: item.price || 0,
      description: item.description || '',
      ...item,
    });
    setShowAddForm(false);
  };

  const cancelForm = () => {
    setEditingId(null);
    setShowAddForm(false);
    setFormData({});
  };

 
  const getProductDisplayName = (product: Product): string => {
    return product.title || product.name || product.id || 'Untitled';
  };

  
  const formatPrice = (price: number | undefined): string => {
    if (price === undefined || price === null) return '$0.00';
    return `$${price.toFixed(2)}`;
  };

  return (
    <div className="app">
      <div className="container">
        <header className="header">
          <h1>Products CRUD</h1>
          <button
            className="btn btn-primary"
            onClick={() => {
              setShowAddForm(true);
              setEditingId(null);
              setFormData({});
            }}
            disabled={showAddForm || editingId !== null}
          >
            + Add New Product
          </button>
        </header>

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        {loading ? (
          <div className="loading">Loading...</div>
        ) : (
          <>
            {showAddForm && (
              <div className="form-card">
                <h2>Add New Product</h2>
                <form onSubmit={handleAdd}>
                  <div className="form-group">
                    <label htmlFor="add-title">Title</label>
                    <input
                      id="add-title"
                      type="text"
                      name="title"
                      value={formData.title || formData.name || ''}
                      onChange={handleInputChange}
                      required
                      placeholder="Enter product title"
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="add-price">Price</label>
                    <input
                      id="add-price"
                      type="number"
                      name="price"
                      step="0.01"
                      min="0"
                      value={formData.price || ''}
                      onChange={handleInputChange}
                      required
                      placeholder="Enter price (e.g., 19.99)"
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="add-description">Description</label>
                    <textarea
                      id="add-description"
                      name="description"
                      value={formData.description || ''}
                      onChange={handleInputChange}
                      rows={4}
                      placeholder="Enter description (optional)"
                    />
                  </div>
                  <div className="form-actions">
                    <button type="submit" className="btn btn-primary">
                      Create
                    </button>
                    <button type="button" className="btn btn-secondary" onClick={cancelForm}>
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}

            
            {editingId && (
              <div className="form-card">
                <h2>Edit Product</h2>
                <form onSubmit={handleEdit}>
                  <div className="form-group">
                    <label htmlFor="edit-title">Title</label>
                    <input
                      id="edit-title"
                      type="text"
                      name="title"
                      value={formData.title || formData.name || ''}
                      onChange={handleInputChange}
                      required
                      placeholder="Enter product title"
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="edit-price">Price</label>
                    <input
                      id="edit-price"
                      type="number"
                      name="price"
                      step="0.01"
                      min="0"
                      value={formData.price || ''}
                      onChange={handleInputChange}
                      required
                      placeholder="Enter price (e.g., 19.99)"
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="edit-description">Description</label>
                    <textarea
                      id="edit-description"
                      name="description"
                      value={formData.description || ''}
                      onChange={handleInputChange}
                      rows={4}
                      placeholder="Enter description (optional)"
                    />
                  </div>
                  <div className="form-actions">
                    <button type="submit" className="btn btn-primary">
                      Update
                    </button>
                    <button type="button" className="btn btn-secondary" onClick={cancelForm}>
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}

          
            {items.length === 0 ? (
              <div className="empty-state">
                <p>No products found. Click "Add New Product" to create one.</p>
              </div>
            ) : (
              <div className="items-list">
                {items.map((item) => (
                  <div key={item.id} className="item-card product-card">
                    <div className="product-image-container">
                      <img 
                        src={getProductImage(item.id)} 
                        alt={getProductDisplayName(item)}
                        className="product-image"
                        onError={(e) => {
                          e.currentTarget.src = `https://picsum.photos/400/300?random=${Date.now()}`;
                        }}
                      />
                    </div>
                    <div className="item-content">
                      <h3>{getProductDisplayName(item)}</h3>
                      <div className="product-price">
                        {formatPrice(item.price)}
                      </div>
                      {item.description && <p>{item.description}</p>}
                    </div>
                    <div className="item-actions">
                      <button
                        className="btn btn-edit"
                        onClick={() => startEdit(item)}
                        disabled={editingId !== null || showAddForm}
                      >
                        Edit
                      </button>
                      <button
                        className="btn btn-delete"
                        onClick={() => handleDelete(item.id)}
                        disabled={editingId !== null || showAddForm}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default App;
