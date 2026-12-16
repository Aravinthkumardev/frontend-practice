import { Component, computed, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { JsonPipe } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { FieldComponent } from './field.component';
import { FormEngine } from './form-engine';
import { Field, choices, kinds, normalize, samples } from './schema';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [ReactiveFormsModule, FieldComponent, JsonPipe],
  templateUrl: './app.html',
})
export class App {
  readonly samples = samples;
  readonly kinds = kinds;
  readonly choices = choices;
  readonly engine = new FormEngine();
  readonly form = this.engine.form;
  readonly title = signal('');
  readonly fields = signal<Field[]>([]);
  readonly selected = signal('');
  readonly revision = signal(0);
  readonly result = signal<object | null>(null);
  readonly showSchema = signal(false);
  readonly sources = computed(() =>
    this.fields().filter(
      (f) => f.kind === 'checkbox' || (f.kind === 'select' && choices(f).length),
    ),
  );
  readonly issue = computed(() =>
    !this.fields().length
      ? 'Add a field to begin.'
      : this.fields().some((f) => !f.label.trim())
        ? 'Give every field a label.'
        : this.fields().some((f) => f.kind === 'select' && !choices(f).length)
          ? 'Add at least one option to each select.'
          : '',
  );
  private nextId = 1;

  constructor() {
    this.load(0);
    this.form.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => {
      this.engine.validate();
      this.refresh();
    });
  }
  refresh() {
    this.result.set(null);
    this.revision.update((n) => n + 1);
  }
  load(index: number) {
    const sample = samples[index];
    this.title.set(sample.title);
    this.selected.set('');
    this.apply(sample.fields, true);
  }
  apply(fields: Field[], reset = false) {
    const next = normalize(fields);
    this.fields.set(next);
    this.engine.configure(next, reset);
    this.refresh();
  }
  add() {
    const key = 'field' + this.nextId++;
    this.apply([...this.fields(), { key, label: 'New question', kind: 'text' }]);
    this.selected.set(key);
  }
  edit(field: Field, patch: Partial<Field>) {
    this.apply(this.fields().map((f) => (f === field ? { ...f, ...patch } : f)));
  }
  changeKind(field: Field, kind: Field['kind']) {
    this.edit(field, { kind, options: kind === 'select' ? ['Yes', 'No'] : undefined });
  }
  condition(field: Field, key: string) {
    const source = this.fields().find((f) => f.key === key);
    this.edit(field, {
      required: false,
      requiredIf: source
        ? { key, equals: source.kind === 'checkbox' ? true : choices(source)[0] }
        : undefined,
    });
  }
  source(field: Field) {
    return this.fields().find((f) => f.key === field.requiredIf?.key);
  }
  move(index: number, delta: number) {
    const list = [...this.fields()];
    list.splice(index + delta, 0, ...list.splice(index, 1));
    this.apply(list);
  }
  remove(field: Field) {
    this.apply(this.fields().filter((f) => f !== field));
    this.selected.set('');
  }
  submit() {
    this.form.markAllAsTouched();
    this.refresh();
    if (!this.issue() && this.form.valid) this.result.set(this.form.getRawValue());
  }
}
