// Independent synthetic contract model. Not the C# implementation.
function model(health, assets, events, opts={}){
 if(opts.cancel)return ["Cancelled",0]; if(health!=="Observed")return [health,0];
 if(assets===null||events===null)return ["Unknown",0];
 if(opts.duration>300||assets.length>256||events.length>256||events.length>(opts.processed??4))return ["Invalid",0];
 const ids=new Set(); for(const a of assets){if(!a||!a.id||!["Browser","AiClient","Application","ProtectedFile"].includes(a.kind)||ids.has(a.id))return ["Invalid",0];ids.add(a.id);}
 const seen=new Set(); for(const e of events){if(!e||!e.id||!e.src||!e.boot||!ids.has(e.asset)||e.pid<=0||e.birth>e.at||e.at<0||e.at>=120||!["A","E"].includes(e.kind)||seen.has(e.id))return ["Invalid",0];seen.add(e.id);}
 const found=new Set();for(const a of events.filter(x=>x.kind==="A"))for(const b of events.filter(x=>x.kind==="E"))if(a.src!==b.src&&a.asset===b.asset&&a.boot===b.boot&&a.pid===b.pid&&a.birth===b.birth&&b.at>=a.at&&b.at-a.at<=30)found.add(JSON.stringify([a.asset,a.boot,a.pid,a.birth]));
 return [found.size?"ReviewCandidate":"ObservedNoMatch",found.size];
}
const cases = [
  {
    "name": "same-source",
    "expected": [
      "ObservedNoMatch",
      0
    ],
    "health": "Observed",
    "assets": [
      {
        "id": 1,
        "kind": "Browser"
      },
      {
        "id": 2,
        "kind": "AiClient"
      }
    ],
    "events": [
      {
        "id": 10,
        "src": 100,
        "boot": 200,
        "asset": 1,
        "pid": 42,
        "birth": -60,
        "at": 10,
        "kind": "A"
      },
      {
        "id": 11,
        "src": 100,
        "boot": 200,
        "asset": 1,
        "pid": 42,
        "birth": -60,
        "at": 20,
        "kind": "E"
      }
    ],
    "opts": {}
  },
  {
    "name": "other-asset",
    "expected": [
      "ObservedNoMatch",
      0
    ],
    "health": "Observed",
    "assets": [
      {
        "id": 1,
        "kind": "Browser"
      },
      {
        "id": 2,
        "kind": "AiClient"
      }
    ],
    "events": [
      {
        "id": 10,
        "src": 100,
        "boot": 200,
        "asset": 1,
        "pid": 42,
        "birth": -60,
        "at": 10,
        "kind": "A"
      },
      {
        "id": 11,
        "src": 101,
        "boot": 200,
        "asset": 2,
        "pid": 42,
        "birth": -60,
        "at": 20,
        "kind": "E"
      }
    ],
    "opts": {}
  },
  {
    "name": "other-boot",
    "expected": [
      "ObservedNoMatch",
      0
    ],
    "health": "Observed",
    "assets": [
      {
        "id": 1,
        "kind": "Browser"
      },
      {
        "id": 2,
        "kind": "AiClient"
      }
    ],
    "events": [
      {
        "id": 10,
        "src": 100,
        "boot": 200,
        "asset": 1,
        "pid": 42,
        "birth": -60,
        "at": 10,
        "kind": "A"
      },
      {
        "id": 11,
        "src": 101,
        "boot": 201,
        "asset": 1,
        "pid": 42,
        "birth": -60,
        "at": 20,
        "kind": "E"
      }
    ],
    "opts": {}
  },
  {
    "name": "other-pid",
    "expected": [
      "ObservedNoMatch",
      0
    ],
    "health": "Observed",
    "assets": [
      {
        "id": 1,
        "kind": "Browser"
      },
      {
        "id": 2,
        "kind": "AiClient"
      }
    ],
    "events": [
      {
        "id": 10,
        "src": 100,
        "boot": 200,
        "asset": 1,
        "pid": 42,
        "birth": -60,
        "at": 10,
        "kind": "A"
      },
      {
        "id": 11,
        "src": 101,
        "boot": 200,
        "asset": 1,
        "pid": 43,
        "birth": -60,
        "at": 20,
        "kind": "E"
      }
    ],
    "opts": {}
  },
  {
    "name": "pid-reuse",
    "expected": [
      "ObservedNoMatch",
      0
    ],
    "health": "Observed",
    "assets": [
      {
        "id": 1,
        "kind": "Browser"
      },
      {
        "id": 2,
        "kind": "AiClient"
      }
    ],
    "events": [
      {
        "id": 10,
        "src": 100,
        "boot": 200,
        "asset": 1,
        "pid": 42,
        "birth": -60,
        "at": 10,
        "kind": "A"
      },
      {
        "id": 11,
        "src": 101,
        "boot": 200,
        "asset": 1,
        "pid": 42,
        "birth": 0,
        "at": 20,
        "kind": "E"
      }
    ],
    "opts": {}
  },
  {
    "name": "reverse",
    "expected": [
      "ObservedNoMatch",
      0
    ],
    "health": "Observed",
    "assets": [
      {
        "id": 1,
        "kind": "Browser"
      },
      {
        "id": 2,
        "kind": "AiClient"
      }
    ],
    "events": [
      {
        "id": 10,
        "src": 100,
        "boot": 200,
        "asset": 1,
        "pid": 42,
        "birth": -60,
        "at": 10,
        "kind": "A"
      },
      {
        "id": 11,
        "src": 101,
        "boot": 200,
        "asset": 1,
        "pid": 42,
        "birth": -60,
        "at": 9,
        "kind": "E"
      }
    ],
    "opts": {}
  },
  {
    "name": "late",
    "expected": [
      "ObservedNoMatch",
      0
    ],
    "health": "Observed",
    "assets": [
      {
        "id": 1,
        "kind": "Browser"
      },
      {
        "id": 2,
        "kind": "AiClient"
      }
    ],
    "events": [
      {
        "id": 10,
        "src": 100,
        "boot": 200,
        "asset": 1,
        "pid": 42,
        "birth": -60,
        "at": 10,
        "kind": "A"
      },
      {
        "id": 11,
        "src": 101,
        "boot": 200,
        "asset": 1,
        "pid": 42,
        "birth": -60,
        "at": 40.001,
        "kind": "E"
      }
    ],
    "opts": {}
  },
  {
    "name": "duplicate",
    "expected": [
      "Invalid",
      0
    ],
    "health": "Observed",
    "assets": [
      {
        "id": 1,
        "kind": "Browser"
      },
      {
        "id": 2,
        "kind": "AiClient"
      }
    ],
    "events": [
      {
        "id": 10,
        "src": 100,
        "boot": 200,
        "asset": 1,
        "pid": 42,
        "birth": -60,
        "at": 10,
        "kind": "A"
      },
      {
        "id": 10,
        "src": 101,
        "boot": 200,
        "asset": 1,
        "pid": 42,
        "birth": -60,
        "at": 20,
        "kind": "E"
      }
    ],
    "opts": {}
  },
  {
    "name": "unknown-kind",
    "expected": [
      "Invalid",
      0
    ],
    "health": "Observed",
    "assets": [
      {
        "id": 1,
        "kind": "Browser"
      },
      {
        "id": 2,
        "kind": "AiClient"
      }
    ],
    "events": [
      {
        "id": 10,
        "src": 100,
        "boot": 200,
        "asset": 1,
        "pid": 42,
        "birth": -60,
        "at": 10,
        "kind": "A"
      },
      {
        "id": 11,
        "src": 101,
        "boot": 200,
        "asset": 1,
        "pid": 42,
        "birth": -60,
        "at": 20,
        "kind": "X"
      }
    ],
    "opts": {}
  },
  {
    "name": "unknown-asset",
    "expected": [
      "Invalid",
      0
    ],
    "health": "Observed",
    "assets": [
      {
        "id": 1,
        "kind": "Browser"
      },
      {
        "id": 2,
        "kind": "AiClient"
      }
    ],
    "events": [
      {
        "id": 10,
        "src": 100,
        "boot": 200,
        "asset": 1,
        "pid": 42,
        "birth": -60,
        "at": 10,
        "kind": "A"
      },
      {
        "id": 11,
        "src": 101,
        "boot": 200,
        "asset": 3,
        "pid": 42,
        "birth": -60,
        "at": 20,
        "kind": "E"
      }
    ],
    "opts": {}
  },
  {
    "name": "empty-source",
    "expected": [
      "Invalid",
      0
    ],
    "health": "Observed",
    "assets": [
      {
        "id": 1,
        "kind": "Browser"
      },
      {
        "id": 2,
        "kind": "AiClient"
      }
    ],
    "events": [
      {
        "id": 10,
        "src": 100,
        "boot": 200,
        "asset": 1,
        "pid": 42,
        "birth": -60,
        "at": 10,
        "kind": "A"
      },
      {
        "id": 11,
        "src": 0,
        "boot": 200,
        "asset": 1,
        "pid": 42,
        "birth": -60,
        "at": 20,
        "kind": "E"
      }
    ],
    "opts": {}
  },
  {
    "name": "empty-boot",
    "expected": [
      "Invalid",
      0
    ],
    "health": "Observed",
    "assets": [
      {
        "id": 1,
        "kind": "Browser"
      },
      {
        "id": 2,
        "kind": "AiClient"
      }
    ],
    "events": [
      {
        "id": 10,
        "src": 100,
        "boot": 200,
        "asset": 1,
        "pid": 42,
        "birth": -60,
        "at": 10,
        "kind": "A"
      },
      {
        "id": 11,
        "src": 101,
        "boot": 0,
        "asset": 1,
        "pid": 42,
        "birth": -60,
        "at": 20,
        "kind": "E"
      }
    ],
    "opts": {}
  },
  {
    "name": "empty-id",
    "expected": [
      "Invalid",
      0
    ],
    "health": "Observed",
    "assets": [
      {
        "id": 1,
        "kind": "Browser"
      },
      {
        "id": 2,
        "kind": "AiClient"
      }
    ],
    "events": [
      {
        "id": 10,
        "src": 100,
        "boot": 200,
        "asset": 1,
        "pid": 42,
        "birth": -60,
        "at": 10,
        "kind": "A"
      },
      {
        "id": 0,
        "src": 101,
        "boot": 200,
        "asset": 1,
        "pid": 42,
        "birth": -60,
        "at": 20,
        "kind": "E"
      }
    ],
    "opts": {}
  },
  {
    "name": "bad-pid",
    "expected": [
      "Invalid",
      0
    ],
    "health": "Observed",
    "assets": [
      {
        "id": 1,
        "kind": "Browser"
      },
      {
        "id": 2,
        "kind": "AiClient"
      }
    ],
    "events": [
      {
        "id": 10,
        "src": 100,
        "boot": 200,
        "asset": 1,
        "pid": 42,
        "birth": -60,
        "at": 10,
        "kind": "A"
      },
      {
        "id": 11,
        "src": 101,
        "boot": 200,
        "asset": 1,
        "pid": 0,
        "birth": -60,
        "at": 20,
        "kind": "E"
      }
    ],
    "opts": {}
  },
  {
    "name": "birth-after",
    "expected": [
      "Invalid",
      0
    ],
    "health": "Observed",
    "assets": [
      {
        "id": 1,
        "kind": "Browser"
      },
      {
        "id": 2,
        "kind": "AiClient"
      }
    ],
    "events": [
      {
        "id": 10,
        "src": 100,
        "boot": 200,
        "asset": 1,
        "pid": 42,
        "birth": -60,
        "at": 10,
        "kind": "A"
      },
      {
        "id": 11,
        "src": 101,
        "boot": 200,
        "asset": 1,
        "pid": 42,
        "birth": 21,
        "at": 20,
        "kind": "E"
      }
    ],
    "opts": {}
  },
  {
    "name": "before",
    "expected": [
      "Invalid",
      0
    ],
    "health": "Observed",
    "assets": [
      {
        "id": 1,
        "kind": "Browser"
      },
      {
        "id": 2,
        "kind": "AiClient"
      }
    ],
    "events": [
      {
        "id": 10,
        "src": 100,
        "boot": 200,
        "asset": 1,
        "pid": 42,
        "birth": -60,
        "at": 10,
        "kind": "A"
      },
      {
        "id": 11,
        "src": 101,
        "boot": 200,
        "asset": 1,
        "pid": 42,
        "birth": -60,
        "at": -1,
        "kind": "E"
      }
    ],
    "opts": {}
  },
  {
    "name": "end",
    "expected": [
      "Invalid",
      0
    ],
    "health": "Observed",
    "assets": [
      {
        "id": 1,
        "kind": "Browser"
      },
      {
        "id": 2,
        "kind": "AiClient"
      }
    ],
    "events": [
      {
        "id": 10,
        "src": 100,
        "boot": 200,
        "asset": 1,
        "pid": 42,
        "birth": -60,
        "at": 10,
        "kind": "A"
      },
      {
        "id": 11,
        "src": 101,
        "boot": 200,
        "asset": 1,
        "pid": 42,
        "birth": -60,
        "at": 120,
        "kind": "E"
      }
    ],
    "opts": {}
  },
  {
    "name": "positive",
    "expected": [
      "ReviewCandidate",
      1
    ],
    "health": "Observed",
    "assets": [
      {
        "id": 1,
        "kind": "Browser"
      },
      {
        "id": 2,
        "kind": "AiClient"
      }
    ],
    "events": [
      {
        "id": 10,
        "src": 100,
        "boot": 200,
        "asset": 1,
        "pid": 42,
        "birth": -60,
        "at": 10,
        "kind": "A"
      },
      {
        "id": 11,
        "src": 101,
        "boot": 200,
        "asset": 1,
        "pid": 42,
        "birth": -60,
        "at": 20,
        "kind": "E"
      }
    ],
    "opts": {}
  },
  {
    "name": "order",
    "expected": [
      "ReviewCandidate",
      1
    ],
    "health": "Observed",
    "assets": [
      {
        "id": 1,
        "kind": "Browser"
      },
      {
        "id": 2,
        "kind": "AiClient"
      }
    ],
    "events": [
      {
        "id": 11,
        "src": 101,
        "boot": 200,
        "asset": 1,
        "pid": 42,
        "birth": -60,
        "at": 20,
        "kind": "E"
      },
      {
        "id": 10,
        "src": 100,
        "boot": 200,
        "asset": 1,
        "pid": 42,
        "birth": -60,
        "at": 10,
        "kind": "A"
      }
    ],
    "opts": {}
  },
  {
    "name": "edge",
    "expected": [
      "ReviewCandidate",
      1
    ],
    "health": "Observed",
    "assets": [
      {
        "id": 1,
        "kind": "Browser"
      },
      {
        "id": 2,
        "kind": "AiClient"
      }
    ],
    "events": [
      {
        "id": 10,
        "src": 100,
        "boot": 200,
        "asset": 1,
        "pid": 42,
        "birth": -60,
        "at": 10,
        "kind": "A"
      },
      {
        "id": 11,
        "src": 101,
        "boot": 200,
        "asset": 1,
        "pid": 42,
        "birth": -60,
        "at": 40,
        "kind": "E"
      }
    ],
    "opts": {}
  },
  {
    "name": "empty",
    "expected": [
      "ObservedNoMatch",
      0
    ],
    "health": "Observed",
    "assets": [
      {
        "id": 1,
        "kind": "Browser"
      },
      {
        "id": 2,
        "kind": "AiClient"
      }
    ],
    "events": [],
    "opts": {}
  },
  {
    "name": "single",
    "expected": [
      "ObservedNoMatch",
      0
    ],
    "health": "Observed",
    "assets": [
      {
        "id": 1,
        "kind": "Browser"
      },
      {
        "id": 2,
        "kind": "AiClient"
      }
    ],
    "events": [
      {
        "id": 10,
        "src": 100,
        "boot": 200,
        "asset": 1,
        "pid": 42,
        "birth": -60,
        "at": 10,
        "kind": "A"
      }
    ],
    "opts": {}
  },
  {
    "name": "null-event",
    "expected": [
      "Invalid",
      0
    ],
    "health": "Observed",
    "assets": [
      {
        "id": 1,
        "kind": "Browser"
      },
      {
        "id": 2,
        "kind": "AiClient"
      }
    ],
    "events": [
      {
        "id": 10,
        "src": 100,
        "boot": 200,
        "asset": 1,
        "pid": 42,
        "birth": -60,
        "at": 10,
        "kind": "A"
      },
      {
        "id": 11,
        "src": 101,
        "boot": 200,
        "asset": 1,
        "pid": 42,
        "birth": -60,
        "at": 20,
        "kind": "E"
      },
      null
    ],
    "opts": {}
  },
  {
    "name": "same-group",
    "expected": [
      "ReviewCandidate",
      1
    ],
    "health": "Observed",
    "assets": [
      {
        "id": 1,
        "kind": "Browser"
      },
      {
        "id": 2,
        "kind": "AiClient"
      }
    ],
    "events": [
      {
        "id": 10,
        "src": 100,
        "boot": 200,
        "asset": 1,
        "pid": 42,
        "birth": -60,
        "at": 10,
        "kind": "A"
      },
      {
        "id": 11,
        "src": 101,
        "boot": 200,
        "asset": 1,
        "pid": 42,
        "birth": -60,
        "at": 20,
        "kind": "E"
      },
      {
        "id": 12,
        "src": 101,
        "boot": 200,
        "asset": 1,
        "pid": 42,
        "birth": -60,
        "at": 20,
        "kind": "E"
      }
    ],
    "opts": {}
  },
  {
    "name": "two-groups",
    "expected": [
      "ReviewCandidate",
      2
    ],
    "health": "Observed",
    "assets": [
      {
        "id": 1,
        "kind": "Browser"
      },
      {
        "id": 2,
        "kind": "AiClient"
      }
    ],
    "events": [
      {
        "id": 10,
        "src": 100,
        "boot": 200,
        "asset": 1,
        "pid": 42,
        "birth": -60,
        "at": 10,
        "kind": "A"
      },
      {
        "id": 11,
        "src": 101,
        "boot": 200,
        "asset": 1,
        "pid": 42,
        "birth": -60,
        "at": 20,
        "kind": "E"
      },
      {
        "id": 13,
        "src": 100,
        "boot": 200,
        "asset": 2,
        "pid": 42,
        "birth": -60,
        "at": 10,
        "kind": "A"
      },
      {
        "id": 14,
        "src": 101,
        "boot": 200,
        "asset": 2,
        "pid": 42,
        "birth": -60,
        "at": 20,
        "kind": "E"
      }
    ],
    "opts": {}
  },
  {
    "name": "health-Degraded",
    "expected": [
      "Degraded",
      0
    ],
    "health": "Degraded",
    "assets": [
      {
        "id": 1,
        "kind": "Browser"
      },
      {
        "id": 2,
        "kind": "AiClient"
      }
    ],
    "events": [
      {
        "id": 10,
        "src": 100,
        "boot": 200,
        "asset": 1,
        "pid": 42,
        "birth": -60,
        "at": 10,
        "kind": "A"
      },
      {
        "id": 11,
        "src": 101,
        "boot": 200,
        "asset": 1,
        "pid": 42,
        "birth": -60,
        "at": 20,
        "kind": "E"
      }
    ],
    "opts": {}
  },
  {
    "name": "health-Unknown",
    "expected": [
      "Unknown",
      0
    ],
    "health": "Unknown",
    "assets": [
      {
        "id": 1,
        "kind": "Browser"
      },
      {
        "id": 2,
        "kind": "AiClient"
      }
    ],
    "events": [
      {
        "id": 10,
        "src": 100,
        "boot": 200,
        "asset": 1,
        "pid": 42,
        "birth": -60,
        "at": 10,
        "kind": "A"
      },
      {
        "id": 11,
        "src": 101,
        "boot": 200,
        "asset": 1,
        "pid": 42,
        "birth": -60,
        "at": 20,
        "kind": "E"
      }
    ],
    "opts": {}
  },
  {
    "name": "health-Blocked",
    "expected": [
      "Blocked",
      0
    ],
    "health": "Blocked",
    "assets": [
      {
        "id": 1,
        "kind": "Browser"
      },
      {
        "id": 2,
        "kind": "AiClient"
      }
    ],
    "events": [
      {
        "id": 10,
        "src": 100,
        "boot": 200,
        "asset": 1,
        "pid": 42,
        "birth": -60,
        "at": 10,
        "kind": "A"
      },
      {
        "id": 11,
        "src": 101,
        "boot": 200,
        "asset": 1,
        "pid": 42,
        "birth": -60,
        "at": 20,
        "kind": "E"
      }
    ],
    "opts": {}
  },
  {
    "name": "health-Stale",
    "expected": [
      "Stale",
      0
    ],
    "health": "Stale",
    "assets": [
      {
        "id": 1,
        "kind": "Browser"
      },
      {
        "id": 2,
        "kind": "AiClient"
      }
    ],
    "events": [
      {
        "id": 10,
        "src": 100,
        "boot": 200,
        "asset": 1,
        "pid": 42,
        "birth": -60,
        "at": 10,
        "kind": "A"
      },
      {
        "id": 11,
        "src": 101,
        "boot": 200,
        "asset": 1,
        "pid": 42,
        "birth": -60,
        "at": 20,
        "kind": "E"
      }
    ],
    "opts": {}
  },
  {
    "name": "health-Invalid",
    "expected": [
      "Invalid",
      0
    ],
    "health": "Invalid",
    "assets": [
      {
        "id": 1,
        "kind": "Browser"
      },
      {
        "id": 2,
        "kind": "AiClient"
      }
    ],
    "events": [
      {
        "id": 10,
        "src": 100,
        "boot": 200,
        "asset": 1,
        "pid": 42,
        "birth": -60,
        "at": 10,
        "kind": "A"
      },
      {
        "id": 11,
        "src": 101,
        "boot": 200,
        "asset": 1,
        "pid": 42,
        "birth": -60,
        "at": 20,
        "kind": "E"
      }
    ],
    "opts": {}
  },
  {
    "name": "no-assets",
    "expected": [
      "Unknown",
      0
    ],
    "health": "Observed",
    "assets": null,
    "events": [
      {
        "id": 10,
        "src": 100,
        "boot": 200,
        "asset": 1,
        "pid": 42,
        "birth": -60,
        "at": 10,
        "kind": "A"
      },
      {
        "id": 11,
        "src": 101,
        "boot": 200,
        "asset": 1,
        "pid": 42,
        "birth": -60,
        "at": 20,
        "kind": "E"
      }
    ],
    "opts": {}
  },
  {
    "name": "no-events",
    "expected": [
      "Unknown",
      0
    ],
    "health": "Observed",
    "assets": [
      {
        "id": 1,
        "kind": "Browser"
      },
      {
        "id": 2,
        "kind": "AiClient"
      }
    ],
    "events": null,
    "opts": {}
  },
  {
    "name": "duplicate-asset",
    "expected": [
      "Invalid",
      0
    ],
    "health": "Observed",
    "assets": [
      {
        "id": 1,
        "kind": "Browser"
      },
      {
        "id": 1,
        "kind": "Browser"
      }
    ],
    "events": [
      {
        "id": 10,
        "src": 100,
        "boot": 200,
        "asset": 1,
        "pid": 42,
        "birth": -60,
        "at": 10,
        "kind": "A"
      },
      {
        "id": 11,
        "src": 101,
        "boot": 200,
        "asset": 1,
        "pid": 42,
        "birth": -60,
        "at": 20,
        "kind": "E"
      }
    ],
    "opts": {}
  },
  {
    "name": "null-asset",
    "expected": [
      "Invalid",
      0
    ],
    "health": "Observed",
    "assets": [
      null
    ],
    "events": [
      {
        "id": 10,
        "src": 100,
        "boot": 200,
        "asset": 1,
        "pid": 42,
        "birth": -60,
        "at": 10,
        "kind": "A"
      },
      {
        "id": 11,
        "src": 101,
        "boot": 200,
        "asset": 1,
        "pid": 42,
        "birth": -60,
        "at": 20,
        "kind": "E"
      }
    ],
    "opts": {}
  },
  {
    "name": "unknown-asset-kind",
    "expected": [
      "Invalid",
      0
    ],
    "health": "Observed",
    "assets": [
      {
        "id": 1,
        "kind": "Unknown"
      }
    ],
    "events": [
      {
        "id": 10,
        "src": 100,
        "boot": 200,
        "asset": 1,
        "pid": 42,
        "birth": -60,
        "at": 10,
        "kind": "A"
      },
      {
        "id": 11,
        "src": 101,
        "boot": 200,
        "asset": 1,
        "pid": 42,
        "birth": -60,
        "at": 20,
        "kind": "E"
      }
    ],
    "opts": {}
  },
  {
    "name": "cancel",
    "expected": [
      "Cancelled",
      0
    ],
    "health": "Observed",
    "assets": [
      {
        "id": 1,
        "kind": "Browser"
      },
      {
        "id": 2,
        "kind": "AiClient"
      }
    ],
    "events": [
      {
        "id": 10,
        "src": 100,
        "boot": 200,
        "asset": 1,
        "pid": 42,
        "birth": -60,
        "at": 10,
        "kind": "A"
      },
      {
        "id": 11,
        "src": 101,
        "boot": 200,
        "asset": 1,
        "pid": 42,
        "birth": -60,
        "at": 20,
        "kind": "E"
      }
    ],
    "opts": {
      "cancel": true
    }
  },
  {
    "name": "signal-budget",
    "expected": [
      "Invalid",
      0
    ],
    "health": "Observed",
    "assets": [
      {
        "id": 1,
        "kind": "Browser"
      },
      {
        "id": 2,
        "kind": "AiClient"
      }
    ],
    "events": [
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null
    ],
    "opts": {}
  },
  {
    "name": "asset-budget",
    "expected": [
      "Invalid",
      0
    ],
    "health": "Observed",
    "assets": [
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null
    ],
    "events": [
      {
        "id": 10,
        "src": 100,
        "boot": 200,
        "asset": 1,
        "pid": 42,
        "birth": -60,
        "at": 10,
        "kind": "A"
      },
      {
        "id": 11,
        "src": 101,
        "boot": 200,
        "asset": 1,
        "pid": 42,
        "birth": -60,
        "at": 20,
        "kind": "E"
      }
    ],
    "opts": {}
  },
  {
    "name": "window-budget",
    "expected": [
      "Invalid",
      0
    ],
    "health": "Observed",
    "assets": [
      {
        "id": 1,
        "kind": "Browser"
      },
      {
        "id": 2,
        "kind": "AiClient"
      }
    ],
    "events": [
      {
        "id": 10,
        "src": 100,
        "boot": 200,
        "asset": 1,
        "pid": 42,
        "birth": -60,
        "at": 10,
        "kind": "A"
      },
      {
        "id": 11,
        "src": 101,
        "boot": 200,
        "asset": 1,
        "pid": 42,
        "birth": -60,
        "at": 20,
        "kind": "E"
      }
    ],
    "opts": {
      "duration": 301
    }
  },
  {
    "name": "processed-budget",
    "expected": [
      "Invalid",
      0
    ],
    "health": "Observed",
    "assets": [
      {
        "id": 1,
        "kind": "Browser"
      },
      {
        "id": 2,
        "kind": "AiClient"
      }
    ],
    "events": [
      {
        "id": 10,
        "src": 100,
        "boot": 200,
        "asset": 1,
        "pid": 42,
        "birth": -60,
        "at": 10,
        "kind": "A"
      },
      {
        "id": 11,
        "src": 101,
        "boot": 200,
        "asset": 1,
        "pid": 42,
        "birth": -60,
        "at": 20,
        "kind": "E"
      }
    ],
    "opts": {
      "processed": 1
    }
  }
];
let failures=0;
for(const c of cases){const actual=model(c.health,c.assets,c.events,c.opts);const ok=JSON.stringify(actual)===JSON.stringify(c.expected);console.log(c.name,ok?"PASS":"FAIL",actual);if(!ok)failures++;}
console.log("PASS="+(cases.length-failures)+" FAIL="+failures);
if(failures)process.exitCode=1;
