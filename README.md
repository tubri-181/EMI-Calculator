# Loan EMI Calculator

A small React (Vite) component that calculates a loan's monthly EMI, total interest and total payment.

## Features
- Inputs: loan amount, annual interest rate, tenure (years or months)
- Validation with inline error messages (required, numeric, range, whole-month tenure)
- Output: monthly EMI, total interest, total payment, formatted in INR
- Click **Calculate EMI** to calculate results after entering valid values
- Results clear when an input or tenure unit changes
- Handles 0% interest

## Formula
`EMI = P · r · (1 + r)^n / ((1 + r)^n − 1)`
where `P` = principal, `r` = annual rate / 12 / 100, `n` = tenure in months.
Total payment = EMI × n; total interest = total payment − P.

## Run locally
```bash
npm install
npm run dev
```

## Project structure
- `src/EmiCalculator.jsx` – calculation, validation, and UI component
- `src/styles.css` – styling

## Limits
Amount ₹1,000 – ₹10 crore, rate 0–50%, tenure 1–600 months.
