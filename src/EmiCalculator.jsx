import { useState } from "react";

const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});

const LIMITS = {
  amount: { min: 1000, max: 100000000 },
  rate: { min: 0, max: 50 },
  months: { min: 1, max: 600 },
};

function calculateEmi(principal, annualRate, months) {
  const r = annualRate / 12 / 100;
  const emi =
    r === 0
      ? principal / months
      : (principal * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1);
  const totalPayment = emi * months;
  return { emi, totalPayment, totalInterest: totalPayment - principal };
}

function validate(field, raw, unit = "months") {
  if (raw === "" || raw === null) return "This field is required";
  const v = Number(raw);
  if (!Number.isFinite(v)) return "Enter a valid number";
  if (field === "amount") {
    if (v < LIMITS.amount.min || v > LIMITS.amount.max)
      return `Amount must be between ${LIMITS.amount.min.toLocaleString("en-IN")} and ${LIMITS.amount.max.toLocaleString("en-IN")}`;
  }
  if (field === "rate") {
    if (v < LIMITS.rate.min || v > LIMITS.rate.max)
      return `Rate must be between ${LIMITS.rate.min}% and ${LIMITS.rate.max}%`;
  }
  if (field === "tenure") {
    const months = unit === "years" ? v * 12 : v;
    if (!Number.isInteger(months)) return "Tenure must be a whole number of months";
    if (months < LIMITS.months.min || months > LIMITS.months.max)
      return `Tenure must be 1 to ${LIMITS.months.max} months (50 years)`;
  }
  return "";
}

function Field({ id, label, value, onChange, step, suffix, children, error, touched, onBlur }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="row">
        <input
          id={id}
          type="number"
          inputMode="decimal"
          min="0"
          step={step}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          aria-invalid={touched && !!error}
          aria-describedby={`${id}-err`}
        />
        {suffix && <span className="suffix">{suffix}</span>}
        {children}
      </div>
      <p id={`${id}-err`} className="error" role="alert">
        {touched ? error : ""}
      </p>
    </div>
  );
}

export default function EmiCalculator() {
  const [amount, setAmount] = useState("500000");
  const [rate, setRate] = useState("7.5");
  const [tenure, setTenure] = useState("5");
  const [unit, setUnit] = useState("years");
  const [touched, setTouched] = useState({});
  const [result, setResult] = useState(null);

  const errors = {
    amount: validate("amount", amount),
    rate: validate("rate", rate),
    tenure: validate("tenure", tenure, unit),
  };
  const isValid = !errors.amount && !errors.rate && !errors.tenure;

  const blur = (k) => () => setTouched((t) => ({ ...t, [k]: true }));

  const updateField = (setter) => (value) => {
    setter(value);
    setResult(null);
  };

  const calculate = () => {
    setTouched({ amount: true, rate: true, tenure: true });
    if (!isValid) {
      setResult(null);
      return;
    }

    const months = unit === "years" ? Number(tenure) * 12 : Number(tenure);
    setResult(calculateEmi(Number(amount), Number(rate), months));
  };

  return (
    <main className="card">
      <h1>Loan EMI Calculator</h1>

      <Field id="amount" label="Loan amount (₹)" value={amount} onChange={updateField(setAmount)} step="1000" touched={touched.amount} error={errors.amount} onBlur={blur("amount")} />
      <Field id="rate" label="Interest rate (% per year)" value={rate} onChange={updateField(setRate)} step="0.1" suffix="%" touched={touched.rate} error={errors.rate} onBlur={blur("rate")} />
      <Field id="tenure" label="Tenure" value={tenure} onChange={updateField(setTenure)} step="1" touched={touched.tenure} error={errors.tenure} onBlur={blur("tenure")}>
        <select value={unit} onChange={(e) => updateField(setUnit)(e.target.value)} aria-label="Tenure unit">
          <option value="years">Years</option>
          <option value="months">Months</option>
        </select>
      </Field>

      <button type="button" className="calculate" onClick={calculate}>Calculate EMI</button>

      <section className="results" aria-live="polite">
        {result ? (
          <>
            <div className="emi">
              <span>Monthly EMI</span>
              <strong>{inr.format(result.emi)}</strong>
            </div>
            <dl>
              <div><dt>Total interest</dt><dd>{inr.format(result.totalInterest)}</dd></div>
              <div><dt>Total payment</dt><dd>{inr.format(result.totalPayment)}</dd></div>
            </dl>
          </>
        ) : (
          <p className="hint">Enter valid values to see your EMI.</p>
        )}
      </section>
    </main>
  );
}
