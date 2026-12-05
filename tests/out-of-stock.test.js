const assert=require("node:assert");
const fs=require("node:fs");
const path=require("node:path");
const html=fs.readFileSync(path.join(__dirname,"..","index.html"),"utf8");
const a=html.indexOf("/* OOS-START */"),b=html.indexOf("/* OOS-END */");
assert(a>=0&&b>a,"OOS block not found in index.html");
const outRows=new Function(html.slice(a,b)+"\nreturn outRows;")();

const names=new Map([["A","Widget"],["L1","LED Lamp 9W"],["Z","Other"]]);
const br=["WHSE","B1"];
const mk=o=>new Map(Object.entries(o));

let m=mk({A:{WHSE:5,B1:0}});
assert.deepStrictEqual(outRows(["A"],m,br,"ALL","",names),[]);
assert.deepStrictEqual(outRows(["A"],m,br,"B1","",names),[{code:"A",by:[5,0],total:5}]);

m=mk({A:{WHSE:0,B1:0}});
assert.deepStrictEqual(outRows(["A","M"],m,br,"ALL","",names),
  [{code:"A",by:[0,0],total:0},{code:"M",by:[0,0],total:0}]);

m=mk({A:{WHSE:-2,B1:0}});
assert.deepStrictEqual(outRows(["A"],m,br,"ALL","",names),[{code:"A",by:[-2,0],total:-2}]);

m=mk({});
assert.deepStrictEqual(outRows(["Z","L1"],m,br,"ALL","lamp",names).map(r=>r.code),["L1"]);
assert.deepStrictEqual(outRows(["Z","L1"],m,br,"ALL","",names).map(r=>r.code),["L1","Z"]);
assert.deepStrictEqual(outRows(["A"],mk({A:{WHSE:5,B1:0}}),br,"NOPE","",names),[]);
assert.deepStrictEqual(outRows(["A"],mk({A:{WHSE:1,B1:-3}}),br,"B1","",names),[{code:"A",by:[1,-3],total:-2}]);
console.log("out-of-stock tests passed");
