import { Component, input } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { Field, choices } from './schema';
import { Answer } from './form-engine';

@Component({
  selector: 'studio-field',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    @let f = field();
    @let invalid = control().invalid && control().touched;
    <label [class.check]="f.kind === 'checkbox'">
      <span
        >{{ f.label.trim() || 'Untitled' }}
        @if (required()) {
          <b>*</b>
        }
      </span>
      @switch (f.kind) {
        @case ('select') {
          <select
            [formControl]="control()"
            [attr.aria-required]="required()"
            [attr.aria-invalid]="invalid"
            [attr.aria-describedby]="f.key + '-note'"
          >
            <option value="">Choose an option</option>
            @for (option of choices(f); track option) {
              <option [value]="option">{{ option }}</option>
            }
          </select>
        }
        @case ('checkbox') {
          <input
            type="checkbox"
            [formControl]="control()"
            [attr.aria-required]="required()"
            [attr.aria-invalid]="invalid"
            [attr.aria-describedby]="f.key + '-note'"
          />
        }
        @case ('textarea') {
          <textarea
            rows="3"
            [formControl]="control()"
            [attr.aria-required]="required()"
            [attr.aria-invalid]="invalid"
            [attr.aria-describedby]="f.key + '-note'"
          ></textarea>
        }
        @default {
          <input
            [type]="f.kind"
            [formControl]="control()"
            [attr.aria-required]="required()"
            [attr.aria-invalid]="invalid"
            [attr.aria-describedby]="f.key + '-note'"
          />
        }
      }
    </label>
    <small [id]="f.key + '-note'" aria-live="polite">
      @if (invalid) {
        <strong>{{
          control().hasError('email')
            ? 'Enter a valid email address.'
            : f.kind === 'checkbox'
              ? 'Check this box to continue.'
              : 'Enter a value.'
        }}</strong>
      } @else if (f.requiredIf) {
        Required when {{ source() }}
        {{ f.requiredIf.equals === true ? 'is checked' : 'is ' + f.requiredIf.equals }}.
      }
    </small>
  `,
})
export class FieldComponent {
  field = input.required<Field>();
  control = input.required<Answer>();
  required = input.required<boolean>();
  source = input('');
  revision = input(0);
  choices = choices;
}
