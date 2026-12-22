/**
 * Professional CA-Style Statement of Income / Tax Computation PDF Generator
 * Builds a complete, multi-schedule computation statement dynamically from
 * the generated ITR JSON, AIS data, Form 16, and tax breakdown.
 */

const fmt = (val) => {
  const n = Math.round(Number(val || 0));
  return n.toLocaleString("en-IN");
};

const fmtDec = (val) => {
  const n = Number(val || 0);
  return Number.isInteger(n)
    ? n.toLocaleString("en-IN")
    : n.toLocaleString("en-IN", { minimumFractionDigits: 1, maximumFractionDigits: 2 });
};

const esc = (str) =>
  String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const fmtAadhaar = (raw) => {
  const clean = String(raw || "").replace(/\s+/g, "");
  if (clean.length === 12) {
    return `${clean.slice(0, 4)} ${clean.slice(4, 8)} ${clean.slice(8, 12)}`;
  }
  return clean || "–";
};

const fmtDateNice = (d) => {
  if (!d) return "–";
  const m = String(d).match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  if (m) {
    return `${m[3]}-${months[Number(m[2]) - 1] || m[2]}-${m[1]}`;
  }
  const m2 = String(d).match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (m2) {
    return `${m2[1]}-${months[Number(m2[2]) - 1] || m2[2]}-${m2[3]}`;
  }
  return String(d);
};

