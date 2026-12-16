export const kinds = ['text', 'email', 'select', 'checkbox', 'textarea'] as const;
export interface Field {
  key: string;
  label: string;
  kind: (typeof kinds)[number];
  required?: boolean;
  options?: string[];
  requiredIf?: { key: string; equals: string | boolean };
}
export interface Template {
  title: string;
  fields: Field[];
}

export const samples: Template[] = [
  {
    title: 'Workshop registration',
    fields: [
      { key: 'name', label: 'Full name', kind: 'text', required: true },
      { key: 'email', label: 'Email address', kind: 'email', required: true },
      {
        key: 'attendance',
        label: 'Attendance',
        kind: 'select',
        options: ['In person', 'Online'],
        required: true,
      },
      {
        key: 'city',
        label: 'City',
        kind: 'text',
        requiredIf: { key: 'attendance', equals: 'In person' },
      },
      { key: 'updates', label: 'Send me future workshop dates', kind: 'checkbox' },
    ],
  },
  {
    title: 'Product feedback',
    fields: [
      { key: 'feedback', label: 'What could we improve?', kind: 'textarea', required: true },
      { key: 'contact', label: 'I would like a reply', kind: 'checkbox' },
      {
        key: 'email',
        label: 'Reply email',
        kind: 'email',
        requiredIf: { key: 'contact', equals: true },
      },
    ],
  },
];

export function choices(field: Field) {
  return [...new Set((field.options ?? []).map((item) => item.trim()).filter(Boolean))];
}

// Discard conditions when their source or target option disappears.
export function normalize(fields: Field[]): Field[] {
  return fields.map((field) => {
    const rule = field.requiredIf;
    if (!rule) return field;
    const source = fields.find((f) => f.key === rule.key && f.key !== field.key);
    const valid =
      source?.kind === 'checkbox'
        ? rule.equals === true
        : source?.kind === 'select' && choices(source).includes(String(rule.equals));
    return valid ? field : { ...field, requiredIf: undefined };
  });
}
