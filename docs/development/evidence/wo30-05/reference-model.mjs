function transition(state,event,e){
 const result=(next,decision)=>({next,decision,executionAuthorized:false});
 const validStates=["PLANNED","PREPARED","APPLYING","VERIFYING","COMMITTED","RECOVERY_REQUIRED","ROLLING_BACK","RESTORED","ORIGINAL_VERIFIED","CANCELLED_NO_MUTATION","MANUAL_REVIEW","DEFERRED","BLOCKED"];
 if(!validStates.includes(state)||!e||typeof e!=="object"||Array.isArray(e))return result("MANUAL_REVIEW","INVALID_INPUT");
 if(["COMMITTED","RESTORED","ORIGINAL_VERIFIED","CANCELLED_NO_MUTATION","MANUAL_REVIEW","BLOCKED"].includes(state))return result(state,"TERMINAL_NO_ACTION");
 if(event==="RESTART")return result("RECOVERY_REQUIRED","READ_ONLY_RECONCILE");
 if(event==="CANCEL"){
  if(state==="PLANNED")return result("CANCELLED_NO_MUTATION","NO_ACTION");
  if(state==="PREPARED"&&e.noMutationProven===true)return result("CANCELLED_NO_MUTATION","RETAIN_JOURNAL");
  return result("RECOVERY_REQUIRED","STOP_AND_RECONCILE");
 }
 if(event==="FAIL")return state==="PLANNED"?result("BLOCKED","NO_ACTION"):result("RECOVERY_REQUIRED","RETAIN_JOURNAL");
 if(event==="LOCK_BUSY")return result("DEFERRED","NO_ACTION");
 if(event==="RESUME"&&state==="DEFERRED")return result("RECOVERY_REQUIRED","READ_ONLY_RECONCILE");
 if(event==="PREPARE"&&state==="PLANNED"){
  if(e.kind!=="REVERSIBLE"||e.av3!==false||e.sameVolume!==true||e.boundary!==true||e.consent!==true||e.fresh!==true||e.publisherPolicyVerified!==true||typeof e.publisherRequired!=="boolean"||e.publisherRequired===true&&e.publisherVerified!==true||e.snapshotVerified!==true||e.exclusive!==true||e.journalDurable!==true||e.targetBound!==true)return result("BLOCKED","PRECONDITION_FAILED");
  return result("PREPARED","MODEL_PREPARED");
 }
 if(event==="BEGIN_APPLY"&&state==="PREPARED"){
  if(e.boundary!==true||e.targetBound!==true||e.consent!==true||e.fresh!==true||e.exclusive!==true||e.journalDurable!==true||e.sameVolume!==true||e.snapshotVerified!==true||e.kind!=="REVERSIBLE"||e.av3!==false||e.publisherPolicyVerified!==true||typeof e.publisherRequired!=="boolean"||e.publisherRequired===true&&e.publisherVerified!==true)return result("RECOVERY_REQUIRED","PRECONDITION_FAILED");
  return result("APPLYING","MODEL_APPLY");
 }
 if(event==="APPLY_COMPLETE"&&state==="APPLYING")return result("VERIFYING","VERIFY_ALL");
 if(event==="COMMIT"&&state==="VERIFYING"){
  if(e.allVerified!==true||e.receiptVerified!==true||e.journalDurable!==true||e.exclusive!==true||e.boundary!==true||e.targetBound!==true)return result("RECOVERY_REQUIRED","COMMIT_UNPROVEN");
  return result("COMMITTED","MODEL_COMMIT");
 }
 if(event==="BEGIN_ROLLBACK"&&state==="RECOVERY_REQUIRED"){
  if(e.unknownContent!==false||e.conflict!==false||e.trustedJournal!==true||e.backupVerified!==true||e.boundary!==true||e.targetBound!==true||e.exclusive!==true||e.recoveryAuthorized!==true||e.journalDurable!==true||e.sameVolume!==true)return result("MANUAL_REVIEW","PRESERVE");
  return result("ROLLING_BACK","MODEL_ROLLBACK");
 }
 if(event==="RESTORE_COMPLETE"&&state==="ROLLING_BACK"){
  if(e.allVerified!==true||e.journalDurable!==true||e.exclusive!==true||e.boundary!==true||e.targetBound!==true)return result("RECOVERY_REQUIRED","RESTORE_UNPROVEN");
  return result("RESTORED","MODEL_RESTORED");
 }
 return result("MANUAL_REVIEW","INVALID_TRANSITION");
}
function reconcile(input){
 const out=(state,actions=[])=>({state,actions,executionAuthorized:false});
 if(!input||typeof input!=="object"||Array.isArray(input)||input.trustedJournal!==true||input.trustedScope!==true||input.boundary!==true||input.sameVolume!==true||input.pendingCount!==1||!Array.isArray(input.files)||input.files.length===0||input.files.length>4096)return out("MANUAL_REVIEW");
 if(input.lockBusy===true)return out("DEFERRED");
 if(input.lockBusy!==false||input.identityStable!==true)return out("MANUAL_REVIEW");
 const seen=new Set(), actions=[];
 for(const f of input.files){
  if(!f||typeof f.id!=="string"||!f.id||seen.has(f.id)||f.identityVerified!==true||f.backupVerified!==true||f.conflict!==false||typeof f.existed!=="boolean")return out("MANUAL_REVIEW");
  seen.add(f.id);
  if(f.existed===true&&f.content==="ORIGINAL")actions.push("PRESERVE_ORIGINAL");
  else if(f.existed===true&&f.content==="UPDATED")actions.push("REVIEW_RESTORE_BACKUP");
  else if(f.existed===false&&f.content==="ABSENT")actions.push("PRESERVE_ABSENCE");
  else if(f.existed===false&&f.content==="UPDATED")actions.push("REVIEW_REMOVE_VERIFIED_NEW");
  else return out("MANUAL_REVIEW");
 }
 return out(actions.every(a=>a.startsWith("PRESERVE"))?"ORIGINAL_VERIFIED_PENDING":"RECOVERY_REQUIRED",actions);
}
export { transition, reconcile };
