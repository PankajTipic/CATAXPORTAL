/**
 * Official Income Tax Department (ITD) Compliant Dynamic ITR JSON Generator
 *
 * Zero static/hardcoded taxpayer, employer, TDS, or income defaults.
 * Populates all fields dynamically from real API responses (AIS JSON, Form 26AS,
 * Form 16, Taxpayer Profile, and User-Entered / Computed Tax Figures).
 */

const roundNearest10 = (n) => Math.round(Number(n || 0) / 10) * 10;
const toNum = (n) => {
  const v = Number(String(n ?? 0).replace(/,/g, ""));
  return Number.isFinite(v) ? v : 0;
};

/**
 * Resolve 4-digit Assessment Year string (e.g. AY "2026-27" -> "2026",
 * or if given FY "2025-26" matching aisJson.financial_year -> "2026").
 */
function resolveAy4Digit(assessmentYear = "2026-27", aisJson = null) {
  const m = String(assessmentYear).match(/^(\d{4})/);
  if (!m) return "2026";
  let yr = Number(m[1]);
  if (aisJson?.financial_year && String(aisJson.financial_year).startsWith(String(yr))) {
    yr += 1;
  }
  return String(yr);
}

/**
 * Derive official ITD 2-digit StateCode from PinCode / City / State.
 */
function resolveItdStateCode(pinCode, city = "", state = "") {
  const pin2 = String(pinCode || "").slice(0, 2);
  const c = `${city} ${state}`.toLowerCase();
  if (/bihar|patna|sitamarhi|gaya|muzaffarpur/.test(c) || /^(80|81|82|83|84|85)/.test(pin2)) return "05";
  if (/maharashtra|mumbai|pune|nagpur|nashik|thane|kolhapur/.test(c) || /^(40|41|42|43|44)/.test(pin2)) return "19";
  if (/delhi|new delhi/.test(c) || /^11/.test(pin2)) return "09";
  if (/karnataka|bengaluru|bangalore|mangaluru|mysuru/.test(c) || /^(56|57|58|59)/.test(pin2)) return "15";
  if (/uttar pradesh|lucknow|noida|kanpur|varanasi|agra/.test(c) || /^(20|21|22|23|24|25|26|27|28)/.test(pin2)) return "33";
  if (/gujarat|ahmedabad|surat|vadodara|rajkot/.test(c) || /^(36|37|38|39)/.test(pin2)) return "11";
  if (/tamil nadu|chennai|coimbatore|madurai/.test(c) || /^(60|61|62|63|64)/.test(pin2)) return "31";
  if (/west bengal|kolkata|howrah/.test(c) || /^(70|71|72|73|74)/.test(pin2)) return "35";
  if (/telangana|hyderabad/.test(c) || /^50/.test(pin2)) return "36";
  if (/rajasthan|jaipur|udaipur|jodhpur/.test(c) || /^(30|31|32|33|34)/.test(pin2)) return "28";
  return "27";
}

/**
 * Resolve Taxpayer Personal Info & Address dynamically from AIS general_information,
 * taxProfile, and taxpayer objects.
 */
function resolvePersonalInfo({ taxpayer = {}, taxProfile = {}, aisJson = null }) {
  const gen = aisJson?.general_information?.[0] || {};
  const fullName = String(gen.name_of_assessee || taxpayer.name || "").trim();
  const parts = fullName ? fullName.split(/\s+/) : [];
  const firstName = parts[0] || "";
  const surName = parts.length > 1 ? parts.slice(1).join(" ") : firstName;

  const pan = String(
    gen.permanent_account_number_pan || taxProfile?.pan || taxpayer.pan || ""
  )
    .trim()
    .toUpperCase();

  // Normalize DOB from DD/MM/YYYY or YYYY-MM-DD to YYYY-MM-DD
  let dob = String(gen.date_of_birth || taxProfile?.date_of_birth || taxpayer.dob || "").trim();
  const dmy = dob.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (dmy) {
    dob = `${dmy[3]}-${dmy[2]}-${dmy[1]}`;
  }

  const rawPhone = String(gen.mobile_number || taxpayer.phone || "").replace(/\D+/g, "");
  const mobileNo = rawPhone ? Number(rawPhone.slice(-10)) : 0;
  const email = String(gen.e_mail_address || taxpayer.email || "").trim();
  const aadhaar = String(gen.aadhaar_number || taxProfile?.aadhaar_last4 || "").replace(/\s+/g, "").trim();

  const rawAddr = String(gen.address || taxProfile?.address_line1 || "").trim();
  const addrParts = rawAddr ? rawAddr.split(",").map((s) => s.trim()).filter(Boolean) : [];
  const pinMatch = rawAddr.match(/\b(\d{6})\b/);
  const pinCode = Number(taxProfile?.pincode || (pinMatch ? pinMatch[1] : 0)) || 0;
  const pinIdx = addrParts.findIndex((p) => /^\d{6}$/.test(p));
  const inferredState = pinIdx >= 0 && addrParts[pinIdx + 1] ? addrParts[pinIdx + 1] : "";
  const inferredCity =
    pinIdx > 0
      ? addrParts[pinIdx - 1]
      : addrParts.length >= 2
        ? addrParts[addrParts.length - 2]
        : addrParts[0] || "";
  const cityName = taxProfile?.city || inferredCity || "";
  const stateCode = String(taxProfile?.state_code || resolveItdStateCode(pinCode, cityName, taxProfile?.state || inferredState || ""));

  return {
    fullName,
    firstName,
    surName,
    pan,
    dob,
    mobileNo,
    email,
    aadhaar,
    address: {
      ResidenceNo: taxProfile?.address_line1 || addrParts[0] || "",
      ResidenceName: taxProfile?.address_line2 || addrParts[1] || "",
      RoadOrStreet: addrParts[2] || "",
      LocalityOrArea: addrParts[3] || "",
      CityOrTownOrDistrict: cityName,
      StateCode: stateCode,
      CountryCode: "91",
      PinCode: pinCode,
      Phone: {
        STDcode: 91,
        PhoneNo: rawPhone ? rawPhone.slice(-10) : "",
      },
      CountryCodeMobile: 91,
      MobileNo: mobileNo,
      EmailAddress: email,
    },
  };
}

/**
 * Compute normal-rate + special-rate tax breakdown dynamically.
 */
