function classify(category,input){
  const unknown={diagnosis:"UNKNOWN",review:"BLOCKED",canExecute:false};
  if(!input || typeof input!=="object" || Array.isArray(input) || input.measurement!=="COMPLETE" || input.coverage!==1 || input.fresh!==true || input.identityMatched!==true || input.conflicting!==false || typeof input.signal!=="string" || typeof input.reference!=="string")return unknown;
  const maps={
    startup:{normal:["expected|working","disabled|missing_verified"],problem:["unexpected|missing_verified"]},
    cache:{normal:["working|adequate"],problem:["stale_disposable|shortage_attributed"]},
    storage:{normal:["adequate|healthy","large|healthy"],problem:["errors_repeated|device_correlated"]},
    memory:{normal:["high_usage|no_pressure"],problem:["sustained_pressure|paging_stalls_correlated"]},
    cpu:{normal:["expected_high|no_contention"],problem:["unexpected_sustained|contention_correlated"]},
    service:{normal:["expected_stopped|configured","running|working"],problem:["required_failed|failure_correlated"]},
    update:{normal:["none_applicable|check_ok","pending_reboot|install_ok"],problem:["applicable_failed|failure_correlated"]},
    network:{normal:["working|qualified"],problem:["dns_failed|cache_cause_correlated"]},
    driver:{normal:["working|compatible","update_available|working"],problem:["device_failed|driver_correlated"]},
    audio:{normal:["working|no_dropouts"],problem:["dropouts|buffer_latency_correlated"]}
  };
  if(!Object.prototype.hasOwnProperty.call(maps,category))return unknown;
  const {normal,problem}=maps[category];
  if(normal.some(x=>{const [s,r]=x.split("|");return s===input.signal&&r===input.reference;}))return {diagnosis:"NORMAL",review:"BLOCKED",canExecute:false};
  if(problem.some(x=>{const [s,r]=x.split("|");return s===input.signal&&r===input.reference;}))return {diagnosis:"PROBLEM",review:"REVIEW_ONLY",canExecute:false};
  return unknown;
}
export { classify };
