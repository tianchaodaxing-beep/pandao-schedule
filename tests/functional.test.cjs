const test=require('node:test');const assert=require('node:assert/strict');const P=require('../planning.js');
const rows=[{id:'A',title:'确认',duration:2,dependencies:''},{id:'B',title:'制作',duration:3,dependencies:'A'},{id:'C',title:'准备',duration:4,dependencies:'A'},{id:'D',title:'交付',duration:2,dependencies:'B,C'}];
test("并行任务完成日期与关键任务核对",()=>{const r=P.schedule(rows,'2026-09-28');assert.equal(r.duration,8);assert.equal(r.finish,'2026-10-07');assert.deepEqual(r.details.filter(x=>x.critical).map(x=>x.id),['A','C','D']);assert.equal(r.details[1].slack,1);});
test("周末起点移至周一",()=>{assert.equal(P.schedule([{id:'A',title:'一',duration:1}],'2026-10-03').start,'2026-10-05');});
test("周末计入工期",()=>{assert.equal(P.schedule([{id:'A',title:'一',duration:2}],'2026-10-03',false).finish,'2026-10-04');});
test("指定休息日跳过",()=>{const r=P.schedule([{id:'A',title:'一',duration:2}],'2026-10-05',true,['2026-10-06']);assert.equal(r.finish,'2026-10-07');});
test("输入顺序不限制前置任务",()=>{const r=P.schedule([...rows].reverse(),'2026-09-28');assert.equal(r.finish,'2026-10-07');assert.equal(r.details[0].id,'D');});
test("不存在的前置任务被拒绝",()=>{assert.throws(()=>P.schedule([{...rows[0],dependencies:'X'}],'2026-09-28'),/不存在/);});
test("循环依赖被拒绝",()=>{assert.throws(()=>P.schedule([{...rows[0],dependencies:'B'},rows[1]],'2026-09-28'),/循环/);});
test("自身依赖被拒绝",()=>{assert.throws(()=>P.schedule([{...rows[0],dependencies:'A'}],'2026-09-28'),/循环/);});
test("重复编号被拒绝",()=>{assert.throws(()=>P.schedule([rows[0],rows[0]],'2026-09-28'),/重复/);});
test("小数工期被拒绝",()=>{assert.throws(()=>P.schedule([{...rows[0],duration:1.5}],'2026-09-28'),/整数/);});
test("排程超出日期上限被拒绝",()=>{assert.throws(()=>P.schedule([{...rows[0],duration:365}],'2100-12-31'),/超出2100/);});
test("重复依赖避免重复约束",()=>{assert.throws(()=>P.schedule([rows[0],{...rows[1],dependencies:'A,A'}],'2026-09-28'),/重复/);});

const fs = require("node:fs"), path = require("node:path"), crypto = require("node:crypto");
const rootDir = path.join(__dirname, "..");
const readFile = (f) => fs.readFileSync(path.join(rootDir, f), "utf8");
const PANDA_SHA = "fd8d593e7527d7b0e12e492ad7e389a3257b41caca16b1ee7453a062fd3971b2";

test("v1.1.0 版本与许可信息", () => {
  assert.equal(JSON.parse(readFile("package.json")).version, "1.1.0");
  const license = readFile("LICENSE");
  assert.match(license, /Personal & Non-Commercial License/);
  assert.match(license, /tianchaodaxing@gmail\.com/);
  const ui = readFile("ui.js");
  assert.match(ui, /个人与非商用免费/);
  assert.match(ui, /mailto:tianchaodaxing@gmail\.com/);
});

test("3D 熊猫内联且与官定原图一致", () => {
  const panda = require("../panda.js");
  const bytes = Buffer.from(panda.dataUri.replace(/^data:image\/png;base64,/, ""), "base64");
  assert.equal(crypto.createHash("sha256").update(bytes).digest("hex"), PANDA_SHA);
  assert.equal(panda.sha256, PANDA_SHA);
});

test("零远程资源引用", () => {
  const remote = /(?:<script[^>]+src|<link[^>]+href|<img[^>]+src)\s*=\s*["']https?:|url\(\s*["']?https?:|@import|fonts\.googleapis|cdn\./i;
  for (const f of ["index.html", "style.css", "extended.css", "ui.js", "editor.js", "app.js", "core.js", "planning.js", "i18n.js", "panda.js"])
    assert.ok(!remote.test(readFile(f)), f + " 含远程资源引用");
});

test("A4 打印样式", () => {
  const css = readFile("style.css");
  assert.match(css, /@media print/);
  assert.match(css, /@page\s*\{\s*size:\s*A4/);
  assert.match(css, /print-color-adjust:\s*exact/);
});

test("依赖分隔符兼容分号、顿号与空格", () => {
  const base = [
    { id: "A", title: "甲", duration: 1, dependencies: "" },
    { id: "B", title: "乙", duration: 1, dependencies: "" },
  ];
  for (const sep of [";", "；", " ", "、", ",", "，"]) {
    assert.deepEqual(P.splitDependencies("A" + sep + "B"), ["A", "B"]);
    const r = P.schedule([...base, { id: "C", title: "丙", duration: 2, dependencies: "A" + sep + "B" }], "2026-09-28");
    assert.equal(r.details[2].dependencies, "A,B");
    assert.equal(r.finish, "2026-09-30");
  }
});

test("目标完成日期比较", () => {
  const late = P.scheduleAnalysis(rows, "2026-09-28", true, [], "2026-10-05");
  assert.equal(late.onTrack, false);
  assert.ok(late.deadlineGapDays < 0);
  assert.equal(late.tone, "loss");
  const early = P.scheduleAnalysis(rows, "2026-09-28", true, [], "2026-10-12");
  assert.equal(early.onTrack, true);
  assert.ok(early.deadlineGapDays > 0);
  assert.equal(early.tone, "healthy");
  const exact = P.scheduleAnalysis(rows, "2026-09-28", true, [], "2026-10-07");
  assert.equal(exact.deadlineGapDays, 0);
  assert.equal(exact.tone, "thin");
});

test("关键路径链条按顺序返回", () => {
  const r = P.scheduleAnalysis(rows, "2026-09-28");
  assert.deepEqual(r.criticalPath, ["A", "C", "D"]);
  assert.deepEqual(r.slackBuckets, { critical: 3, tight: 1, loose: 0 });
});

test("逾期风险任务标记", () => {
  const r = P.scheduleAnalysis(rows, "2026-09-28", true, [], "2026-10-01");
  assert.ok(r.lateRisk.length > 0);
  assert.equal(P.scheduleAnalysis(rows, "2026-09-28").lateRisk.length, 0);
});

test("排期摘要包含完成日期、工期与关键路径", () => {
  const r = P.scheduleAnalysis(rows, "2026-09-28", true, [], "2026-10-12");
  const text = P.formatScheduleBrief(r);
  assert.match(text, /2026-10-07/);
  assert.match(text, /8/);
  assert.match(text, /A → C → D/);
  const en = P.formatScheduleBrief(r, "en");
  assert.match(en, /Critical path: A → C → D/);
});