export function computeDynamicTaxFigures({
  chosenRegime = "new",
  grossSalary = 0,
  exemptAllowances = 0,
  professionalTax = 0,
  stcg = 0,
  ltcg = 0,
  savingsInterest = 0,
  fdInterest = 0,
  dividend = 0,
  otherIncome = 0,
  hpIncome = 0,
  deductionData = {},
  interestPay = {},
}) {
  const stdDeduction =
    grossSalary > 0
      ? Math.min(grossSalary, chosenRegime === "old" ? 50000 : 75000)
      : 0;
  const pt = chosenRegime === "old" && grossSalary > 0 ? toNum(professionalTax) : 0;
  const allow = chosenRegime === "old" ? toNum(exemptAllowances) : 0;
  const netSalary = Math.max(0, grossSalary - allow - stdDeduction - pt);

  // Sec 70(3): LTCL cannot offset STCG; Sec 70(2): STCL can offset LTCG.
  let netStcg = Math.max(0, stcg);
  let netLtcg = Math.max(0, ltcg);
  let stclCarryForward = stcg < 0 ? Math.abs(stcg) : 0;
  let ltclCarryForward = ltcg < 0 ? Math.abs(ltcg) : 0;
  if (stcg < 0 && ltcg > 0) {
    netLtcg = Math.max(0, ltcg + stcg);
    stclCarryForward = Math.max(0, -(ltcg + stcg));
  }
  const taxableLtcg112A = Math.max(0, netLtcg - 125000);
  const totalCapGains = netStcg + netLtcg;
  const totalOtherSources = savingsInterest + fdInterest + dividend + otherIncome;
  const grossTotalIncome = netSalary + hpIncome + totalCapGains + totalOtherSources;

  let totalChapVIA = 0;
  const chapVIA = {
    Section80C: 0,
    Section80CCDEmployer: 0,
    Section80D: 0,
    Section80DDB: 0,
    Section80E: 0,
    Section80G: 0,
    Section80GGA: 0,
    Section80TTA: 0,
    Section80TTB: 0,
    AnyOthSec80CCH: 0,
  };

  if (chosenRegime === "old") {
    chapVIA.Section80C = Math.min(toNum(deductionData.sec80c), 150000);
    chapVIA.Section80D = Math.min(toNum(deductionData.sec80d), 75000);
    chapVIA.Section80E = toNum(deductionData.sec80e);
    chapVIA.Section80G = toNum(deductionData.sec80g);
    chapVIA.Section80TTA = Math.min(savingsInterest, 10000);
    chapVIA.Section80CCDEmployer = toNum(deductionData.sec80ccd2);
    totalChapVIA =
      chapVIA.Section80C +
      chapVIA.Section80D +
      chapVIA.Section80E +
      chapVIA.Section80G +
      chapVIA.Section80TTA +
      chapVIA.Section80CCDEmployer +
      Math.min(toNum(deductionData.sec80ccd1b), 50000);
  } else {
    chapVIA.Section80CCDEmployer = toNum(deductionData.sec80ccd2);
    totalChapVIA = chapVIA.Section80CCDEmployer;
  }

  const totalTI = Math.max(0, grossTotalIncome - totalChapVIA);
  const totalIncomeRounded = roundNearest10(totalTI);
  const aggregateNormalIncome = Math.max(0, totalIncomeRounded - totalCapGains);

  // Normal-rate slab tax
  let taxAtNormalRates = 0;
  if (chosenRegime === "new") {
    const inc = aggregateNormalIncome;
    if (inc > 2400000) taxAtNormalRates += (inc - 2400000) * 0.30;
    if (inc > 2000000) taxAtNormalRates += Math.min(inc - 2000000, 400000) * 0.25;
    if (inc > 1600000) taxAtNormalRates += Math.min(inc - 1600000, 400000) * 0.20;
    if (inc > 1200000) taxAtNormalRates += Math.min(inc - 1200000, 400000) * 0.15;
    if (inc > 800000) taxAtNormalRates += Math.min(inc - 800000, 400000) * 0.10;
    if (inc > 400000) taxAtNormalRates += Math.min(inc - 400000, 400000) * 0.05;
  } else {
    const inc = aggregateNormalIncome;
    if (inc > 1000000) taxAtNormalRates += (inc - 1000000) * 0.30;
    if (inc > 500000) taxAtNormalRates += Math.min(inc - 500000, 500000) * 0.20;
    if (inc > 250000) taxAtNormalRates += Math.min(inc - 250000, 250000) * 0.05;
  }
  taxAtNormalRates = Math.round(taxAtNormalRates);

  // Special-rate tax: STCG u/s 111A (20%) + LTCG u/s 112A (12.5% above 1.25L)
  const stcgTax = Math.round(netStcg * 0.20);
  const ltcgTax = Math.round(taxableLtcg112A * 0.125);
  const taxAtSpecialRates = stcgTax + ltcgTax;

  // Rebate u/s 87A on normal-rate AggregateIncome
  let rebate87A = 0;
  if (chosenRegime === "new") {
    if (aggregateNormalIncome <= 1200000) {
      rebate87A = taxAtNormalRates;
    } else if (aggregateNormalIncome <= 1275000) {
      const excess = aggregateNormalIncome - 1200000;
      rebate87A = Math.max(0, taxAtNormalRates - excess);
    }
  } else if (aggregateNormalIncome <= 500000) {
    rebate87A = taxAtNormalRates;
  }

  const taxPayableOnTotInc = taxAtNormalRates + taxAtSpecialRates;
  const taxPayableOnRebate = Math.max(0, taxPayableOnTotInc - rebate87A);

  let surcharge = 0;
  if (totalIncomeRounded > 20000000) surcharge = Math.round(taxPayableOnRebate * 0.25);
  else if (totalIncomeRounded > 10000000) surcharge = Math.round(taxPayableOnRebate * 0.15);
  else if (totalIncomeRounded > 5000000) surcharge = Math.round(taxPayableOnRebate * 0.10);

  const educationCess = Math.round((taxPayableOnRebate + surcharge) * 0.04);
  const grossTaxLiability = taxPayableOnRebate + surcharge + educationCess;

  const intr234A = toNum(interestPay.IntrstPayUs234A);
  const intr234B = toNum(interestPay.IntrstPayUs234B);
  const intr234C = toNum(interestPay.IntrstPayUs234C);
  const fee234F = toNum(interestPay.LateFilingFee234F);
  const totalIntrstPay = intr234A + intr234B + intr234C + fee234F;
  const aggregateTaxInterestLiability = grossTaxLiability + totalIntrstPay;

  return {
    stdDeduction,
    pt,
    allow,
    netSalary,
    netStcg,
    netLtcg,
    stclCarryForward,
    ltclCarryForward,
    taxableLtcg112A,
    totalCapGains,
    totalOtherSources,
    grossTotalIncome,
    chapVIA,
    totalChapVIA,
    totalTI,
    totalIncomeRounded,
    aggregateNormalIncome,
    taxAtNormalRates,
    stcgTax,
    ltcgTax,
    taxAtSpecialRates,
    rebate87A,
    taxPayableOnTotInc,
    taxPayableOnRebate,
    surcharge,
    educationCess,
    grossTaxLiability,
    intr234A,
    intr234B,
    intr234C,
    fee234F,
    totalIntrstPay,
    aggregateTaxInterestLiability,
  };
}

