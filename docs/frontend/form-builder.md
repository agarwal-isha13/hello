# Form builder (schema-driven)

<p class="lead">Schema → UI · validation engine · conditional fields · Strategy for validators</p>

::: tip Pehle khud try karo
Component ka **props API** aur **state** paper par likho, phir neeche se milao.
:::

## Problem

JSON schema se form render karo: fields (text, number, select, checkbox), validation rules, aur **conditional fields** (ek field ki value par doosra dikhe/chhupe). Submit par errors dikhao.

## Step 1 – Requirements

**Functional:**

- Schema: fields with type, label, rules, `showIf`
- Validators: required, minLength, min/max, pattern, custom
- Errors per field; submit disabled jab tak invalid
- Conditional visibility; hidden fields validate na hon
- Naya field type / rule add karna aasaan ho

**Non-functional (frontend interviews mein yahi farak padta hai):**

- Large forms (50+ fields) fast typing
- Accessible errors (aria-invalid, aria-describedby)
- Schema server se bhi aa sakta hai (JSON-serialisable)

## Step 2 – Component API (props)

| Prop | Type | Kyun |
|---|---|---|
| `schema` | `FieldSchema[]` | Kya render karna hai – data, code nahi |
| `initialValues` | `Record<string, unknown>` | Edit forms ke liye |
| `onSubmit` | `(values) => void | Promise` | Valid hone par hi call |
| `renderers` | `Partial<Record<FieldType, Component>>` | Naya field type plug karna (OCP) |

## Step 3 – State model

| State | Kahan | Note |
|---|---|---|
| `values` | form root | single object |
| `touched` | form root | error tabhi dikhao jab user field chhod de / submit kare |
| `errors` | **derived** | `validate(schema, values)` se calculate – store mat karo |
| visible fields | **derived** | `showIf(values)` se |

## Step 4 – Architecture

```mermaid
flowchart LR
  S["Schema (JSON)"] --> E["Validation engine (pure TS)"]
  V["values"] --> E
  E --> ERR["errors (derived)"]
  S --> R["FormRenderer"]
  V --> R
  ERR --> R
  R -->|field type| F1["TextField"]
  R --> F2["SelectField"]
  R --> F3["CheckboxField"]
```

## Step 5 – Core logic (framework-agnostic TypeScript)

Logic ko UI se alag rakho – test karna aasaan, aur React/Vue/Angular kahin bhi use ho sakta hai.

```ts
export type FieldType = "text" | "number" | "select" | "checkbox";
export type Values = Record<string, unknown>;

export type Rule =
  | { type: "required"; message?: string }
  | { type: "minLength"; value: number; message?: string }
  | { type: "min"; value: number; message?: string }
  | { type: "pattern"; value: string; message?: string };

export interface FieldSchema {
  name: string;
  label: string;
  type: FieldType;
  options?: string[];
  rules?: Rule[];
  showIf?: { field: string; equals: unknown };     // JSON-friendly condition
}

// Strategy map: one function per rule type (OCP: add a rule = add an entry)
const validators: { [K in Rule["type"]]: (v: unknown, r: Extract<Rule, { type: K }>) => string | null } = {
  required: (v, r) => (v === undefined || v === "" || v === false ? r.message ?? "Required" : null),
  minLength: (v, r) => (typeof v === "string" && v.length < r.value ? r.message ?? `Min ${r.value} characters` : null),
  min: (v, r) => (typeof v === "number" && v < r.value ? r.message ?? `Must be ≥ ${r.value}` : null),
  pattern: (v, r) => (typeof v === "string" && v && !new RegExp(r.value).test(v) ? r.message ?? "Invalid format" : null),
};

export const isVisible = (f: FieldSchema, values: Values) =>
  !f.showIf || values[f.showIf.field] === f.showIf.equals;

export function validate(schema: FieldSchema[], values: Values): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const f of schema) {
    if (!isVisible(f, values)) continue;                 // hidden fields skip
    for (const rule of f.rules ?? []) {
      const msg = (validators[rule.type] as (v: unknown, r: Rule) => string | null)(values[f.name], rule);
      if (msg) { errors[f.name] = msg; break; }          // first error per field
    }
  }
  return errors;
}

// ---------------- demo ----------------
const schema: FieldSchema[] = [
  { name: "name", label: "Name", type: "text", rules: [{ type: "required" }, { type: "minLength", value: 3 }] },
  { name: "email", label: "Email", type: "text", rules: [{ type: "required" }, { type: "pattern", value: "^\\S+@\\S+$", message: "Enter a valid email" }] },
  { name: "hasCompany", label: "Working?", type: "checkbox" },
  { name: "company", label: "Company", type: "text", rules: [{ type: "required" }], showIf: { field: "hasCompany", equals: true } },
  { name: "experience", label: "Years", type: "number", rules: [{ type: "min", value: 0 }] },
];

console.log(validate(schema, { name: "Is", email: "isha", experience: -1 }));
// { name: 'Min 3 characters', email: 'Enter a valid email', experience: 'Must be ≥ 0' }
console.log(validate(schema, { name: "Isha", email: "i@x.com", hasCompany: true }));
// { company: 'Required' }      ← visible now, so validated
console.log(validate(schema, { name: "Isha", email: "i@x.com", hasCompany: false }));
// {}                           ← company hidden → skipped
```

