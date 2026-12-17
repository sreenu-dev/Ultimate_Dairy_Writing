import {
  AfterViewInit,
  Component,
  ElementRef,
  HostListener,
  OnDestroy,
  ViewChild,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import Konva from 'konva';

interface DiaryPage {
  paper_id: string;
  title: string;
  konva_json: Record<string, unknown>;
}

@Component({
  selector: 'app-paper',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './paper.component.html',
  styleUrl: './paper.component.scss',
})
export class PaperComponent implements AfterViewInit, OnDestroy {
  @ViewChild('canvasContainer')
  private canvasContainer!: ElementRef<HTMLDivElement>;

  private stage?: Konva.Stage;
  private layer?: Konva.Layer;
  private currentLine?: Konva.Line;
  private isDrawing = false;
  private activePointerId: number | null = null;
  private apiUrl = 'http://localhost:8000';
  private currentPaper: DiaryPage | null = null;
  private date = new Date();

  constructor(private route: ActivatedRoute) {}

  activeTool: 'pen' | 'eraser' = 'pen';
  penSize = 3;
  penColor = '#222222';
  hoverPreviewVisible = false;
  hoverX = 0;
  hoverY = 0;
  isDairy = false;
  dairyDate = '';
  dairyDay = '';
  weather = '';
  mood = '';
  notes = '';
  dairySaving = false;
  dairyError = '';
  diaryYear = 0;

  get diaryYearMin(): string {
    return this.diaryYear ? `${this.diaryYear}-01-01` : '';
  }

  get diaryYearMax(): string {
    return this.diaryYear ? `${this.diaryYear}-12-31` : '';
  }

  ngAfterViewInit(): void {
    const container = this.canvasContainer.nativeElement;

    this.stage = new Konva.Stage({
      container,
      width: container.clientWidth,
      height: container.clientHeight,
    });

    this.layer = new Konva.Layer();
    this.stage.add(this.layer);

    const stage = this.stage;
    const layer = this.layer;

    stage.on('pointerdown', (event) => {
    const pointer = event.evt;
    if (!(pointer instanceof PointerEvent)) {
      return;
    }

    const pos = stage.getPointerPosition();
    if (!pos) return;

    this.activePointerId = pointer.pointerId;
    this.isDrawing = true;
    this.currentLine = new Konva.Line({
      points: [pos.x, pos.y],
      stroke: this.activeTool === 'eraser' ? '#ffffff' : this.penColor,
      strokeWidth: this.penSize,
      lineCap: 'round',
      lineJoin: 'round',
      listening: false,
      globalCompositeOperation:
        this.activeTool === 'eraser' ? 'destination-out' : 'source-over',
    });

    layer.add(this.currentLine);
  });

  stage.on('pointermove', (event) => {
    if (
      !(event.evt instanceof PointerEvent) ||
      event.evt.pointerId !== this.activePointerId ||
      !this.isDrawing ||
      !this.currentLine
    ) {
      return;
    }

    event.evt.preventDefault();

    const pos = stage.getPointerPosition();
    if (!pos) return;

    this.currentLine.points([
      ...this.currentLine.points(),
      pos.x,
      pos.y,
    ]);
    layer.batchDraw();
  });

  stage.on('pointerup pointercancel', (event) => {
    if (
      !(event.evt instanceof PointerEvent) ||
      event.evt.pointerId !== this.activePointerId
    ) {
      return;
    }

    this.isDrawing = false;
    this.currentLine = undefined;
    this.activePointerId = null;
  });
    void this.loadDairyContext();
  }

  private async loadDairyContext(): Promise<void> {
    const bookId = this.route.snapshot.queryParamMap.get('book');
    if (!bookId) return;
    try {
      const bookResponse = await fetch(`${this.apiUrl}/api/books/${bookId}/`);
      if (!bookResponse.ok) return;
      const book = await bookResponse.json();
      if (book.book_type !== 'diary') return;
      this.isDairy = true;
      this.diaryYear = Number(book.diary_year);
      const requestedDate = this.route.snapshot.queryParamMap.get('date');
      const today = new Date();
      const defaultDate =
        today.getFullYear() === this.diaryYear
          ? `${this.diaryYear}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
          : `${this.diaryYear}-01-01`;
      await this.loadDairyPage(requestedDate || defaultDate);
    } catch {
      this.dairyError = 'Could not load the dairy page.';
    }
  }

  async selectDairyDate(date: string): Promise<void> {
    if (!date) return;
    if (this.diaryYear && date.slice(0, 4) !== String(this.diaryYear)) {
      this.dairyError = `Please choose a date in ${this.diaryYear}.`;
      return;
    }
    try {
      await this.loadDairyPage(date);
      this.dairyError = '';
    } catch (error) {
      this.dairyError = error instanceof Error ? error.message : 'Could not load that page.';
    }
  }

  private async loadDairyPage(date: string): Promise<void> {
    const bookId = this.route.snapshot.queryParamMap.get('book');
    const response = await fetch(`${this.apiUrl}/api/papers/?book=${bookId}`);
    if (!response.ok) throw new Error('Could not load dairy pages.');
    const payload = await response.json();
    const pages: DiaryPage[] = Array.isArray(payload) ? payload : (payload.results ?? []);
    const page = pages.find((item) => item.title === date);
    if (!page) throw new Error('No page exists for this date.');
    this.currentPaper = page;
    this.dairyDate = date;
    this.date = new Date(`${date}T12:00:00`);
    this.dairyDay = this.date.toLocaleDateString(undefined, { weekday: 'long' });
    this.weather = String(page.konva_json?.['weather'] ?? '');
    this.mood = String(page.konva_json?.['mood'] ?? '');
    this.notes = String(page.konva_json?.['notes'] ?? '');
    this.restoreKonvaJson(page.konva_json?.['konva']);
  }

  private restoreKonvaJson(value: unknown): void {
    if (!this.stage || typeof value !== 'string') return;
    try {
      const stageData = JSON.parse(value);
      const layerData = stageData.children?.[0];
      if (!layerData) return;
      this.layer?.destroy();
      const restoredLayer = Konva.Node.create(JSON.stringify(layerData)) as Konva.Layer;
      this.stage.add(restoredLayer);
      this.layer = restoredLayer;
      restoredLayer.draw();
    } catch {
      this.dairyError = 'The saved drawing could not be restored.';
    }
  }

  async moveDairyPage(days: number): Promise<void> {
    if (!this.dairyDate) return;
    const next = new Date(`${this.dairyDate}T12:00:00`);
    next.setDate(next.getDate() + days);
    const date = [
      next.getFullYear(),
      String(next.getMonth() + 1).padStart(2, '0'),
      String(next.getDate()).padStart(2, '0'),
    ].join('-');
    try {
      await this.loadDairyPage(date);
      this.dairyError = '';
    } catch (error) {
      this.dairyError = error instanceof Error ? error.message : 'Could not load that page.';
    }
  }

  async saveDairyDetails(): Promise<void> {
    if (!this.currentPaper) return;
    this.dairySaving = true;
    this.dairyError = '';
    try {
      const konvaJson = {
        ...this.currentPaper.konva_json,
        date: this.dairyDate,
        day: this.dairyDay,
        weather: this.weather,
        mood: this.mood,
        notes: this.notes,
        konva: this.stage?.toJSON() ?? null,
      };
      const response = await fetch(`${this.apiUrl}/api/papers/${this.currentPaper.paper_id}/`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ konva_json: konvaJson }),
      });
      if (!response.ok) throw new Error('Could not save dairy details.');
      this.currentPaper = await response.json();
    } catch (error) {
      this.dairyError = error instanceof Error ? error.message : 'Could not save dairy details.';
    } finally {
      this.dairySaving = false;
    }
  }

  selectTool(tool: 'pen' | 'eraser'): void {
    this.activeTool = tool;
  }

  setPenSize(event: Event): void {
    this.penSize = Number((event.target as HTMLInputElement).value);
  }

  setPenColor(event: Event): void {
    this.penColor = (event.target as HTMLInputElement).value;
  }

  updateHoverPreview(event: PointerEvent): void {
    if (event.pointerType === 'touch') {
      this.hideHoverPreview();
      return;
    }

    const bounds = this.canvasContainer.nativeElement.getBoundingClientRect();
    this.hoverX = event.clientX - bounds.left - this.penSize / 2;
    this.hoverY = event.clientY - bounds.top - this.penSize / 2;
    this.hoverPreviewVisible = true;
  }

  hideHoverPreview(): void {
    this.hoverPreviewVisible = false;
  }

  addText(): void {
    const text = window.prompt('Enter text to add:')?.trim();
    if (!text || !this.layer) return;

    this.layer.add(
      new Konva.Text({
        x: 24,
        y: 24,
        text,
        fontSize: 24,
        fill: this.penColor,
        draggable: true,
      }),
    );

    this.layer.batchDraw();
  }

  clearCanvas(): void {
    this.layer?.destroyChildren();
    this.layer?.batchDraw();
  }

  @HostListener('window:resize')
  resizeCanvas(): void {
    const container = this.canvasContainer?.nativeElement;
    if (!container || !this.stage) return;

    this.stage.size({
      width: container.clientWidth,
      height: container.clientHeight,
    });
  }

  ngOnDestroy(): void {
    this.stage?.destroy();
  }
}
