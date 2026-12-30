(function () {
  "use strict";
  const U = Pandao, E = ToolEditor, P = Planning;
  const lang = () => (PandaoLang && PandaoLang.language === "en" ? "en" : "zh");
  const today = Business.dateString(new Date());

  const columns = [
    { label: "任务编号", key: "id" },
    { label: "任务名称", key: "title" },
    { label: "工作天数", key: "duration", type: "number", default: 1 },
    { label: "前置任务", key: "dependencies", default: "" },
  ];

  const examples = [
    { id: "A", title: "需求确认", duration: 2, dependencies: "" },
    { id: "B", title: "方案制作", duration: 3, dependencies: "A" },
    { id: "C", title: "材料准备", duration: 4, dependencies: "A" },
    { id: "D", title: "交付检查", duration: 2, dependencies: "B,C" },
  ];

  const presets = [
    {
      id: "cross-border",
      label: "跨境新品上架",
      parameters: { start: today, weekends: "skip", holidays: "", targetFinish: Business.dateString(new Date(), 45) },
      rows: [
        { id: "S1", title: "选品定款", duration: 3, dependencies: "" },
        { id: "S2", title: "打样确认", duration: 5, dependencies: "S1" },
        { id: "S3", title: "包装设计", duration: 4, dependencies: "S1" },
        { id: "S4", title: "大货生产", duration: 12, dependencies: "S2;S3" },
        { id: "S5", title: "头程运输", duration: 7, dependencies: "S4" },
        { id: "S6", title: "上架与首单", duration: 3, dependencies: "S5" },
      ],
    },
    {
      id: "korea-campaign",
      label: "韩国大促备货",
      parameters: { start: today, weekends: "skip", holidays: "", targetFinish: Business.dateString(new Date(), 21) },
      rows: [
        { id: "K1", title: "活动排期确认", duration: 2, dependencies: "" },
        { id: "K2", title: "库存盘点", duration: 2, dependencies: "K1" },
        { id: "K3", title: "备货下单", duration: 3, dependencies: "K2" },
        { id: "K4", title: "入库与质检", duration: 4, dependencies: "K3" },
        { id: "K5", title: "详情页与广告", duration: 3, dependencies: "K1" },
        { id: "K6", title: "活动上线", duration: 1, dependencies: "K4、K5" },
      ],
    },
    {
      id: "agency-delivery",
      label: "代运营交付",
      parameters: { start: today, weekends: "skip", holidays: "", targetFinish: Business.dateString(new Date(), 21) },
      rows: [
        { id: "D1", title: "需求对齐", duration: 1, dependencies: "" },
        { id: "D2", title: "资料收集", duration: 2, dependencies: "D1" },
        { id: "D3", title: "页面制作", duration: 4, dependencies: "D2" },
        { id: "D4", title: "内部复核", duration: 2, dependencies: "D3" },
        { id: "D5", title: "客户确认", duration: 2, dependencies: "D4" },
        { id: "D6", title: "交付归档", duration: 1, dependencies: "D5" },
      ],
    },
  ];

  const compute = (rows, p) =>
    P.scheduleAnalysis(
      rows,
      p.start,
      p.weekends === "skip",
      String(p.holidays || "").split(/[\s,，;；]+/).filter(Boolean),
      p.targetFinish || "",
    );

  const exportRows = (v) =>
    v.details.map((r) => ({
      任务编号: r.id,
      任务名称: r.title,
      工作天数: r.duration,
      前置任务: r.dependencies,
      开始日期: r.start,
      完成日期: r.finish,
      可延后工作天数: r.slack,
      关键任务: r.critical ? "是" : "否",
      逾期风险: v.lateRisk.includes(r.id) ? "是" : "否",
    }));

  function gantt(v) {
    const total = v.duration || 1;
    const days = v.workdays || [];
    const tickCount = Math.min(6, total);
    const ticks = [];
    for (let i = 0; i < tickCount; i++) {
      const offset = tickCount === 1 ? 0 : Math.round((i * (total - 1)) / (tickCount - 1));
      const left = i === tickCount - 1 ? 100 : (offset / total) * 100;
      ticks.push(
        U.h("span", {
          class: "tick" + (i === 0 ? " first" : "") + (i === tickCount - 1 ? " last" : ""),
          style: "left:" + left + "%",
          text: days[offset] ? days[offset].slice(5) : "",
        }),
      );
    }
    const rows = v.details.map((r) => {
      const late = v.lateRisk.includes(r.id);
      return U.h("div", { class: "gantt-row" }, [
        U.h("div", { class: "gantt-label" }, [
          U.h("strong", { text: r.id + " · " + r.title }),
          U.h("span", {
            class: "gantt-meta",
            text: r.start.slice(5) + " → " + r.finish.slice(5) + " · 余量 " + r.slack,
          }),
          U.h("span", { class: "gantt-badges" }, [
            r.critical ? U.badge("关键", "loss") : null,
            late ? U.badge("逾期风险", "thin") : null,
          ]),
        ]),
        U.h("div", {
          class: "gantt-track",
          role: "img",
          "aria-label": r.title + "，" + r.start + "至" + r.finish + (r.critical ? "，关键任务" : ""),
        }, U.h("div", {
          class: "gantt-bar" + (r.critical ? " critical" : "") + (late ? " late" : ""),
          style: "left:" + (r.offset / total) * 100 + "%;width:" + (r.duration / total) * 100 + "%",
        })),
      ]);
    });
    return U.h("div", { class: "gantt" }, [
      U.h("div", { class: "gantt-axis" }, [U.h("span", { text: "日期轴" }), U.h("div", { class: "ticks" }, ticks)]),
      ...rows,
    ]);
  }

  function summary(v) {
    const pairs = [
      ["开始日期", v.start],
      ["预计完成", v.finish],
      ["总工期", [String(v.duration), " ", "工作天"]],
      ["关键路径", v.criticalPath.length ? v.criticalPath.join(" → ") : "无"],
    ];
    if (v.targetFinish) {
      pairs.push(["目标日期", v.targetFinish]);
      pairs.push([
        "缓冲",
        v.deadlineGapDays < 0
          ? "逾期 " + Math.abs(v.deadlineGapDays) + " 天"
          : v.deadlineGapDays === 0
            ? "无缓冲"
            : "提前 " + v.deadlineGapDays + " 天",
      ]);
    }
    return U.line(pairs);
  }

  function hud(v) {
    const critical = v.details.filter((r) => r.critical).length;
    const total = v.details.length;
    const badgeText = v.deadlineGapDays === null
      ? "未设目标"
      : v.deadlineGapDays < 0
        ? "逾期 " + Math.abs(v.deadlineGapDays) + " 天"
        : v.deadlineGapDays === 0
          ? "无缓冲"
          : "提前 " + v.deadlineGapDays + " 天";
    return {
      primary: {
        label: "预计完成日期",
        value: v.finish,
        tone: v.tone,
        badge: badgeText,
        note: v.targetFinish ? ["目标", " ", v.targetFinish] : "填写目标日期可看缓冲",
        aux: [
          { label: "总工期", value: [String(v.duration), " ", "工作天"] },
          { label: "关键任务", value: critical + " / " + total },
        ],
      },
      aux: [
        { label: "关键路径", value: v.criticalPath.length ? v.criticalPath.join(" → ") : "无", note: "按开始顺序排列" },
        { label: "逾期风险任务", value: String(v.lateRisk.length), unit: "项", note: v.targetFinish ? "完成日期晚于目标" : "填写目标日期后显示" },
      ],
      dial: { label: "关键路径占比", percent: total ? (critical / total) * 100 : 0, tone: v.tone, decimals: 1 },
      radar: {
        label: "RADAR // 工期弹性分布",
        segments: [
          { label: "关键·0余量", value: v.slackBuckets.critical, tone: "red" },
          { label: "紧迫·1–2天", value: v.slackBuckets.tight, tone: "gold" },
          { label: "宽裕·3天+", value: v.slackBuckets.loose, tone: "blue" },
        ],
      },
    };
  }

  E.workbench({
    key: "schedule",
    title: "项目工期排程工具",
    icon: "▥",
    category: "PANDAO // AI 排程雷达",
    description: "录入工作天数和前置任务，生成日期排程、关键路径与逾期风险。",
    repo: "https://github.com/tianchaodaxing-beep/pandao-schedule",
    inputTitle: "项目任务",
    outputTitle: "项目排程",
    columns,
    examples,
    presets,
    parameters: [
      ["项目开始日期", "start", today, "date"],
      ["目标完成日期（可不填）", "targetFinish", Business.dateString(new Date(), 14), "date"],
      ["周末安排", "weekends", "skip", "text", [["skip", "跳过周六和周日"], ["include", "周末计入工作天"]]],
      ["额外休息日期（每行一个）", "holidays", "", "textarea", null, true],
    ],
    calculateLabel: "生成排程",
    exportLabel: "导出项目排程",
    copyLabel: "复制排期摘要",
    compute,
    export: exportRows,
    copy: (v) => P.formatScheduleBrief(v, lang()),
    hud,
    view: (v) => [
      summary(v),
      gantt(v),
      E.heading("任务明细"),
      E.table([
        { label: "任务编号", key: "id" },
        { label: "任务名称", key: "title" },
        { label: "开始日期", key: "start" },
        { label: "完成日期", key: "finish" },
        { label: "可延后工作天数", key: "slack", number: true },
        { label: "关键任务", value: (r) => (r.critical ? "是" : "否") },
        { label: "逾期风险", value: (r) => (v.lateRisk.includes(r.id) ? "是" : "否") },
      ], v.details),
    ],
  });
})();