## Step 6 – React layer

```tsx
import { useMemo, useState, type FormEvent } from "react";

type FieldType = "text" | "number" | "select" | "checkbox";
type Values = Record<string, unknown>;
interface FieldSchema { name: string; label: string; type: FieldType; options?: string[]; showIf?: { field: string; equals: unknown }; }
declare function validate(schema: FieldSchema[], values: Values): Record<string, string>;   // from core above
const isVisible = (f: FieldSchema, v: Values) => !f.showIf || v[f.showIf.field] === f.showIf.equals;

type FieldProps = { field: FieldSchema; value: unknown; error?: string; onChange: (v: unknown) => void; onBlur: () => void };

const TextField = ({ field, value, error, onChange, onBlur }: FieldProps) => (
  <input id={field.name} type={field.type === "number" ? "number" : "text"} value={String(value ?? "")}
         aria-invalid={!!error} aria-describedby={error ? `${field.name}-err` : undefined}
         onChange={e => onChange(field.type === "number" ? e.target.valueAsNumber : e.target.value)} onBlur={onBlur} />
);
const CheckboxField = ({ field, value, onChange }: FieldProps) => (
  <input id={field.name} type="checkbox" checked={!!value} onChange={e => onChange(e.target.checked)} />
);
const SelectField = ({ field, value, onChange, onBlur }: FieldProps) => (
  <select id={field.name} value={String(value ?? "")} onChange={e => onChange(e.target.value)} onBlur={onBlur}>
    <option value="">Select…</option>
    {field.options?.map(o => <option key={o}>{o}</option>)}
  </select>
);

const DEFAULT_RENDERERS: Record<FieldType, (p: FieldProps) => JSX.Element> = {
  text: TextField, number: TextField, checkbox: CheckboxField, select: SelectField,
};

export function FormBuilder({ schema, onSubmit, initialValues = {}, renderers = {} }: {
  schema: FieldSchema[]; onSubmit: (v: Values) => void; initialValues?: Values;
  renderers?: Partial<typeof DEFAULT_RENDERERS>;
}) {
  const [values, setValues] = useState<Values>(initialValues);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitted, setSubmitted] = useState(false);
  const errors = useMemo(() => validate(schema, values), [schema, values]);     // derived
  const R = { ...DEFAULT_RENDERERS, ...renderers };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    if (Object.keys(errors).length === 0) onSubmit(values);
  };

  return (
    <form onSubmit={submit} noValidate>
      {schema.filter(f => isVisible(f, values)).map(f => {
        const Field = R[f.type];
        const showErr = (touched[f.name] || submitted) ? errors[f.name] : undefined;
        return (
          <div key={f.name} className="field">
            <label htmlFor={f.name}>{f.label}</label>
            <Field field={f} value={values[f.name]} error={showErr}
                   onChange={v => setValues(prev => ({ ...prev, [f.name]: v }))}
                   onBlur={() => setTouched(t => ({ ...t, [f.name]: true }))} />
            {showErr && <p id={`${f.name}-err`} role="alert">{showErr}</p>}
          </div>
        );
      })}
      <button type="submit">Submit</button>
    </form>
  );
}
```

## Accessibility checklist

- [ ] Har input ke saath `<label htmlFor>`
- [ ] Error par `aria-invalid` + `aria-describedby` → error text
- [ ] Error `role=alert` (screen reader padhe)
- [ ] Submit par pehle invalid field par focus le jao
- [ ] Required ko sirf colour se nahi – text/asterisk + aria-required

## Performance

- Errors derived (`useMemo`) – double state sync bug nahi
- Bade forms: har field ko `React.memo` + field-level subscription (React Hook Form isi wajah se fast hai)
- Async validation (username available?) debounce karo
- Schema JSON → server-driven forms bina deploy

## Follow-up questions

::: details Errors state mein kyun nahi rakhe?
Errors values se derive hote hain. Alag state rakhoge toh sync bhoolne par galat error dikhega. Rule: jo calculate ho sake, store mat karo.
:::

::: details Cross-field validation (password = confirm)?
Field-level ke saath form-level validators list: `(values) => errors`. Engine dono merge kare.
:::

::: details Production mein kya use karein?
React Hook Form + Zod (schema validation) – yahi ideas, battle-tested.
:::

## Silly doubts (koi sawaal chhota nahi hota)

::: details Schema JSON kyun, JSX kyun nahi?
JSON server se aa sakta hai, DB mein save ho sakta hai, admin panel se banaya ja sakta hai. JSX code hai – deploy chahiye.
:::

::: details 'touched' kya hai?
User ne field chhoda (blur). Error tab dikhao – typing shuru karte hi laal error irritating hai.
:::

::: details `noValidate` kyun lagaya?
Browser ka default validation popup band – hum apne consistent errors dikhate hain.
:::
