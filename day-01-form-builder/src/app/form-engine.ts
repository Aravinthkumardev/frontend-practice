import { FormControl, FormRecord, Validators } from '@angular/forms';
import { choices, Field } from './schema';

export type Answer = FormControl<string | boolean>;
export class FormEngine {
  readonly form = new FormRecord<Answer>({});
  private fields: Field[] = [];

  configure(fields: Field[], reset = false) {
    for (const key of Object.keys(this.form.controls)) {
      const prior = this.fields.find((f) => f.key === key);
      if (reset || !fields.some((f) => f.key === key && f.kind === prior?.kind)) {
        this.form.removeControl(key, { emitEvent: false });
      }
    }
    this.fields = fields;
    for (const field of fields) {
      if (!this.form.contains(field.key)) {
        this.form.addControl(
          field.key,
          new FormControl<string | boolean>(field.kind === 'checkbox' ? false : '', {
            nonNullable: true,
          }),
          { emitEvent: false },
        );
      }
      const control = this.form.controls[field.key];
      if (field.kind === 'select' && !choices(field).includes(String(control.value))) {
        control.reset('', { emitEvent: false });
      }
    }
    this.validate();
  }

  required(field: Field) {
    const rule = field.requiredIf;
    return !!field.required || (!!rule && this.form.controls[rule.key]?.value === rule.equals);
  }

  validate() {
    for (const field of this.fields) {
      const validators = field.kind === 'email' ? [Validators.email] : [];
      if (this.required(field)) {
        if (field.kind === 'checkbox') validators.push(Validators.requiredTrue);
        else validators.push(Validators.required, Validators.pattern(/\S/));
      }
      const control = this.form.controls[field.key];
      control.setValidators(validators);
      control.updateValueAndValidity({ onlySelf: true, emitEvent: false });
    }
    this.form.updateValueAndValidity({ emitEvent: false });
  }
}
