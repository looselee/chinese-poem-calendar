# NOTICE — 内容授权

代码与构建脚本（`src/`、`*.cmd`、`index.html`）采用 MIT 许可，见 `LICENSE`。

内容部分单独授权：

- **唐宋诗词原文**：属公有领域，不受任何许可限制。
- **本项目撰写的诗词释义、二十四节气与节日文案、十二月月令文字**（`src/poems/*.json` 的 `n`/`c` 字段、`src/intro.json`、`src/months.json`）：
  采用 [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/deed.zh) — 署名、非商业使用。

引用与转载时请注明来源：<https://github.com/looselee/chinese-poem-calendar>。

---

## 第三方数据与接口

- **农历换算**：月首表由 Python 库 [`zhdate`](https://pypi.org/project/zhdate/)（MIT）生成，结果已固化为 `src/lunar_table.txt`。
- **天气**：<https://wttr.in>，数据取自最近气象站，非官方气象台播报；服务可用性由第三方决定。
- **假期安排**：2026、2027 年依据国务院办公厅公开通知；2025 年采用通行安排。
