const API_BASE_URL = 'https://payload-api-2.onrender.com/api';

// Collection name is 'products'
const COLLECTION_NAME = 'products';

const buildUrl = (path: string = '') => {
  const base = `${API_BASE_URL}/${COLLECTION_NAME}`;
  return path ? `${base}/${path}` : base;
};

export const api = {
  // Get all items
  getAll: async (): Promise<any> => {
    try {
      const response = await fetch(buildUrl());
      if (!response.ok) {
        throw new Error(`Failed to fetch: ${response.statusText}`);
      }
      const data = await response.json();
      // Payload CMS returns either { docs: [] } or just an array
      return Array.isArray(data) ? data : data.docs || [];
    } catch (error) {
      console.error('Error fetching items:', error);
      throw error;
    }
  },

  // Get single item by ID
  getById: async (id: string): Promise<any> => {
    try {
      const response = await fetch(buildUrl(id));
      if (!response.ok) {
        throw new Error(`Failed to fetch item: ${response.statusText}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Error fetching item:', error);
      throw error;
    }
  },

  // Create new item
  create: async (data: any): Promise<any> => {
    try {
      const response = await fetch(buildUrl(), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Failed to create: ${response.statusText}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Error creating item:', error);
      throw error;
    }
  },

  // Update item
  update: async (id: string, data: any): Promise<any> => {
    try {
      const response = await fetch(buildUrl(id), {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Failed to update: ${response.statusText}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Error updating item:', error);
      throw error;
    }
  },

  // Delete item
  delete: async (id: string): Promise<void> => {
    try {
      const response = await fetch(buildUrl(id), {
        method: 'DELETE',
      });
      if (!response.ok) {
        throw new Error(`Failed to delete: ${response.statusText}`);
      }
    } catch (error) {
      console.error('Error deleting item:', error);
      throw error;
    }
  },
};
