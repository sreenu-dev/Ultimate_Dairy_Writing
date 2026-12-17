import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

interface Book {
  book_id: string;
  title: string;
  book_type: 'standard' | 'diary';
  diary_year?: number | null;
  created_at: string;
  updated_at: string;
}

@Component({
  selector: 'app-books',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './books.component.html',
  styleUrl: './books.component.scss',
})
export class BooksComponent implements OnInit {
  private readonly apiUrl = 'http://localhost:8000/api/books/';

  books: Book[] = [];
  searchTerm = '';
  newTitle = '';
  newBookType: 'standard' | 'diary' = 'standard';
  newDiaryYear = new Date().getFullYear();
  editingId: string | null = null;
  editTitle = '';
  loading = true;
  saving = false;
  error = '';

  ngOnInit(): void {
    void this.loadBooks();
  }

  get filteredBooks(): Book[] {
    const term = this.searchTerm.trim().toLowerCase();
    if (!term) return this.books;
    return this.books.filter((book) => book.title.toLowerCase().includes(term));
  }

  async loadBooks(): Promise<void> {
    this.loading = true;
    this.error = '';
    try {
      const response = await fetch(this.apiUrl);
      if (!response.ok) throw new Error(`Could not load books (${response.status}).`);
      const payload = await response.json();
      this.books = Array.isArray(payload) ? payload : (payload.results ?? []);
    } catch (error) {
      this.error = error instanceof Error ? error.message : 'Could not load books.';
    } finally {
      this.loading = false;
    }
  }

  async createBook(): Promise<void> {
    const title = this.newTitle.trim();
    if (!title) return;
    await this.saveRequest(this.apiUrl, 'POST', {
      title,
      book_type: this.newBookType,
      diary_year: this.newBookType === 'diary' ? this.newDiaryYear : null,
    }, () => {
      this.newTitle = '';
      this.newBookType = 'standard';
    });
  }

  beginEdit(book: Book): void {
    this.editingId = book.book_id;
    this.editTitle = book.title;
  }

  cancelEdit(): void {
    this.editingId = null;
    this.editTitle = '';
  }

  async saveEdit(book: Book): Promise<void> {
    const title = this.editTitle.trim();
    if (!title) return;
    await this.saveRequest(`${this.apiUrl}${book.book_id}/`, 'PATCH', { title }, () => {
      this.cancelEdit();
    });
  }

  async deleteBook(book: Book): Promise<void> {
    if (!window.confirm(`Delete "${book.title}"?`)) return;
    this.saving = true;
    this.error = '';
    try {
      const response = await fetch(`${this.apiUrl}${book.book_id}/`, { method: 'DELETE' });
      if (!response.ok && response.status !== 204) {
        throw new Error(`Could not delete book (${response.status}).`);
      }
      this.books = this.books.filter((item) => item.book_id !== book.book_id);
    } catch (error) {
      this.error = error instanceof Error ? error.message : 'Could not delete book.';
    } finally {
      this.saving = false;
    }
  }

  private async saveRequest(
    url: string,
    method: 'POST' | 'PATCH',
    body: { title: string; book_type?: 'standard' | 'diary'; diary_year?: number | null },
    success: () => void,
  ): Promise<void> {
    this.saving = true;
    this.error = '';
    try {
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (!response.ok) throw new Error(`Could not save book (${response.status}).`);
      success();
      await this.loadBooks();
    } catch (error) {
      this.error = error instanceof Error ? error.message : 'Could not save book.';
    } finally {
      this.saving = false;
    }
  }

  formatDate(value: string): string {
    return new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric' }).format(
      new Date(value),
    );
  }
}
