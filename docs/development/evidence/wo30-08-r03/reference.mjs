function scenario(events) {
  let s={selection:null,revision:0,preview:null,consent:null,active:null,used:[],phase:"IDLE",lastSeq:0};
  const nonblank=v=>typeof v==="string"&&v.length>0&&v.trim()===v;
  const validTime=v=>Number.isSafeInteger(v)&&v>=0;
  const eq=(a,b)=>a&&b&&["action","target","session","policy","evidence"].every(k=>a[k]===b[k]);
  const validSelection=x=>x&&["action","target","session","policy","evidence"].every(k=>nonblank(x[k]));
  const outputs=[];
  for(const e of events){
    let code="INVALID";
    if(e.type==="select"){
      if(!validSelection(e.value))code="INVALID_SELECTION";
      else if(s.active)code="BUSY";
      else{s.selection={...e.value};s.revision++;s.preview=null;s.consent=null;s.phase="SELECTED";code="SELECTED";}
    }else if(e.type==="preview"){
      if(s.active)code="BUSY";
      else {
        s.preview=null;s.consent=null;
        if(!s.selection||e.revision!==s.revision||!eq(e.value,s.selection)||e.result!=="dry-run"||e.bound!==true||!validTime(e.expires)||!validTime(e.now)||e.now>=e.expires)code="PREVIEW_REJECTED";
        else{s.preview={revision:s.revision,value:{...e.value},expires:e.expires};s.phase="PREVIEWED";code="PREVIEWED";}
      }
    }else if(e.type==="consent"){
      s.consent=null;
      if(s.active)code="BUSY";
      else if(!s.preview||e.accepted!==true||e.revision!==s.revision||!validTime(e.now)||e.now>=s.preview.expires||!nonblank(e.id)||s.used.includes(e.id))code="CONSENT_REJECTED";
      else{s.consent={id:e.id,revision:s.revision};s.phase="REVIEWED";code="REVIEWED";}
    }else if(e.type==="start"){
      if(s.active)code="BUSY";
      else if(!s.consent||!s.preview||e.revision!==s.revision||!eq(e.value,s.selection)||!validTime(e.now)||e.now>=s.preview.expires||e.fresh!==true||e.id!==s.consent.id||s.used.includes(e.id)||!nonblank(e.operationId)||!nonblank(e.epoch)||typeof e.cancelSupported!=="boolean")code="START_REJECTED";
      else{s.used.push(e.id);s.consent=null;s.preview=null;s.active={id:e.operationId,epoch:e.epoch,cancelSupported:e.cancelSupported};s.lastSeq=0;s.phase="RUNNING";code="MOCK_STARTED";}
    }else if(e.type==="cancel"){
      if(!s.active||e.id!==s.active.id||e.epoch!==s.active.epoch)code="STALE_EVENT";
      else if(!s.active.cancelSupported)code="CANCEL_UNSUPPORTED";
      else if(s.phase==="CANCEL_REQUESTED")code="ALREADY_REQUESTED";
      else{s.phase="CANCEL_REQUESTED";code="CANCEL_REQUESTED";}
    }else if(e.type==="event"){
      if(!s.active||e.id!==s.active.id||e.epoch!==s.active.epoch||!Number.isSafeInteger(e.seq)||e.seq<=s.lastSeq)code="STALE_EVENT";
      else if(e.result==="progress"){
        s.lastSeq=e.seq;code="PROGRESS";
      }else if(["completed","cancelled","failed","timeout","partial"].includes(e.result)){
        s.lastSeq=e.seq;
        if(e.result==="completed"&&e.verified===true&&e.bound===true)s.phase="VERIFIED";
        else if(e.result==="cancelled"&&e.noMutation===true&&e.verified===true&&e.bound===true)s.phase="CANCELLED_NO_CHANGE";
        else if(e.result==="failed"&&e.noMutation===true&&e.verified===true&&e.bound===true)s.phase="FAILED_NO_CHANGE";
        else s.phase="RECONCILIATION_REQUIRED";
        s.active=null;s.preview=null;s.consent=null;code=s.phase;
      }
    }
    outputs.push(code);
  }
  return {outputs,phase:s.phase,active:s.active!==null,executionAuthorized:false,publicationAuthorized:false,mutationRequests:0};
}

function runCases(cases,scenario){return cases.map(c=>{const before=JSON.stringify(c.events);const actual=scenario(c.events);return {id:c.id,expected:c.expected,actual,passed:actual.outputs.at(-1)===c.expected&&(c.expectedPhase===undefined||actual.phase===c.expectedPhase)&&(c.expectedActive===undefined||actual.active===c.expectedActive)&&actual.executionAuthorized===false&&actual.publicationAuthorized===false&&actual.mutationRequests===0&&before===JSON.stringify(c.events)};});}

