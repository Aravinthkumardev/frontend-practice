# Day 01 · Form Studio

Build a questionnaire, inspect the generated schema and test a response in the same page. This standalone Angular 22 exercise uses local memory only. Reloading or changing samples clears edits. Test submissions display JSON without sending data anywhere.

## Run

Use Node 24.15+ within the 24.x line and npm 11. The Angular CLI is installed locally. From this folder run

```sh
npm ci
npm start
```

Open http://localhost:4200. Run these checks separately.

```sh
npm test -- --watch=false
npm run build
npx prettier --check src
```

The production site is in `dist/day-01-form-builder/browser`. Tests use Angular TestBed, Vitest and jsdom.

## Try it

1. In Workshop registration, choose **In person** and test submission. City becomes required. Switch to **Online** and the City error clears.
2. Open City in Fields and change the trigger value. Reorder it and inspect **Schema**. Stable keys keep answers associated with their questions.
3. Add a select. Enter comma-separated choices and leave the input to apply them. Select that question under **Required when** on a different field.
4. Load Product feedback. Check **I would like a reply**. Enter an invalid email and uncheck the box. A supplied email must still be valid. Clear it, enter feedback and submit to see the payload.

## Architecture

- `src/app/schema.ts` defines the typed templates, both samples and rule cleanup. Each key must be unique and stable. A field can require one checked checkbox or one exact select value. Removing that source or option clears the rule. Conditional fields stay visible.
- `app.ts` owns the editor. Signals hold the schema, selection and last valid response. Computed signals derive eligible rule sources and configuration errors. Edits invalidate the previous payload.
- `form-engine.ts` reconciles a typed FormRecord by key. Label and order changes preserve controls. Type changes replace them. The parent valueChanges subscription calls validate once per change. Silent validity updates prevent recursive emissions. The engine scans all fields for clarity in small forms.
- `field.component.ts` renders five input types with accessible labels and touched errors. The revision input refreshes the view after silent changes, including markAllAsTouched. The component receives its control from the parent.
- `app.spec.ts` checks the engine through the app and rendered controls.

Add templates in the samples array. For example, a checkbox with key `contact` can drive this field.

```ts
{ key: 'reply', label: 'Reply to', kind: 'email',
  requiredIf: { key: 'contact', equals: true } }
```

## Practice challenge

Implement a number field with min and max. First write tests for zero, empty input and a value outside the range. Explain how you would extend the answer type and preserve zero on submission.
