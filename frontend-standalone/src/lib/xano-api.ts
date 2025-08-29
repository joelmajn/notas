import { XANO_CONFIG } from '@/config/xano';
import type { Note, Category } from '@shared/schema';

const apiRequest = async (method: string, endpoint: string, data?: any) => {
  try {
    const response = await fetch(`${XANO_CONFIG.baseURL}${endpoint}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
      },
      body: data ? JSON.stringify(data) : undefined,
    });
    
    if (!response.ok) {
      throw new Error(`API Error: ${response.statusText}`);
    }
    
    return response.json();
  } catch (error) {
    console.error('API Request failed:', error);
    throw error;
  }
};

// Interface para dados do Xano (com snake_case)
interface XanoNote {
  id: number;
  title: string;
  content: string;
  category_id: number | null;
  tags: string[];
  checklist: string[];
  reminder_date: string | null;
  is_favorite: boolean;
  is_archived: boolean;
  created_at: string;
  updated_at: string;
}

interface XanoCategory {
  id: number;
  name: string;
  color: string;
  created_at: string;
}

// Funções para converter entre formatos
const convertXanoNoteToNote = (xanoNote: XanoNote): Note => ({
  id: xanoNote.id.toString(),
  title: xanoNote.title,
  content: xanoNote.content,
  categoryId: xanoNote.category_id?.toString() || null,
  tags: xanoNote.tags || [],
  checklist: xanoNote.checklist || [],
  reminderDate: xanoNote.reminder_date,
  isFavorite: xanoNote.is_favorite || false,
  isArchived: xanoNote.is_archived || false,
  createdAt: xanoNote.created_at,
  updatedAt: xanoNote.updated_at,
});

const convertXanoCategoryToCategory = (xanoCategory: XanoCategory): Category => ({
  id: xanoCategory.id.toString(),
  name: xanoCategory.name,
  color: xanoCategory.color,
});

export const xanoApi = {
  notes: {
    list: async (): Promise<Note[]> => {
      const xanoNotes: XanoNote[] = await apiRequest('GET', '/note');
      return xanoNotes.map(convertXanoNoteToNote);
    },
    
    create: async (data: Partial<Note>): Promise<Note> => {
      const xanoNote: XanoNote = await apiRequest('POST', '/note', {
        title: data.title || 'Nova Nota',
        content: data.content || '',
        category_id: data.categoryId ? parseInt(data.categoryId) : null,
        tags: data.tags || [],
        checklist: data.checklist || [],
        reminder_date: data.reminderDate || null,
        is_favorite: data.isFavorite || false,
        is_archived: data.isArchived || false
      });
      return convertXanoNoteToNote(xanoNote);
    },
    
    update: async (id: string, data: Partial<Note>): Promise<Note> => {
      const updateData: any = {};
      if (data.title !== undefined) updateData.title = data.title;
      if (data.content !== undefined) updateData.content = data.content;
      if (data.categoryId !== undefined) updateData.category_id = data.categoryId ? parseInt(data.categoryId) : null;
      if (data.tags !== undefined) updateData.tags = data.tags;
      if (data.checklist !== undefined) updateData.checklist = data.checklist;
      if (data.reminderDate !== undefined) updateData.reminder_date = data.reminderDate;
      if (data.isFavorite !== undefined) updateData.is_favorite = data.isFavorite;
      if (data.isArchived !== undefined) updateData.is_archived = data.isArchived;
      
      const xanoNote: XanoNote = await apiRequest('PATCH', `/note/${id}`, updateData);
      return convertXanoNoteToNote(xanoNote);
    },
    
    delete: async (id: string): Promise<void> => {
      await apiRequest('DELETE', `/note/${id}`);
    }
  },
  
  categories: {
    list: async (): Promise<Category[]> => {
      const xanoCategories: XanoCategory[] = await apiRequest('GET', '/category');
      return xanoCategories.map(convertXanoCategoryToCategory);
    },
    
    create: async (data: Partial<Category>): Promise<Category> => {
      const xanoCategory: XanoCategory = await apiRequest('POST', '/category', {
        name: data.name || 'Nova Categoria',
        color: data.color || '#6366f1'
      });
      return convertXanoCategoryToCategory(xanoCategory);
    }
  }
};