import { TestBed } from '@angular/core/testing';
import { describe, it, expect } from 'vitest';
import { App } from './app';

function setup() {
  const fixture = TestBed.createComponent(App);
  fixture.detectChanges();
  return { app: fixture.componentInstance, fixture, root: fixture.nativeElement as HTMLElement };
}

describe('Form Studio', () => {
  it('activates the city rule from the rendered select and clears the error', () => {
    const { app, fixture, root } = setup();
    const select = root.querySelector<HTMLSelectElement>('form select')!;
    select.value = 'In person';
    select.dispatchEvent(new Event('change'));
    app.submit();
    fixture.detectChanges();
    expect(app.form.controls['city'].invalid).toBe(true);
    expect(root.querySelectorAll('[aria-invalid="true"]').length).toBe(3);
    select.value = 'Online';
    select.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(app.form.controls['city'].valid).toBe(true);
  });
  it('preserves format validation when a conditional email becomes optional', () => {
    const { app } = setup();
    app.load(1);
    const contact = app.form.controls['contact'],
      email = app.form.controls['email'];
    contact.setValue(true);
    expect(email.hasError('required')).toBe(true);
    email.setValue('broken');
    contact.setValue(false);
    expect(email.hasError('email')).toBe(true);
    email.setValue('');
    expect(email.valid).toBe(true);
  });
  it('rejects whitespace and only displays a current valid payload', () => {
    const { app } = setup();
    app.load(1);
    app.form.patchValue({ feedback: '  ' });
    app.submit();
    expect(app.result()).toBeNull();
    app.form.patchValue({ feedback: 'More examples' });
    app.submit();
    expect(app.result()).toEqual({ feedback: 'More examples', contact: false, email: '' });
    app.form.reset();
    expect(app.result()).toBeNull();
  });
  it('retains answers during reorder and rename, resets incompatible types', () => {
    const { app } = setup();
    app.form.patchValue({ name: 'Alex' });
    app.move(0, 1);
    app.edit(app.fields()[1], { label: 'Your name' });
    expect(app.form.value['name']).toBe('Alex');
    app.changeKind(app.fields()[1], 'checkbox');
    expect(app.form.value['name']).toBe(false);
    expect(app.form.controls['name'].invalid).toBe(true);
  });
  it('removes dangling conditions and stale controls', () => {
    const { app } = setup();
    app.form.patchValue({ attendance: 'In person' });
    app.remove(app.fields()[2]);
    expect(app.form.contains('attendance')).toBe(false);
    expect(app.fields()[2].requiredIf).toBeUndefined();
    expect(app.form.controls['city'].valid).toBe(true);
  });
  it('adds a question through the editor and blocks an empty select', () => {
    const { app, fixture, root } = setup();
    root.querySelector<HTMLButtonElement>('.add')!.click();
    fixture.detectChanges();
    expect(root.querySelectorAll('studio-field')).toHaveLength(6);
    app.edit(app.fields()[5], { kind: 'select', options: [' '] });
    expect(app.issue()).toContain('option');
  });
  it('switches samples without retaining email or touched state', () => {
    const { app, fixture, root } = setup();
    app.form.patchValue({ email: 'a@b.com' });
    app.submit();
    app.load(1);
    fixture.detectChanges();
    expect(root.querySelector<HTMLInputElement>('input[type=email]')?.value).toBe('');
    expect(app.form.controls['email'].touched).toBe(false);
  });
});

it('shows existing rule settings when opening the city editor', () => {
  const { root, fixture } = setup();
  root.querySelectorAll<HTMLButtonElement>('.summary')[3].click();
  fixture.detectChanges();
  expect(
    Array.from(root.querySelectorAll<HTMLSelectElement>('.editor select'), (el) => el.value),
  ).toEqual(['text', 'attendance', 'In person']);
});
