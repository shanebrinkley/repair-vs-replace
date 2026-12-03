/* Roofing trade config. To add a trade (HVAC, windows, ...), copy this file to trades/<name>.js,
   change the labels, ranges and presets, and add a <script> tag for it in index.html.
   The cost model (model.js) and the page read everything from here. Example prices only. */
(function(root){
  const T = root.RVR_TRADES = root.RVR_TRADES || {};
  T.roofing = {
    title:'Patch or Replace Calculator',
    // plain words the page shows for this trade
    words:{patchPath:'Repair, then replace', nowPath:'Replace now', share:'Roof: repair or replace?'},
    defaults:RVR.DEFAULTS, // model.js owns the numbers
    // slider ranges and labels (the HTML holds the same values as a fallback)
    fields:{
      replaceCost:{label:'Cost to replace today', min:5000, max:60000, step:500},
      growth:{label:'Yearly roofing price increase', min:0, max:12, step:0.25},
      roofAge:{label:'Age of your current roof', min:0, max:40, step:1},
      roofLife:{label:'New roof lifespan', min:5, max:30, step:1},
      repair1:{label:'Cost of first repair', min:500, max:8000, step:100},
      repairInc:{label:'Added cost per later repair', min:0, max:1000, step:50},
      yearsPer:{label:'Years each repair buys', min:1, max:8, step:1},
      maxRepairs:{label:'Repairs before replacing', min:0, max:6, step:1},
      damage:{label:'Water damage if a repair fails', min:0, max:10000, step:250},
      failChance:{label:'Chance a repair fails', min:0, max:100, step:5},
      deck:{label:'Hidden decking rot, per year of patching', min:0, max:1500, step:50},
      apr:{label:'Interest rate', min:1, max:20, step:0.5},
      term:{label:'Loan term', min:2, max:20, step:1},
      down:{label:'Cash down on financed purchases', min:0, max:50, step:5}
    },
    // one-tap starting points; example prices only
    presets:{label:'Quick start: pick the closest home size (example prices)', items:[
      {name:'Smaller home', set:{replaceCost:14000}},
      {name:'Typical home', set:{replaceCost:20000}},
      {name:'Larger home', set:{replaceCost:30000}}
    ]}
  };
})(typeof window !== 'undefined' ? window : globalThis);