export function buildComputationStatementHtml({
  itrJson,
  aisData = null,
  aisJson = null,
  incomeData = {},
  activeTaxBreakdown = {},
  effectiveRegime = "new",
  newTaxLiability = 0,
  oldTaxLiability = 0,
  assessmentYear = "2026-27",
  selectedItrForm = "ITR-2",
  filingTypeLabel = "Original Return u/s 139(1)",
  deductionsList = [],
  activeTotalDeductions = 0,
  paymentInfo = null,
}) {
  const isItr2 = !!itrJson?.ITR?.ITR2;
  const root = itrJson?.ITR?.ITR2 || itrJson?.ITR?.ITR1 || {};
  const personal = isItr2 ? root.PartA_GEN1?.PersonalInfo || {} : root.PersonalInfo || {};
  const addr = personal.Address || {};
  const fullName = [personal.AssesseeName?.FirstName, personal.AssesseeName?.MiddleName, personal.AssesseeName?.SurNameOrOrgName]
    .filter(Boolean)
    .join(" ") || "Taxpayer";
  const fatherName = root.Verification?.Declaration?.FatherName || "–";
  const pan = personal.PAN || "–";
  const aadhaar = fmtAadhaar(personal.AadhaarCardNo);
  const dob = fmtDateNice(personal.DOB);
  const ay4 = Number(String(assessmentYear).slice(0, 4)) || 2026;
  const ayFull = `${ay4}-${ay4 + 1}`;
  const pyFull = `${ay4 - 1}-${ay4}`;
  const todayFormatted = fmtDateNice(new Date().toISOString().split("T")[0]);

  const addrLines = [
    addr.ResidenceNo,
    addr.ResidenceName,
    addr.RoadOrStreet,
    addr.LocalityOrArea,
    [addr.CityOrTownOrDistrict, addr.PinCode ? `- ${addr.PinCode}` : ""].filter(Boolean).join(" "),
  ].filter(Boolean);

  // Salaries
  const schedS = root.ScheduleS || {};
  const salaries = Array.isArray(schedS.Salaries) ? schedS.Salaries : [];
  const grossSalary = isItr2 ? Number(schedS.TotalGrossSalary || 0) : Number(root.ITR1_IncomeDeductions?.GrossSalary || 0);
  const stdDed = isItr2 ? Number(schedS.DeductionUS16 || 0) : Number(root.ITR1_IncomeDeductions?.StandardDeduction || 0);
  const netSalary = isItr2 ? Number(schedS.TotIncUnderHeadSalaries || 0) : Number(root.ITR1_IncomeDeductions?.IncomeFromSal || 0);

  // Capital Gains
  const cg = root.ScheduleCGFor23 || {};
  const stcg = isItr2 ? Number(cg.ShortTermCapGainFor23?.TotalSTCG || 0) : 0;
  const ltcgRaw = isItr2 ? Number(cg.LongTermCapGain23?.TotalLTCG || 0) : 0;
  const netCapGains = isItr2 ? Number(root["PartB-TI"]?.CapGain?.TotalCapGains || 0) : 0;
  const ltclUnabsorbed = ltcgRaw < 0 ? Math.abs(ltcgRaw) : 0;

  // Other Sources
  const os = isItr2 ? root.ScheduleOS?.IncOthThanOwnRaceHorse || {} : {};
  const interestInc = isItr2 ? Number(os.InterestGross || 0) : Number(incomeData.interest || 0);
  const dividendInc = isItr2 ? Number(os.DividendGross || 0) : Number(incomeData.dividend || 0);
  const otherInc = isItr2 ? Number(os.AnyOtherIncome || 0) : Number(incomeData.otherIncome || 0);
  const totalOtherSources = isItr2 ? Number(root.ScheduleOS?.IncChargeable || 0) : Number(root.ITR1_IncomeDeductions?.IncomeOthSrc || 0);

  // Totals & Tax
  const grossTotalIncome = isItr2 ? Number(root["PartB-TI"]?.GrossTotalIncome || 0) : Number(root.ITR1_IncomeDeductions?.GrossTotIncome || 0);
  const totalIncome = isItr2 ? Number(root["PartB-TI"]?.TotalIncome || 0) : Number(root.ITR1_IncomeDeductions?.TotalIncome || 0);
  const aggregateNormalInc = isItr2 ? Number(root["PartB-TI"]?.AggregateIncome || totalIncome) : totalIncome;

  const comp = isItr2 ? root.PartB_TTI?.ComputationOfTaxLiability || {} : root.TaxComputation || {};
  const taxNormal = isItr2 ? Number(comp.TaxPayableOnTI?.TaxAtNormalRatesOnAggrInc || 0) : Number(comp.TotalTaxPayable || 0);
  const taxSpecial = isItr2 ? Number(comp.TaxPayableOnTI?.TaxAtSpecialRates || 0) : 0;
  const rebate87A = Number(comp.Rebate87A || 0);
  const taxOnTotInc = Math.max(0, taxNormal + taxSpecial - rebate87A);
  const cess = Number(comp.EducationCess || 0);
  const grossTaxLiability = Number(comp.GrossTaxLiability || taxOnTotInc + cess);
  const fee234F = isItr2 ? Number(comp.IntrstPay?.LateFilingFee234F || 0) : 0;
  const intr234ABC = isItr2
    ? Number(comp.IntrstPay?.IntrstPayUs234A || 0) + Number(comp.IntrstPay?.IntrstPayUs234B || 0) + Number(comp.IntrstPay?.IntrstPayUs234C || 0)
    : Number(comp.TotalIntrstPay || 0);
  const aggTaxLiability = isItr2 ? Number(comp.AggregateTaxInterestLiability || grossTaxLiability + fee234F + intr234ABC) : Number(comp.TotTaxPlusIntrstPay || grossTaxLiability);

  const taxPaid = isItr2 ? root.PartB_TTI?.TaxPaid || {} : root.TaxPaid || {};
  const taxesPaidObj = taxPaid.TaxesPaid || {};
  const tdsPaid = Number(taxesPaidObj.TDS || 0);
  const tcsPaid = Number(taxesPaidObj.TCS || 0);
  const selfAssessmentPaid = Number(taxesPaidObj.SelfAssessmentTax || 0);
  const advanceTaxPaid = Number(taxesPaidObj.AdvanceTax || 0);
  const balPayable = Number(taxPaid.BalTaxPayable || 0);
  const refundDue = isItr2 ? Number(root.PartB_TTI?.Refund?.RefundDue || 0) : Number(root.Refund?.RefundDue || 0);

  // Schedule 6 TDS items
  const tds1Rows = root.ScheduleTDS1?.TDSonSalary || [];
  const tds2Rows = root.ScheduleTDS2?.TDSOthThanSalaryDtls || [];

  // Schedule 7 Challans
  const challans = root.ScheduleIT?.TaxPayment || [];

  // Bank Accounts
  const bankAccounts = isItr2
    ? root.PartB_TTI?.Refund?.BankAccountDtls?.AddtnlBankDetails || []
    : root.Refund?.BankAccountDtls?.AddtnlBankDetails || [];

  // Schedule 8 Capital Gains Details from AIS SFT-17/18
  const cgRows = [];
  const sftSec = (aisJson?.sections || []).find((s) => s.key === "sft");
  (sftSec?.elements || []).forEach((el) => {
    const code = el.summary?.[0]?.information_code || "";
    if (!/^SFT-?1[78]/i.test(code) || /Pur|OTU/i.test(code)) return;
    const sumSource = el.summary?.[0]?.information_source || el.title || "";
    (el.details || []).forEach((det) => {
      if (det.status && det.status.toLowerCase() !== "active") return;
      const sale = Number(String(det.sales_consideration || 0).replace(/,/g, "")) || 0;
      const cost = Number(String(det.cost_of_acquisition || 0).replace(/,/g, "")) || 0;
      const gain = sale - cost;
      const isLong = /long/i.test(det.asset_type || "");
      cgRows.push({
        particulars: [det.name_of_security || det.security_name || det.scrip_name || sumSource, det.isin ? `ISIN: ${det.isin}` : ""].filter(Boolean).join(" — "),
        purchaseDate: det.date_of_purchase || det.acquisition_date || "–",
        transferDate: fmtDateNice(det.date_of_transfer || det.date_of_sale || det.reported_on || ""),
        sale,
        cost,
        stcg: isLong ? 0 : gain,
        ltcg: isLong ? gain : 0,
      });
    });
  });

  // Interest rows from AIS
  const interestRows = aisData?.interest_income_data || [];
  const dividendRows = aisData?.dividend_data || [];

  let schNo = 1;
  const schEmployer = salaries.length > 0 ? schNo++ : null;
  const schSalaryBreakup = salaries.length > 0 ? schNo++ : null;
  const schInterest = interestRows.length > 0 || dividendRows.length > 0 ? schNo++ : null;
  const schLoss = ltclUnabsorbed > 0 ? schNo++ : null;
  const schTax = schNo++;
  const schTds = tds1Rows.length > 0 || tds2Rows.length > 0 ? schNo++ : null;
  const schChallan = challans.length > 0 ? schNo++ : null;
  const schCg = cgRows.length > 0 || stcg !== 0 || ltcgRaw !== 0 ? schNo++ : null;

  const regimeBadge = effectiveRegime === "new" ? "Tax u/s 115BAC (New Regime)" : "Old Tax Regime (With Exemptions)";

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>Statement of Income – ${esc(pan)} (AY ${esc(ayFull)})</title>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: Arial, Helvetica, sans-serif; color: #111827; font-size: 11.5px; line-height: 1.42; background: #fff; }
  .doc { max-width: 794px; margin: 0 auto; padding: 24px 30px; }
  .ay-banner { text-align: center; margin-bottom: 12px; }
  .ay-box { display: inline-block; border: 1.5px solid #111827; padding: 4px 22px; font-weight: 800; font-size: 12.5px; letter-spacing: 0.4px; }
  .meta-grid { display: grid; grid-template-columns: 1.15fr 0.85fr; gap: 18px; margin-bottom: 12px; font-size: 11.5px; }
  .kv-row { display: grid; grid-template-columns: 105px 1fr; margin-bottom: 3px; }
  .kv-label { font-weight: 700; color: #111827; }
  .kv-val { color: #111827; }
  .statement-bar { border-top: 2px solid #111827; border-bottom: 1.5px solid #111827; text-align: center; font-weight: 800; font-size: 12.5px; padding: 4px 0; margin-top: 6px; }
  .col-head { display: grid; grid-template-columns: 1fr 52px 95px 95px 100px; font-size: 10.5px; font-weight: 700; text-align: right; padding: 4px 0; border-bottom: 1px solid #d1d5db; margin-bottom: 6px; }
  .col-head span:first-child { text-align: left; }
  .soi-row { display: grid; grid-template-columns: 1fr 52px 95px 95px 100px; padding: 2.5px 0; align-items: baseline; }
  .soi-head { font-weight: 800; font-size: 11.5px; margin-top: 8px; }
  .soi-head .bullet { display: inline-block; width: 14px; font-weight: 900; }
  .soi-sub { padding-left: 14px; font-style: italic; text-decoration: underline; font-weight: 700; margin-top: 2px; }
  .soi-item { padding-left: 26px; }
  .soi-item-1 { padding-left: 14px; }
  .soi-sch { text-align: center; font-style: italic; font-size: 10.5px; color: #374151; }
  .num { text-align: right; font-variant-numeric: tabular-nums; }
  .line-top { border-top: 1px solid #111827; padding-top: 2px; }
  .line-double { border-top: 1px solid #111827; border-bottom: 3px double #111827; padding: 2px 0; font-weight: 800; }
  .bold-row { font-weight: 800; }
  .sch-block { margin-top: 18px; page-break-inside: avoid; }
  .sch-title { font-weight: 800; font-size: 12px; margin-bottom: 3px; }
  .sch-sub { font-weight: 800; font-size: 11.5px; text-decoration: underline; margin-bottom: 6px; }
  table.ca-table { width: 100%; border-collapse: collapse; font-size: 11px; margin-top: 4px; }
  table.ca-table th { border-bottom: 1.5px solid #111827; padding: 4px 6px; text-align: left; font-weight: 700; }
  table.ca-table th.num, table.ca-table td.num { text-align: right; }
  table.ca-table td { padding: 4px 6px; border-bottom: 1px solid #e5e7eb; vertical-align: top; }
  table.ca-table tr.total td { border-top: 1.2px solid #111827; border-bottom: 2.5px double #111827; font-weight: 800; }
  .sign-block { display: flex; justify-content: space-between; align-items: flex-end; margin-top: 28px; padding-top: 10px; }
  .footer-note { margin-top: 18px; border-top: 1px solid #e5e7eb; padding-top: 6px; font-size: 9.5px; color: #6b7280; text-align: center; }
  @media print {
    body { background: #fff; }
    .doc { padding: 12px 18px; }
    .page-break { page-break-before: always; }
  }
</style>
</head>
<body>
<div class="doc">
  <div class="ay-banner"><div class="ay-box">A.Y. &nbsp;&nbsp; ${esc(ayFull)}</div></div>

  <div class="meta-grid">
    <div>
      <div class="kv-row"><span class="kv-label">Name</span><span class="kv-val">: ${esc(fullName)}</span></div>
      <div class="kv-row"><span class="kv-label">Father's Name</span><span class="kv-val">: ${esc(fatherName)}</span></div>
      <div class="kv-row"><span class="kv-label">Address</span><span class="kv-val">: ${addrLines.map(esc).join("<br/>&nbsp;&nbsp;")}</span></div>
    </div>
    <div>
      <div class="kv-row"><span class="kv-label">Previous Year</span><span class="kv-val">: ${esc(pyFull)}</span></div>
      <div class="kv-row"><span class="kv-label">PAN</span><span class="kv-val">: <strong>${esc(pan)}</strong></span></div>
      <div class="kv-row"><span class="kv-label">Aadhaar No.</span><span class="kv-val">: ${esc(aadhaar)}</span></div>
      <div class="kv-row"><span class="kv-label">Date of Birth</span><span class="kv-val">: ${esc(dob)}</span></div>
      <div class="kv-row"><span class="kv-label">Status</span><span class="kv-val">: Individual (Resident)</span></div>
      <div class="kv-row"><span class="kv-label">Form / Sec</span><span class="kv-val">: ${esc(selectedItrForm)} (${esc(filingTypeLabel)})</span></div>
      <div style="margin-top:4px;font-weight:700;">${esc(regimeBadge)}</div>
    </div>
  </div>

  <div class="statement-bar">Statement of Income</div>
  <div class="col-head">
    <span>Particulars</span>
    <span style="text-align:center;">Sch.No</span>
    <span>Rs.</span>
    <span>Rs.</span>
    <span>Rs.</span>
  </div>

  <!-- Salaries -->
  <div class="soi-row soi-head"><div><span class="bullet">&#9632;</span> Income from Salaries</div><div></div><div></div><div></div><div></div></div>
  ${salaries.map((s, idx) => `
    <div class="soi-row"><div class="soi-sub">Employer-${idx + 1}: ${esc(s.NameOfEmployer)}</div><div class="soi-sch">${schEmployer || ""}</div><div></div><div></div><div></div></div>
    <div class="soi-row"><div class="soi-item">Salaries, allowances and perquisites</div><div class="soi-sch">${schSalaryBreakup || ""}</div><div></div><div class="num">${fmt(s.Salarys?.GrossSalary)}</div><div></div></div>
  `).join("")}
  ${salaries.length === 0 ? `<div class="soi-row"><div class="soi-item-1">Gross Salary</div><div></div><div></div><div class="num">${fmt(grossSalary)}</div><div></div></div>` : ""}
  <div class="soi-row"><div class="soi-item">Less: Standard deduction u/s 16(ia)${effectiveRegime === "old" && Number(schedS.ProfessionalTaxUs16iii || 0) > 0 ? " &amp; PT u/s 16(iii)" : ""}</div><div></div><div></div><div class="num">${fmt(stdDed)}</div><div></div></div>
  <div class="soi-row"><div class="soi-item-1" style="font-style:italic;">Income chargeable under the head "Salaries"</div><div></div><div></div><div class="num line-top"></div><div class="num bold-row">${fmt(netSalary)}</div></div>

  <!-- Capital Gains -->
  ${isItr2 && (stcg !== 0 || ltcgRaw !== 0) ? `
    <div class="soi-row soi-head"><div><span class="bullet">&#9632;</span> Capital Gains</div><div></div><div></div><div></div><div></div></div>
    ${ltcgRaw !== 0 ? `<div class="soi-row"><div class="soi-item-1">Long-term Capital gain u/s 112A</div><div class="soi-sch">${schCg || ""}</div><div></div><div class="num">${fmt(ltcgRaw)}</div><div></div></div>` : ""}
    ${stcg !== 0 ? `<div class="soi-row"><div class="soi-item-1">Short-term Capital gain u/s 111A</div><div class="soi-sch">${schCg || ""}</div><div></div><div class="num">${fmt(stcg)}</div><div></div></div>` : ""}
    <div class="soi-row"><div class="soi-item-1" style="font-style:italic;">Income chargeable under the head "Capital gains"</div><div></div><div></div><div class="num line-top"></div><div class="num bold-row">${fmt(netCapGains)}</div></div>
  ` : ""}

  <!-- Other Sources -->
  <div class="soi-row soi-head"><div><span class="bullet">&#9632;</span> Income from other sources</div><div></div><div></div><div></div><div></div></div>
  <div class="soi-row"><div class="soi-item-1">Interest income (Savings / Term Deposit)</div><div class="soi-sch">${schInterest || ""}</div><div></div><div></div><div class="num">${fmt(interestInc)}</div></div>
  ${dividendInc > 0 ? `<div class="soi-row"><div class="soi-item-1">Dividend income</div><div class="soi-sch">${schInterest || ""}</div><div></div><div></div><div class="num">${fmt(dividendInc)}</div></div>` : ""}
  ${otherInc > 0 ? `<div class="soi-row"><div class="soi-item-1">Other income</div><div></div><div></div><div></div><div class="num">${fmt(otherInc)}</div></div>` : ""}
  ${ltclUnabsorbed > 0 ? `<div class="soi-row"><div class="soi-item-1">Unabsorbed Losses - C/F (Sec 70(3))</div><div class="soi-sch">${schLoss || ""}</div><div></div><div></div><div class="num">${fmt(ltclUnabsorbed)}</div></div>` : ""}

  ${effectiveRegime === "old" && activeTotalDeductions > 0 ? `
    <div class="soi-row bold-row"><div class="soi-item-1">Gross Total Income</div><div></div><div></div><div></div><div class="num line-top">${fmt(grossTotalIncome)}</div></div>
    <div class="soi-row"><div class="soi-item-1">Less: Chapter VI-A Deductions</div><div></div><div></div><div></div><div class="num">− ${fmt(activeTotalDeductions)}</div></div>
  ` : ""}

  <!-- Total Income -->
  <div class="soi-row soi-head bold-row"><div><span class="bullet">&#9632;</span> Total Income (Rounded u/s 288A)</div><div></div><div></div><div></div><div class="num line-top" style="border-bottom:1.5px solid #111827;padding-bottom:2px;">${fmt(totalIncome)}</div></div>

  <!-- Tax Computation Summary -->
  <div class="soi-row soi-head bold-row"><div><span class="bullet">&#9632;</span> Tax on total income</div><div class="soi-sch">${schTax}</div><div></div><div></div><div class="num">${fmt(taxOnTotInc)}</div></div>
  <div class="soi-row"><div class="soi-item-1">Add: Health &amp; Education Cess @ 4%</div><div></div><div></div><div></div><div class="num">${fmt(cess)}</div></div>
  <div class="soi-row bold-row"><div class="soi-item-1">Tax with cess</div><div></div><div></div><div></div><div class="num line-top">${fmt(grossTaxLiability)}</div></div>
  ${fee234F > 0 ? `<div class="soi-row"><div class="soi-item-1">Add: Late Filing Fee u/s 234F</div><div></div><div></div><div></div><div class="num">${fmt(fee234F)}</div></div>` : ""}
  ${intr234ABC > 0 ? `<div class="soi-row"><div class="soi-item-1">Add: Interest u/s 234A / 234B / 234C</div><div></div><div></div><div></div><div class="num">${fmt(intr234ABC)}</div></div>` : ""}
  ${fee234F > 0 || intr234ABC > 0 ? `<div class="soi-row bold-row"><div class="soi-item-1">Aggregate Tax &amp; Interest Liability</div><div></div><div></div><div></div><div class="num line-top">${fmt(aggTaxLiability)}</div></div>` : ""}
  <div class="soi-row"><div class="soi-item-1">Less: TDS / TCS</div><div class="soi-sch">${schTds || ""}</div><div></div><div></div><div class="num">${fmt(tdsPaid + tcsPaid)}</div></div>
  ${advanceTaxPaid > 0 ? `<div class="soi-row"><div class="soi-item-1">Less: Advance Tax paid</div><div></div><div></div><div></div><div class="num">${fmt(advanceTaxPaid)}</div></div>` : ""}
  ${selfAssessmentPaid > 0 ? `<div class="soi-row"><div class="soi-item-1">Less: Self-assessment tax paid</div><div class="soi-sch">${schChallan || ""}</div><div></div><div></div><div class="num">${fmt(selfAssessmentPaid)}</div></div>` : ""}
  <div class="soi-row soi-head bold-row">
    <div><span class="bullet">&#9632;</span> ${refundDue > 0 ? "Refund Due" : "Balance tax payable"}</div>
    <div></div><div></div><div></div>
    <div class="num line-double">${fmt(refundDue > 0 ? refundDue : balPayable)}</div>
  </div>

  <!-- Schedule 1: Employer Details -->
  ${schEmployer ? `
    <div class="sch-block">
      <div class="sch-title">Schedule ${schEmployer}</div>
      <div class="sch-sub">Employer Details</div>
      ${salaries.map((s) => `
        <div style="margin-bottom:8px;">
          <div><strong>Name:</strong> ${esc(s.NameOfEmployer)}</div>
          <div><strong>TAN:</strong> ${esc(s.TANofEmployer || "–")}</div>
          <div><strong>Address:</strong> ${esc([s.AddressDetail?.AddrDetail, s.AddressDetail?.CityOrTownOrDistrict, s.AddressDetail?.PinCode].filter(Boolean).join(", ") || "–")}</div>
          <div><strong>Nature of Employment:</strong> ${s.NatureOfEmployment === "OTH" ? "Others" : esc(s.NatureOfEmployment || "Others")}</div>
        </div>
      `).join("")}
    </div>
  ` : ""}

  <!-- Schedule 2: Salary Breakup -->
  ${schSalaryBreakup ? `
    <div class="sch-block">
      <div class="sch-title">Schedule ${schSalaryBreakup}</div>
      <div class="sch-sub">Salary Breakup &amp; Perquisites</div>
      <table class="ca-table">
        <thead><tr><th>Particulars</th><th class="num">Gross / Received (₹)</th><th class="num">Exempt (₹)</th><th class="num">Taxable (₹)</th></tr></thead>
        <tbody>
          ${salaries.map((s) => {
            const sal = s.Salarys || {};
            const baseSal = Number(sal.Salary || 0);
            const perq = Number(sal.ValueOfPerquisites || 0);
            const tot = Number(sal.GrossSalary || 0);
            const salDtls = sal.NatureOfSalary?.OthersIncDtls || [];
            const perqDtls = sal.NatureOfPerquisites?.OthersIncDtls || [];
            const descLabel = (d) => {
              if (d.OthNatOfInc) return d.OthNatOfInc;
              if (String(d.NatureDesc) === "1") return "Basic Salary";
              if (String(d.NatureDesc) === "4") return "House Rent Allowance";
              if (String(d.NatureDesc) === "7") return "Special Allowance";
              if (String(d.NatureDesc) === "10") return "Gift or gift voucher";
              return `Salary Component (${d.NatureDesc || "OTH"})`;
            };
            const salRowsHtml = salDtls.length > 0
              ? salDtls.map((d) => `<tr><td style="padding-left:14px;">${esc(descLabel(d))}</td><td class="num">${fmt(d.OthAmount)}</td><td class="num">0</td><td class="num">${fmt(d.OthAmount)}</td></tr>`).join("")
              : `<tr><td>Salary as per Sec 17(1) (Basic, Allowances, Bonus)</td><td class="num">${fmt(baseSal)}</td><td class="num">0</td><td class="num">${fmt(baseSal)}</td></tr>`;
            const perqRowsHtml = perqDtls.length > 0
              ? perqDtls.map((d) => `<tr><td style="padding-left:14px;">${esc(descLabel(d))}</td><td class="num">${fmt(d.OthAmount)}</td><td class="num">0</td><td class="num">${fmt(d.OthAmount)}</td></tr>`).join("")
              : `<tr><td>Value of Perquisites u/s 17(2)</td><td class="num">${fmt(perq)}</td><td class="num">0</td><td class="num">${fmt(perq)}</td></tr>`;
            return `
              ${salDtls.length > 0 ? `<tr><td colspan="4" style="font-weight:700;background:#f9fafb;">Salary &amp; Allowances u/s 17(1)</td></tr>` : ""}
              ${salRowsHtml}
              ${perqDtls.length > 0 ? `<tr><td colspan="4" style="font-weight:700;background:#f9fafb;">Perquisites u/s 17(2)</td></tr>` : ""}
              ${perqRowsHtml}
              <tr class="total"><td>Total Gross Salary (${esc(s.NameOfEmployer)})</td><td class="num">${fmt(tot)}</td><td class="num">0</td><td class="num">${fmt(tot)}</td></tr>
            `;
          }).join("")}
        </tbody>
      </table>
    </div>
  ` : ""}

  <!-- Schedule 3: Interest & Dividend -->
  ${schInterest ? `
    <div class="sch-block">
      <div class="sch-title">Schedule ${schInterest}</div>
      <div class="sch-sub">Interest &amp; Other Sources Income</div>
      <table class="ca-table">
        <thead><tr><th>Bank / Source &amp; Account No.</th><th>Type</th><th class="num">Amount (₹)</th></tr></thead>
        <tbody>
          ${interestRows.map((r) => `
            <tr><td>${esc(r.source || "Bank")}${r.account_number ? ` — A/c ${esc(r.account_number)}` : ""}</td><td>${esc(r.account_type || r.type || "Interest")}</td><td class="num">${fmt(r.amount)}</td></tr>
          `).join("")}
          ${dividendRows.map((r) => `
            <tr><td>${esc(r.source || "Company")}</td><td>Dividend</td><td class="num">${fmt(r.amount)}</td></tr>
          `).join("")}
          <tr class="total"><td colspan="2">Total Income from Other Sources</td><td class="num">${fmt(totalOtherSources)}</td></tr>
        </tbody>
      </table>
    </div>
  ` : ""}

  <!-- Schedule 4: Unabsorbed Losses -->
  ${schLoss ? `
    <div class="sch-block">
      <div class="sch-title">Schedule ${schLoss}</div>
      <div class="sch-sub">Unabsorbed Losses</div>
      <table class="ca-table">
        <thead><tr><th>Description</th><th class="num">Unabsorbed Loss (₹)</th></tr></thead>
        <tbody>
          <tr><td>Long Term Capital Loss u/s 112A (Cannot offset STCG u/s 70(3))</td><td class="num">${fmt(ltclUnabsorbed)}</td></tr>
        </tbody>
      </table>
    </div>
  ` : ""}

  <!-- Schedule 5: Tax Computation Breakdown -->
  <div class="sch-block">
    <div class="sch-title">Schedule ${schTax}</div>
    <div class="sch-sub">Detailed Tax Computation (${esc(regimeBadge)})</div>
    <table class="ca-table">
      <thead><tr><th>Particulars</th><th class="num">Income (₹)</th><th class="num">Tax (₹)</th></tr></thead>
      <tbody>
        <tr><td>Income taxable at normal slab rates</td><td class="num">${fmt(aggregateNormalInc)}</td><td class="num">${fmt(taxNormal)}</td></tr>
        ${stcg > 0 ? `<tr><td>Short-term Capital Gain u/s 111A (Taxable @ 20%)</td><td class="num">${fmt(stcg)}</td><td class="num">${fmt(Math.round(stcg * 0.20))}</td></tr>` : ""}
        ${ltcgRaw > 125000 ? `<tr><td>Long-term Capital Gain u/s 112A above ₹1.25L (@ 12.5%)</td><td class="num">${fmt(ltcgRaw - 125000)}</td><td class="num">${fmt(Math.round((ltcgRaw - 125000) * 0.125))}</td></tr>` : ""}
        ${rebate87A > 0 ? `<tr><td>Less: Rebate u/s 87A</td><td class="num">–</td><td class="num">− ${fmt(rebate87A)}</td></tr>` : ""}
        <tr><td>Tax on Total Income</td><td class="num">${fmt(totalIncome)}</td><td class="num">${fmt(taxOnTotInc)}</td></tr>
        <tr><td>Add: Health &amp; Education Cess @ 4%</td><td class="num">–</td><td class="num">${fmt(cess)}</td></tr>
        ${fee234F > 0 ? `<tr><td>Add: Late Filing Fee u/s 234F</td><td class="num">–</td><td class="num">${fmt(fee234F)}</td></tr>` : ""}
        <tr class="total"><td>Aggregate Tax &amp; Interest Liability</td><td class="num"></td><td class="num">${fmt(aggTaxLiability)}</td></tr>
      </tbody>
    </table>
    <div style="margin-top:6px;font-size:10.5px;color:#374151;">
      <strong>Regime Comparison:</strong> New Regime Tax = ₹${fmt(newTaxLiability)} &nbsp;|&nbsp; Old Regime Tax = ₹${fmt(oldTaxLiability)}
    </div>
  </div>

  <!-- Schedule 6: TDS Details -->
  ${schTds ? `
    <div class="sch-block">
      <div class="sch-title">Schedule ${schTds}</div>
      <div class="sch-sub">TDS Details (Salaries &amp; Other Sources)</div>
      <table class="ca-table">
        <thead><tr><th>Deductor &amp; TAN / Section</th><th class="num">Income / Gross (₹)</th><th class="num">TDS Deducted (₹)</th><th class="num">TDS Claimed (₹)</th></tr></thead>
        <tbody>
          ${tds1Rows.map((r) => `
            <tr>
              <td>${esc(r.EmployerOrDeductorOrCollectDetl?.EmployerOrDeductorOrCollecterName)} (TAN: ${esc(r.EmployerOrDeductorOrCollectDetl?.TAN)}) — Sec 192</td>
              <td class="num">${fmt(r.IncChrgSal)}</td>
              <td class="num">${fmt(r.TotalTDSSal)}</td>
              <td class="num">${fmt(r.TotalTDSSal)}</td>
            </tr>
          `).join("")}
          ${tds2Rows.map((r) => `
            <tr>
              <td>TAN: ${esc(r.TANOfDeductor)} — Sec ${esc(r.TDSSection)}</td>
              <td class="num">${fmt(r.TaxDeductCreditDtls?.TaxDeductedIncome)}</td>
              <td class="num">${fmt(r.TaxDeductCreditDtls?.TaxDeductedTDS)}</td>
              <td class="num">${fmt(r.TaxDeductCreditDtls?.TaxClaimedTDS)}</td>
            </tr>
          `).join("")}
          <tr class="total"><td colspan="2">Total TDS Claimed</td><td class="num">${fmt(tdsPaid)}</td><td class="num">${fmt(tdsPaid)}</td></tr>
        </tbody>
      </table>
    </div>
  ` : ""}

  <!-- Schedule 7: Self-Assessment Tax -->
  ${schChallan ? `
    <div class="sch-block">
      <div class="sch-title">Schedule ${schChallan}</div>
      <div class="sch-sub">Self-Assessment Tax / Advance Tax Paid</div>
      <table class="ca-table">
        <thead><tr><th>BSR Code</th><th>Date of Deposit</th><th>Challan Sl. No.</th><th class="num">Amount Paid (₹)</th></tr></thead>
        <tbody>
          ${challans.map((c) => `
            <tr><td>${esc(c.BSRCode)}</td><td>${esc(fmtDateNice(c.DateDep))}</td><td>${esc(c.SrlNoOfChaln)}</td><td class="num">${fmt(c.Amt)}</td></tr>
          `).join("")}
          <tr class="total"><td colspan="3">Total Tax Paid via Challan</td><td class="num">${fmt(selfAssessmentPaid)}</td></tr>
        </tbody>
      </table>
    </div>
  ` : ""}

  <!-- Bank Accounts -->
  ${bankAccounts.length > 0 ? `
    <div class="sch-block">
      <div class="sch-sub">Bank Accounts in India (For Refund)</div>
      <table class="ca-table">
        <thead><tr><th>Bank Name &amp; Account No.</th><th>IFSC Code</th><th>Account Type</th><th>For Refund?</th></tr></thead>
        <tbody>
          ${bankAccounts.map((b) => `
            <tr><td>${esc(b.BankName)} — ${esc(b.BankAccountNo)}</td><td>${esc(b.IFSCCode)}</td><td>${b.AccountType === "SB" ? "Savings" : esc(b.AccountType)}</td><td>${String(b.UseForRefund) === "true" ? "Yes" : "No"}</td></tr>
          `).join("")}
        </tbody>
      </table>
    </div>
  ` : ""}

  <!-- Schedule 8: Capital Gains Transactions -->
  ${schCg && cgRows.length > 0 ? `
    <div class="sch-block">
      <div class="sch-title">Schedule ${schCg}</div>
      <div class="sch-sub">Auto-classification of Capital Gains (STCG u/s 111A &amp; LTCG u/s 112A)</div>
      <table class="ca-table">
        <thead>
          <tr>
            <th>Particulars</th>
            <th>Date of Transfer</th>
            <th class="num">Sale Consideration</th>
            <th class="num">Cost of Acquisition</th>
            <th class="num">STCG u/s 111A</th>
            <th class="num">LTCG u/s 112A</th>
          </tr>
        </thead>
        <tbody>
          ${cgRows.map((r) => `
            <tr>
              <td>${esc(r.particulars)}</td>
              <td>${esc(r.transferDate)}</td>
              <td class="num">${fmtDec(r.sale)}</td>
              <td class="num">${fmtDec(r.cost)}</td>
              <td class="num">${fmtDec(r.stcg)}</td>
              <td class="num">${fmtDec(r.ltcg)}</td>
            </tr>
          `).join("")}
          <tr class="total">
            <td colspan="2">Total</td>
            <td class="num">${fmt(cgRows.reduce((a, r) => a + r.sale, 0))}</td>
            <td class="num">${fmt(cgRows.reduce((a, r) => a + r.cost, 0))}</td>
            <td class="num">${fmt(stcg)}</td>
            <td class="num">${fmt(ltcgRaw)}</td>
          </tr>
        </tbody>
      </table>
    </div>
  ` : ""}

  <div class="sign-block">
    <div>
      <div><strong>Date:</strong> ${esc(todayFormatted)}</div>
      <div><strong>Place:</strong> ${esc(addr.CityOrTownOrDistrict || "–")}</div>
    </div>
    <div style="text-align:right;font-weight:700;">(${esc(fullName.toUpperCase())})</div>
  </div>

  ${paymentInfo ? `<div style="margin-top:12px;background:#ecfdf5;border:1px solid #86efac;padding:7px 12px;font-size:10.5px;color:#166534;border-radius:6px;">✅ Filing Fee Paid: ₹${esc(paymentInfo.amount)} | Txn ID: ${esc(paymentInfo.razorpay_payment_id || paymentInfo.transaction_id || "VERIFIED")}</div>` : ""}
  <div class="footer-note">Generated via TIQTAX &nbsp;|&nbsp; PAN: ${esc(pan)} &nbsp;|&nbsp; AY ${esc(ayFull)} &nbsp;|&nbsp; ${esc(selectedItrForm)}</div>
</div>
</body>
</html>`;
}
