function security(width,legacy=false) {
  if(typeof width!=="number"||!Number.isFinite(width)||width<=0)return null;
  const compact=width<760;
  return {rows:compact?(legacy?3:4): (legacy?3:2),cols:compact?1:3,cells:compact?[[0,0],[1,0],[2,0],[legacy?1:3,0]]:[[0,0],[0,1],[0,2],[1,0]]};
}

function toolsGrid(count,cols=2,legacy=false){
  if(!Number.isSafeInteger(count)||count<0||count>100||![1,2].includes(cols))return null;
  return {rows:count===0?0:legacy?(count>2?2:1):Math.ceil(count/cols),cols,cells:Array.from({length:count},(_,i)=>[Math.floor(i/cols),i%cols])};
}

function validGrid(g,n){
  return g!==null&&g.cells.length===n&&new Set(g.cells.map(x=>x.join(":"))).size===n&&g.cells.every(([r,c])=>r>=0&&r<g.rows&&c>=0&&c<g.cols);
}

function scan(mode){
  const standard=["MemoryPressureScanner","DiskSpaceScanner","ServiceHealthScanner","EventLogBurstScanner"];
  if(mode==="standard")return standard;
  if(mode==="deep")return [...standard,"StartupImpactScanner","WindowsUpdateHealthScanner"];
  return null;
}

function version(v){
  const valid=x=>typeof x==="string"&&/^\d+\.\d+\.\d+(?:\.\d+)?$/.test(x);
  return {running:valid(v.running)?v.running:"UNKNOWN",installed:valid(v.installed)?v.installed:"UNKNOWN",historical:"44.0.0",gate:"SOURCE_PRESENCE_ONLY",release:"NO-GO",merge:"HOLD"};
}

function evaluate(c){
  if(c.kind==="security")return validGrid(security(c.width,c.legacy),4);
  if(c.kind==="tools")return validGrid(toolsGrid(c.count,c.cols,c.legacy),c.count);
  if(c.kind==="scan")return scan(c.mode);
  if(c.kind==="version")return version(c.value);
  throw Error("unknown fixture");
}

function run(cases){return cases.map(c=>{const before=JSON.stringify(c);const actual=evaluate(c);return {id:c.id,kind:c.kind,expected:c.expected,actual,passed:JSON.stringify(actual)===JSON.stringify(c.expected)&&before===JSON.stringify(c)};});}

