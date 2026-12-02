function reviewRecord(x){
 const reasons=[];
 if(!x||typeof x!=="object"||Array.isArray(x))return {status:"BLOCKED",reasons:["invalid record"],merge:"HOLD",release:"NO-GO"};
 if(x.sourcePinned!==true)reasons.push("source");
 if(x.fullCheckout!==true)reasons.push("checkout");
 if(x.supplyComplete!==true)reasons.push("supply");
 if(x.strictQA!==true||x.skips!==0||x.failures!==0)reasons.push("qa");
 if(x.windows!==true)reasons.push("windows");
 if(x.flagsFalse!==true)reasons.push("av3");
 if(x.preservation!==true)reasons.push("preservation");
 if(x.trust!==true)reasons.push("trust");
 if(x.independentEvidence!==true)reasons.push("evidence");
 if(x.explicitApproval!==true)reasons.push("approval");
 return {status:reasons.length?"BLOCKED":"REVIEW_ELIGIBLE",reasons,merge:"HOLD",release:"NO-GO"};
}
export { reviewRecord };
