// Independent synthetic state model; input health is pre-classified.
function model(input,prior){
 const at=Math.max(input.now,prior?.at??input.now);
 const empty=(state,reason)=>({state,reason,notices:[],full:false,memory:{at,entries:[]}});
 if(input.cancel)return empty("Cancelled","ObservationUnavailable");
 if(prior&&input.now<prior.at)return empty("Invalid","ClockReversal");
 if(input.rule!=="pinned")return empty("Blocked","RuleMismatch");
 if(!["ReviewCandidate","ObservedNoMatch"].includes(input.state))return empty(input.state,"ObservationUnavailable");
 if(input.expiry-input.end>120)return empty("Invalid","InvalidLifetime");
 const entries=(prior?.entries??[]).filter(x=>x.expiry>input.now).map(x=>({...x}));
 const notices=[];let full=false;
 for(const key of input.keys){const e=entries.find(x=>x.key===key);if(e){e.expiry=Math.min(e.expiry,input.expiry);notices.push("Repeat");}else{notices.push("New");if(entries.length>=256)full=true;else entries.push({key,expiry:input.expiry});}}
 return {state:input.state,reason:"Evaluated",notices,full,memory:{at,entries}};
}
const compact = r=>({state:r.state,reason:r.reason,notices:r.notices,full:r.full,count:r.memory.entries.length});
const cases = [
  {
    "name": "new",
    "input": {
      "now": 61,
      "end": 60,
      "expiry": 120,
      "state": "ReviewCandidate",
      "rule": "pinned",
      "keys": [
        "A"
      ]
    },
    "prior": null,
    "expected": {
      "state": "ReviewCandidate",
      "reason": "Evaluated",
      "notices": [
        "New"
      ],
      "full": false,
      "count": 1
    }
  },
  {
    "name": "repeat",
    "input": {
      "now": 61,
      "end": 60,
      "expiry": 120,
      "state": "ReviewCandidate",
      "rule": "pinned",
      "keys": [
        "A"
      ]
    },
    "prior": {
      "at": 61,
      "entries": [
        {
          "key": "A",
          "expiry": 120
        }
      ]
    },
    "expected": {
      "state": "ReviewCandidate",
      "reason": "Evaluated",
      "notices": [
        "Repeat"
      ],
      "full": false,
      "count": 1
    }
  },
  {
    "name": "changed-event",
    "input": {
      "now": 61,
      "end": 60,
      "expiry": 120,
      "state": "ReviewCandidate",
      "rule": "pinned",
      "keys": [
        "event"
      ]
    },
    "prior": {
      "at": 61,
      "entries": [
        {
          "key": "A",
          "expiry": 120
        }
      ]
    },
    "expected": {
      "state": "ReviewCandidate",
      "reason": "Evaluated",
      "notices": [
        "New"
      ],
      "full": false,
      "count": 2
    }
  },
  {
    "name": "changed-source",
    "input": {
      "now": 61,
      "end": 60,
      "expiry": 120,
      "state": "ReviewCandidate",
      "rule": "pinned",
      "keys": [
        "source"
      ]
    },
    "prior": {
      "at": 61,
      "entries": [
        {
          "key": "A",
          "expiry": 120
        }
      ]
    },
    "expected": {
      "state": "ReviewCandidate",
      "reason": "Evaluated",
      "notices": [
        "New"
      ],
      "full": false,
      "count": 2
    }
  },
  {
    "name": "changed-time",
    "input": {
      "now": 61,
      "end": 60,
      "expiry": 120,
      "state": "ReviewCandidate",
      "rule": "pinned",
      "keys": [
        "time"
      ]
    },
    "prior": {
      "at": 61,
      "entries": [
        {
          "key": "A",
          "expiry": 120
        }
      ]
    },
    "expected": {
      "state": "ReviewCandidate",
      "reason": "Evaluated",
      "notices": [
        "New"
      ],
      "full": false,
      "count": 2
    }
  },
  {
    "name": "changed-identity",
    "input": {
      "now": 61,
      "end": 60,
      "expiry": 120,
      "state": "ReviewCandidate",
      "rule": "pinned",
      "keys": [
        "identity"
      ]
    },
    "prior": {
      "at": 61,
      "entries": [
        {
          "key": "A",
          "expiry": 120
        }
      ]
    },
    "expected": {
      "state": "ReviewCandidate",
      "reason": "Evaluated",
      "notices": [
        "New"
      ],
      "full": false,
      "count": 2
    }
  },
  {
    "name": "rule-mismatch",
    "input": {
      "now": 61,
      "end": 60,
      "expiry": 120,
      "state": "ReviewCandidate",
      "rule": "wrong",
      "keys": [
        "A"
      ]
    },
    "prior": {
      "at": 61,
      "entries": [
        {
          "key": "A",
          "expiry": 120
        }
      ]
    },
    "expected": {
      "state": "Blocked",
      "reason": "RuleMismatch",
      "notices": [],
      "full": false,
      "count": 0
    }
  },
  {
    "name": "clock-reverse",
    "input": {
      "now": 60,
      "end": 60,
      "expiry": 120,
      "state": "ReviewCandidate",
      "rule": "pinned",
      "keys": [
        "A"
      ]
    },
    "prior": {
      "at": 61,
      "entries": [
        {
          "key": "A",
          "expiry": 120
        }
      ]
    },
    "expected": {
      "state": "Invalid",
      "reason": "ClockReversal",
      "notices": [],
      "full": false,
      "count": 0
    }
  },
  {
    "name": "health-Degraded",
    "input": {
      "now": 61,
      "end": 60,
      "expiry": 120,
      "state": "Degraded",
      "rule": "pinned",
      "keys": [
        "A"
      ]
    },
    "prior": {
      "at": 61,
      "entries": [
        {
          "key": "A",
          "expiry": 120
        }
      ]
    },
    "expected": {
      "state": "Degraded",
      "reason": "ObservationUnavailable",
      "notices": [],
      "full": false,
      "count": 0
    }
  },
  {
    "name": "health-Unknown",
    "input": {
      "now": 61,
      "end": 60,
      "expiry": 120,
      "state": "Unknown",
      "rule": "pinned",
      "keys": [
        "A"
      ]
    },
    "prior": {
      "at": 61,
      "entries": [
        {
          "key": "A",
          "expiry": 120
        }
      ]
    },
    "expected": {
      "state": "Unknown",
      "reason": "ObservationUnavailable",
      "notices": [],
      "full": false,
      "count": 0
    }
  },
  {
    "name": "health-Blocked",
    "input": {
      "now": 61,
      "end": 60,
      "expiry": 120,
      "state": "Blocked",
      "rule": "pinned",
      "keys": [
        "A"
      ]
    },
    "prior": {
      "at": 61,
      "entries": [
        {
          "key": "A",
          "expiry": 120
        }
      ]
    },
    "expected": {
      "state": "Blocked",
      "reason": "ObservationUnavailable",
      "notices": [],
      "full": false,
      "count": 0
    }
  },
  {
    "name": "health-Stale",
    "input": {
      "now": 61,
      "end": 60,
      "expiry": 120,
      "state": "Stale",
      "rule": "pinned",
      "keys": [
        "A"
      ]
    },
    "prior": {
      "at": 61,
      "entries": [
        {
          "key": "A",
          "expiry": 120
        }
      ]
    },
    "expected": {
      "state": "Stale",
      "reason": "ObservationUnavailable",
      "notices": [],
      "full": false,
      "count": 0
    }
  },
  {
    "name": "health-Invalid",
    "input": {
      "now": 61,
      "end": 60,
      "expiry": 120,
      "state": "Invalid",
      "rule": "pinned",
      "keys": [
        "A"
      ]
    },
    "prior": {
      "at": 61,
      "entries": [
        {
          "key": "A",
          "expiry": 120
        }
      ]
    },
    "expected": {
      "state": "Invalid",
      "reason": "ObservationUnavailable",
      "notices": [],
      "full": false,
      "count": 0
    }
  },
  {
    "name": "cancel",
    "input": {
      "now": 61,
      "end": 60,
      "expiry": 120,
      "state": "ReviewCandidate",
      "rule": "pinned",
      "keys": [
        "A"
      ],
      "cancel": true
    },
    "prior": {
      "at": 61,
      "entries": [
        {
          "key": "A",
          "expiry": 120
        }
      ]
    },
    "expected": {
      "state": "Cancelled",
      "reason": "ObservationUnavailable",
      "notices": [],
      "full": false,
      "count": 0
    }
  },
  {
    "name": "no-match",
    "input": {
      "now": 61,
      "end": 60,
      "expiry": 120,
      "state": "ObservedNoMatch",
      "rule": "pinned",
      "keys": []
    },
    "prior": {
      "at": 61,
      "entries": [
        {
          "key": "A",
          "expiry": 120
        }
      ]
    },
    "expected": {
      "state": "ObservedNoMatch",
      "reason": "Evaluated",
      "notices": [],
      "full": false,
      "count": 1
    }
  },
  {
    "name": "long-lease",
    "input": {
      "now": 61,
      "end": 60,
      "expiry": 181,
      "state": "ReviewCandidate",
      "rule": "pinned",
      "keys": [
        "A"
      ]
    },
    "prior": {
      "at": 61,
      "entries": [
        {
          "key": "A",
          "expiry": 120
        }
      ]
    },
    "expected": {
      "state": "Invalid",
      "reason": "InvalidLifetime",
      "notices": [],
      "full": false,
      "count": 0
    }
  },
  {
    "name": "exact-lease",
    "input": {
      "now": 61,
      "end": 60,
      "expiry": 180,
      "state": "ReviewCandidate",
      "rule": "pinned",
      "keys": [
        "A"
      ]
    },
    "prior": null,
    "expected": {
      "state": "ReviewCandidate",
      "reason": "Evaluated",
      "notices": [
        "New"
      ],
      "full": false,
      "count": 1
    }
  },
  {
    "name": "old-expiry",
    "input": {
      "now": 120,
      "end": 60,
      "expiry": 150,
      "state": "ReviewCandidate",
      "rule": "pinned",
      "keys": [
        "A"
      ]
    },
    "prior": {
      "at": 61,
      "entries": [
        {
          "key": "A",
          "expiry": 120
        }
      ]
    },
    "expected": {
      "state": "ReviewCandidate",
      "reason": "Evaluated",
      "notices": [
        "New"
      ],
      "full": false,
      "count": 1
    }
  },
  {
    "name": "no-sliding",
    "input": {
      "now": 120,
      "end": 60,
      "expiry": 150,
      "state": "ReviewCandidate",
      "rule": "pinned",
      "keys": [
        "A"
      ]
    },
    "prior": {
      "at": 61,
      "entries": [
        {
          "key": "A",
          "expiry": 120
        }
      ]
    },
    "expected": {
      "state": "ReviewCandidate",
      "reason": "Evaluated",
      "notices": [
        "New"
      ],
      "full": false,
      "count": 1
    }
  },
  {
    "name": "shortened",
    "input": {
      "now": 62,
      "end": 60,
      "expiry": 120,
      "state": "ReviewCandidate",
      "rule": "pinned",
      "keys": [
        "A"
      ]
    },
    "prior": {
      "at": 61,
      "entries": [
        {
          "key": "A",
          "expiry": 62
        }
      ]
    },
    "expected": {
      "state": "ReviewCandidate",
      "reason": "Evaluated",
      "notices": [
        "New"
      ],
      "full": false,
      "count": 1
    }
  },
  {
    "name": "capacity-overflow",
    "input": {
      "now": 61,
      "end": 60,
      "expiry": 120,
      "state": "ReviewCandidate",
      "rule": "pinned",
      "keys": [
        "A"
      ]
    },
    "prior": {
      "at": 61,
      "entries": [
        {
          "key": "K0",
          "expiry": 120
        },
        {
          "key": "K1",
          "expiry": 120
        },
        {
          "key": "K2",
          "expiry": 120
        },
        {
          "key": "K3",
          "expiry": 120
        },
        {
          "key": "K4",
          "expiry": 120
        },
        {
          "key": "K5",
          "expiry": 120
        },
        {
          "key": "K6",
          "expiry": 120
        },
        {
          "key": "K7",
          "expiry": 120
        },
        {
          "key": "K8",
          "expiry": 120
        },
        {
          "key": "K9",
          "expiry": 120
        },
        {
          "key": "K10",
          "expiry": 120
        },
        {
          "key": "K11",
          "expiry": 120
        },
        {
          "key": "K12",
          "expiry": 120
        },
        {
          "key": "K13",
          "expiry": 120
        },
        {
          "key": "K14",
          "expiry": 120
        },
        {
          "key": "K15",
          "expiry": 120
        },
        {
          "key": "K16",
          "expiry": 120
        },
        {
          "key": "K17",
          "expiry": 120
        },
        {
          "key": "K18",
          "expiry": 120
        },
        {
          "key": "K19",
          "expiry": 120
        },
        {
          "key": "K20",
          "expiry": 120
        },
        {
          "key": "K21",
          "expiry": 120
        },
        {
          "key": "K22",
          "expiry": 120
        },
        {
          "key": "K23",
          "expiry": 120
        },
        {
          "key": "K24",
          "expiry": 120
        },
        {
          "key": "K25",
          "expiry": 120
        },
        {
          "key": "K26",
          "expiry": 120
        },
        {
          "key": "K27",
          "expiry": 120
        },
        {
          "key": "K28",
          "expiry": 120
        },
        {
          "key": "K29",
          "expiry": 120
        },
        {
          "key": "K30",
          "expiry": 120
        },
        {
          "key": "K31",
          "expiry": 120
        },
        {
          "key": "K32",
          "expiry": 120
        },
        {
          "key": "K33",
          "expiry": 120
        },
        {
          "key": "K34",
          "expiry": 120
        },
        {
          "key": "K35",
          "expiry": 120
        },
        {
          "key": "K36",
          "expiry": 120
        },
        {
          "key": "K37",
          "expiry": 120
        },
        {
          "key": "K38",
          "expiry": 120
        },
        {
          "key": "K39",
          "expiry": 120
        },
        {
          "key": "K40",
          "expiry": 120
        },
        {
          "key": "K41",
          "expiry": 120
        },
        {
          "key": "K42",
          "expiry": 120
        },
        {
          "key": "K43",
          "expiry": 120
        },
        {
          "key": "K44",
          "expiry": 120
        },
        {
          "key": "K45",
          "expiry": 120
        },
        {
          "key": "K46",
          "expiry": 120
        },
        {
          "key": "K47",
          "expiry": 120
        },
        {
          "key": "K48",
          "expiry": 120
        },
        {
          "key": "K49",
          "expiry": 120
        },
        {
          "key": "K50",
          "expiry": 120
        },
        {
          "key": "K51",
          "expiry": 120
        },
        {
          "key": "K52",
          "expiry": 120
        },
        {
          "key": "K53",
          "expiry": 120
        },
        {
          "key": "K54",
          "expiry": 120
        },
        {
          "key": "K55",
          "expiry": 120
        },
        {
          "key": "K56",
          "expiry": 120
        },
        {
          "key": "K57",
          "expiry": 120
        },
        {
          "key": "K58",
          "expiry": 120
        },
        {
          "key": "K59",
          "expiry": 120
        },
        {
          "key": "K60",
          "expiry": 120
        },
        {
          "key": "K61",
          "expiry": 120
        },
        {
          "key": "K62",
          "expiry": 120
        },
        {
          "key": "K63",
          "expiry": 120
        },
        {
          "key": "K64",
          "expiry": 120
        },
        {
          "key": "K65",
          "expiry": 120
        },
        {
          "key": "K66",
          "expiry": 120
        },
        {
          "key": "K67",
          "expiry": 120
        },
        {
          "key": "K68",
          "expiry": 120
        },
        {
          "key": "K69",
          "expiry": 120
        },
        {
          "key": "K70",
          "expiry": 120
        },
        {
          "key": "K71",
          "expiry": 120
        },
        {
          "key": "K72",
          "expiry": 120
        },
        {
          "key": "K73",
          "expiry": 120
        },
        {
          "key": "K74",
          "expiry": 120
        },
        {
          "key": "K75",
          "expiry": 120
        },
        {
          "key": "K76",
          "expiry": 120
        },
        {
          "key": "K77",
          "expiry": 120
        },
        {
          "key": "K78",
          "expiry": 120
        },
        {
          "key": "K79",
          "expiry": 120
        },
        {
          "key": "K80",
          "expiry": 120
        },
        {
          "key": "K81",
          "expiry": 120
        },
        {
          "key": "K82",
          "expiry": 120
        },
        {
          "key": "K83",
          "expiry": 120
        },
        {
          "key": "K84",
          "expiry": 120
        },
        {
          "key": "K85",
          "expiry": 120
        },
        {
          "key": "K86",
          "expiry": 120
        },
        {
          "key": "K87",
          "expiry": 120
        },
        {
          "key": "K88",
          "expiry": 120
        },
        {
          "key": "K89",
          "expiry": 120
        },
        {
          "key": "K90",
          "expiry": 120
        },
        {
          "key": "K91",
          "expiry": 120
        },
        {
          "key": "K92",
          "expiry": 120
        },
        {
          "key": "K93",
          "expiry": 120
        },
        {
          "key": "K94",
          "expiry": 120
        },
        {
          "key": "K95",
          "expiry": 120
        },
        {
          "key": "K96",
          "expiry": 120
        },
        {
          "key": "K97",
          "expiry": 120
        },
        {
          "key": "K98",
          "expiry": 120
        },
        {
          "key": "K99",
          "expiry": 120
        },
        {
          "key": "K100",
          "expiry": 120
        },
        {
          "key": "K101",
          "expiry": 120
        },
        {
          "key": "K102",
          "expiry": 120
        },
        {
          "key": "K103",
          "expiry": 120
        },
        {
          "key": "K104",
          "expiry": 120
        },
        {
          "key": "K105",
          "expiry": 120
        },
        {
          "key": "K106",
          "expiry": 120
        },
        {
          "key": "K107",
          "expiry": 120
        },
        {
          "key": "K108",
          "expiry": 120
        },
        {
          "key": "K109",
          "expiry": 120
        },
        {
          "key": "K110",
          "expiry": 120
        },
        {
          "key": "K111",
          "expiry": 120
        },
        {
          "key": "K112",
          "expiry": 120
        },
        {
          "key": "K113",
          "expiry": 120
        },
        {
          "key": "K114",
          "expiry": 120
        },
        {
          "key": "K115",
          "expiry": 120
        },
        {
          "key": "K116",
          "expiry": 120
        },
        {
          "key": "K117",
          "expiry": 120
        },
        {
          "key": "K118",
          "expiry": 120
        },
        {
          "key": "K119",
          "expiry": 120
        },
        {
          "key": "K120",
          "expiry": 120
        },
        {
          "key": "K121",
          "expiry": 120
        },
        {
          "key": "K122",
          "expiry": 120
        },
        {
          "key": "K123",
          "expiry": 120
        },
        {
          "key": "K124",
          "expiry": 120
        },
        {
          "key": "K125",
          "expiry": 120
        },
        {
          "key": "K126",
          "expiry": 120
        },
        {
          "key": "K127",
          "expiry": 120
        },
        {
          "key": "K128",
          "expiry": 120
        },
        {
          "key": "K129",
          "expiry": 120
        },
        {
          "key": "K130",
          "expiry": 120
        },
        {
          "key": "K131",
          "expiry": 120
        },
        {
          "key": "K132",
          "expiry": 120
        },
        {
          "key": "K133",
          "expiry": 120
        },
        {
          "key": "K134",
          "expiry": 120
        },
        {
          "key": "K135",
          "expiry": 120
        },
        {
          "key": "K136",
          "expiry": 120
        },
        {
          "key": "K137",
          "expiry": 120
        },
        {
          "key": "K138",
          "expiry": 120
        },
        {
          "key": "K139",
          "expiry": 120
        },
        {
          "key": "K140",
          "expiry": 120
        },
        {
          "key": "K141",
          "expiry": 120
        },
        {
          "key": "K142",
          "expiry": 120
        },
        {
          "key": "K143",
          "expiry": 120
        },
        {
          "key": "K144",
          "expiry": 120
        },
        {
          "key": "K145",
          "expiry": 120
        },
        {
          "key": "K146",
          "expiry": 120
        },
        {
          "key": "K147",
          "expiry": 120
        },
        {
          "key": "K148",
          "expiry": 120
        },
        {
          "key": "K149",
          "expiry": 120
        },
        {
          "key": "K150",
          "expiry": 120
        },
        {
          "key": "K151",
          "expiry": 120
        },
        {
          "key": "K152",
          "expiry": 120
        },
        {
          "key": "K153",
          "expiry": 120
        },
        {
          "key": "K154",
          "expiry": 120
        },
        {
          "key": "K155",
          "expiry": 120
        },
        {
          "key": "K156",
          "expiry": 120
        },
        {
          "key": "K157",
          "expiry": 120
        },
        {
          "key": "K158",
          "expiry": 120
        },
        {
          "key": "K159",
          "expiry": 120
        },
        {
          "key": "K160",
          "expiry": 120
        },
        {
          "key": "K161",
          "expiry": 120
        },
        {
          "key": "K162",
          "expiry": 120
        },
        {
          "key": "K163",
          "expiry": 120
        },
        {
          "key": "K164",
          "expiry": 120
        },
        {
          "key": "K165",
          "expiry": 120
        },
        {
          "key": "K166",
          "expiry": 120
        },
        {
          "key": "K167",
          "expiry": 120
        },
        {
          "key": "K168",
          "expiry": 120
        },
        {
          "key": "K169",
          "expiry": 120
        },
        {
          "key": "K170",
          "expiry": 120
        },
        {
          "key": "K171",
          "expiry": 120
        },
        {
          "key": "K172",
          "expiry": 120
        },
        {
          "key": "K173",
          "expiry": 120
        },
        {
          "key": "K174",
          "expiry": 120
        },
        {
          "key": "K175",
          "expiry": 120
        },
        {
          "key": "K176",
          "expiry": 120
        },
        {
          "key": "K177",
          "expiry": 120
        },
        {
          "key": "K178",
          "expiry": 120
        },
        {
          "key": "K179",
          "expiry": 120
        },
        {
          "key": "K180",
          "expiry": 120
        },
        {
          "key": "K181",
          "expiry": 120
        },
        {
          "key": "K182",
          "expiry": 120
        },
        {
          "key": "K183",
          "expiry": 120
        },
        {
          "key": "K184",
          "expiry": 120
        },
        {
          "key": "K185",
          "expiry": 120
        },
        {
          "key": "K186",
          "expiry": 120
        },
        {
          "key": "K187",
          "expiry": 120
        },
        {
          "key": "K188",
          "expiry": 120
        },
        {
          "key": "K189",
          "expiry": 120
        },
        {
          "key": "K190",
          "expiry": 120
        },
        {
          "key": "K191",
          "expiry": 120
        },
        {
          "key": "K192",
          "expiry": 120
        },
        {
          "key": "K193",
          "expiry": 120
        },
        {
          "key": "K194",
          "expiry": 120
        },
        {
          "key": "K195",
          "expiry": 120
        },
        {
          "key": "K196",
          "expiry": 120
        },
        {
          "key": "K197",
          "expiry": 120
        },
        {
          "key": "K198",
          "expiry": 120
        },
        {
          "key": "K199",
          "expiry": 120
        },
        {
          "key": "K200",
          "expiry": 120
        },
        {
          "key": "K201",
          "expiry": 120
        },
        {
          "key": "K202",
          "expiry": 120
        },
        {
          "key": "K203",
          "expiry": 120
        },
        {
          "key": "K204",
          "expiry": 120
        },
        {
          "key": "K205",
          "expiry": 120
        },
        {
          "key": "K206",
          "expiry": 120
        },
        {
          "key": "K207",
          "expiry": 120
        },
        {
          "key": "K208",
          "expiry": 120
        },
        {
          "key": "K209",
          "expiry": 120
        },
        {
          "key": "K210",
          "expiry": 120
        },
        {
          "key": "K211",
          "expiry": 120
        },
        {
          "key": "K212",
          "expiry": 120
        },
        {
          "key": "K213",
          "expiry": 120
        },
        {
          "key": "K214",
          "expiry": 120
        },
        {
          "key": "K215",
          "expiry": 120
        },
        {
          "key": "K216",
          "expiry": 120
        },
        {
          "key": "K217",
          "expiry": 120
        },
        {
          "key": "K218",
          "expiry": 120
        },
        {
          "key": "K219",
          "expiry": 120
        },
        {
          "key": "K220",
          "expiry": 120
        },
        {
          "key": "K221",
          "expiry": 120
        },
        {
          "key": "K222",
          "expiry": 120
        },
        {
          "key": "K223",
          "expiry": 120
        },
        {
          "key": "K224",
          "expiry": 120
        },
        {
          "key": "K225",
          "expiry": 120
        },
        {
          "key": "K226",
          "expiry": 120
        },
        {
          "key": "K227",
          "expiry": 120
        },
        {
          "key": "K228",
          "expiry": 120
        },
        {
          "key": "K229",
          "expiry": 120
        },
        {
          "key": "K230",
          "expiry": 120
        },
        {
          "key": "K231",
          "expiry": 120
        },
        {
          "key": "K232",
          "expiry": 120
        },
        {
          "key": "K233",
          "expiry": 120
        },
        {
          "key": "K234",
          "expiry": 120
        },
        {
          "key": "K235",
          "expiry": 120
        },
        {
          "key": "K236",
          "expiry": 120
        },
        {
          "key": "K237",
          "expiry": 120
        },
        {
          "key": "K238",
          "expiry": 120
        },
        {
          "key": "K239",
          "expiry": 120
        },
        {
          "key": "K240",
          "expiry": 120
        },
        {
          "key": "K241",
          "expiry": 120
        },
        {
          "key": "K242",
          "expiry": 120
        },
        {
          "key": "K243",
          "expiry": 120
        },
        {
          "key": "K244",
          "expiry": 120
        },
        {
          "key": "K245",
          "expiry": 120
        },
        {
          "key": "K246",
          "expiry": 120
        },
        {
          "key": "K247",
          "expiry": 120
        },
        {
          "key": "K248",
          "expiry": 120
        },
        {
          "key": "K249",
          "expiry": 120
        },
        {
          "key": "K250",
          "expiry": 120
        },
        {
          "key": "K251",
          "expiry": 120
        },
        {
          "key": "K252",
          "expiry": 120
        },
        {
          "key": "K253",
          "expiry": 120
        },
        {
          "key": "K254",
          "expiry": 120
        },
        {
          "key": "K255",
          "expiry": 120
        }
      ]
    },
    "expected": {
      "state": "ReviewCandidate",
      "reason": "Evaluated",
      "notices": [
        "New"
      ],
      "full": true,
      "count": 256
    }
  },
  {
    "name": "capacity-retained",
    "input": {
      "now": 61,
      "end": 60,
      "expiry": 120,
      "state": "ReviewCandidate",
      "rule": "pinned",
      "keys": [
        "K0"
      ]
    },
    "prior": {
      "at": 61,
      "entries": [
        {
          "key": "K0",
          "expiry": 120
        },
        {
          "key": "K1",
          "expiry": 120
        },
        {
          "key": "K2",
          "expiry": 120
        },
        {
          "key": "K3",
          "expiry": 120
        },
        {
          "key": "K4",
          "expiry": 120
        },
        {
          "key": "K5",
          "expiry": 120
        },
        {
          "key": "K6",
          "expiry": 120
        },
        {
          "key": "K7",
          "expiry": 120
        },
        {
          "key": "K8",
          "expiry": 120
        },
        {
          "key": "K9",
          "expiry": 120
        },
        {
          "key": "K10",
          "expiry": 120
        },
        {
          "key": "K11",
          "expiry": 120
        },
        {
          "key": "K12",
          "expiry": 120
        },
        {
          "key": "K13",
          "expiry": 120
        },
        {
          "key": "K14",
          "expiry": 120
        },
        {
          "key": "K15",
          "expiry": 120
        },
        {
          "key": "K16",
          "expiry": 120
        },
        {
          "key": "K17",
          "expiry": 120
        },
        {
          "key": "K18",
          "expiry": 120
        },
        {
          "key": "K19",
          "expiry": 120
        },
        {
          "key": "K20",
          "expiry": 120
        },
        {
          "key": "K21",
          "expiry": 120
        },
        {
          "key": "K22",
          "expiry": 120
        },
        {
          "key": "K23",
          "expiry": 120
        },
        {
          "key": "K24",
          "expiry": 120
        },
        {
          "key": "K25",
          "expiry": 120
        },
        {
          "key": "K26",
          "expiry": 120
        },
        {
          "key": "K27",
          "expiry": 120
        },
        {
          "key": "K28",
          "expiry": 120
        },
        {
          "key": "K29",
          "expiry": 120
        },
        {
          "key": "K30",
          "expiry": 120
        },
        {
          "key": "K31",
          "expiry": 120
        },
        {
          "key": "K32",
          "expiry": 120
        },
        {
          "key": "K33",
          "expiry": 120
        },
        {
          "key": "K34",
          "expiry": 120
        },
        {
          "key": "K35",
          "expiry": 120
        },
        {
          "key": "K36",
          "expiry": 120
        },
        {
          "key": "K37",
          "expiry": 120
        },
        {
          "key": "K38",
          "expiry": 120
        },
        {
          "key": "K39",
          "expiry": 120
        },
        {
          "key": "K40",
          "expiry": 120
        },
        {
          "key": "K41",
          "expiry": 120
        },
        {
          "key": "K42",
          "expiry": 120
        },
        {
          "key": "K43",
          "expiry": 120
        },
        {
          "key": "K44",
          "expiry": 120
        },
        {
          "key": "K45",
          "expiry": 120
        },
        {
          "key": "K46",
          "expiry": 120
        },
        {
          "key": "K47",
          "expiry": 120
        },
        {
          "key": "K48",
          "expiry": 120
        },
        {
          "key": "K49",
          "expiry": 120
        },
        {
          "key": "K50",
          "expiry": 120
        },
        {
          "key": "K51",
          "expiry": 120
        },
        {
          "key": "K52",
          "expiry": 120
        },
        {
          "key": "K53",
          "expiry": 120
        },
        {
          "key": "K54",
          "expiry": 120
        },
        {
          "key": "K55",
          "expiry": 120
        },
        {
          "key": "K56",
          "expiry": 120
        },
        {
          "key": "K57",
          "expiry": 120
        },
        {
          "key": "K58",
          "expiry": 120
        },
        {
          "key": "K59",
          "expiry": 120
        },
        {
          "key": "K60",
          "expiry": 120
        },
        {
          "key": "K61",
          "expiry": 120
        },
        {
          "key": "K62",
          "expiry": 120
        },
        {
          "key": "K63",
          "expiry": 120
        },
        {
          "key": "K64",
          "expiry": 120
        },
        {
          "key": "K65",
          "expiry": 120
        },
        {
          "key": "K66",
          "expiry": 120
        },
        {
          "key": "K67",
          "expiry": 120
        },
        {
          "key": "K68",
          "expiry": 120
        },
        {
          "key": "K69",
          "expiry": 120
        },
        {
          "key": "K70",
          "expiry": 120
        },
        {
          "key": "K71",
          "expiry": 120
        },
        {
          "key": "K72",
          "expiry": 120
        },
        {
          "key": "K73",
          "expiry": 120
        },
        {
          "key": "K74",
          "expiry": 120
        },
        {
          "key": "K75",
          "expiry": 120
        },
        {
          "key": "K76",
          "expiry": 120
        },
        {
          "key": "K77",
          "expiry": 120
        },
        {
          "key": "K78",
          "expiry": 120
        },
        {
          "key": "K79",
          "expiry": 120
        },
        {
          "key": "K80",
          "expiry": 120
        },
        {
          "key": "K81",
          "expiry": 120
        },
        {
          "key": "K82",
          "expiry": 120
        },
        {
          "key": "K83",
          "expiry": 120
        },
        {
          "key": "K84",
          "expiry": 120
        },
        {
          "key": "K85",
          "expiry": 120
        },
        {
          "key": "K86",
          "expiry": 120
        },
        {
          "key": "K87",
          "expiry": 120
        },
        {
          "key": "K88",
          "expiry": 120
        },
        {
          "key": "K89",
          "expiry": 120
        },
        {
          "key": "K90",
          "expiry": 120
        },
        {
          "key": "K91",
          "expiry": 120
        },
        {
          "key": "K92",
          "expiry": 120
        },
        {
          "key": "K93",
          "expiry": 120
        },
        {
          "key": "K94",
          "expiry": 120
        },
        {
          "key": "K95",
          "expiry": 120
        },
        {
          "key": "K96",
          "expiry": 120
        },
        {
          "key": "K97",
          "expiry": 120
        },
        {
          "key": "K98",
          "expiry": 120
        },
        {
          "key": "K99",
          "expiry": 120
        },
        {
          "key": "K100",
          "expiry": 120
        },
        {
          "key": "K101",
          "expiry": 120
        },
        {
          "key": "K102",
          "expiry": 120
        },
        {
          "key": "K103",
          "expiry": 120
        },
        {
          "key": "K104",
          "expiry": 120
        },
        {
          "key": "K105",
          "expiry": 120
        },
        {
          "key": "K106",
          "expiry": 120
        },
        {
          "key": "K107",
          "expiry": 120
        },
        {
          "key": "K108",
          "expiry": 120
        },
        {
          "key": "K109",
          "expiry": 120
        },
        {
          "key": "K110",
          "expiry": 120
        },
        {
          "key": "K111",
          "expiry": 120
        },
        {
          "key": "K112",
          "expiry": 120
        },
        {
          "key": "K113",
          "expiry": 120
        },
        {
          "key": "K114",
          "expiry": 120
        },
        {
          "key": "K115",
          "expiry": 120
        },
        {
          "key": "K116",
          "expiry": 120
        },
        {
          "key": "K117",
          "expiry": 120
        },
        {
          "key": "K118",
          "expiry": 120
        },
        {
          "key": "K119",
          "expiry": 120
        },
        {
          "key": "K120",
          "expiry": 120
        },
        {
          "key": "K121",
          "expiry": 120
        },
        {
          "key": "K122",
          "expiry": 120
        },
        {
          "key": "K123",
          "expiry": 120
        },
        {
          "key": "K124",
          "expiry": 120
        },
        {
          "key": "K125",
          "expiry": 120
        },
        {
          "key": "K126",
          "expiry": 120
        },
        {
          "key": "K127",
          "expiry": 120
        },
        {
          "key": "K128",
          "expiry": 120
        },
        {
          "key": "K129",
          "expiry": 120
        },
        {
          "key": "K130",
          "expiry": 120
        },
        {
          "key": "K131",
          "expiry": 120
        },
        {
          "key": "K132",
          "expiry": 120
        },
        {
          "key": "K133",
          "expiry": 120
        },
        {
          "key": "K134",
          "expiry": 120
        },
        {
          "key": "K135",
          "expiry": 120
        },
        {
          "key": "K136",
          "expiry": 120
        },
        {
          "key": "K137",
          "expiry": 120
        },
        {
          "key": "K138",
          "expiry": 120
        },
        {
          "key": "K139",
          "expiry": 120
        },
        {
          "key": "K140",
          "expiry": 120
        },
        {
          "key": "K141",
          "expiry": 120
        },
        {
          "key": "K142",
          "expiry": 120
        },
        {
          "key": "K143",
          "expiry": 120
        },
        {
          "key": "K144",
          "expiry": 120
        },
        {
          "key": "K145",
          "expiry": 120
        },
        {
          "key": "K146",
          "expiry": 120
        },
        {
          "key": "K147",
          "expiry": 120
        },
        {
          "key": "K148",
          "expiry": 120
        },
        {
          "key": "K149",
          "expiry": 120
        },
        {
          "key": "K150",
          "expiry": 120
        },
        {
          "key": "K151",
          "expiry": 120
        },
        {
          "key": "K152",
          "expiry": 120
        },
        {
          "key": "K153",
          "expiry": 120
        },
        {
          "key": "K154",
          "expiry": 120
        },
        {
          "key": "K155",
          "expiry": 120
        },
        {
          "key": "K156",
          "expiry": 120
        },
        {
          "key": "K157",
          "expiry": 120
        },
        {
          "key": "K158",
          "expiry": 120
        },
        {
          "key": "K159",
          "expiry": 120
        },
        {
          "key": "K160",
          "expiry": 120
        },
        {
          "key": "K161",
          "expiry": 120
        },
        {
          "key": "K162",
          "expiry": 120
        },
        {
          "key": "K163",
          "expiry": 120
        },
        {
          "key": "K164",
          "expiry": 120
        },
        {
          "key": "K165",
          "expiry": 120
        },
        {
          "key": "K166",
          "expiry": 120
        },
        {
          "key": "K167",
          "expiry": 120
        },
        {
          "key": "K168",
          "expiry": 120
        },
        {
          "key": "K169",
          "expiry": 120
        },
        {
          "key": "K170",
          "expiry": 120
        },
        {
          "key": "K171",
          "expiry": 120
        },
        {
          "key": "K172",
          "expiry": 120
        },
        {
          "key": "K173",
          "expiry": 120
        },
        {
          "key": "K174",
          "expiry": 120
        },
        {
          "key": "K175",
          "expiry": 120
        },
        {
          "key": "K176",
          "expiry": 120
        },
        {
          "key": "K177",
          "expiry": 120
        },
        {
          "key": "K178",
          "expiry": 120
        },
        {
          "key": "K179",
          "expiry": 120
        },
        {
          "key": "K180",
          "expiry": 120
        },
        {
          "key": "K181",
          "expiry": 120
        },
        {
          "key": "K182",
          "expiry": 120
        },
        {
          "key": "K183",
          "expiry": 120
        },
        {
          "key": "K184",
          "expiry": 120
        },
        {
          "key": "K185",
          "expiry": 120
        },
        {
          "key": "K186",
          "expiry": 120
        },
        {
          "key": "K187",
          "expiry": 120
        },
        {
          "key": "K188",
          "expiry": 120
        },
        {
          "key": "K189",
          "expiry": 120
        },
        {
          "key": "K190",
          "expiry": 120
        },
        {
          "key": "K191",
          "expiry": 120
        },
        {
          "key": "K192",
          "expiry": 120
        },
        {
          "key": "K193",
          "expiry": 120
        },
        {
          "key": "K194",
          "expiry": 120
        },
        {
          "key": "K195",
          "expiry": 120
        },
        {
          "key": "K196",
          "expiry": 120
        },
        {
          "key": "K197",
          "expiry": 120
        },
        {
          "key": "K198",
          "expiry": 120
        },
        {
          "key": "K199",
          "expiry": 120
        },
        {
          "key": "K200",
          "expiry": 120
        },
        {
          "key": "K201",
          "expiry": 120
        },
        {
          "key": "K202",
          "expiry": 120
        },
        {
          "key": "K203",
          "expiry": 120
        },
        {
          "key": "K204",
          "expiry": 120
        },
        {
          "key": "K205",
          "expiry": 120
        },
        {
          "key": "K206",
          "expiry": 120
        },
        {
          "key": "K207",
          "expiry": 120
        },
        {
          "key": "K208",
          "expiry": 120
        },
        {
          "key": "K209",
          "expiry": 120
        },
        {
          "key": "K210",
          "expiry": 120
        },
        {
          "key": "K211",
          "expiry": 120
        },
        {
          "key": "K212",
          "expiry": 120
        },
        {
          "key": "K213",
          "expiry": 120
        },
        {
          "key": "K214",
          "expiry": 120
        },
        {
          "key": "K215",
          "expiry": 120
        },
        {
          "key": "K216",
          "expiry": 120
        },
        {
          "key": "K217",
          "expiry": 120
        },
        {
          "key": "K218",
          "expiry": 120
        },
        {
          "key": "K219",
          "expiry": 120
        },
        {
          "key": "K220",
          "expiry": 120
        },
        {
          "key": "K221",
          "expiry": 120
        },
        {
          "key": "K222",
          "expiry": 120
        },
        {
          "key": "K223",
          "expiry": 120
        },
        {
          "key": "K224",
          "expiry": 120
        },
        {
          "key": "K225",
          "expiry": 120
        },
        {
          "key": "K226",
          "expiry": 120
        },
        {
          "key": "K227",
          "expiry": 120
        },
        {
          "key": "K228",
          "expiry": 120
        },
        {
          "key": "K229",
          "expiry": 120
        },
        {
          "key": "K230",
          "expiry": 120
        },
        {
          "key": "K231",
          "expiry": 120
        },
        {
          "key": "K232",
          "expiry": 120
        },
        {
          "key": "K233",
          "expiry": 120
        },
        {
          "key": "K234",
          "expiry": 120
        },
        {
          "key": "K235",
          "expiry": 120
        },
        {
          "key": "K236",
          "expiry": 120
        },
        {
          "key": "K237",
          "expiry": 120
        },
        {
          "key": "K238",
          "expiry": 120
        },
        {
          "key": "K239",
          "expiry": 120
        },
        {
          "key": "K240",
          "expiry": 120
        },
        {
          "key": "K241",
          "expiry": 120
        },
        {
          "key": "K242",
          "expiry": 120
        },
        {
          "key": "K243",
          "expiry": 120
        },
        {
          "key": "K244",
          "expiry": 120
        },
        {
          "key": "K245",
          "expiry": 120
        },
        {
          "key": "K246",
          "expiry": 120
        },
        {
          "key": "K247",
          "expiry": 120
        },
        {
          "key": "K248",
          "expiry": 120
        },
        {
          "key": "K249",
          "expiry": 120
        },
        {
          "key": "K250",
          "expiry": 120
        },
        {
          "key": "K251",
          "expiry": 120
        },
        {
          "key": "K252",
          "expiry": 120
        },
        {
          "key": "K253",
          "expiry": 120
        },
        {
          "key": "K254",
          "expiry": 120
        },
        {
          "key": "K255",
          "expiry": 120
        }
      ]
    },
    "expected": {
      "state": "ReviewCandidate",
      "reason": "Evaluated",
      "notices": [
        "Repeat"
      ],
      "full": false,
      "count": 256
    }
  },
  {
    "name": "capacity-pruned",
    "input": {
      "now": 120,
      "end": 60,
      "expiry": 150,
      "state": "ReviewCandidate",
      "rule": "pinned",
      "keys": [
        "A"
      ]
    },
    "prior": {
      "at": 61,
      "entries": [
        {
          "key": "K0",
          "expiry": 120
        },
        {
          "key": "K1",
          "expiry": 120
        },
        {
          "key": "K2",
          "expiry": 120
        },
        {
          "key": "K3",
          "expiry": 120
        },
        {
          "key": "K4",
          "expiry": 120
        },
        {
          "key": "K5",
          "expiry": 120
        },
        {
          "key": "K6",
          "expiry": 120
        },
        {
          "key": "K7",
          "expiry": 120
        },
        {
          "key": "K8",
          "expiry": 120
        },
        {
          "key": "K9",
          "expiry": 120
        },
        {
          "key": "K10",
          "expiry": 120
        },
        {
          "key": "K11",
          "expiry": 120
        },
        {
          "key": "K12",
          "expiry": 120
        },
        {
          "key": "K13",
          "expiry": 120
        },
        {
          "key": "K14",
          "expiry": 120
        },
        {
          "key": "K15",
          "expiry": 120
        },
        {
          "key": "K16",
          "expiry": 120
        },
        {
          "key": "K17",
          "expiry": 120
        },
        {
          "key": "K18",
          "expiry": 120
        },
        {
          "key": "K19",
          "expiry": 120
        },
        {
          "key": "K20",
          "expiry": 120
        },
        {
          "key": "K21",
          "expiry": 120
        },
        {
          "key": "K22",
          "expiry": 120
        },
        {
          "key": "K23",
          "expiry": 120
        },
        {
          "key": "K24",
          "expiry": 120
        },
        {
          "key": "K25",
          "expiry": 120
        },
        {
          "key": "K26",
          "expiry": 120
        },
        {
          "key": "K27",
          "expiry": 120
        },
        {
          "key": "K28",
          "expiry": 120
        },
        {
          "key": "K29",
          "expiry": 120
        },
        {
          "key": "K30",
          "expiry": 120
        },
        {
          "key": "K31",
          "expiry": 120
        },
        {
          "key": "K32",
          "expiry": 120
        },
        {
          "key": "K33",
          "expiry": 120
        },
        {
          "key": "K34",
          "expiry": 120
        },
        {
          "key": "K35",
          "expiry": 120
        },
        {
          "key": "K36",
          "expiry": 120
        },
        {
          "key": "K37",
          "expiry": 120
        },
        {
          "key": "K38",
          "expiry": 120
        },
        {
          "key": "K39",
          "expiry": 120
        },
        {
          "key": "K40",
          "expiry": 120
        },
        {
          "key": "K41",
          "expiry": 120
        },
        {
          "key": "K42",
          "expiry": 120
        },
        {
          "key": "K43",
          "expiry": 120
        },
        {
          "key": "K44",
          "expiry": 120
        },
        {
          "key": "K45",
          "expiry": 120
        },
        {
          "key": "K46",
          "expiry": 120
        },
        {
          "key": "K47",
          "expiry": 120
        },
        {
          "key": "K48",
          "expiry": 120
        },
        {
          "key": "K49",
          "expiry": 120
        },
        {
          "key": "K50",
          "expiry": 120
        },
        {
          "key": "K51",
          "expiry": 120
        },
        {
          "key": "K52",
          "expiry": 120
        },
        {
          "key": "K53",
          "expiry": 120
        },
        {
          "key": "K54",
          "expiry": 120
        },
        {
          "key": "K55",
          "expiry": 120
        },
        {
          "key": "K56",
          "expiry": 120
        },
        {
          "key": "K57",
          "expiry": 120
        },
        {
          "key": "K58",
          "expiry": 120
        },
        {
          "key": "K59",
          "expiry": 120
        },
        {
          "key": "K60",
          "expiry": 120
        },
        {
          "key": "K61",
          "expiry": 120
        },
        {
          "key": "K62",
          "expiry": 120
        },
        {
          "key": "K63",
          "expiry": 120
        },
        {
          "key": "K64",
          "expiry": 120
        },
        {
          "key": "K65",
          "expiry": 120
        },
        {
          "key": "K66",
          "expiry": 120
        },
        {
          "key": "K67",
          "expiry": 120
        },
        {
          "key": "K68",
          "expiry": 120
        },
        {
          "key": "K69",
          "expiry": 120
        },
        {
          "key": "K70",
          "expiry": 120
        },
        {
          "key": "K71",
          "expiry": 120
        },
        {
          "key": "K72",
          "expiry": 120
        },
        {
          "key": "K73",
          "expiry": 120
        },
        {
          "key": "K74",
          "expiry": 120
        },
        {
          "key": "K75",
          "expiry": 120
        },
        {
          "key": "K76",
          "expiry": 120
        },
        {
          "key": "K77",
          "expiry": 120
        },
        {
          "key": "K78",
          "expiry": 120
        },
        {
          "key": "K79",
          "expiry": 120
        },
        {
          "key": "K80",
          "expiry": 120
        },
        {
          "key": "K81",
          "expiry": 120
        },
        {
          "key": "K82",
          "expiry": 120
        },
        {
          "key": "K83",
          "expiry": 120
        },
        {
          "key": "K84",
          "expiry": 120
        },
        {
          "key": "K85",
          "expiry": 120
        },
        {
          "key": "K86",
          "expiry": 120
        },
        {
          "key": "K87",
          "expiry": 120
        },
        {
          "key": "K88",
          "expiry": 120
        },
        {
          "key": "K89",
          "expiry": 120
        },
        {
          "key": "K90",
          "expiry": 120
        },
        {
          "key": "K91",
          "expiry": 120
        },
        {
          "key": "K92",
          "expiry": 120
        },
        {
          "key": "K93",
          "expiry": 120
        },
        {
          "key": "K94",
          "expiry": 120
        },
        {
          "key": "K95",
          "expiry": 120
        },
        {
          "key": "K96",
          "expiry": 120
        },
        {
          "key": "K97",
          "expiry": 120
        },
        {
          "key": "K98",
          "expiry": 120
        },
        {
          "key": "K99",
          "expiry": 120
        },
        {
          "key": "K100",
          "expiry": 120
        },
        {
          "key": "K101",
          "expiry": 120
        },
        {
          "key": "K102",
          "expiry": 120
        },
        {
          "key": "K103",
          "expiry": 120
        },
        {
          "key": "K104",
          "expiry": 120
        },
        {
          "key": "K105",
          "expiry": 120
        },
        {
          "key": "K106",
          "expiry": 120
        },
        {
          "key": "K107",
          "expiry": 120
        },
        {
          "key": "K108",
          "expiry": 120
        },
        {
          "key": "K109",
          "expiry": 120
        },
        {
          "key": "K110",
          "expiry": 120
        },
        {
          "key": "K111",
          "expiry": 120
        },
        {
          "key": "K112",
          "expiry": 120
        },
        {
          "key": "K113",
          "expiry": 120
        },
        {
          "key": "K114",
          "expiry": 120
        },
        {
          "key": "K115",
          "expiry": 120
        },
        {
          "key": "K116",
          "expiry": 120
        },
        {
          "key": "K117",
          "expiry": 120
        },
        {
          "key": "K118",
          "expiry": 120
        },
        {
          "key": "K119",
          "expiry": 120
        },
        {
          "key": "K120",
          "expiry": 120
        },
        {
          "key": "K121",
          "expiry": 120
        },
        {
          "key": "K122",
          "expiry": 120
        },
        {
          "key": "K123",
          "expiry": 120
        },
        {
          "key": "K124",
          "expiry": 120
        },
        {
          "key": "K125",
          "expiry": 120
        },
        {
          "key": "K126",
          "expiry": 120
        },
        {
          "key": "K127",
          "expiry": 120
        },
        {
          "key": "K128",
          "expiry": 120
        },
        {
          "key": "K129",
          "expiry": 120
        },
        {
          "key": "K130",
          "expiry": 120
        },
        {
          "key": "K131",
          "expiry": 120
        },
        {
          "key": "K132",
          "expiry": 120
        },
        {
          "key": "K133",
          "expiry": 120
        },
        {
          "key": "K134",
          "expiry": 120
        },
        {
          "key": "K135",
          "expiry": 120
        },
        {
          "key": "K136",
          "expiry": 120
        },
        {
          "key": "K137",
          "expiry": 120
        },
        {
          "key": "K138",
          "expiry": 120
        },
        {
          "key": "K139",
          "expiry": 120
        },
        {
          "key": "K140",
          "expiry": 120
        },
        {
          "key": "K141",
          "expiry": 120
        },
        {
          "key": "K142",
          "expiry": 120
        },
        {
          "key": "K143",
          "expiry": 120
        },
        {
          "key": "K144",
          "expiry": 120
        },
        {
          "key": "K145",
          "expiry": 120
        },
        {
          "key": "K146",
          "expiry": 120
        },
        {
          "key": "K147",
          "expiry": 120
        },
        {
          "key": "K148",
          "expiry": 120
        },
        {
          "key": "K149",
          "expiry": 120
        },
        {
          "key": "K150",
          "expiry": 120
        },
        {
          "key": "K151",
          "expiry": 120
        },
        {
          "key": "K152",
          "expiry": 120
        },
        {
          "key": "K153",
          "expiry": 120
        },
        {
          "key": "K154",
          "expiry": 120
        },
        {
          "key": "K155",
          "expiry": 120
        },
        {
          "key": "K156",
          "expiry": 120
        },
        {
          "key": "K157",
          "expiry": 120
        },
        {
          "key": "K158",
          "expiry": 120
        },
        {
          "key": "K159",
          "expiry": 120
        },
        {
          "key": "K160",
          "expiry": 120
        },
        {
          "key": "K161",
          "expiry": 120
        },
        {
          "key": "K162",
          "expiry": 120
        },
        {
          "key": "K163",
          "expiry": 120
        },
        {
          "key": "K164",
          "expiry": 120
        },
        {
          "key": "K165",
          "expiry": 120
        },
        {
          "key": "K166",
          "expiry": 120
        },
        {
          "key": "K167",
          "expiry": 120
        },
        {
          "key": "K168",
          "expiry": 120
        },
        {
          "key": "K169",
          "expiry": 120
        },
        {
          "key": "K170",
          "expiry": 120
        },
        {
          "key": "K171",
          "expiry": 120
        },
        {
          "key": "K172",
          "expiry": 120
        },
        {
          "key": "K173",
          "expiry": 120
        },
        {
          "key": "K174",
          "expiry": 120
        },
        {
          "key": "K175",
          "expiry": 120
        },
        {
          "key": "K176",
          "expiry": 120
        },
        {
          "key": "K177",
          "expiry": 120
        },
        {
          "key": "K178",
          "expiry": 120
        },
        {
          "key": "K179",
          "expiry": 120
        },
        {
          "key": "K180",
          "expiry": 120
        },
        {
          "key": "K181",
          "expiry": 120
        },
        {
          "key": "K182",
          "expiry": 120
        },
        {
          "key": "K183",
          "expiry": 120
        },
        {
          "key": "K184",
          "expiry": 120
        },
        {
          "key": "K185",
          "expiry": 120
        },
        {
          "key": "K186",
          "expiry": 120
        },
        {
          "key": "K187",
          "expiry": 120
        },
        {
          "key": "K188",
          "expiry": 120
        },
        {
          "key": "K189",
          "expiry": 120
        },
        {
          "key": "K190",
          "expiry": 120
        },
        {
          "key": "K191",
          "expiry": 120
        },
        {
          "key": "K192",
          "expiry": 120
        },
        {
          "key": "K193",
          "expiry": 120
        },
        {
          "key": "K194",
          "expiry": 120
        },
        {
          "key": "K195",
          "expiry": 120
        },
        {
          "key": "K196",
          "expiry": 120
        },
        {
          "key": "K197",
          "expiry": 120
        },
        {
          "key": "K198",
          "expiry": 120
        },
        {
          "key": "K199",
          "expiry": 120
        },
        {
          "key": "K200",
          "expiry": 120
        },
        {
          "key": "K201",
          "expiry": 120
        },
        {
          "key": "K202",
          "expiry": 120
        },
        {
          "key": "K203",
          "expiry": 120
        },
        {
          "key": "K204",
          "expiry": 120
        },
        {
          "key": "K205",
          "expiry": 120
        },
        {
          "key": "K206",
          "expiry": 120
        },
        {
          "key": "K207",
          "expiry": 120
        },
        {
          "key": "K208",
          "expiry": 120
        },
        {
          "key": "K209",
          "expiry": 120
        },
        {
          "key": "K210",
          "expiry": 120
        },
        {
          "key": "K211",
          "expiry": 120
        },
        {
          "key": "K212",
          "expiry": 120
        },
        {
          "key": "K213",
          "expiry": 120
        },
        {
          "key": "K214",
          "expiry": 120
        },
        {
          "key": "K215",
          "expiry": 120
        },
        {
          "key": "K216",
          "expiry": 120
        },
        {
          "key": "K217",
          "expiry": 120
        },
        {
          "key": "K218",
          "expiry": 120
        },
        {
          "key": "K219",
          "expiry": 120
        },
        {
          "key": "K220",
          "expiry": 120
        },
        {
          "key": "K221",
          "expiry": 120
        },
        {
          "key": "K222",
          "expiry": 120
        },
        {
          "key": "K223",
          "expiry": 120
        },
        {
          "key": "K224",
          "expiry": 120
        },
        {
          "key": "K225",
          "expiry": 120
        },
        {
          "key": "K226",
          "expiry": 120
        },
        {
          "key": "K227",
          "expiry": 120
        },
        {
          "key": "K228",
          "expiry": 120
        },
        {
          "key": "K229",
          "expiry": 120
        },
        {
          "key": "K230",
          "expiry": 120
        },
        {
          "key": "K231",
          "expiry": 120
        },
        {
          "key": "K232",
          "expiry": 120
        },
        {
          "key": "K233",
          "expiry": 120
        },
        {
          "key": "K234",
          "expiry": 120
        },
        {
          "key": "K235",
          "expiry": 120
        },
        {
          "key": "K236",
          "expiry": 120
        },
        {
          "key": "K237",
          "expiry": 120
        },
        {
          "key": "K238",
          "expiry": 120
        },
        {
          "key": "K239",
          "expiry": 120
        },
        {
          "key": "K240",
          "expiry": 120
        },
        {
          "key": "K241",
          "expiry": 120
        },
        {
          "key": "K242",
          "expiry": 120
        },
        {
          "key": "K243",
          "expiry": 120
        },
        {
          "key": "K244",
          "expiry": 120
        },
        {
          "key": "K245",
          "expiry": 120
        },
        {
          "key": "K246",
          "expiry": 120
        },
        {
          "key": "K247",
          "expiry": 120
        },
        {
          "key": "K248",
          "expiry": 120
        },
        {
          "key": "K249",
          "expiry": 120
        },
        {
          "key": "K250",
          "expiry": 120
        },
        {
          "key": "K251",
          "expiry": 120
        },
        {
          "key": "K252",
          "expiry": 120
        },
        {
          "key": "K253",
          "expiry": 120
        },
        {
          "key": "K254",
          "expiry": 120
        },
        {
          "key": "K255",
          "expiry": 120
        }
      ]
    },
    "expected": {
      "state": "ReviewCandidate",
      "reason": "Evaluated",
      "notices": [
        "New"
      ],
      "full": false,
      "count": 1
    }
  }
];
let fail=0;for(const c of cases){const a=compact(model(c.input,c.prior));const ok=JSON.stringify(a)===JSON.stringify(c.expected);console.log(c.name,ok?"PASS":"FAIL");if(!ok)fail++;}console.log("PASS="+(cases.length-fail)+" FAIL="+fail);if(fail)process.exitCode=1;
