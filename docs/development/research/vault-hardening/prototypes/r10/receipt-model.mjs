// Synthetic protocol model. No file operations or real codes.
function initial(){return {live:"old",generation:1,session:1,used:0,pending:null,received:[],status:"Idle"}}
function step(s,e){
 let n={...s,received:[...s.received],pending:s.pending?{...s.pending}:null};
 switch(e.type){
 case "prepare":
  if(n.pending||!e.authorized||!e.identity||!e.bounded||n.live==="unknown"){n.status="Blocked";return n}
  n.pending={id:e.id,pre:n.live,generation:n.generation,session:n.session,expires:e.expires,confirmed:false,proposed:e.proposed};n.status="Pending";return n;
 case "confirm":
  if(!n.pending||e.id!==n.pending.id||e.now>=n.pending.expires||!e.saved){n.status="Blocked";return n}
  n.pending.confirmed=true;if(!n.received.includes(n.pending.proposed))n.received.push(n.pending.proposed);n.status="Confirmed";return n;
 case "cancel": n.pending=null;n.status="Cancelled";return n;
 case "restart": n.pending=null;n.session++;n.status="ReconcileReadOnly";return n;
 case "lock": n.pending=null;n.session++;n.status="Locked";return n;
 case "consume": if(e.valid&&n.live!=="unknown"){n.generation++;n.used++;}n.status="Consumed";return n;
 case "foreign":n.live=e.live;n.generation++;n.status="ExternalChange";return n;
 case "commit":{
  let p=n.pending;n.pending=null;
  if(!p||!p.confirmed||e.id!==p.id||e.now>=p.expires||!e.authorized||!e.identity||!e.bounded||!e.lock||p.session!==n.session||p.pre!==n.live||p.generation!==n.generation){n.status="Blocked";return n}
  if(e.fault==="before"){n.status="NotCommitted";return n}
  if(e.fault==="unknown"){n.live="unknown";n.status="OutcomeUncertain";return n}
  n.live=p.proposed;n.generation++;n.used=0;
  n.status=["after","audit","refresh"].includes(e.fault)?"CommittedNeedsReview":"Committed";return n;
 }
 case "restore":n.status="Blocked";return n;
 default:throw Error("unknown fixture operation");
 }
}
const compact = s=>({live:s.live,status:s.status,received:s.received.length,used:s.used});
const tests = [
  {
    "name": "prepare_does_not_publish",
    "events": [
      {
        "type": "prepare",
        "id": "p1",
        "proposed": "new",
        "expires": 100,
        "authorized": true,
        "identity": true,
        "bounded": true
      }
    ],
    "expected": {
      "live": "old",
      "status": "Pending",
      "received": 0,
      "used": 0
    }
  },
  {
    "name": "confirm_does_not_publish",
    "events": [
      {
        "type": "prepare",
        "id": "p1",
        "proposed": "new",
        "expires": 100,
        "authorized": true,
        "identity": true,
        "bounded": true
      },
      {
        "type": "confirm",
        "id": "p1",
        "now": 10,
        "saved": true
      }
    ],
    "expected": {
      "live": "old",
      "status": "Confirmed",
      "received": 1,
      "used": 0
    }
  },
  {
    "name": "success",
    "events": [
      {
        "type": "prepare",
        "id": "p1",
        "proposed": "new",
        "expires": 100,
        "authorized": true,
        "identity": true,
        "bounded": true
      },
      {
        "type": "confirm",
        "id": "p1",
        "now": 10,
        "saved": true
      },
      {
        "type": "commit",
        "id": "p1",
        "now": 11,
        "authorized": true,
        "identity": true,
        "bounded": true,
        "lock": true
      }
    ],
    "expected": {
      "live": "new",
      "status": "Committed",
      "received": 1,
      "used": 0
    }
  },
  {
    "name": "no_confirm",
    "events": [
      {
        "type": "prepare",
        "id": "p1",
        "proposed": "new",
        "expires": 100,
        "authorized": true,
        "identity": true,
        "bounded": true
      },
      {
        "type": "commit",
        "id": "p1",
        "now": 11,
        "authorized": true,
        "identity": true,
        "bounded": true,
        "lock": true
      }
    ],
    "expected": {
      "live": "old",
      "status": "Blocked",
      "received": 0,
      "used": 0
    }
  },
  {
    "name": "cancel_before_receipt",
    "events": [
      {
        "type": "prepare",
        "id": "p1",
        "proposed": "new",
        "expires": 100,
        "authorized": true,
        "identity": true,
        "bounded": true
      },
      {
        "type": "cancel"
      }
    ],
    "expected": {
      "live": "old",
      "status": "Cancelled",
      "received": 0,
      "used": 0
    }
  },
  {
    "name": "cancel_after_receipt",
    "events": [
      {
        "type": "prepare",
        "id": "p1",
        "proposed": "new",
        "expires": 100,
        "authorized": true,
        "identity": true,
        "bounded": true
      },
      {
        "type": "confirm",
        "id": "p1",
        "now": 10,
        "saved": true
      },
      {
        "type": "cancel"
      },
      {
        "type": "commit",
        "id": "p1",
        "now": 11,
        "authorized": true,
        "identity": true,
        "bounded": true,
        "lock": true
      }
    ],
    "expected": {
      "live": "old",
      "status": "Blocked",
      "received": 1,
      "used": 0
    }
  },
  {
    "name": "death_before_receipt",
    "events": [
      {
        "type": "prepare",
        "id": "p1",
        "proposed": "new",
        "expires": 100,
        "authorized": true,
        "identity": true,
        "bounded": true
      },
      {
        "type": "restart"
      }
    ],
    "expected": {
      "live": "old",
      "status": "ReconcileReadOnly",
      "received": 0,
      "used": 0
    }
  },
  {
    "name": "death_after_receipt_before_commit",
    "events": [
      {
        "type": "prepare",
        "id": "p1",
        "proposed": "new",
        "expires": 100,
        "authorized": true,
        "identity": true,
        "bounded": true
      },
      {
        "type": "confirm",
        "id": "p1",
        "now": 10,
        "saved": true
      },
      {
        "type": "restart"
      }
    ],
    "expected": {
      "live": "old",
      "status": "ReconcileReadOnly",
      "received": 1,
      "used": 0
    }
  },
  {
    "name": "death_after_commit",
    "events": [
      {
        "type": "prepare",
        "id": "p1",
        "proposed": "new",
        "expires": 100,
        "authorized": true,
        "identity": true,
        "bounded": true
      },
      {
        "type": "confirm",
        "id": "p1",
        "now": 10,
        "saved": true
      },
      {
        "type": "commit",
        "id": "p1",
        "now": 11,
        "authorized": true,
        "identity": true,
        "bounded": true,
        "lock": true
      },
      {
        "type": "restart"
      }
    ],
    "expected": {
      "live": "new",
      "status": "ReconcileReadOnly",
      "received": 1,
      "used": 0
    }
  },
  {
    "name": "death_after_replace_before_return",
    "events": [
      {
        "type": "prepare",
        "id": "p1",
        "proposed": "new",
        "expires": 100,
        "authorized": true,
        "identity": true,
        "bounded": true
      },
      {
        "type": "confirm",
        "id": "p1",
        "now": 10,
        "saved": true
      },
      {
        "type": "commit",
        "id": "p1",
        "now": 11,
        "authorized": true,
        "identity": true,
        "bounded": true,
        "lock": true,
        "fault": "after"
      },
      {
        "type": "restart"
      }
    ],
    "expected": {
      "live": "new",
      "status": "ReconcileReadOnly",
      "received": 1,
      "used": 0
    }
  },
  {
    "name": "fault_after",
    "events": [
      {
        "type": "prepare",
        "id": "p1",
        "proposed": "new",
        "expires": 100,
        "authorized": true,
        "identity": true,
        "bounded": true
      },
      {
        "type": "confirm",
        "id": "p1",
        "now": 10,
        "saved": true
      },
      {
        "type": "commit",
        "id": "p1",
        "now": 11,
        "authorized": true,
        "identity": true,
        "bounded": true,
        "lock": true,
        "fault": "after"
      }
    ],
    "expected": {
      "live": "new",
      "status": "CommittedNeedsReview",
      "received": 1,
      "used": 0
    }
  },
  {
    "name": "fault_audit",
    "events": [
      {
        "type": "prepare",
        "id": "p1",
        "proposed": "new",
        "expires": 100,
        "authorized": true,
        "identity": true,
        "bounded": true
      },
      {
        "type": "confirm",
        "id": "p1",
        "now": 10,
        "saved": true
      },
      {
        "type": "commit",
        "id": "p1",
        "now": 11,
        "authorized": true,
        "identity": true,
        "bounded": true,
        "lock": true,
        "fault": "audit"
      }
    ],
    "expected": {
      "live": "new",
      "status": "CommittedNeedsReview",
      "received": 1,
      "used": 0
    }
  },
  {
    "name": "fault_refresh",
    "events": [
      {
        "type": "prepare",
        "id": "p1",
        "proposed": "new",
        "expires": 100,
        "authorized": true,
        "identity": true,
        "bounded": true
      },
      {
        "type": "confirm",
        "id": "p1",
        "now": 10,
        "saved": true
      },
      {
        "type": "commit",
        "id": "p1",
        "now": 11,
        "authorized": true,
        "identity": true,
        "bounded": true,
        "lock": true,
        "fault": "refresh"
      }
    ],
    "expected": {
      "live": "new",
      "status": "CommittedNeedsReview",
      "received": 1,
      "used": 0
    }
  },
  {
    "name": "fault_before",
    "events": [
      {
        "type": "prepare",
        "id": "p1",
        "proposed": "new",
        "expires": 100,
        "authorized": true,
        "identity": true,
        "bounded": true
      },
      {
        "type": "confirm",
        "id": "p1",
        "now": 10,
        "saved": true
      },
      {
        "type": "commit",
        "id": "p1",
        "now": 11,
        "authorized": true,
        "identity": true,
        "bounded": true,
        "lock": true,
        "fault": "before"
      }
    ],
    "expected": {
      "live": "old",
      "status": "NotCommitted",
      "received": 1,
      "used": 0
    }
  },
  {
    "name": "uncertain",
    "events": [
      {
        "type": "prepare",
        "id": "p1",
        "proposed": "new",
        "expires": 100,
        "authorized": true,
        "identity": true,
        "bounded": true
      },
      {
        "type": "confirm",
        "id": "p1",
        "now": 10,
        "saved": true
      },
      {
        "type": "commit",
        "id": "p1",
        "now": 11,
        "authorized": true,
        "identity": true,
        "bounded": true,
        "lock": true,
        "fault": "unknown"
      }
    ],
    "expected": {
      "live": "unknown",
      "status": "OutcomeUncertain",
      "received": 1,
      "used": 0
    }
  },
  {
    "name": "no_auto_restore",
    "events": [
      {
        "type": "prepare",
        "id": "p1",
        "proposed": "new",
        "expires": 100,
        "authorized": true,
        "identity": true,
        "bounded": true
      },
      {
        "type": "confirm",
        "id": "p1",
        "now": 10,
        "saved": true
      },
      {
        "type": "commit",
        "id": "p1",
        "now": 11,
        "authorized": true,
        "identity": true,
        "bounded": true,
        "lock": true
      },
      {
        "type": "restore"
      }
    ],
    "expected": {
      "live": "new",
      "status": "Blocked",
      "received": 1,
      "used": 0
    }
  },
  {
    "name": "consume_then_commit",
    "events": [
      {
        "type": "prepare",
        "id": "p1",
        "proposed": "new",
        "expires": 100,
        "authorized": true,
        "identity": true,
        "bounded": true
      },
      {
        "type": "confirm",
        "id": "p1",
        "now": 10,
        "saved": true
      },
      {
        "type": "consume",
        "valid": true
      },
      {
        "type": "commit",
        "id": "p1",
        "now": 11,
        "authorized": true,
        "identity": true,
        "bounded": true,
        "lock": true
      }
    ],
    "expected": {
      "live": "old",
      "status": "Blocked",
      "received": 1,
      "used": 1
    }
  },
  {
    "name": "consume_after_commit_no_restore",
    "events": [
      {
        "type": "prepare",
        "id": "p1",
        "proposed": "new",
        "expires": 100,
        "authorized": true,
        "identity": true,
        "bounded": true
      },
      {
        "type": "confirm",
        "id": "p1",
        "now": 10,
        "saved": true
      },
      {
        "type": "commit",
        "id": "p1",
        "now": 11,
        "authorized": true,
        "identity": true,
        "bounded": true,
        "lock": true
      },
      {
        "type": "consume",
        "valid": true
      },
      {
        "type": "restore"
      }
    ],
    "expected": {
      "live": "new",
      "status": "Blocked",
      "received": 1,
      "used": 1
    }
  },
  {
    "name": "foreign_change",
    "events": [
      {
        "type": "prepare",
        "id": "p1",
        "proposed": "new",
        "expires": 100,
        "authorized": true,
        "identity": true,
        "bounded": true
      },
      {
        "type": "confirm",
        "id": "p1",
        "now": 10,
        "saved": true
      },
      {
        "type": "foreign",
        "live": "foreign"
      },
      {
        "type": "commit",
        "id": "p1",
        "now": 11,
        "authorized": true,
        "identity": true,
        "bounded": true,
        "lock": true
      }
    ],
    "expected": {
      "live": "foreign",
      "status": "Blocked",
      "received": 1,
      "used": 0
    }
  },
  {
    "name": "session_lock",
    "events": [
      {
        "type": "prepare",
        "id": "p1",
        "proposed": "new",
        "expires": 100,
        "authorized": true,
        "identity": true,
        "bounded": true
      },
      {
        "type": "confirm",
        "id": "p1",
        "now": 10,
        "saved": true
      },
      {
        "type": "lock"
      },
      {
        "type": "commit",
        "id": "p1",
        "now": 11,
        "authorized": true,
        "identity": true,
        "bounded": true,
        "lock": true
      }
    ],
    "expected": {
      "live": "old",
      "status": "Blocked",
      "received": 1,
      "used": 0
    }
  },
  {
    "name": "expired",
    "events": [
      {
        "type": "prepare",
        "id": "p1",
        "proposed": "new",
        "expires": 100,
        "authorized": true,
        "identity": true,
        "bounded": true
      },
      {
        "type": "confirm",
        "id": "p1",
        "now": 10,
        "saved": true
      },
      {
        "type": "commit",
        "id": "p1",
        "now": 100,
        "authorized": true,
        "identity": true,
        "bounded": true,
        "lock": true
      }
    ],
    "expected": {
      "live": "old",
      "status": "Blocked",
      "received": 1,
      "used": 0
    }
  },
  {
    "name": "wrong_confirmation",
    "events": [
      {
        "type": "prepare",
        "id": "p1",
        "proposed": "new",
        "expires": 100,
        "authorized": true,
        "identity": true,
        "bounded": true
      },
      {
        "type": "confirm",
        "id": "wrong",
        "now": 10,
        "saved": true
      },
      {
        "type": "commit",
        "id": "p1",
        "now": 11,
        "authorized": true,
        "identity": true,
        "bounded": true,
        "lock": true
      }
    ],
    "expected": {
      "live": "old",
      "status": "Blocked",
      "received": 0,
      "used": 0
    }
  },
  {
    "name": "not_saved",
    "events": [
      {
        "type": "prepare",
        "id": "p1",
        "proposed": "new",
        "expires": 100,
        "authorized": true,
        "identity": true,
        "bounded": true
      },
      {
        "type": "confirm",
        "id": "p1",
        "now": 10,
        "saved": false
      },
      {
        "type": "commit",
        "id": "p1",
        "now": 11,
        "authorized": true,
        "identity": true,
        "bounded": true,
        "lock": true
      }
    ],
    "expected": {
      "live": "old",
      "status": "Blocked",
      "received": 0,
      "used": 0
    }
  },
  {
    "name": "wrong_commit",
    "events": [
      {
        "type": "prepare",
        "id": "p1",
        "proposed": "new",
        "expires": 100,
        "authorized": true,
        "identity": true,
        "bounded": true
      },
      {
        "type": "confirm",
        "id": "p1",
        "now": 10,
        "saved": true
      },
      {
        "type": "commit",
        "id": "wrong",
        "now": 11,
        "authorized": true,
        "identity": true,
        "bounded": true,
        "lock": true
      }
    ],
    "expected": {
      "live": "old",
      "status": "Blocked",
      "received": 1,
      "used": 0
    }
  },
  {
    "name": "commit_authorized",
    "events": [
      {
        "type": "prepare",
        "id": "p1",
        "proposed": "new",
        "expires": 100,
        "authorized": true,
        "identity": true,
        "bounded": true
      },
      {
        "type": "confirm",
        "id": "p1",
        "now": 10,
        "saved": true
      },
      {
        "type": "commit",
        "id": "p1",
        "now": 11,
        "authorized": false,
        "identity": true,
        "bounded": true,
        "lock": true
      }
    ],
    "expected": {
      "live": "old",
      "status": "Blocked",
      "received": 1,
      "used": 0
    }
  },
  {
    "name": "commit_identity",
    "events": [
      {
        "type": "prepare",
        "id": "p1",
        "proposed": "new",
        "expires": 100,
        "authorized": true,
        "identity": true,
        "bounded": true
      },
      {
        "type": "confirm",
        "id": "p1",
        "now": 10,
        "saved": true
      },
      {
        "type": "commit",
        "id": "p1",
        "now": 11,
        "authorized": true,
        "identity": false,
        "bounded": true,
        "lock": true
      }
    ],
    "expected": {
      "live": "old",
      "status": "Blocked",
      "received": 1,
      "used": 0
    }
  },
  {
    "name": "commit_bounded",
    "events": [
      {
        "type": "prepare",
        "id": "p1",
        "proposed": "new",
        "expires": 100,
        "authorized": true,
        "identity": true,
        "bounded": true
      },
      {
        "type": "confirm",
        "id": "p1",
        "now": 10,
        "saved": true
      },
      {
        "type": "commit",
        "id": "p1",
        "now": 11,
        "authorized": true,
        "identity": true,
        "bounded": false,
        "lock": true
      }
    ],
    "expected": {
      "live": "old",
      "status": "Blocked",
      "received": 1,
      "used": 0
    }
  },
  {
    "name": "commit_lock",
    "events": [
      {
        "type": "prepare",
        "id": "p1",
        "proposed": "new",
        "expires": 100,
        "authorized": true,
        "identity": true,
        "bounded": true
      },
      {
        "type": "confirm",
        "id": "p1",
        "now": 10,
        "saved": true
      },
      {
        "type": "commit",
        "id": "p1",
        "now": 11,
        "authorized": true,
        "identity": true,
        "bounded": true,
        "lock": false
      }
    ],
    "expected": {
      "live": "old",
      "status": "Blocked",
      "received": 1,
      "used": 0
    }
  },
  {
    "name": "prepare_authorized",
    "events": [
      {
        "type": "prepare",
        "id": "p1",
        "proposed": "new",
        "expires": 100,
        "authorized": false,
        "identity": true,
        "bounded": true
      }
    ],
    "expected": {
      "live": "old",
      "status": "Blocked",
      "received": 0,
      "used": 0
    }
  },
  {
    "name": "prepare_identity",
    "events": [
      {
        "type": "prepare",
        "id": "p1",
        "proposed": "new",
        "expires": 100,
        "authorized": true,
        "identity": false,
        "bounded": true
      }
    ],
    "expected": {
      "live": "old",
      "status": "Blocked",
      "received": 0,
      "used": 0
    }
  },
  {
    "name": "prepare_bounded",
    "events": [
      {
        "type": "prepare",
        "id": "p1",
        "proposed": "new",
        "expires": 100,
        "authorized": true,
        "identity": true,
        "bounded": false
      }
    ],
    "expected": {
      "live": "old",
      "status": "Blocked",
      "received": 0,
      "used": 0
    }
  },
  {
    "name": "double_commit",
    "events": [
      {
        "type": "prepare",
        "id": "p1",
        "proposed": "new",
        "expires": 100,
        "authorized": true,
        "identity": true,
        "bounded": true
      },
      {
        "type": "confirm",
        "id": "p1",
        "now": 10,
        "saved": true
      },
      {
        "type": "commit",
        "id": "p1",
        "now": 11,
        "authorized": true,
        "identity": true,
        "bounded": true,
        "lock": true
      },
      {
        "type": "commit",
        "id": "p1",
        "now": 11,
        "authorized": true,
        "identity": true,
        "bounded": true,
        "lock": true
      }
    ],
    "expected": {
      "live": "new",
      "status": "Blocked",
      "received": 1,
      "used": 0
    }
  },
  {
    "name": "double_prepare",
    "events": [
      {
        "type": "prepare",
        "id": "p1",
        "proposed": "new",
        "expires": 100,
        "authorized": true,
        "identity": true,
        "bounded": true
      },
      {
        "type": "prepare",
        "id": "p2",
        "proposed": "new",
        "expires": 100,
        "authorized": true,
        "identity": true,
        "bounded": true
      },
      {
        "type": "confirm",
        "id": "p1",
        "now": 10,
        "saved": true
      },
      {
        "type": "commit",
        "id": "p1",
        "now": 11,
        "authorized": true,
        "identity": true,
        "bounded": true,
        "lock": true
      }
    ],
    "expected": {
      "live": "new",
      "status": "Committed",
      "received": 1,
      "used": 0
    }
  },
  {
    "name": "replay_after_restart",
    "events": [
      {
        "type": "prepare",
        "id": "p1",
        "proposed": "new",
        "expires": 100,
        "authorized": true,
        "identity": true,
        "bounded": true
      },
      {
        "type": "confirm",
        "id": "p1",
        "now": 10,
        "saved": true
      },
      {
        "type": "commit",
        "id": "p1",
        "now": 11,
        "authorized": true,
        "identity": true,
        "bounded": true,
        "lock": true
      },
      {
        "type": "restart"
      },
      {
        "type": "commit",
        "id": "p1",
        "now": 11,
        "authorized": true,
        "identity": true,
        "bounded": true,
        "lock": true
      }
    ],
    "expected": {
      "live": "new",
      "status": "Blocked",
      "received": 1,
      "used": 0
    }
  },
  {
    "name": "double_confirm",
    "events": [
      {
        "type": "prepare",
        "id": "p1",
        "proposed": "new",
        "expires": 100,
        "authorized": true,
        "identity": true,
        "bounded": true
      },
      {
        "type": "confirm",
        "id": "p1",
        "now": 10,
        "saved": true
      },
      {
        "type": "confirm",
        "id": "p1",
        "now": 10,
        "saved": true
      },
      {
        "type": "commit",
        "id": "p1",
        "now": 11,
        "authorized": true,
        "identity": true,
        "bounded": true,
        "lock": true
      }
    ],
    "expected": {
      "live": "new",
      "status": "Committed",
      "received": 1,
      "used": 0
    }
  }
];
let fail=0;for(const t of tests){let s=initial();for(const e of t.events)s=step(s,e);const ok=JSON.stringify(compact(s))===JSON.stringify(t.expected);console.log(t.name,ok?"PASS":"FAIL");if(!ok)fail++;}console.log("PASS="+(tests.length-fail)+" FAIL="+fail);if(fail)process.exitCode=1;