const cases = [
  {
    "id": "C01",
    "events": [
      {
        "type": "select",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        }
      }
    ],
    "expected": "SELECTED"
  },
  {
    "id": "C02",
    "events": [
      {
        "type": "select",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        }
      },
      {
        "type": "preview",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 1,
        "result": "dry-run",
        "bound": true,
        "now": 1,
        "expires": 10
      }
    ],
    "expected": "PREVIEWED"
  },
  {
    "id": "C03",
    "events": [
      {
        "type": "select",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        }
      },
      {
        "type": "preview",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 1,
        "result": "dry-run",
        "bound": true,
        "now": 1,
        "expires": 10
      },
      {
        "type": "consent",
        "accepted": true,
        "id": "consent-1",
        "revision": 1,
        "now": 2
      }
    ],
    "expected": "REVIEWED"
  },
  {
    "id": "C04",
    "events": [
      {
        "type": "select",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        }
      },
      {
        "type": "preview",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 1,
        "result": "dry-run",
        "bound": true,
        "now": 1,
        "expires": 10
      },
      {
        "type": "consent",
        "accepted": true,
        "id": "consent-1",
        "revision": 1,
        "now": 2
      },
      {
        "type": "start",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 1,
        "id": "consent-1",
        "operationId": "mock-op-1",
        "epoch": "epoch-1",
        "now": 3,
        "fresh": true,
        "cancelSupported": true
      }
    ],
    "expected": "MOCK_STARTED"
  },
  {
    "id": "C05",
    "events": [
      {
        "type": "select",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        }
      },
      {
        "type": "preview",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 1,
        "result": "dry-run",
        "bound": true,
        "now": 1,
        "expires": 10
      },
      {
        "type": "consent",
        "accepted": true,
        "id": "consent-1",
        "revision": 1,
        "now": 2
      },
      {
        "type": "start",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 1,
        "id": "consent-1",
        "operationId": "mock-op-1",
        "epoch": "epoch-1",
        "now": 3,
        "fresh": true,
        "cancelSupported": true
      },
      {
        "type": "event",
        "id": "mock-op-1",
        "epoch": "epoch-1",
        "seq": 1,
        "result": "completed",
        "verified": true,
        "bound": true
      }
    ],
    "expected": "VERIFIED"
  },
  {
    "id": "C06",
    "events": [
      {
        "type": "select",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        }
      },
      {
        "type": "consent",
        "accepted": true,
        "id": "consent-1",
        "revision": 1,
        "now": 2
      }
    ],
    "expected": "CONSENT_REJECTED"
  },
  {
    "id": "C07",
    "events": [
      {
        "type": "select",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        }
      },
      {
        "type": "preview",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 1,
        "result": "dry-run",
        "bound": true,
        "now": 1,
        "expires": 10
      },
      {
        "type": "consent",
        "accepted": false,
        "id": "consent-1",
        "revision": 1,
        "now": 2
      }
    ],
    "expected": "CONSENT_REJECTED"
  },
  {
    "id": "C08",
    "events": [
      {
        "type": "select",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        }
      },
      {
        "type": "preview",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 1,
        "result": "blocked",
        "bound": true,
        "now": 1,
        "expires": 10
      }
    ],
    "expected": "PREVIEW_REJECTED"
  },
  {
    "id": "C09",
    "events": [
      {
        "type": "select",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        }
      },
      {
        "type": "preview",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 1,
        "result": "ok",
        "bound": true,
        "now": 1,
        "expires": 10
      }
    ],
    "expected": "PREVIEW_REJECTED"
  },
  {
    "id": "C10",
    "events": [
      {
        "type": "select",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        }
      },
      {
        "type": "preview",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 1,
        "result": "dry-run",
        "bound": false,
        "now": 1,
        "expires": 10
      }
    ],
    "expected": "PREVIEW_REJECTED"
  },
  {
    "id": "C11",
    "events": [
      {
        "type": "select",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        }
      },
      {
        "type": "preview",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 1,
        "result": "dry-run",
        "bound": true,
        "now": 10,
        "expires": 10
      }
    ],
    "expected": "PREVIEW_REJECTED"
  },
  {
    "id": "C12",
    "events": [
      {
        "type": "select",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        }
      },
      {
        "type": "preview",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 2,
        "result": "dry-run",
        "bound": true,
        "now": 1,
        "expires": 10
      }
    ],
    "expected": "PREVIEW_REJECTED"
  },
  {
    "id": "C13",
    "events": [
      {
        "type": "select",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        }
      },
      {
        "type": "preview",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-2",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 1,
        "result": "dry-run",
        "bound": true,
        "now": 1,
        "expires": 10
      }
    ],
    "expected": "PREVIEW_REJECTED"
  },
  {
    "id": "C14",
    "events": [
      {
        "type": "select",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        }
      },
      {
        "type": "preview",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 1,
        "result": "dry-run",
        "bound": true,
        "now": 1,
        "expires": 10
      },
      {
        "type": "consent",
        "accepted": true,
        "id": "consent-1",
        "revision": 1,
        "now": 2
      },
      {
        "type": "select",
        "value": {
          "action": "synthetic-B",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        }
      },
      {
        "type": "start",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 1,
        "id": "consent-1",
        "operationId": "mock-op-1",
        "epoch": "epoch-1",
        "now": 3,
        "fresh": true,
        "cancelSupported": true
      }
    ],
    "expected": "START_REJECTED"
  },
  {
    "id": "C15",
    "events": [
      {
        "type": "select",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        }
      },
      {
        "type": "preview",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 1,
        "result": "dry-run",
        "bound": true,
        "now": 1,
        "expires": 10
      },
      {
        "type": "consent",
        "accepted": true,
        "id": "consent-1",
        "revision": 1,
        "now": 2
      },
      {
        "type": "select",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-2",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        }
      },
      {
        "type": "start",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 1,
        "id": "consent-1",
        "operationId": "mock-op-1",
        "epoch": "epoch-1",
        "now": 3,
        "fresh": true,
        "cancelSupported": true
      }
    ],
    "expected": "START_REJECTED"
  },
  {
    "id": "C16",
    "events": [
      {
        "type": "select",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        }
      },
      {
        "type": "preview",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 1,
        "result": "dry-run",
        "bound": true,
        "now": 1,
        "expires": 10
      },
      {
        "type": "consent",
        "accepted": true,
        "id": "consent-1",
        "revision": 1,
        "now": 2
      },
      {
        "type": "select",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-2",
          "policy": "rev-1",
          "evidence": "digest-1"
        }
      },
      {
        "type": "start",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 1,
        "id": "consent-1",
        "operationId": "mock-op-1",
        "epoch": "epoch-1",
        "now": 3,
        "fresh": true,
        "cancelSupported": true
      }
    ],
    "expected": "START_REJECTED"
  },
  {
    "id": "C17",
    "events": [
      {
        "type": "select",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        }
      },
      {
        "type": "preview",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 1,
        "result": "dry-run",
        "bound": true,
        "now": 1,
        "expires": 10
      },
      {
        "type": "consent",
        "accepted": true,
        "id": "consent-1",
        "revision": 1,
        "now": 2
      },
      {
        "type": "select",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-2",
          "evidence": "digest-1"
        }
      },
      {
        "type": "start",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 1,
        "id": "consent-1",
        "operationId": "mock-op-1",
        "epoch": "epoch-1",
        "now": 3,
        "fresh": true,
        "cancelSupported": true
      }
    ],
    "expected": "START_REJECTED"
  },
  {
    "id": "C18",
    "events": [
      {
        "type": "select",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        }
      },
      {
        "type": "preview",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 1,
        "result": "dry-run",
        "bound": true,
        "now": 1,
        "expires": 10
      },
      {
        "type": "consent",
        "accepted": true,
        "id": "consent-1",
        "revision": 1,
        "now": 2
      },
      {
        "type": "select",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-2"
        }
      },
      {
        "type": "start",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 1,
        "id": "consent-1",
        "operationId": "mock-op-1",
        "epoch": "epoch-1",
        "now": 3,
        "fresh": true,
        "cancelSupported": true
      }
    ],
    "expected": "START_REJECTED"
  },
  {
    "id": "C19",
    "events": [
      {
        "type": "select",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        }
      },
      {
        "type": "preview",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 1,
        "result": "dry-run",
        "bound": true,
        "now": 1,
        "expires": 10
      },
      {
        "type": "consent",
        "accepted": true,
        "id": "consent-1",
        "revision": 1,
        "now": 2
      },
      {
        "type": "start",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 1,
        "id": "consent-1",
        "operationId": "mock-op-1",
        "epoch": "epoch-1",
        "now": 10,
        "fresh": true,
        "cancelSupported": true
      }
    ],
    "expected": "START_REJECTED"
  },
  {
    "id": "C20",
    "events": [
      {
        "type": "select",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        }
      },
      {
        "type": "preview",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 1,
        "result": "dry-run",
        "bound": true,
        "now": 1,
        "expires": 10
      },
      {
        "type": "consent",
        "accepted": true,
        "id": "consent-1",
        "revision": 1,
        "now": 2
      },
      {
        "type": "start",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 1,
        "id": "consent-1",
        "operationId": "mock-op-1",
        "epoch": "epoch-1",
        "now": 3,
        "fresh": false,
        "cancelSupported": true
      }
    ],
    "expected": "START_REJECTED"
  },
  {
    "id": "C21",
    "events": [
      {
        "type": "select",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        }
      },
      {
        "type": "preview",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 1,
        "result": "dry-run",
        "bound": true,
        "now": 1,
        "expires": 10
      },
      {
        "type": "consent",
        "accepted": true,
        "id": "consent-1",
        "revision": 1,
        "now": 2
      },
      {
        "type": "start",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 1,
        "id": "other",
        "operationId": "mock-op-1",
        "epoch": "epoch-1",
        "now": 3,
        "fresh": true,
        "cancelSupported": true
      }
    ],
    "expected": "START_REJECTED"
  },
  {
    "id": "C22",
    "events": [
      {
        "type": "select",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        }
      },
      {
        "type": "preview",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 1,
        "result": "dry-run",
        "bound": true,
        "now": 1,
        "expires": 10
      },
      {
        "type": "consent",
        "accepted": true,
        "id": "consent-1",
        "revision": 1,
        "now": 2
      },
      {
        "type": "start",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 1,
        "id": "consent-1",
        "operationId": "mock-op-1",
        "epoch": "",
        "now": 3,
        "fresh": true,
        "cancelSupported": true
      }
    ],
    "expected": "START_REJECTED"
  },
  {
    "id": "C23",
    "events": [
      {
        "type": "select",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        }
      },
      {
        "type": "preview",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 1,
        "result": "dry-run",
        "bound": true,
        "now": 1,
        "expires": 10
      },
      {
        "type": "consent",
        "accepted": true,
        "id": "consent-1",
        "revision": 1,
        "now": 2
      },
      {
        "type": "start",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 1,
        "id": "consent-1",
        "operationId": "mock-op-1",
        "epoch": "epoch-1",
        "now": 3,
        "fresh": true,
        "cancelSupported": true
      },
      {
        "type": "start",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 1,
        "id": "consent-1",
        "operationId": "mock-op-1",
        "epoch": "epoch-1",
        "now": 3,
        "fresh": true,
        "cancelSupported": true
      }
    ],
    "expected": "BUSY"
  },
  {
    "id": "C24",
    "events": [
      {
        "type": "select",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        }
      },
      {
        "type": "preview",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 1,
        "result": "dry-run",
        "bound": true,
        "now": 1,
        "expires": 10
      },
      {
        "type": "consent",
        "accepted": true,
        "id": "consent-1",
        "revision": 1,
        "now": 2
      },
      {
        "type": "start",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 1,
        "id": "consent-1",
        "operationId": "mock-op-1",
        "epoch": "epoch-1",
        "now": 3,
        "fresh": true,
        "cancelSupported": true
      },
      {
        "type": "select",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        }
      }
    ],
    "expected": "BUSY"
  },
  {
    "id": "C25",
    "events": [
      {
        "type": "select",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        }
      },
      {
        "type": "preview",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 1,
        "result": "dry-run",
        "bound": true,
        "now": 1,
        "expires": 10
      },
      {
        "type": "consent",
        "accepted": true,
        "id": "consent-1",
        "revision": 1,
        "now": 2
      },
      {
        "type": "start",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 1,
        "id": "consent-1",
        "operationId": "mock-op-1",
        "epoch": "epoch-1",
        "now": 3,
        "fresh": true,
        "cancelSupported": true
      },
      {
        "type": "event",
        "id": "mock-op-1",
        "epoch": "epoch-1",
        "seq": 1,
        "result": "completed",
        "verified": true,
        "bound": true
      },
      {
        "type": "start",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 1,
        "id": "consent-1",
        "operationId": "mock-op-1",
        "epoch": "epoch-1",
        "now": 3,
        "fresh": true,
        "cancelSupported": true
      }
    ],
    "expected": "START_REJECTED"
  },
  {
    "id": "C26",
    "events": [
      {
        "type": "select",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        }
      },
      {
        "type": "preview",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 1,
        "result": "dry-run",
        "bound": true,
        "now": 1,
        "expires": 10
      },
      {
        "type": "consent",
        "accepted": true,
        "id": "consent-1",
        "revision": 1,
        "now": 2
      },
      {
        "type": "start",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 1,
        "id": "consent-1",
        "operationId": "mock-op-1",
        "epoch": "epoch-1",
        "now": 3,
        "fresh": true,
        "cancelSupported": true
      },
      {
        "type": "cancel",
        "id": "mock-op-1",
        "epoch": "epoch-1"
      }
    ],
    "expected": "CANCEL_REQUESTED",
    "expectedPhase": "CANCEL_REQUESTED",
    "expectedActive": true
  },
  {
    "id": "C27",
    "events": [
      {
        "type": "select",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        }
      },
      {
        "type": "preview",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 1,
        "result": "dry-run",
        "bound": true,
        "now": 1,
        "expires": 10
      },
      {
        "type": "consent",
        "accepted": true,
        "id": "consent-1",
        "revision": 1,
        "now": 2
      },
      {
        "type": "start",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 1,
        "id": "consent-1",
        "operationId": "mock-op-1",
        "epoch": "epoch-1",
        "now": 3,
        "fresh": true,
        "cancelSupported": true
      },
      {
        "type": "cancel",
        "id": "mock-op-1",
        "epoch": "epoch-1"
      },
      {
        "type": "cancel",
        "id": "mock-op-1",
        "epoch": "epoch-1"
      }
    ],
    "expected": "ALREADY_REQUESTED"
  },
  {
    "id": "C28",
    "events": [
      {
        "type": "select",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        }
      },
      {
        "type": "preview",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 1,
        "result": "dry-run",
        "bound": true,
        "now": 1,
        "expires": 10
      },
      {
        "type": "consent",
        "accepted": true,
        "id": "consent-1",
        "revision": 1,
        "now": 2
      },
      {
        "type": "start",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 1,
        "id": "consent-1",
        "operationId": "mock-op-1",
        "epoch": "epoch-1",
        "now": 3,
        "fresh": true,
        "cancelSupported": false
      },
      {
        "type": "cancel",
        "id": "mock-op-1",
        "epoch": "epoch-1"
      }
    ],
    "expected": "CANCEL_UNSUPPORTED",
    "expectedPhase": "RUNNING",
    "expectedActive": true
  },
  {
    "id": "C29",
    "events": [
      {
        "type": "select",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        }
      },
      {
        "type": "preview",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 1,
        "result": "dry-run",
        "bound": true,
        "now": 1,
        "expires": 10
      },
      {
        "type": "consent",
        "accepted": true,
        "id": "consent-1",
        "revision": 1,
        "now": 2
      },
      {
        "type": "start",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 1,
        "id": "consent-1",
        "operationId": "mock-op-1",
        "epoch": "epoch-1",
        "now": 3,
        "fresh": true,
        "cancelSupported": true
      },
      {
        "type": "cancel",
        "id": "mock-op-1",
        "epoch": "old"
      }
    ],
    "expected": "STALE_EVENT"
  },
  {
    "id": "C30",
    "events": [
      {
        "type": "select",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        }
      },
      {
        "type": "preview",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 1,
        "result": "dry-run",
        "bound": true,
        "now": 1,
        "expires": 10
      },
      {
        "type": "consent",
        "accepted": true,
        "id": "consent-1",
        "revision": 1,
        "now": 2
      },
      {
        "type": "start",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 1,
        "id": "consent-1",
        "operationId": "mock-op-1",
        "epoch": "epoch-1",
        "now": 3,
        "fresh": true,
        "cancelSupported": true
      },
      {
        "type": "event",
        "id": "old",
        "epoch": "epoch-1",
        "seq": 1,
        "result": "completed",
        "verified": true,
        "bound": true
      }
    ],
    "expected": "STALE_EVENT",
    "expectedPhase": "RUNNING",
    "expectedActive": true
  },
  {
    "id": "C31",
    "events": [
      {
        "type": "select",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        }
      },
      {
        "type": "preview",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 1,
        "result": "dry-run",
        "bound": true,
        "now": 1,
        "expires": 10
      },
      {
        "type": "consent",
        "accepted": true,
        "id": "consent-1",
        "revision": 1,
        "now": 2
      },
      {
        "type": "start",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 1,
        "id": "consent-1",
        "operationId": "mock-op-1",
        "epoch": "epoch-1",
        "now": 3,
        "fresh": true,
        "cancelSupported": true
      },
      {
        "type": "event",
        "id": "mock-op-1",
        "epoch": "old",
        "seq": 1,
        "result": "completed",
        "verified": true,
        "bound": true
      }
    ],
    "expected": "STALE_EVENT",
    "expectedPhase": "RUNNING",
    "expectedActive": true
  },
  {
    "id": "C32",
    "events": [
      {
        "type": "select",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        }
      },
      {
        "type": "preview",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 1,
        "result": "dry-run",
        "bound": true,
        "now": 1,
        "expires": 10
      },
      {
        "type": "consent",
        "accepted": true,
        "id": "consent-1",
        "revision": 1,
        "now": 2
      },
      {
        "type": "start",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 1,
        "id": "consent-1",
        "operationId": "mock-op-1",
        "epoch": "epoch-1",
        "now": 3,
        "fresh": true,
        "cancelSupported": true
      },
      {
        "type": "event",
        "id": "mock-op-1",
        "epoch": "epoch-1",
        "seq": 2,
        "result": "progress",
        "verified": true,
        "bound": true
      },
      {
        "type": "event",
        "id": "mock-op-1",
        "epoch": "epoch-1",
        "seq": 1,
        "result": "completed",
        "verified": true,
        "bound": true
      }
    ],
    "expected": "STALE_EVENT",
    "expectedPhase": "RUNNING",
    "expectedActive": true
  },
  {
    "id": "C33",
    "events": [
      {
        "type": "select",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        }
      },
      {
        "type": "preview",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 1,
        "result": "dry-run",
        "bound": true,
        "now": 1,
        "expires": 10
      },
      {
        "type": "consent",
        "accepted": true,
        "id": "consent-1",
        "revision": 1,
        "now": 2
      },
      {
        "type": "start",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 1,
        "id": "consent-1",
        "operationId": "mock-op-1",
        "epoch": "epoch-1",
        "now": 3,
        "fresh": true,
        "cancelSupported": true
      },
      {
        "type": "event",
        "id": "mock-op-1",
        "epoch": "epoch-1",
        "seq": 1,
        "result": "completed",
        "verified": true,
        "bound": true
      },
      {
        "type": "event",
        "id": "mock-op-1",
        "epoch": "epoch-1",
        "seq": 1,
        "result": "completed",
        "verified": true,
        "bound": true
      }
    ],
    "expected": "STALE_EVENT",
    "expectedPhase": "VERIFIED",
    "expectedActive": false
  },
  {
    "id": "C34",
    "events": [
      {
        "type": "select",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        }
      },
      {
        "type": "preview",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 1,
        "result": "dry-run",
        "bound": true,
        "now": 1,
        "expires": 10
      },
      {
        "type": "consent",
        "accepted": true,
        "id": "consent-1",
        "revision": 1,
        "now": 2
      },
      {
        "type": "start",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 1,
        "id": "consent-1",
        "operationId": "mock-op-1",
        "epoch": "epoch-1",
        "now": 3,
        "fresh": true,
        "cancelSupported": true
      },
      {
        "type": "event",
        "id": "mock-op-1",
        "epoch": "epoch-1",
        "seq": 1,
        "result": "completed",
        "verified": false,
        "bound": true
      }
    ],
    "expected": "RECONCILIATION_REQUIRED"
  },
  {
    "id": "C35",
    "events": [
      {
        "type": "select",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        }
      },
      {
        "type": "preview",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 1,
        "result": "dry-run",
        "bound": true,
        "now": 1,
        "expires": 10
      },
      {
        "type": "consent",
        "accepted": true,
        "id": "consent-1",
        "revision": 1,
        "now": 2
      },
      {
        "type": "start",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 1,
        "id": "consent-1",
        "operationId": "mock-op-1",
        "epoch": "epoch-1",
        "now": 3,
        "fresh": true,
        "cancelSupported": true
      },
      {
        "type": "event",
        "id": "mock-op-1",
        "epoch": "epoch-1",
        "seq": 1,
        "result": "completed",
        "verified": true,
        "bound": false
      }
    ],
    "expected": "RECONCILIATION_REQUIRED"
  },
  {
    "id": "C36",
    "events": [
      {
        "type": "select",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        }
      },
      {
        "type": "preview",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 1,
        "result": "dry-run",
        "bound": true,
        "now": 1,
        "expires": 10
      },
      {
        "type": "consent",
        "accepted": true,
        "id": "consent-1",
        "revision": 1,
        "now": 2
      },
      {
        "type": "start",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 1,
        "id": "consent-1",
        "operationId": "mock-op-1",
        "epoch": "epoch-1",
        "now": 3,
        "fresh": true,
        "cancelSupported": true
      },
      {
        "type": "cancel",
        "id": "mock-op-1",
        "epoch": "epoch-1"
      },
      {
        "type": "event",
        "id": "mock-op-1",
        "epoch": "epoch-1",
        "seq": 1,
        "result": "cancelled",
        "verified": true,
        "bound": true,
        "noMutation": true
      }
    ],
    "expected": "CANCELLED_NO_CHANGE"
  },
  {
    "id": "C37",
    "events": [
      {
        "type": "select",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        }
      },
      {
        "type": "preview",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 1,
        "result": "dry-run",
        "bound": true,
        "now": 1,
        "expires": 10
      },
      {
        "type": "consent",
        "accepted": true,
        "id": "consent-1",
        "revision": 1,
        "now": 2
      },
      {
        "type": "start",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 1,
        "id": "consent-1",
        "operationId": "mock-op-1",
        "epoch": "epoch-1",
        "now": 3,
        "fresh": true,
        "cancelSupported": true
      },
      {
        "type": "cancel",
        "id": "mock-op-1",
        "epoch": "epoch-1"
      },
      {
        "type": "event",
        "id": "mock-op-1",
        "epoch": "epoch-1",
        "seq": 1,
        "result": "cancelled",
        "verified": true,
        "bound": true,
        "noMutation": false
      }
    ],
    "expected": "RECONCILIATION_REQUIRED"
  },
  {
    "id": "C38",
    "events": [
      {
        "type": "select",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        }
      },
      {
        "type": "preview",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 1,
        "result": "dry-run",
        "bound": true,
        "now": 1,
        "expires": 10
      },
      {
        "type": "consent",
        "accepted": true,
        "id": "consent-1",
        "revision": 1,
        "now": 2
      },
      {
        "type": "start",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 1,
        "id": "consent-1",
        "operationId": "mock-op-1",
        "epoch": "epoch-1",
        "now": 3,
        "fresh": true,
        "cancelSupported": true
      },
      {
        "type": "event",
        "id": "mock-op-1",
        "epoch": "epoch-1",
        "seq": 1,
        "result": "timeout",
        "verified": true,
        "bound": true
      }
    ],
    "expected": "RECONCILIATION_REQUIRED"
  },
  {
    "id": "C39",
    "events": [
      {
        "type": "select",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        }
      },
      {
        "type": "preview",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 1,
        "result": "dry-run",
        "bound": true,
        "now": 1,
        "expires": 10
      },
      {
        "type": "consent",
        "accepted": true,
        "id": "consent-1",
        "revision": 1,
        "now": 2
      },
      {
        "type": "start",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 1,
        "id": "consent-1",
        "operationId": "mock-op-1",
        "epoch": "epoch-1",
        "now": 3,
        "fresh": true,
        "cancelSupported": true
      },
      {
        "type": "event",
        "id": "mock-op-1",
        "epoch": "epoch-1",
        "seq": 1,
        "result": "partial",
        "verified": true,
        "bound": true
      }
    ],
    "expected": "RECONCILIATION_REQUIRED"
  },
  {
    "id": "C40",
    "events": [
      {
        "type": "select",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        }
      },
      {
        "type": "preview",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 1,
        "result": "dry-run",
        "bound": true,
        "now": 1,
        "expires": 10
      },
      {
        "type": "consent",
        "accepted": true,
        "id": "consent-1",
        "revision": 1,
        "now": 2
      },
      {
        "type": "start",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 1,
        "id": "consent-1",
        "operationId": "mock-op-1",
        "epoch": "epoch-1",
        "now": 3,
        "fresh": true,
        "cancelSupported": true
      },
      {
        "type": "event",
        "id": "mock-op-1",
        "epoch": "epoch-1",
        "seq": 1,
        "result": "failed",
        "verified": true,
        "bound": true,
        "noMutation": true
      }
    ],
    "expected": "FAILED_NO_CHANGE"
  },
  {
    "id": "C41",
    "events": [
      {
        "type": "select",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        }
      },
      {
        "type": "preview",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 1,
        "result": "dry-run",
        "bound": true,
        "now": 1,
        "expires": 10
      },
      {
        "type": "consent",
        "accepted": true,
        "id": "consent-1",
        "revision": 1,
        "now": 2
      },
      {
        "type": "start",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 1,
        "id": "consent-1",
        "operationId": "mock-op-1",
        "epoch": "epoch-1",
        "now": 3,
        "fresh": true,
        "cancelSupported": true
      },
      {
        "type": "event",
        "id": "mock-op-1",
        "epoch": "epoch-1",
        "seq": 1,
        "result": "failed",
        "verified": true,
        "bound": true,
        "noMutation": false
      }
    ],
    "expected": "RECONCILIATION_REQUIRED"
  },
  {
    "id": "C42",
    "events": [
      {
        "type": "select",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        }
      },
      {
        "type": "preview",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 1,
        "result": "dry-run",
        "bound": true,
        "now": 1,
        "expires": 10
      },
      {
        "type": "consent",
        "accepted": true,
        "id": "consent-1",
        "revision": 1,
        "now": 2
      },
      {
        "type": "start",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 1,
        "id": "consent-1",
        "operationId": "mock-op-1",
        "epoch": "epoch-1",
        "now": 3,
        "fresh": true,
        "cancelSupported": true
      },
      {
        "type": "cancel",
        "id": "mock-op-1",
        "epoch": "epoch-1"
      },
      {
        "type": "event",
        "id": "mock-op-1",
        "epoch": "epoch-1",
        "seq": 1,
        "result": "progress",
        "verified": true,
        "bound": true
      }
    ],
    "expected": "PROGRESS",
    "expectedPhase": "CANCEL_REQUESTED",
    "expectedActive": true
  },
  {
    "id": "C43",
    "events": [
      {
        "type": "select",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        }
      },
      {
        "type": "preview",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 1,
        "result": "dry-run",
        "bound": true,
        "now": 1,
        "expires": 10
      },
      {
        "type": "consent",
        "accepted": true,
        "id": "consent-1",
        "revision": 1,
        "now": 2
      },
      {
        "type": "start",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 1,
        "id": "consent-1",
        "operationId": "mock-op-1",
        "epoch": "epoch-1",
        "now": 3,
        "fresh": true,
        "cancelSupported": "yes"
      }
    ],
    "expected": "START_REJECTED"
  },
  {
    "id": "C44",
    "events": [
      {
        "type": "select",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        }
      },
      {
        "type": "preview",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 1,
        "result": "dry-run",
        "bound": true,
        "now": 1,
        "expires": 10
      },
      {
        "type": "consent",
        "accepted": true,
        "id": "consent-1",
        "revision": 1,
        "now": 2
      },
      {
        "type": "preview",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 1,
        "result": "failed",
        "bound": true,
        "now": 1,
        "expires": 10
      },
      {
        "type": "start",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 1,
        "id": "consent-1",
        "operationId": "mock-op-1",
        "epoch": "epoch-1",
        "now": 3,
        "fresh": true,
        "cancelSupported": true
      }
    ],
    "expected": "START_REJECTED"
  },
  {
    "id": "C45",
    "events": [
      {
        "type": "select",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        }
      },
      {
        "type": "preview",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 1,
        "result": "dry-run",
        "bound": true,
        "now": 1,
        "expires": 10
      },
      {
        "type": "consent",
        "accepted": true,
        "id": "consent-1",
        "revision": 1,
        "now": 2
      },
      {
        "type": "consent",
        "accepted": true,
        "id": "consent-1",
        "revision": 1,
        "now": 10
      }
    ],
    "expected": "CONSENT_REJECTED"
  },
  {
    "id": "C46",
    "events": [
      {
        "type": "select",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        }
      },
      {
        "type": "preview",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 1,
        "result": "dry-run",
        "bound": true,
        "now": 1,
        "expires": 10
      },
      {
        "type": "consent",
        "accepted": true,
        "id": "consent-1",
        "revision": 1,
        "now": 2
      },
      {
        "type": "start",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 1,
        "id": "consent-1",
        "operationId": "mock-op-1",
        "epoch": "epoch-1",
        "now": 3,
        "fresh": true,
        "cancelSupported": true
      },
      {
        "type": "event",
        "id": "mock-op-1",
        "epoch": "epoch-1",
        "seq": 1,
        "result": "completed",
        "verified": true,
        "bound": true
      },
      {
        "type": "preview",
        "value": {
          "action": "synthetic-A",
          "target": "fixture-1",
          "session": "session-1",
          "policy": "rev-1",
          "evidence": "digest-1"
        },
        "revision": 1,
        "result": "dry-run",
        "bound": true,
        "now": 4,
        "expires": 10
      },
      {
        "type": "consent",
        "accepted": true,
        "id": "consent-1",
        "revision": 1,
        "now": 5
      }
    ],
    "expected": "CONSENT_REJECTED"
  }
];
const results = runCases(cases, scenario);
const replay = JSON.stringify(runCases(cases, scenario)) === JSON.stringify(results);
console.log(JSON.stringify({results,replay},null,2));
if (!replay || results.some(x=>!x.passed)) process.exitCode=1;