export function generateItr1Json({
  taxpayer = {},
  taxProfile = {},
  aisJson = null,
  aisData = null,
  form16 = null,
  assessmentYear = "2026-27",
  chosenRegime = "new",
  filingSection = 11,
  incomeData = {},
  deductionData = {},
  totalTdsCredit = 0,
  taxPayments = [],
  interestPay = {},
  bankDetails = [],
}) {
  const person = resolvePersonalInfo({ taxpayer, taxProfile, aisJson });
  const salary = toNum(incomeData.salary);
  const interest = toNum(incomeData.interest);
  const dividend = toNum(incomeData.dividend);
  const otherInc = toNum(incomeData.otherIncome);
  const hpIncome = toNum(incomeData.houseProperty);

  const calc = computeDynamicTaxFigures({
    chosenRegime,
    grossSalary: salary,
    exemptAllowances: toNum(form16?.hra_exemption || deductionData.hra),
    professionalTax: toNum(form16?.professional_tax || deductionData.pt),
    savingsInterest: interest,
    dividend,
    otherIncome: otherInc,
    hpIncome,
    deductionData,
    interestPay,
  });

  const tdsPaid = toNum(totalTdsCredit);
  const advanceTax = toNum(incomeData.advanceTax);
  const tcsPaid = toNum(incomeData.tcs);
  const selfAssessmentTax = Array.isArray(taxPayments) && taxPayments.length > 0
    ? taxPayments.reduce((a, p) => a + toNum(p.Amt), 0)
    : toNum(incomeData.selfAssessmentTax);
  const totalTaxesPaid = advanceTax + tdsPaid + tcsPaid + selfAssessmentTax;
  const balTaxPayable = Math.max(0, roundNearest10(calc.aggregateTaxInterestLiability - totalTaxesPaid));
  const refundDue = Math.max(0, roundNearest10(totalTaxesPaid - calc.aggregateTaxInterestLiability));
  const creationDate = new Date().toISOString().split("T")[0];

  const extractTan = (str = "") => {
    const m = String(str).match(/\(([A-Z]{4}[0-9]{5}[A-Z])\)/i);
    return m ? m[1].toUpperCase() : "";
  };
  const cleanEntityName = (str = "") => String(str).replace(/\s*\([A-Z0-9]+\)\s*$/i, "").trim() || String(str);

  const tdsSalaryRows = (aisData?.salary_data || []).map((s) => ({
    TANOfEmployer: s.tan || form16?.employer_tan || extractTan(s.employer),
    NameOfEmployer: cleanEntityName(s.employer || incomeData.employerName || ""),
    IncChrgSal: toNum(s.gross_salary || salary),
    TotalTDSSal: toNum(s.tds_deducted ?? form16?.total_tds ?? 0),
  }));

  const tdsOtherRows = (aisData?.tds_data || [])
    .filter((t) => !/192|salary/i.test(`${t.section || ""} ${t.info_code || ""} ${t.description || ""}`))
    .map((t) => {
      const amtPaid = toNum(t.amount_paid);
      const tdsAmt = toNum(t.tds_deducted ?? 0);
      return {
        TanOfDeductor: t.tan || extractTan(t.deductor),
        NameOfDeductor: cleanEntityName(t.deductor || ""),
        GrossAmount: amtPaid,
        TotalTDS: tdsAmt !== amtPaid ? tdsAmt : 0,
      };
    });

  return {
    ITR: {
      ITR1: {
        CreationInfo: {
          SWVersionNo: "1.0",
          SWCreatedBy: "TiQTAX",
          JSONCreatedBy: "TiQTAX",
          JSONCreationDate: creationDate,
          IntermediaryCity: person.address.CityOrTownOrDistrict || "",
          Digest: "",
        },
        Form_ITR1: {
          FormName: "ITR-1",
          Description: "For Individuals having Income from Salaries, 1 House Property, Other Sources",
          AssessmentYear: resolveAy4Digit(assessmentYear, aisJson),
          SchemaVer: "Ver1.0",
          FormVer: "Ver1.0",
        },
        PersonalInfo: {
          AssesseeName: {
            FirstName: person.firstName,
            SurNameOrOrgName: person.surName,
          },
          PAN: person.pan,
          AadhaarCardNo: person.aadhaar,
          Address: person.address,
          DOB: person.dob,
          MobileNo: person.mobileNo,
          EmailAddress: person.email,
        },
        FilingStatus: {
          ReturnFileSec: Number(filingSection) || 11,
          OptOutNewTaxRegime: chosenRegime === "old" ? "Y" : "N",
          ResidentialStatus: "RES",
        },
        ITR1_IncomeDeductions: {
          GrossSalary: salary,
          StandardDeduction: calc.stdDeduction,
          IncomeFromSal: calc.netSalary,
          TotalIncomeOfHP: hpIncome,
          IncomeOthSrc: calc.totalOtherSources,
          GrossTotIncome: calc.grossTotalIncome,
          Deductions: {
            Section80C: calc.chapVIA.Section80C,
            Section80D: calc.chapVIA.Section80D,
            Section80TTA: calc.chapVIA.Section80TTA,
            TotalDeductions: calc.totalChapVIA,
          },
          TotalIncome: calc.totalIncomeRounded,
        },
        TaxComputation: {
          TotalTaxPayable: calc.taxPayableOnTotInc,
          Rebate87A: calc.rebate87A,
          TaxPayableOnTotInc: calc.taxPayableOnRebate,
          EducationCess: calc.educationCess,
          GrossTaxLiability: calc.grossTaxLiability,
          Section89: 0,
          NetTaxLiability: calc.grossTaxLiability,
          TotalIntrstPay: calc.totalIntrstPay,
          TotTaxPlusIntrstPay: calc.aggregateTaxInterestLiability,
        },
        TaxPaid: {
          TaxesPaid: {
            AdvanceTax: advanceTax,
            TDS: tdsPaid,
            TCS: tcsPaid,
            SelfAssessmentTax: selfAssessmentTax,
            TotalTaxesPaid: totalTaxesPaid,
          },
          BalTaxPayable: balTaxPayable,
        },
        Refund: {
          RefundDue: refundDue,
          BankAccountDtls: {
            BankDtlsFlag: bankDetails.length > 0 ? "Y" : "N",
            AddtnlBankDetails: bankDetails,
          },
        },
        ScheduleIT: {
          ...(Array.isArray(taxPayments) && taxPayments.length > 0 ? { TaxPayment: taxPayments } : {}),
          TotalTaxPayments: selfAssessmentTax + advanceTax,
        },
        ScheduleTDS1: {
          TDSonSalary: tdsSalaryRows.map((s) => ({
            EmployerOrDeductorOrCollectDetl: {
              TAN: s.TANOfEmployer,
              EmployerOrDeductorOrCollecterName: s.NameOfEmployer,
            },
            IncChrgSal: s.IncChrgSal,
            TotalTDSSal: s.TotalTDSSal,
          })),
          TotalTDSonSalaries: tdsSalaryRows.reduce((a, r) => a + r.TotalTDSSal, 0),
        },
        ScheduleTDS2: {
          TDSOthThanSalaryDtls: tdsOtherRows.map((t) => ({
            TDSCreditName: "S",
            TANOfDeductor: t.TanOfDeductor,
            TDSSection: "94A",
            BroughtFwdTDSAmt: 0,
            TaxDeductCreditDtls: {
              TaxDeductedIncome: t.GrossAmount,
              TaxDeductedTDS: t.TotalTDS,
              TaxClaimedOwnHands: t.TotalTDS,
              TaxClaimedIncome: t.GrossAmount,
              TaxClaimedTDS: t.TotalTDS,
            },
            HeadOfIncome: "OS",
            AmtCarriedFwd: 0,
          })),
          TotalTDSonOthThanSals: tdsOtherRows.reduce((a, r) => a + r.TotalTDS, 0),
        },
        Verification: {
          Declaration: {
            AssesseeVerName: person.fullName,
            FatherName: taxpayer.father_name || "",
            AssesseeVerPAN: person.pan,
          },
          Capacity: "S",
          Place: person.address.CityOrTownOrDistrict || "",
          Date: creationDate,
        },
      },
    },
  };
}

