// French mortgage insurance illustration for ordinary owner-occupied purchases.
export function frenchMortgageInsurance({price,deposit,years,qualifiesFor30Years,basePremium}){
 const principal=Math.max(0,price-deposit);
 const insured=price>0&&deposit/price<.2&&price<1500000;
 const minimum=price<=500000?price*.05:price<1500000?25000+(price-500000)*.1:price*.2;
 const underMinimum=price>0&&deposit<minimum;
 const unsupportedAmortization=insured&&years>25&&!qualifiesFor30Years;
 const invalid=price<=0||deposit>price||underMinimum||unsupportedAmortization;
 return {insured,underMinimum,unsupportedAmortization,invalid,premium:!invalid&&insured?basePremium+(years>25?principal*.002:0):0};
}
export function frenchTfsaEligibility({year,birth,resident}){
 const valid=Number.isInteger(year)&&Number.isInteger(birth)&&Number.isInteger(resident)&&birth>=1900&&birth<=year&&resident>=1900&&resident<=year;
 const eligibleYear=Math.max(2009,birth+18,resident);
 return {valid,eligibleYear,eligible:valid&&eligibleYear<=year};
}
