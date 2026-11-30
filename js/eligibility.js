/* eligibility.js - calculates eligibility from profile data vs scholarship rules */
function checkEligibility(p,s,opt={}){
  const missing=[];
  if(p.score===''||p.score==null)missing.push('academic percentage');
  if(p.income===''||p.income==null)missing.push('annual family income');
  if(!p.course)missing.push('course');
  if(s.category!=='Any'&&!p.category)missing.push('category');
  if(missing.length)return{status:'Profile Information Incomplete',reasons:['Please add in My Profile: '+missing.join(', ')+'.']};
  const why=[];
  if(!opt.atSubmission){if(!s.active)why.push('This scholarship is currently inactive.');if(s.deadline<today())why.push(`Application deadline (${s.deadline}) has passed.`)}
  if(Number(p.score)<s.minScore)why.push(`Your percentage (${p.score}%) is below the required minimum of ${s.minScore}%.`);
  if(Number(p.income)>s.maxIncome)why.push(`Your annual family income (${inr(p.income)}) is above the limit of ${inr(s.maxIncome)}.`);
  if(!s.courses.includes(p.course))why.push(`Your course level (${p.course}) is not eligible. Eligible: ${s.courses.join(', ')}.`);
  if(s.category!=='Any'&&p.category!==s.category)why.push(`This scholarship is only for the ${s.category} category.`);
  return why.length?{status:'Not Eligible',reasons:why}:{status:'Eligible',reasons:['All eligibility criteria are met.']};
}