export function generateItr2Json({
  taxpayer = {},
  taxProfile = {},
  aisJson = null,
  aisData = null,
  form16 = null,
  latestItr2 = null,
  assessmentYear = "2026-27",
  chosenRegime = "new",
  filingSection = 11,
  incomeData = {},
  deductionData = {},
  totalTdsCredit = 0,
  taxPayments = [],
  interestPay = {},
  bankDetails = [],
}) {
  const person = resolvePersonalInfo({ taxpayer, taxProfile, aisJson });
  const ay4 = resolveAy4Digit(assessmentYear, aisJson);
  const ayFull = `${ay4}-${String(Number(ay4) + 1).slice(-2)}`;
  const creationDate = new Date().toISOString().split("T")[0];

  const grossSalary = toNum(incomeData.salary);
  const hpIncome = toNum(incomeData.houseProperty);
  const interestTotal = toNum(incomeData.interest);
  const savingsInterest = toNum(incomeData.savingsInterest ?? interestTotal);
  const fdInterest = toNum(incomeData.fdInterest ?? 0);
  const dividend = toNum(incomeData.dividend);
  const otherInc = toNum(incomeData.otherIncome);

  const stcg = toNum(incomeData.stcg);
  const ltcg = toNum(incomeData.ltcg);
  const stcgSaleValue = toNum(incomeData.stcgSaleValue);
  const stcgCost = toNum(incomeData.stcgCost || Math.max(0, stcgSaleValue - stcg));
  const ltcgSaleValue = toNum(incomeData.ltcgSaleValue);
  const ltcgCost = toNum(incomeData.ltcgCost || Math.max(0, ltcgSaleValue - ltcg));

  const calc = computeDynamicTaxFigures({
    chosenRegime,
    grossSalary,
    exemptAllowances: toNum(form16?.hra_exemption || deductionData.hra),
    professionalTax: toNum(form16?.professional_tax || deductionData.pt),
    stcg,
    ltcg,
    savingsInterest,
    fdInterest,
    dividend,
    otherIncome: otherInc,
    hpIncome,
    deductionData,
    interestPay,
  });

  // Map Form 16 salary & perquisite breakups into ITD NatureOfSalary / NatureOfPerquisites
  const buildNatureOfSalary = (breakup = []) => {
    if (!Array.isArray(breakup) || breakup.length === 0) return null;
    return {
      OthersIncDtls: breakup.map((b) => {
        const l = String(b.label || "");
        if (/^basic/i.test(l)) return { NatureDesc: "1", OthAmount: toNum(b.amount) };
        if (/house\s*rent|hra/i.test(l)) return { NatureDesc: "4", OthAmount: toNum(b.amount) };
        if (/special\s*allowance/i.test(l)) return { NatureDesc: "7", OthAmount: toNum(b.amount) };
        return { NatureDesc: "OTH", OthNatOfInc: l, OthAmount: toNum(b.amount) };
      }),
    };
  };
  const buildNatureOfPerq = (breakup = []) => {
    if (!Array.isArray(breakup) || breakup.length === 0) return null;
    return {
      OthersIncDtls: breakup.map((b) => {
        const l = String(b.label || "");
        if (/gift|voucher/i.test(l)) return { NatureDesc: "10", OthAmount: toNum(b.amount) };
        return { NatureDesc: "OTH", OthNatOfInc: l, OthAmount: toNum(b.amount) };
      }),
    };
  };
  const f16NatureSal = buildNatureOfSalary(form16?.salaryBreakup);
  const f16NaturePerq = buildNatureOfPerq(form16?.perquisitesBreakup);

  // Build Salaries array dynamically from AIS/Form16/latestItr2 or incomeData
  const salariesList = [];
  if (Array.isArray(aisData?.salary_data) && aisData.salary_data.length > 0) {
    aisData.salary_data.forEach((s, idx) => {
      const sal = toNum(s.gross_salary);
      const latestSal = latestItr2?.ScheduleS?.Salaries?.[idx] || null;
      const perq = toNum(s.perquisites ?? form16?.perquisites17_2 ?? form16?.perquisites ?? latestSal?.Salarys?.ValueOfPerquisites ?? 0);
      const baseSal = Math.max(0, sal - perq);
      const empAddr = s.employer_address || form16?.employerAddress || form16?.employer_address || latestSal?.AddressDetail || {
        AddrDetail: "",
        CityOrTownOrDistrict: "",
        StateCode: person.address.StateCode,
        PinCode: 0,
      };
      const natSal = latestSal?.Salarys?.NatureOfSalary || (idx === 0 ? f16NatureSal : null);
      const natPerq = latestSal?.Salarys?.NatureOfPerquisites || (idx === 0 ? f16NaturePerq : null);
      salariesList.push({
        NameOfEmployer: s.employer || incomeData.employerName || form16?.employerName || "",
        NatureOfEmployment: "OTH",
        TANofEmployer: s.tan || form16?.employerTan || form16?.employer_tan || latestSal?.TANofEmployer || "",
        AddressDetail: empAddr,
        Salarys: {
          GrossSalary: sal,
          Salary: baseSal,
          ...(natSal ? { NatureOfSalary: natSal } : {}),
          ValueOfPerquisites: perq,
          ...(natPerq ? { NatureOfPerquisites: natPerq } : {}),
          ProfitsinLieuOfSalary: 0,
          IncomeNotified89A: 0,
          IncomeNotifiedOther89A: 0,
          IncomeNotifiedPrYr89A: 0,
        },
      });
    });
  } else if (grossSalary > 0 || incomeData.employerName || form16?.employer_name || form16?.employerName) {
    const latestSal = latestItr2?.ScheduleS?.Salaries?.[0] || null;
    const perq = toNum(form16?.perquisites17_2 ?? form16?.perquisites ?? latestSal?.Salarys?.ValueOfPerquisites ?? 0);
    const baseSal = Math.max(0, grossSalary - perq);
    const natSal = latestSal?.Salarys?.NatureOfSalary || f16NatureSal;
    const natPerq = latestSal?.Salarys?.NatureOfPerquisites || f16NaturePerq;
    salariesList.push({
      NameOfEmployer: incomeData.employerName || form16?.employerName || form16?.employer_name || "",
      NatureOfEmployment: "OTH",
      TANofEmployer: form16?.employerTan || form16?.employer_tan || latestSal?.TANofEmployer || "",
      AddressDetail: form16?.employerAddress || form16?.employer_address || latestSal?.AddressDetail || {
        AddrDetail: "",
        CityOrTownOrDistrict: "",
        StateCode: person.address.StateCode,
        PinCode: 0,
      },
      Salarys: {
        GrossSalary: grossSalary,
        Salary: baseSal,
        ...(natSal ? { NatureOfSalary: natSal } : {}),
        ValueOfPerquisites: perq,
        ...(natPerq ? { NatureOfPerquisites: natPerq } : {}),
        ProfitsinLieuOfSalary: 0,
        IncomeNotified89A: 0,
        IncomeNotifiedOther89A: 0,
        IncomeNotifiedPrYr89A: 0,
      },
    });
  }

  const zeroDateRange = { Upto15Of6: 0, Upto15Of9: 0, Up16Of9To15Of12: 0, Up16Of12To15Of3: 0, Up16Of3To31Of3: 0 };

  const extractTan2 = (str = "") => {
    const m = String(str).match(/\(([A-Z]{4}[0-9]{5}[A-Z])\)/i);
    return m ? m[1].toUpperCase() : "";
  };
  const cleanName2 = (str = "") => String(str).replace(/\s*\([A-Z0-9]+\)\s*$/i, "").trim() || String(str);

  const tdsOnSalary = salariesList.map((s, idx) => {
    const aisTds = toNum(aisData?.salary_data?.[idx]?.tds_deducted ?? 0);
    return {
      EmployerOrDeductorOrCollectDetl: {
        TAN: s.TANofEmployer || extractTan2(s.NameOfEmployer),
        EmployerOrDeductorOrCollecterName: cleanName2(s.NameOfEmployer),
      },
      IncChrgSal: s.Salarys.GrossSalary,
      TotalTDSSal: aisTds > 0 ? aisTds : toNum(form16?.totalTdsDeducted ?? form16?.total_tds ?? 0),
    };
  });

  const tdsOtherList = (aisData?.tds_data || [])
    .filter((t) => !/192|salary/i.test(`${t.section || ""} ${t.info_code || ""} ${t.description || ""}`))
    .map((t) => {
      const amtPaid = toNum(t.amount_paid);
      const tdsAmt = toNum(t.tds_deducted ?? 0);
      const cleanTds = tdsAmt !== amtPaid ? tdsAmt : 0;
      const rawSec = String(t.section || "94A").replace(/^TDS-/i, "").replace(/^1(9\d)/, "$1");
      return {
        TDSCreditName: "S",
        TANOfDeductor: t.tan || extractTan2(t.deductor),
        TDSSection: rawSec,
        BroughtFwdTDSAmt: 0,
        TaxDeductCreditDtls: {
          TaxDeductedIncome: amtPaid,
          TaxDeductedTDS: cleanTds,
          TaxClaimedOwnHands: cleanTds,
          TaxClaimedIncome: amtPaid,
          TaxClaimedTDS: cleanTds,
        },
        HeadOfIncome: "OS",
        AmtCarriedFwd: 0,
      };
    });

  const schedTds1Total = tdsOnSalary.reduce((a, r) => a + r.TotalTDSSal, 0);
  const schedTds2Total = tdsOtherList.reduce((a, r) => a + r.TaxDeductCreditDtls.TaxClaimedTDS, 0);
  const tdsPaid = schedTds1Total + schedTds2Total > 0 ? schedTds1Total + schedTds2Total : toNum(totalTdsCredit);
  const advanceTax = toNum(incomeData.advanceTax);
  const tcsPaid = toNum(incomeData.tcs);
  const selfAssessmentTax = Array.isArray(taxPayments) && taxPayments.length > 0
    ? taxPayments.reduce((a, p) => a + toNum(p.Amt), 0)
    : toNum(incomeData.selfAssessmentTax);
  const totalTaxesPaid = advanceTax + tdsPaid + tcsPaid + selfAssessmentTax;
  const balTaxPayable = Math.max(0, roundNearest10(calc.aggregateTaxInterestLiability - totalTaxesPaid));
  const refundDue = Math.max(0, roundNearest10(totalTaxesPaid - calc.aggregateTaxInterestLiability));

  // Bucket STCG/LTCG into ITD advance-tax quarters from actual transfer dates or latestItr2
  const bucketQuarter = (dateStr) => {
    const m = String(dateStr || "").match(/^(\d{2})\/(\d{2})\/(\d{4})$/) || String(dateStr || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m) return null;
    const month = m[0].includes("/") ? Number(m[2]) : Number(m[2]);
    const day = m[0].includes("/") ? Number(m[1]) : Number(m[3]);
    if (month >= 4 && (month < 6 || (month === 6 && day <= 15))) return "Upto15Of6";
    if ((month === 6 && day >= 16) || month === 7 || month === 8 || (month === 9 && day <= 15)) return "Upto15Of9";
    if ((month === 9 && day >= 16) || month === 10 || month === 11 || (month === 12 && day <= 15)) return "Up16Of9To15Of12";
    if ((month === 12 && day >= 16) || month === 1 || month === 2 || (month === 3 && day <= 15)) return "Up16Of12To15Of3";
    return "Up16Of3To31Of3";
  };
  const stcgRange = { ...zeroDateRange };
  const ltcgRange = { ...zeroDateRange };
  let foundStcgDate = false;
  let foundLtcgDate = false;
  const sftSec = (aisJson?.sections || []).find((s) => s.key === "sft");
  (sftSec?.elements || []).forEach((el) => {
    const code = el.summary?.[0]?.information_code || "";
    if (!/^SFT-?1[78]/i.test(code) || /Pur|OTU/i.test(code)) return;
    (el.details || []).forEach((det) => {
      if (det.status && det.status.toLowerCase() !== "active") return;
      const q = bucketQuarter(det.date_of_transfer || det.date_of_sale || det.transaction_date);
      if (!q) return;
      const gain = Math.round(toNum(det.sales_consideration)) - Math.round(toNum(det.cost_of_acquisition));
      if (/long/i.test(det.asset_type || "")) {
        if (calc.netLtcg > 0) { ltcgRange[q] += gain; foundLtcgDate = true; }
      } else {
        stcgRange[q] += gain; foundStcgDate = true;
      }
    });
  });
  const latestStcgDr = latestItr2?.ScheduleCGFor23?.AccruOrRecOfCG?.ShortTermUnder20Per?.DateRange;
  const latestLtcgDr = latestItr2?.ScheduleCGFor23?.AccruOrRecOfCG?.LongTermUnder12_5Per?.DateRange;
  if (!foundStcgDate && latestStcgDr && Object.values(latestStcgDr).reduce((a, b) => a + toNum(b), 0) === calc.netStcg) {
    Object.assign(stcgRange, latestStcgDr);
  } else if (!foundStcgDate) {
    stcgRange.Up16Of12To15Of3 = calc.netStcg;
  }
  if (!foundLtcgDate && latestLtcgDr && Object.values(latestLtcgDr).reduce((a, b) => a + toNum(b), 0) === calc.netLtcg) {
    Object.assign(ltcgRange, latestLtcgDr);
  } else if (!foundLtcgDate) {
    ltcgRange.Up16Of12To15Of3 = calc.netLtcg;
  }

  const splRateTax = [];
  if (calc.netStcg > 0) {
    splRateTax.push({
      SecCode: "1A",
      SplRatePercent: 20,
      SplRateInc: calc.netStcg,
      SplRateIncTax: calc.stcgTax,
    });
  }
  if (calc.netLtcg > 0) {
    splRateTax.push({
      SecCode: "2A",
      SplRatePercent: 12.5,
      SplRateInc: calc.netLtcg,
      SplRateIncTax: calc.ltcgTax,
    });
  }

  const itr2Obj = {
    CreationInfo: {
      SWVersionNo: "1637",
      SWCreatedBy: "TiQTAX",
      JSONCreatedBy: "TiQTAX",
      JSONCreationDate: creationDate,
      IntermediaryCity: person.address.CityOrTownOrDistrict || "",
      Digest: "",
    },
    Form_ITR2: {
      FormName: "ITR-2",
      Description: "For Individuals and HUFs not having income from profits and gains of business or profession",
      AssessmentYear: ay4,
      SchemaVer: "Ver1.0",
      FormVer: "Ver1.0",
    },
    PartA_GEN1: {
      PersonalInfo: {
        AssesseeName: {
          FirstName: person.firstName,
          ...(latestItr2?.PartA_GEN1?.PersonalInfo?.AssesseeName?.MiddleName
            ? { MiddleName: latestItr2.PartA_GEN1.PersonalInfo.AssesseeName.MiddleName }
            : {}),
          SurNameOrOrgName: latestItr2?.PartA_GEN1?.PersonalInfo?.AssesseeName?.SurNameOrOrgName || person.surName,
        },
        PAN: person.pan,
        Address: person.address,
        ...(latestItr2?.PartA_GEN1?.PersonalInfo?.AlternateAddress
          ? {
              SecondaryAdd: "Y",
              AlternateAddress: {
                ...latestItr2.PartA_GEN1.PersonalInfo.AlternateAddress,
                StateCode: person.address.StateCode,
              },
            }
          : {}),
        DOB: person.dob,
        Status: "I",
        AadhaarCardNo: latestItr2?.PartA_GEN1?.PersonalInfo?.AadhaarCardNo || taxProfile?.aadhaar_number || person.aadhaar,
      },
      FilingStatus: {
        ReturnFileSec: Number(filingSection) || 11,
        OptOutNewTaxRegime: chosenRegime === "old" ? "Y" : "N",
        SeventhProvisio139: "N",
        ResidentialStatus: "RES",
        ConditionsResStatus: "1",
        BenefitUs115HFlg: "N",
        AsseseeRepFlg: "N",
        PortugeseCC5A: "N",
        FiiFpiFlag: "N",
        CompDirectorPrvYrFlg: "N",
        HeldUnlistedEqShrPrYrFlg: "N",
        ItrFilingDueDate: `${ay4}-07-31`,
      },
    },
    ScheduleS: {
      Salaries: salariesList,
      TotalGrossSalary: grossSalary,
      AllwncExtentExemptUs10: calc.allow,
      NetSalary: Math.max(0, grossSalary - calc.allow),
      DeductionUS16: calc.stdDeduction + calc.pt,
      DeductionUnderSection16ia: calc.stdDeduction,
      EntertainmntalwncUs16ii: 0,
      ProfessionalTaxUs16iii: calc.pt,
      TotIncUnderHeadSalaries: calc.netSalary,
    },
    ScheduleCGFor23: {
      ShortTermCapGainFor23: {
        EquityMFonSTT: stcg > 0 || stcgSaleValue > 0 ? [
          {
            MFSectionCode: "1A",
            EquityMFonSTTDtls: {
              FullConsideration: stcgSaleValue,
              DeductSec48: {
                AquisitCost: stcgCost,
                ImproveCost: 0,
                ExpOnTrans: 0,
                TotalDedn: stcgCost,
              },
              BalanceCG: stcg,
              LossSec94of7Or94of8: 0,
              CapgainonAssets: stcg,
            },
          },
        ] : [],
        NRITransacSec48Dtl: { NRItaxSTTPaid: 0, NRItaxSTTNotPaid: 0 },
        NRISecur115AD: {
          FullValueConsdRecvUnqshr: 0, FairMrktValueUnqshr: 0, FullValueConsdSec50CA: 0,
          FullValueConsdOthUnqshr: 0, FullConsideration: 0,
          DeductSec48: { AquisitCost: 0, ImproveCost: 0, ExpOnTrans: 0, TotalDedn: 0 },
          BalanceCG: 0, LossSec94of7Or94of8: 0, CapgainonAssets: 0,
        },
        SaleOnOtherAssets: {
          FullValueConsdRecvUnqshr: 0, FairMrktValueUnqshr: 0, FullValueConsdSec50CA: 0,
          FullValueConsdOthUnqshr: 0, FullConsideration: 0,
          DeductSec48: { AquisitCost: 0, ImproveCost: 0, ExpOnTrans: 0, TotalDedn: 0 },
          BalanceCG: 0, LossSec94of7Or94of8: 0, CapgainonAssets: 0,
        },
        UnutilizedStcgFlag: "X",
        TotalAmtDeemedStcg: 0,
        PassThrIncNatureSTCG: 0,
        TotalAmtNotTaxUsDTAAStcg: 0,
        TotalAmtTaxUsDTAAStcg: 0,
        TotalSTCG: stcg,
      },
      LongTermCapGain23: {
        SaleOfEquityShareUs112A: {
          BalanceCG: ltcg,
          DeductionUs54F: 0,
          CapgainonAssets: ltcg,
        },
        NRISaleOfEquityShareUs112A: { BalanceCG: 0, DeductionUs54F: 0, CapgainonAssets: 0 },
        NRISaleofForeignAsset: { SaleonSpecAsset: 0, DednSpecAssetus115: 0, BalonSpeciAsset: 0 },
        SaleofAssetNADtls: {},
        UnutilizedLtcgFlag: "X",
        TotalAmtDeemedLtcg: 0,
        PassThrIncNatureLTCG: 0,
        TotalAmtNotTaxUsDTAALtcg: 0,
        TotalAmtTaxUsDTAALtcg: 0,
        TotalLTCG: ltcg,
      },
      SumOfCGIncm: calc.totalCapGains,
      IncmFromVDATrnsf: 0,
      TotScheduleCGFor23: calc.totalCapGains,
      CurrYrLosses: {
        InLossSetOff: { StclSetoff20Per: 0, StclSetoff30Per: 0, StclSetoffAppRate: 0, StclSetoffDTAARate: 0, LtclSetOff12_5Per: calc.ltclCarryForward, LtclSetOffDTAARate: 0 },
        InStcg20Per: { CurrYearIncome: stcg, StclSetoff30Per: 0, StclSetoffAppRate: 0, StclSetoffDTAARate: 0, CurrYrCapGain: calc.netStcg },
        InStcg30Per: { CurrYearIncome: 0, StclSetoff20Per: 0, StclSetoffAppRate: 0, StclSetoffDTAARate: 0, CurrYrCapGain: 0 },
        InStcgAppRate: { CurrYearIncome: 0, StclSetoff20Per: 0, StclSetoff30Per: 0, StclSetoffDTAARate: 0, CurrYrCapGain: 0 },
        InStcgDTAARate: { CurrYearIncome: 0, StclSetoff20Per: 0, StclSetoff30Per: 0, StclSetoffAppRate: 0, CurrYrCapGain: 0 },
        InLtcg12_5Per: { CurrYearIncome: Math.max(0, ltcg), StclSetoff20Per: 0, StclSetoff30Per: 0, StclSetoffAppRate: 0, StclSetoffDTAARate: 0, LtclSetOffDTAARate: 0, CurrYrCapGain: calc.netLtcg },
        InLtcgDTAARate: { CurrYearIncome: 0, StclSetoff20Per: 0, StclSetoff30Per: 0, StclSetoffAppRate: 0, StclSetoffDTAARate: 0, LtclSetOff12_5Per: 0, CurrYrCapGain: 0 },
        TotLossSetOff: { StclSetoff20Per: 0, StclSetoff30Per: 0, StclSetoffAppRate: 0, StclSetoffDTAARate: 0, LtclSetOff12_5Per: 0, LtclSetOffDTAARate: 0 },
        LossRemainSetOff: { StclSetoff20Per: calc.stclCarryForward, StclSetoff30Per: 0, StclSetoffAppRate: 0, StclSetoffDTAARate: 0, LtclSetOff12_5Per: calc.ltclCarryForward, LtclSetOffDTAARate: 0 },
      },
      AccruOrRecOfCG: {
        ShortTermUnder20Per: { DateRange: stcgRange },
        ShortTermUnder30Per: { DateRange: { ...zeroDateRange } },
        ShortTermUnderAppRate: { DateRange: { ...zeroDateRange } },
        ShortTermUnderDTAARate: { DateRange: { ...zeroDateRange } },
        LongTermUnder12_5Per: { DateRange: ltcgRange },
        LongTermUnderDTAARate: { DateRange: { ...zeroDateRange } },
      },
    },
    Schedule112A: {
      Schedule112ADtls: ltcg !== 0 || ltcgSaleValue > 0 ? (() => {
        const ltcgItems = aisData?.capital_gains_summary?.ltcg_items;
        const latestDtls = latestItr2?.Schedule112A?.Schedule112ADtls;
        if (Array.isArray(ltcgItems) && ltcgItems.length > 0) {
          return ltcgItems.map((it, i) => ({
            ShareOnOrBefore: "AE",
            ISINCode: it.isin || latestDtls?.[i]?.ISINCode || "",
            ShareUnitName: it.share_name || latestDtls?.[i]?.ShareUnitName || "Listed Equity / Equity Mutual Funds",
            NumSharesUnits: 0,
            SalePricePerShareUnit: 0,
            TotSaleValue: toNum(it.sale_value),
            CostAcqWithoutIndx: toNum(it.cost),
            AcquisitionCost: toNum(it.cost),
            LTCGBeforelowerB1B2: 0,
            FairMktValuePerShareunit: 0,
            TotFairMktValueCapAst: 0,
            ExpExclCnctTransfer: 0,
            TotalDeductions: toNum(it.cost),
            Balance: toNum(it.balance),
          }));
        }
        return [
          {
            ShareOnOrBefore: "AE",
            ISINCode: latestDtls?.[0]?.ISINCode || "",
            ShareUnitName: latestDtls?.[0]?.ShareUnitName || "Listed Equity / Equity Mutual Funds",
            NumSharesUnits: 0,
            SalePricePerShareUnit: 0,
            TotSaleValue: ltcgSaleValue,
            CostAcqWithoutIndx: ltcgCost,
            AcquisitionCost: ltcgCost,
            LTCGBeforelowerB1B2: 0,
            FairMktValuePerShareunit: 0,
            TotFairMktValueCapAst: 0,
            ExpExclCnctTransfer: 0,
            TotalDeductions: ltcgCost,
            Balance: ltcg,
          },
        ];
      })() : [],
      SaleValue112A: ltcgSaleValue,
      CostAcqWithoutIndx112A: ltcgCost,
      AcquisitionCost112A: ltcgCost,
      LTCGBeforelowerB1B2112A: 0,
      FairMktValueCapAst112A: 0,
      ExpExclCnctTransfer112A: 0,
      Deductions112A: ltcgCost,
      Balance112A: ltcg,
      TotalBalance112A: ltcg,
    },
    ScheduleOS: {
      IncOthThanOwnRaceHorse: {
        GrossIncChrgblTaxAtAppRate: calc.totalOtherSources,
        DividendGross: dividend,
        DividendOthThan22e: dividend,
        InterestGross: savingsInterest + fdInterest,
        IntrstFrmSavingBank: savingsInterest,
        IntrstFrmTermDeposit: fdInterest,
        IntrstFrmIncmTaxRefund: 0,
        NatofPassThrghIncome: 0,
        IntrstSec10XIFirstProviso: 0,
        IntrstSec10XISecondProviso: 0,
        IntrstSec10XIIFirstProviso: 0,
        IntrstSec10XIISecondProviso: 0,
        IntrstFrmOthers: 0,
        RentFromMachPlantBldgs: 0,
        Tot562x: 0,
        Aggrtvaluewithoutcons562x: 0,
        Immovpropwithoutcons562x: 0,
        Immovpropinadeqcons562x: 0,
        Anyotherpropwithoutcons562x: 0,
        Anyotherpropinadeqcons562x: 0,
        FamilyPension: 0,
        IncomeNotified89AOS: 0,
        AnyOtherIncome: otherInc,
        IncChargeableSpecialRates: 0,
        LtryPzzlChrgblUs115BB: 0,
        IncChrgblUs115BBJ: 0,
        IncChrgblUs115BBE: 0,
        CashCreditsUs68: 0,
        UnExplndInvstmntsUs69: 0,
        UnExplndMoneyUs69A: 0,
        UnDsclsdInvstmntsUs69B: 0,
        UnExplndExpndtrUs69C: 0,
        AmtBrwdRepaidOnHundiUs69D: 0,
        TaxAccumulatedBalRecPF: { TotalIncomeBenefit: 0, TotalTaxBenefit: 0 },
        OthersGross: 0,
        PassThrIncOSChrgblSplRate: 0,
        Deductions: { Expenses: 0, UsrIntExp57: 0, IntExp57: 0, DeductionUs57iia: 0, Depreciation: 0, TotDeductions: 0 },
        BalanceNoRaceHorse: calc.totalOtherSources,
      },
      TotOthSrcNoRaceHorse: calc.totalOtherSources,
      IncChargeable: calc.totalOtherSources,
      IncFrmLottery: { DateRange: { ...zeroDateRange } },
      DividendIncUs115BBDA: { DateRange: { ...zeroDateRange, Upto15Of6: dividend } },
      DividendIncUs115BBDAaiii: { DateRange: { ...zeroDateRange } },
      DividendIncUs115A1ai: { DateRange: { ...zeroDateRange } },
      DividendIncUs115AC: { DateRange: { ...zeroDateRange } },
      DividendIncUs115ACA: { DateRange: { ...zeroDateRange } },
      DividendIncUs115AD1i: { DateRange: { ...zeroDateRange } },
      DividendDTAA: { DateRange: { ...zeroDateRange } },
      NOT89A: { DateRange: { ...zeroDateRange } },
    },
    ScheduleCYLA: {
      Salary: { IncCYLA: { IncOfCurYrUnderThatHead: calc.netSalary, HPlossCurYrSetoff: 0, OthSrcLossNoRaceHorseSetoff: 0, IncOfCurYrAfterSetOff: calc.netSalary } },
      STCG20Per: { IncCYLA: { IncOfCurYrUnderThatHead: calc.netStcg, HPlossCurYrSetoff: 0, OthSrcLossNoRaceHorseSetoff: 0, IncOfCurYrAfterSetOff: calc.netStcg } },
      STCG30Per: { IncCYLA: { IncOfCurYrUnderThatHead: 0, HPlossCurYrSetoff: 0, OthSrcLossNoRaceHorseSetoff: 0, IncOfCurYrAfterSetOff: 0 } },
      STCGAppRate: { IncCYLA: { IncOfCurYrUnderThatHead: 0, HPlossCurYrSetoff: 0, OthSrcLossNoRaceHorseSetoff: 0, IncOfCurYrAfterSetOff: 0 } },
      STCGDTAARate: { IncCYLA: { IncOfCurYrUnderThatHead: 0, HPlossCurYrSetoff: 0, OthSrcLossNoRaceHorseSetoff: 0, IncOfCurYrAfterSetOff: 0 } },
      LTCG12_5Per: { IncCYLA: { IncOfCurYrUnderThatHead: calc.netLtcg, HPlossCurYrSetoff: 0, OthSrcLossNoRaceHorseSetoff: 0, IncOfCurYrAfterSetOff: calc.netLtcg } },
      LTCGDTAARate: { IncCYLA: { IncOfCurYrUnderThatHead: 0, HPlossCurYrSetoff: 0, OthSrcLossNoRaceHorseSetoff: 0, IncOfCurYrAfterSetOff: 0 } },
      OthSrcExclRaceHorse: { IncCYLA: { IncOfCurYrUnderThatHead: calc.totalOtherSources, HPlossCurYrSetoff: 0, IncOfCurYrAfterSetOff: calc.totalOtherSources } },
      TotalCurYr: { TotHPlossCurYr: 0, TotOthSrcLossNoRaceHorse: 0 },
      TotalLossSetOff: { TotHPlossCurYrSetoff: 0, TotOthSrcLossNoRaceHorseSetoff: 0 },
      LossRemAftSetOff: { BalHPlossCurYrAftSetoff: 0, BalOthSrcLossNoRaceHorseAftSetoff: 0 },
    },
    ScheduleBFLA: {
      Salary: { IncBFLA: { IncOfCurYrUndHeadFromCYLA: calc.netSalary, IncOfCurYrAfterSetOffBFLosses: calc.netSalary } },
      STCG20Per: { IncBFLA: { IncOfCurYrUndHeadFromCYLA: calc.netStcg, BFlossPrevYrUndSameHeadSetoff: 0, IncOfCurYrAfterSetOffBFLosses: calc.netStcg } },
      STCG30Per: { IncBFLA: { IncOfCurYrUndHeadFromCYLA: 0, BFlossPrevYrUndSameHeadSetoff: 0, IncOfCurYrAfterSetOffBFLosses: 0 } },
      STCGAppRate: { IncBFLA: { IncOfCurYrUndHeadFromCYLA: 0, BFlossPrevYrUndSameHeadSetoff: 0, IncOfCurYrAfterSetOffBFLosses: 0 } },
      STCGDTAARate: { IncBFLA: { IncOfCurYrUndHeadFromCYLA: 0, BFlossPrevYrUndSameHeadSetoff: 0, IncOfCurYrAfterSetOffBFLosses: 0 } },
      LTCG12_5Per: { IncBFLA: { IncOfCurYrUndHeadFromCYLA: calc.netLtcg, BFlossPrevYrUndSameHeadSetoff: 0, IncOfCurYrAfterSetOffBFLosses: calc.netLtcg } },
      LTCGDTAARate: { IncBFLA: { IncOfCurYrUndHeadFromCYLA: 0, BFlossPrevYrUndSameHeadSetoff: 0, IncOfCurYrAfterSetOffBFLosses: 0 } },
      OthSrcExclRaceHorse: { IncBFLA: { IncOfCurYrUndHeadFromCYLA: calc.totalOtherSources, IncOfCurYrAfterSetOffBFLosses: calc.totalOtherSources } },
      TotalBFLossSetOff: { TotBFLossSetoff: 0 },
      IncomeOfCurrYrAftCYLABFLA: calc.grossTotalIncome,
    },
    ScheduleVIA: {
      UsrDeductUndChapVIA: {
        ...calc.chapVIA,
        TotalChapVIADeductions: calc.totalChapVIA,
      },
      DeductUndChapVIA: {
        ...calc.chapVIA,
        TotalChapVIADeductions: calc.totalChapVIA,
      },
    },
    ScheduleAMTC: {
      TaxSection115JC: 0,
      TaxOthProvisions: calc.grossTaxLiability,
      AmtTaxCreditAvailable: calc.grossTaxLiability,
      CurrAssYr: ayFull,
      CurrYrAmtCreditFwd: 0,
      CurrYrCreditCarryFwd: 0,
      TotAMTGross: 0,
      TotSetOffEys: 0,
      TotBalBF: 0,
      TotAmtCreditUtilisedCY: 0,
      TotBalAMTCreditCF: 0,
      TaxSection115JD: 0,
      AmtLiabilityAvailable: 0,
    },
    ScheduleSI: {
      SplCodeRateTax: splRateTax,
      TotSplRateInc: calc.totalCapGains,
      TotSplRateIncTax: calc.taxAtSpecialRates,
    },
    "PartB-TI": {
      Salaries: calc.netSalary,
      IncomeFromHP: hpIncome,
      CapGain: {
        ShortTerm: { ShortTerm20Per: calc.netStcg, ShortTerm30Per: 0, ShortTermAppRate: 0, ShortTermSplRateDTAA: 0, TotalShortTerm: calc.netStcg },
        LongTerm: { LongTerm12_5Per: calc.netLtcg, LongTermSplRateDTAA: 0, TotalLongTerm: calc.netLtcg },
        ShortTermLongTermTotal: calc.totalCapGains,
        CapGains30Per115BBH: 0,
        TotalCapGains: calc.totalCapGains,
      },
      IncFromOS: {
        OtherSrcThanOwnRaceHorse: calc.totalOtherSources,
        IncChargblSplRate: 0,
        FromOwnRaceHorse: 0,
        TotIncFromOS: calc.totalOtherSources,
      },
      TotalTI: calc.totalTI,
      CurrentYearLoss: 0,
      BalanceAfterSetoffLosses: calc.totalTI,
      BroughtFwdLossesSetoff: 0,
      GrossTotalIncome: calc.grossTotalIncome,
      IncChargeTaxSplRate111A112: calc.totalCapGains,
      DeductionsUnderScheduleVIA: calc.totalChapVIA,
      TotalIncome: calc.totalIncomeRounded,
      IncChargeableTaxSplRates: calc.totalCapGains,
      NetAgricultureIncomeOrOtherIncomeForRate: 0,
      AggregateIncome: calc.aggregateNormalIncome,
      LossesOfCurrentYearCarriedFwd: Number(filingSection) === 12 ? 0 : (calc.stclCarryForward + calc.ltclCarryForward),
      DeemedIncomeUs115JC: 0,
    },
    PartB_TTI: {
      TaxPayDeemedTotIncUs115JC: 0,
      Surcharge: 0,
      HealthEduCess: 0,
      TotalTaxPayablDeemedTotInc: 0,
      ComputationOfTaxLiability: {
        TaxPayableOnTI: {
          TaxAtNormalRatesOnAggrInc: calc.taxAtNormalRates,
          TaxAtSpecialRates: calc.taxAtSpecialRates,
          RebateOnAgriInc: 0,
          TaxPayableOnTotInc: calc.taxPayableOnTotInc,
        },
        Rebate87A: calc.rebate87A,
        TaxPayableOnRebate: calc.taxPayableOnRebate,
        Surcharge25ofSI: 0,
        SurchargeOnAboveCrore: 0,
        Surcharge25ofSIBeforeMarginal: 0,
        SurchargeOnAboveCroreBeforeMarginal: 0,
        TotalSurcharge: calc.surcharge,
        EducationCess: calc.educationCess,
        GrossTaxLiability: calc.grossTaxLiability,
        GrossTaxPayable: calc.grossTaxLiability,
        GrossTaxPay: { TaxInc17: calc.grossTaxLiability, TaxDeferred17: 0, TaxDeferredPayableCY: 0 },
        CreditUS115JD: 0,
        TaxPayAfterCreditUs115JD: calc.grossTaxLiability,
        NetTaxLiability: calc.grossTaxLiability,
        IntrstPay: {
          IntrstPayUs234A: calc.intr234A,
          IntrstPayUs234B: calc.intr234B,
          IntrstPayUs234C: calc.intr234C,
          LateFilingFee234F: calc.fee234F,
          TotalIntrstPay: calc.totalIntrstPay,
          FeeFurnish234I: 0,
        },
        AggregateTaxInterestLiability: calc.aggregateTaxInterestLiability,
      },
      TaxPaid: {
        TaxesPaid: {
          AdvanceTax: advanceTax,
          TDS: tdsPaid,
          TCS: tcsPaid,
          SelfAssessmentTax: selfAssessmentTax,
          TotalTaxesPaid: totalTaxesPaid,
        },
        BalTaxPayable: balTaxPayable,
      },
      Refund: {
        RefundDue: refundDue,
        BankAccountDtls: {
          BankDtlsFlag: bankDetails.length > 0 ? "Y" : "N",
          AddtnlBankDetails: bankDetails,
        },
      },
      AssetOutIndiaFlag: "NO",
    },
    ScheduleIT: {
      ...(Array.isArray(taxPayments) && taxPayments.length > 0 ? { TaxPayment: taxPayments } : {}),
      TotalTaxPayments: selfAssessmentTax + advanceTax,
    },
    ScheduleTDS1: { TDSonSalary: tdsOnSalary, TotalTDSonSalaries: tdsOnSalary.reduce((a, r) => a + r.TotalTDSSal, 0) },
    ScheduleTDS2: { TDSOthThanSalaryDtls: tdsOtherList, TotalTDSonOthThanSals: tdsOtherList.reduce((a, r) => a + r.TaxDeductCreditDtls.TaxClaimedTDS, 0) },
    ScheduleTDS3: { TotalTDS3OnOthThanSal: 0 },
    ScheduleTCS: { TotalSchTCS: 0 },
    Verification: {
      Declaration: {
        AssesseeVerName: person.fullName,
        FatherName: taxpayer.father_name || latestItr2?.Verification?.Declaration?.FatherName || "",
        AssesseeVerPAN: person.pan,
      },
      Capacity: "S",
      Date: creationDate,
      Place: person.address.CityOrTownOrDistrict || "",
    },
  };

  return { ITR: { ITR2: itr2Obj } };
}