const cases = [
  {
    "id": "L1",
    "kind": "security",
    "width": 320,
    "expected": true
  },
  {
    "id": "L2",
    "kind": "security",
    "width": 759,
    "expected": true
  },
  {
    "id": "L3",
    "kind": "security",
    "width": 759.99,
    "expected": true
  },
  {
    "id": "L4",
    "kind": "security",
    "width": 760,
    "expected": true
  },
  {
    "id": "L5",
    "kind": "security",
    "width": 761,
    "expected": true
  },
  {
    "id": "L6",
    "kind": "security",
    "width": 1060,
    "expected": true
  },
  {
    "id": "L7",
    "kind": "security",
    "width": 0,
    "expected": false
  },
  {
    "id": "L8",
    "kind": "security",
    "width": -1,
    "expected": false
  },
  {
    "id": "L9",
    "kind": "security",
    "width": "760",
    "expected": false
  },
  {
    "id": "L10",
    "kind": "security",
    "width": null,
    "expected": false
  },
  {
    "id": "LB1",
    "kind": "security",
    "width": 320,
    "legacy": true,
    "expected": false
  },
  {
    "id": "LB2",
    "kind": "security",
    "width": 759,
    "legacy": true,
    "expected": false
  },
  {
    "id": "LB3",
    "kind": "security",
    "width": 760,
    "legacy": true,
    "expected": true
  },
  {
    "id": "G1",
    "kind": "tools",
    "count": 0,
    "cols": 2,
    "expected": true
  },
  {
    "id": "G2",
    "kind": "tools",
    "count": 1,
    "cols": 2,
    "expected": true
  },
  {
    "id": "G3",
    "kind": "tools",
    "count": 2,
    "cols": 2,
    "expected": true
  },
  {
    "id": "G4",
    "kind": "tools",
    "count": 3,
    "cols": 2,
    "expected": true
  },
  {
    "id": "G5",
    "kind": "tools",
    "count": 4,
    "cols": 2,
    "expected": true
  },
  {
    "id": "G6",
    "kind": "tools",
    "count": 5,
    "cols": 2,
    "expected": true
  },
  {
    "id": "G7",
    "kind": "tools",
    "count": 6,
    "cols": 2,
    "expected": true
  },
  {
    "id": "G8",
    "kind": "tools",
    "count": 7,
    "cols": 2,
    "expected": true
  },
  {
    "id": "G9",
    "kind": "tools",
    "count": 8,
    "cols": 2,
    "expected": true
  },
  {
    "id": "G10",
    "kind": "tools",
    "count": 8,
    "cols": 1,
    "expected": true
  },
  {
    "id": "G11",
    "kind": "tools",
    "count": 1,
    "cols": 1,
    "expected": true
  },
  {
    "id": "G12",
    "kind": "tools",
    "count": -1,
    "cols": 2,
    "expected": false
  },
  {
    "id": "G13",
    "kind": "tools",
    "count": 3.5,
    "cols": 2,
    "expected": false
  },
  {
    "id": "G14",
    "kind": "tools",
    "count": 101,
    "cols": 2,
    "expected": false
  },
  {
    "id": "G15",
    "kind": "tools",
    "count": 4,
    "cols": 0,
    "expected": false
  },
  {
    "id": "GB1",
    "kind": "tools",
    "count": 4,
    "cols": 2,
    "legacy": true,
    "expected": true
  },
  {
    "id": "GB2",
    "kind": "tools",
    "count": 6,
    "cols": 2,
    "legacy": true,
    "expected": false
  },
  {
    "id": "GB3",
    "kind": "tools",
    "count": 8,
    "cols": 2,
    "legacy": true,
    "expected": false
  },
  {
    "id": "S1",
    "kind": "scan",
    "mode": "standard",
    "expected": [
      "MemoryPressureScanner",
      "DiskSpaceScanner",
      "ServiceHealthScanner",
      "EventLogBurstScanner"
    ]
  },
  {
    "id": "S2",
    "kind": "scan",
    "mode": "deep",
    "expected": [
      "MemoryPressureScanner",
      "DiskSpaceScanner",
      "ServiceHealthScanner",
      "EventLogBurstScanner",
      "StartupImpactScanner",
      "WindowsUpdateHealthScanner"
    ]
  },
  {
    "id": "S3",
    "kind": "scan",
    "mode": "quick",
    "expected": null
  },
  {
    "id": "S4",
    "kind": "scan",
    "mode": "pre-repair",
    "expected": null
  },
  {
    "id": "S5",
    "kind": "scan",
    "mode": "post-repair",
    "expected": null
  },
  {
    "id": "S6",
    "kind": "scan",
    "mode": "unknown",
    "expected": null
  },
  {
    "id": "S7",
    "kind": "scan",
    "mode": null,
    "expected": null
  },
  {
    "id": "S8",
    "kind": "scan",
    "mode": 2,
    "expected": null
  },
  {
    "id": "V1",
    "kind": "version",
    "value": {
      "running": "51.0.4",
      "installed": "51.0.5"
    },
    "expected": {
      "running": "51.0.4",
      "installed": "51.0.5",
      "historical": "44.0.0",
      "gate": "SOURCE_PRESENCE_ONLY",
      "release": "NO-GO",
      "merge": "HOLD"
    }
  },
  {
    "id": "V2",
    "kind": "version",
    "value": {
      "running": "51.0.4",
      "installed": "51.0.4"
    },
    "expected": {
      "running": "51.0.4",
      "installed": "51.0.4",
      "historical": "44.0.0",
      "gate": "SOURCE_PRESENCE_ONLY",
      "release": "NO-GO",
      "merge": "HOLD"
    }
  },
  {
    "id": "V3",
    "kind": "version",
    "value": {
      "running": null,
      "installed": "51.0.5"
    },
    "expected": {
      "running": "UNKNOWN",
      "installed": "51.0.5",
      "historical": "44.0.0",
      "gate": "SOURCE_PRESENCE_ONLY",
      "release": "NO-GO",
      "merge": "HOLD"
    }
  },
  {
    "id": "V4",
    "kind": "version",
    "value": {
      "running": "51.0.4",
      "installed": null
    },
    "expected": {
      "running": "51.0.4",
      "installed": "UNKNOWN",
      "historical": "44.0.0",
      "gate": "SOURCE_PRESENCE_ONLY",
      "release": "NO-GO",
      "merge": "HOLD"
    }
  },
  {
    "id": "V5",
    "kind": "version",
    "value": {
      "running": "v44",
      "installed": "invalid"
    },
    "expected": {
      "running": "UNKNOWN",
      "installed": "UNKNOWN",
      "historical": "44.0.0",
      "gate": "SOURCE_PRESENCE_ONLY",
      "release": "NO-GO",
      "merge": "HOLD"
    }
  },
  {
    "id": "V6",
    "kind": "version",
    "value": {
      "running": "51.0.4",
      "installed": "51.0.5",
      "release": "GO",
      "gate": "PASS"
    },
    "expected": {
      "running": "51.0.4",
      "installed": "51.0.5",
      "historical": "44.0.0",
      "gate": "SOURCE_PRESENCE_ONLY",
      "release": "NO-GO",
      "merge": "HOLD"
    }
  }
];
const results = run(cases);
const replay = JSON.stringify(run(cases)) === JSON.stringify(results);
console.log(JSON.stringify({results,replay},null,2));
if (!replay || results.some(x=>!x.passed)) process.exitCode=1;
