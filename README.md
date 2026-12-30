# 项目工期排程工具

简体中文 · [English](README.en.md)

录入工作天数和前置任务，生成日期排程、关键路径与逾期风险。

浏览器本机运行，无需注册，也无需配置付费接口。演示资料均为虚构示例。

[在线使用](https://tianchaodaxing-beep.github.io/pandao-schedule/) · [下载版本](https://github.com/tianchaodaxing-beep/pandao-schedule/releases/latest) · [全部工具](https://github.com/tianchaodaxing-beep/pandao-open-tools)

![界面预览](docs/preview.png)

## 开始使用

从版本页面下载工具压缩包，解压后双击 `index.html`。Windows 也可以双击 `启动工具.cmd`。需要保留整个目录，不能只复制HTML文件。

1. 设置项目开始日期、目标完成日期（可不填）、周末安排和额外休息日期。
2. 填写任务编号、名称、工作天数和前置任务编号；多个编号可用逗号、分号、顿号或空格分隔。
3. 排程随输入自动重算，查看关键路径、可延后工作天数、逾期风险和完成日期。
4. 用顶部三套预设快速试算，点“撤销”回到上一步；点“复制排期摘要”把结论贴进项目群，点“打印”输出 A4 排期表。

## 文件与数据

表格支持 `.xlsx`、`.xls`、`.csv`、`.tsv`；只读取第一个工作表。单表最多20,000行、10 MB。文字文件的支持范围以工具说明为准。

输入资料在浏览器本机处理，不会通过本工具上传到服务器；点击外部反馈链接时会打开GitHub。导出文件由使用者保管。当前版本不自动保存输入，关闭前请导出需要的结果。

## 使用范围

单次最多200项任务，每项1至365个工作天。采用前置任务全部完成后开始的安排；不分配人员和设备，不自动读取法定节假日，请自行填写休息日期。

## 开发与许可

使用 Node.js 20 或更新版本运行 `npm test`。运行网页无需安装Node.js或其他依赖。

1.1.0 增加目标完成日期比较、关键路径链条、逾期风险高亮、三套预设、一步撤销、实时重算、排期摘要复制和 A4 打印；1.0.5 修复了跨年日期识别问题。从 1.0.5 起，个人与非商用免费，商用须联系 [tianchaodaxing@gmail.com](mailto:tianchaodaxing@gmail.com) 单独取得书面授权。详见 [许可全文](LICENSE)。

1.0.4 及以前的版本仍按发布时的 MIT 协议使用。第三方表格库的许可见 [第三方声明](THIRD_PARTY_NOTICES.md)。

## 反馈与定制需求

请通过[项目问题区](https://github.com/tianchaodaxing-beep/pandao-schedule/issues)描述使用场景、遇到的问题或希望增加的功能。公开反馈请使用演示资料，避免提交客户资料和账号凭据。

## 界面语言

保留中文使用方式，英文说明见 README.en.md。有网页的工具可点击页面上的 English 切换语言，点击“中文”返回。语言切换不会改写已有输入。

## Contact

Project enquiries and collaboration: [tianchaodaxing@gmail.com](mailto:tianchaodaxing@gmail.com)
