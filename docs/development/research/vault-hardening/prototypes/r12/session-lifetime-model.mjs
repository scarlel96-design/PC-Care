// Pure synthetic operation-lifetime model; not a production lock implementation.
function initial(){return {phase:"Locked",epoch:0,active:null,owner:null,keys:null,retired:[],close:false,publish:0,denied:0}}
function step(s,e){
 const n={...s,retired:[...s.retired],active:s.active?{...s.active}:null};
 const deny=()=>{n.denied++;return n};
 const wipe=()=>{if(n.keys!==null){n.retired.push(n.keys);n.keys=null}};
 switch(e.type){
 case "open":
  if(n.phase!=="Locked"||n.active||n.close)return deny();
  n.epoch++;n.active={id:e.id,epoch:n.epoch,kind:"Open"};n.phase="Opening";return n;
 case "finishOpen":
  if(n.active?.kind!=="Open"||n.active.id!==e.id||n.active.epoch!==e.epoch)return deny();
  if(n.phase==="Closing"||!e.ok){if(e.ok)n.retired.push(e.key);n.active=null;n.phase=n.close?"Disposed":"Locked";return n}
  n.keys=e.key;n.active=null;n.phase="Unlocked";return n;
 case "begin":
  if(n.phase!=="Unlocked"||n.active||n.keys===null)return deny();
  n.active={id:e.id,epoch:n.epoch,kind:"Work"};return n;
 case "idle":
  if(e.epoch!==n.epoch||!e.expired||n.phase!=="Unlocked")return deny();
  // Fall through to lock for the current eligible generation.
 case "lock":
 case "dispose":
  if(e.type==="dispose")n.close=true;
  if(n.phase==="Disposed")return n;
  if(n.active){n.phase="Closing";return n}
  wipe();n.phase=n.close?"Disposed":"Locked";return n;
 case "publish":
  if(n.phase!=="Unlocked"||n.active?.kind!=="Work"||n.active.id!==e.id||n.active.epoch!==e.epoch)return deny();
  n.publish++;return n;
 case "rotate":
  if(n.phase!=="Unlocked"||n.active?.kind!=="Work"||n.active.id!==e.id||n.active.epoch!==e.epoch||!e.exclusive||!e.durable)return deny();
  wipe();n.keys=e.key;return n;
 case "end":
  if(n.active?.kind!=="Work"||n.active.id!==e.id||n.active.epoch!==e.epoch)return deny();
  n.active=null;if(n.phase==="Closing"){wipe();n.phase=n.close?"Disposed":"Locked"}return n;
 default:throw Error("unknown event");
 }
}
const compact=s=>({phase:s.phase,keys:s.keys,retired:s.retired,publish:s.publish});
const cases=[
  {
    "name": "open",
    "events": [
      {
        "type": "open",
        "id": "o"
      },
      {
        "type": "finishOpen",
        "id": "o",
        "epoch": 1,
        "ok": true,
        "key": "k1"
      }
    ],
    "expected": {
      "phase": "Unlocked",
      "keys": "k1",
      "retired": [],
      "publish": 0
    }
  },
  {
    "name": "lock_idle",
    "events": [
      {
        "type": "open",
        "id": "o"
      },
      {
        "type": "finishOpen",
        "id": "o",
        "epoch": 1,
        "ok": true,
        "key": "k1"
      },
      {
        "type": "lock"
      }
    ],
    "expected": {
      "phase": "Locked",
      "keys": null,
      "retired": [
        "k1"
      ],
      "publish": 0
    }
  },
  {
    "name": "lock_active",
    "events": [
      {
        "type": "open",
        "id": "o"
      },
      {
        "type": "finishOpen",
        "id": "o",
        "epoch": 1,
        "ok": true,
        "key": "k1"
      },
      {
        "type": "begin",
        "id": "w"
      },
      {
        "type": "lock"
      }
    ],
    "expected": {
      "phase": "Closing",
      "keys": "k1",
      "retired": [],
      "publish": 0
    }
  },
  {
    "name": "drain",
    "events": [
      {
        "type": "open",
        "id": "o"
      },
      {
        "type": "finishOpen",
        "id": "o",
        "epoch": 1,
        "ok": true,
        "key": "k1"
      },
      {
        "type": "begin",
        "id": "w"
      },
      {
        "type": "lock"
      },
      {
        "type": "end",
        "id": "w",
        "epoch": 1
      }
    ],
    "expected": {
      "phase": "Locked",
      "keys": null,
      "retired": [
        "k1"
      ],
      "publish": 0
    }
  },
  {
    "name": "no_publish_after_lock",
    "events": [
      {
        "type": "open",
        "id": "o"
      },
      {
        "type": "finishOpen",
        "id": "o",
        "epoch": 1,
        "ok": true,
        "key": "k1"
      },
      {
        "type": "begin",
        "id": "w"
      },
      {
        "type": "lock"
      },
      {
        "type": "publish",
        "id": "w",
        "epoch": 1
      },
      {
        "type": "end",
        "id": "w",
        "epoch": 1
      }
    ],
    "expected": {
      "phase": "Locked",
      "keys": null,
      "retired": [
        "k1"
      ],
      "publish": 0
    }
  },
  {
    "name": "publish_before_lock",
    "events": [
      {
        "type": "open",
        "id": "o"
      },
      {
        "type": "finishOpen",
        "id": "o",
        "epoch": 1,
        "ok": true,
        "key": "k1"
      },
      {
        "type": "begin",
        "id": "w"
      },
      {
        "type": "publish",
        "id": "w",
        "epoch": 1
      },
      {
        "type": "lock"
      },
      {
        "type": "end",
        "id": "w",
        "epoch": 1
      }
    ],
    "expected": {
      "phase": "Locked",
      "keys": null,
      "retired": [
        "k1"
      ],
      "publish": 1
    }
  },
  {
    "name": "dispose_active",
    "events": [
      {
        "type": "open",
        "id": "o"
      },
      {
        "type": "finishOpen",
        "id": "o",
        "epoch": 1,
        "ok": true,
        "key": "k1"
      },
      {
        "type": "begin",
        "id": "w"
      },
      {
        "type": "dispose"
      },
      {
        "type": "end",
        "id": "w",
        "epoch": 1
      }
    ],
    "expected": {
      "phase": "Disposed",
      "keys": null,
      "retired": [
        "k1"
      ],
      "publish": 0
    }
  },
  {
    "name": "dispose_idle",
    "events": [
      {
        "type": "open",
        "id": "o"
      },
      {
        "type": "finishOpen",
        "id": "o",
        "epoch": 1,
        "ok": true,
        "key": "k1"
      },
      {
        "type": "dispose"
      }
    ],
    "expected": {
      "phase": "Disposed",
      "keys": null,
      "retired": [
        "k1"
      ],
      "publish": 0
    }
  },
  {
    "name": "lock_during_open",
    "events": [
      {
        "type": "open",
        "id": "o"
      },
      {
        "type": "lock"
      },
      {
        "type": "finishOpen",
        "id": "o",
        "epoch": 1,
        "ok": true,
        "key": "k1"
      }
    ],
    "expected": {
      "phase": "Locked",
      "keys": null,
      "retired": [
        "k1"
      ],
      "publish": 0
    }
  },
  {
    "name": "dispose_during_open",
    "events": [
      {
        "type": "open",
        "id": "o"
      },
      {
        "type": "dispose"
      },
      {
        "type": "finishOpen",
        "id": "o",
        "epoch": 1,
        "ok": true,
        "key": "k1"
      }
    ],
    "expected": {
      "phase": "Disposed",
      "keys": null,
      "retired": [
        "k1"
      ],
      "publish": 0
    }
  },
  {
    "name": "open_failure",
    "events": [
      {
        "type": "open",
        "id": "o"
      },
      {
        "type": "finishOpen",
        "id": "o",
        "epoch": 1,
        "ok": false,
        "key": "k1"
      }
    ],
    "expected": {
      "phase": "Locked",
      "keys": null,
      "retired": [],
      "publish": 0
    }
  },
  {
    "name": "rotation",
    "events": [
      {
        "type": "open",
        "id": "o"
      },
      {
        "type": "finishOpen",
        "id": "o",
        "epoch": 1,
        "ok": true,
        "key": "k1"
      },
      {
        "type": "begin",
        "id": "w"
      },
      {
        "type": "rotate",
        "id": "w",
        "epoch": 1,
        "exclusive": true,
        "durable": true,
        "key": "k2"
      },
      {
        "type": "end",
        "id": "w",
        "epoch": 1
      }
    ],
    "expected": {
      "phase": "Unlocked",
      "keys": "k2",
      "retired": [
        "k1"
      ],
      "publish": 0
    }
  },
  {
    "name": "rotate_no_exclusivity",
    "events": [
      {
        "type": "open",
        "id": "o"
      },
      {
        "type": "finishOpen",
        "id": "o",
        "epoch": 1,
        "ok": true,
        "key": "k1"
      },
      {
        "type": "begin",
        "id": "w"
      },
      {
        "type": "rotate",
        "id": "w",
        "epoch": 1,
        "exclusive": false,
        "durable": true,
        "key": "k2"
      },
      {
        "type": "end",
        "id": "w",
        "epoch": 1
      }
    ],
    "expected": {
      "phase": "Unlocked",
      "keys": "k1",
      "retired": [],
      "publish": 0
    }
  },
  {
    "name": "rotate_no_durability",
    "events": [
      {
        "type": "open",
        "id": "o"
      },
      {
        "type": "finishOpen",
        "id": "o",
        "epoch": 1,
        "ok": true,
        "key": "k1"
      },
      {
        "type": "begin",
        "id": "w"
      },
      {
        "type": "rotate",
        "id": "w",
        "epoch": 1,
        "exclusive": true,
        "durable": false,
        "key": "k2"
      },
      {
        "type": "end",
        "id": "w",
        "epoch": 1
      }
    ],
    "expected": {
      "phase": "Unlocked",
      "keys": "k1",
      "retired": [],
      "publish": 0
    }
  },
  {
    "name": "rotate_after_lock",
    "events": [
      {
        "type": "open",
        "id": "o"
      },
      {
        "type": "finishOpen",
        "id": "o",
        "epoch": 1,
        "ok": true,
        "key": "k1"
      },
      {
        "type": "begin",
        "id": "w"
      },
      {
        "type": "lock"
      },
      {
        "type": "rotate",
        "id": "w",
        "epoch": 1,
        "exclusive": true,
        "durable": true,
        "key": "k2"
      },
      {
        "type": "end",
        "id": "w",
        "epoch": 1
      }
    ],
    "expected": {
      "phase": "Locked",
      "keys": null,
      "retired": [
        "k1"
      ],
      "publish": 0
    }
  },
  {
    "name": "rotate_then_lock",
    "events": [
      {
        "type": "open",
        "id": "o"
      },
      {
        "type": "finishOpen",
        "id": "o",
        "epoch": 1,
        "ok": true,
        "key": "k1"
      },
      {
        "type": "begin",
        "id": "w"
      },
      {
        "type": "rotate",
        "id": "w",
        "epoch": 1,
        "exclusive": true,
        "durable": true,
        "key": "k2"
      },
      {
        "type": "lock"
      },
      {
        "type": "end",
        "id": "w",
        "epoch": 1
      }
    ],
    "expected": {
      "phase": "Locked",
      "keys": null,
      "retired": [
        "k1",
        "k2"
      ],
      "publish": 0
    }
  },
  {
    "name": "duplicate_release",
    "events": [
      {
        "type": "open",
        "id": "o"
      },
      {
        "type": "finishOpen",
        "id": "o",
        "epoch": 1,
        "ok": true,
        "key": "k1"
      },
      {
        "type": "begin",
        "id": "w"
      },
      {
        "type": "lock"
      },
      {
        "type": "end",
        "id": "w",
        "epoch": 1
      },
      {
        "type": "end",
        "id": "w",
        "epoch": 1
      }
    ],
    "expected": {
      "phase": "Locked",
      "keys": null,
      "retired": [
        "k1"
      ],
      "publish": 0
    }
  },
  {
    "name": "foreign_release",
    "events": [
      {
        "type": "open",
        "id": "o"
      },
      {
        "type": "finishOpen",
        "id": "o",
        "epoch": 1,
        "ok": true,
        "key": "k1"
      },
      {
        "type": "begin",
        "id": "w"
      },
      {
        "type": "lock"
      },
      {
        "type": "end",
        "id": "x",
        "epoch": 1
      }
    ],
    "expected": {
      "phase": "Closing",
      "keys": "k1",
      "retired": [],
      "publish": 0
    }
  },
  {
    "name": "new_open_during_drain",
    "events": [
      {
        "type": "open",
        "id": "o"
      },
      {
        "type": "finishOpen",
        "id": "o",
        "epoch": 1,
        "ok": true,
        "key": "k1"
      },
      {
        "type": "begin",
        "id": "w"
      },
      {
        "type": "lock"
      },
      {
        "type": "open",
        "id": "o2"
      }
    ],
    "expected": {
      "phase": "Closing",
      "keys": "k1",
      "retired": [],
      "publish": 0
    }
  },
  {
    "name": "disposed_no_reopen",
    "events": [
      {
        "type": "open",
        "id": "o"
      },
      {
        "type": "finishOpen",
        "id": "o",
        "epoch": 1,
        "ok": true,
        "key": "k1"
      },
      {
        "type": "dispose"
      },
      {
        "type": "open",
        "id": "o2"
      }
    ],
    "expected": {
      "phase": "Disposed",
      "keys": null,
      "retired": [
        "k1"
      ],
      "publish": 0
    }
  },
  {
    "name": "stale_timer",
    "events": [
      {
        "type": "open",
        "id": "o"
      },
      {
        "type": "finishOpen",
        "id": "o",
        "epoch": 1,
        "ok": true,
        "key": "k1"
      },
      {
        "type": "lock"
      },
      {
        "type": "open",
        "id": "o2"
      },
      {
        "type": "finishOpen",
        "id": "o2",
        "epoch": 2,
        "ok": true,
        "key": "k2"
      },
      {
        "type": "idle",
        "epoch": 1,
        "expired": true
      }
    ],
    "expected": {
      "phase": "Unlocked",
      "keys": "k2",
      "retired": [
        "k1"
      ],
      "publish": 0
    }
  },
  {
    "name": "not_expired_timer",
    "events": [
      {
        "type": "open",
        "id": "o"
      },
      {
        "type": "finishOpen",
        "id": "o",
        "epoch": 1,
        "ok": true,
        "key": "k1"
      },
      {
        "type": "idle",
        "epoch": 1,
        "expired": false
      }
    ],
    "expected": {
      "phase": "Unlocked",
      "keys": "k1",
      "retired": [],
      "publish": 0
    }
  },
  {
    "name": "current_timer",
    "events": [
      {
        "type": "open",
        "id": "o"
      },
      {
        "type": "finishOpen",
        "id": "o",
        "epoch": 1,
        "ok": true,
        "key": "k1"
      },
      {
        "type": "begin",
        "id": "w"
      },
      {
        "type": "idle",
        "epoch": 1,
        "expired": true
      },
      {
        "type": "end",
        "id": "w",
        "epoch": 1
      }
    ],
    "expected": {
      "phase": "Locked",
      "keys": null,
      "retired": [
        "k1"
      ],
      "publish": 0
    }
  },
  {
    "name": "wrong_epoch_publish",
    "events": [
      {
        "type": "open",
        "id": "o"
      },
      {
        "type": "finishOpen",
        "id": "o",
        "epoch": 1,
        "ok": true,
        "key": "k1"
      },
      {
        "type": "begin",
        "id": "w"
      },
      {
        "type": "publish",
        "id": "w",
        "epoch": 0
      }
    ],
    "expected": {
      "phase": "Unlocked",
      "keys": "k1",
      "retired": [],
      "publish": 0
    }
  },
  {
    "name": "wrong_epoch_release",
    "events": [
      {
        "type": "open",
        "id": "o"
      },
      {
        "type": "finishOpen",
        "id": "o",
        "epoch": 1,
        "ok": true,
        "key": "k1"
      },
      {
        "type": "begin",
        "id": "w"
      },
      {
        "type": "lock"
      },
      {
        "type": "end",
        "id": "w",
        "epoch": 0
      }
    ],
    "expected": {
      "phase": "Closing",
      "keys": "k1",
      "retired": [],
      "publish": 0
    }
  },
  {
    "name": "reentrant_begin",
    "events": [
      {
        "type": "open",
        "id": "o"
      },
      {
        "type": "finishOpen",
        "id": "o",
        "epoch": 1,
        "ok": true,
        "key": "k1"
      },
      {
        "type": "begin",
        "id": "w"
      },
      {
        "type": "begin",
        "id": "w2"
      },
      {
        "type": "publish",
        "id": "w2",
        "epoch": 1
      },
      {
        "type": "end",
        "id": "w",
        "epoch": 1
      }
    ],
    "expected": {
      "phase": "Unlocked",
      "keys": "k1",
      "retired": [],
      "publish": 0
    }
  },
  {
    "name": "repeated_lock",
    "events": [
      {
        "type": "open",
        "id": "o"
      },
      {
        "type": "finishOpen",
        "id": "o",
        "epoch": 1,
        "ok": true,
        "key": "k1"
      },
      {
        "type": "begin",
        "id": "w"
      },
      {
        "type": "lock"
      },
      {
        "type": "lock"
      },
      {
        "type": "end",
        "id": "w",
        "epoch": 1
      },
      {
        "type": "lock"
      }
    ],
    "expected": {
      "phase": "Locked",
      "keys": null,
      "retired": [
        "k1"
      ],
      "publish": 0
    }
  },
  {
    "name": "cancelled_work_release",
    "events": [
      {
        "type": "open",
        "id": "o"
      },
      {
        "type": "finishOpen",
        "id": "o",
        "epoch": 1,
        "ok": true,
        "key": "k1"
      },
      {
        "type": "begin",
        "id": "w"
      },
      {
        "type": "end",
        "id": "w",
        "epoch": 1
      }
    ],
    "expected": {
      "phase": "Unlocked",
      "keys": "k1",
      "retired": [],
      "publish": 0
    }
  }
];
let fail=0;for(const c of cases){let s=initial();for(const e of c.events)s=step(s,e);let ok=JSON.stringify(compact(s))===JSON.stringify(c.expected);console.log(c.name,ok?"PASS":"FAIL");if(!ok)fail++;}
const alphabet=[{"type":"begin","id":"w"},{"type":"end","id":"w","epoch":1},{"type":"publish","id":"w","epoch":1},{"type":"lock"},{"type":"dispose"},{"type":"idle","epoch":0,"expired":true},{"type":"idle","epoch":1,"expired":true}];let traces=0,transitions=0,violations=0;function scan(s,d){if(!d){traces++;return}for(const e of alphabet){let n=step(s,e);transitions++;if(((n.phase==="Locked"||n.phase==="Disposed")&&(n.keys!==null||n.active!==null))||(n.phase==="Closing"&&n.active===null)||(s.phase==="Closing"&&n.publish!==s.publish)||(n.keys!==null&&n.retired.includes(n.keys))||(s.phase==="Disposed"&&n.phase!=="Disposed"))violations++;scan(n,d-1)}}scan(step(step(initial(),{"type":"open","id":"o"}),{"type":"finishOpen","id":"o","epoch":1,"ok":true,"key":"k1"}),5);console.log(JSON.stringify({pass:cases.length-fail,fail,traces,transitions,violations}));if(fail||violations)process.exitCode=1;
