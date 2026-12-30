# Project schedule planner

[Simplified Chinese](README.md) · English

Enter working days and predecessors to get dated schedules, the critical path and overdue risk.

Runs locally in your browser. No account or paid API is required. Demo data is fictional.

[Open online](https://tianchaodaxing-beep.github.io/pandao-schedule/?lang=en) · [Download](https://github.com/tianchaodaxing-beep/pandao-schedule/releases/latest) · [All projects](https://github.com/tianchaodaxing-beep/pandao-open-tools)

## Getting started

Download and extract the ZIP, then open `index.html`. On Windows you can double-click `Start-tool.cmd`. Keep the entire extracted folder together. Click **English** in the header; use the same button to return to Chinese. Language selection preserves current inputs. Use `?lang=en` for a direct English page.

1. Set the project start, an optional target finish date, weekend treatment and additional days off.
2. Enter task ID, name, working days and predecessor IDs; separate several IDs with a comma, semicolon, ideographic comma or space.
3. The schedule recalculates as you type. Review the critical path, slack, overdue risk and finish date.
4. Try the three presets in the header, use Undo for the last step, copy the schedule brief into your project chat, or print an A4 schedule.

## Files and data

Spreadsheet import supports `.xlsx`, `.xls`, `.csv` and `.tsv`. Only the first worksheet is read. A spreadsheet is limited to 20,000 rows and 10 MB. Text-file support varies by tool.

Spreadsheet templates and export headers follow the selected language. Chinese and English template headers can both be imported. User-entered content and numeric results are retained as entered. Data is processed on your device and is not uploaded by the tool. External feedback links open GitHub. Export any data you need before closing: inputs are not saved automatically.

## Supported scope

Supports up to 200 tasks and 1–365 working days per task. Tasks start after all predecessors finish. People and equipment are not allocated. Public holidays are not fetched automatically; enter days off yourself.

## Development and licensing

Run `npm test` with Node.js 20 or later. Using the page requires no Node.js installation or runtime dependency.

Version 1.1.0 adds target finish comparison, the ordered critical path, overdue risk highlighting, three presets, one-step undo, live recalculation, a copyable schedule brief and A4 printing. Version 1.0.5 fixed year-end date handling.

Starting with version 1.0.5, the tool is free for personal and non-commercial use. Commercial use requires a separate written license. Contact [tianchaodaxing@gmail.com](mailto:tianchaodaxing@gmail.com).

Version 1.0.4 and earlier releases retain their original MIT license.

See the [license](LICENSE). SheetJS Community Edition 0.20.3 uses Apache-2.0. See [third-party notices](THIRD_PARTY_NOTICES.md).

## Feedback

Use the [issue tracker](https://github.com/tianchaodaxing-beep/pandao-schedule/issues) to describe your use case and expected result. Use fictional examples in public reports; do not post customer data or credentials.

## Contact

Project enquiries and collaboration: [tianchaodaxing@gmail.com](mailto:tianchaodaxing@gmail.com)