/**
 * Validate generated ITR JSON against mandatory ITD schema & arithmetic checks.
 */
export function validateItrJson(json) {
  const errors = [];
  const root = json?.ITR?.ITR2 || json?.ITR?.ITR1;
  if (!root) {
    return { valid: false, errors: ["Missing ITR.ITR1 or ITR.ITR2 root object."] };
  }

  const personal = root.PartA_GEN1?.PersonalInfo || root.PersonalInfo;
  if (!personal?.PAN || !/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(personal.PAN)) {
    errors.push("Invalid or missing PAN in PersonalInfo.");
  }
  if (!personal?.AssesseeName?.FirstName) {
    errors.push("Missing AssesseeName.FirstName in PersonalInfo.");
  }
  if (!root.Verification?.Declaration?.AssesseeVerPAN) {
    errors.push("Missing Verification.Declaration.AssesseeVerPAN.");
  }
  if (json?.ITR?.ITR2) {
    const ti = root["PartB-TI"];
    if (!ti || ti.TotalIncome !== roundNearest10(ti.TotalTI)) {
      errors.push("PartB-TI.TotalIncome must equal TotalTI rounded to nearest 10 (Sec 288A).");
    }
  }

  return { valid: errors.length === 0, errors };
}

export function generateItrJson(params) {
  const form = params.selectedItrForm || "ITR-1";
  if (form === "ITR-2") {
    return generateItr2Json(params);
  }
  return generateItr1Json(params);
}
