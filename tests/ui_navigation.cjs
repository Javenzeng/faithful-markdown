const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1220, height: 780 } });
  const errors = [];
  page.on('pageerror', error => { errors.push(error.message); console.error(error.message); });
  await page.goto('file:///' + path.resolve(__dirname, '../assets/index.html').replaceAll('\\', '/'));
  async function menuClick(id) {
    const item = page.locator(id);
    await item.locator('xpath=ancestor::details/summary').click();
    await item.click();
    assert.equal(await page.locator('.menu[open]').count(), 0);
  }
  assert.equal(await page.locator('#toolbar > button').count(), 2);
  assert.deepEqual(await page.locator('.menu summary').allTextContents(), ['文件', '编辑', '视图', '设置']);
  assert.equal(await page.locator('.menu').first().locator('hr').count(), 0);
  assert.deepEqual(await page.locator('.menu').nth(1).locator('button').allTextContents(), ['插入图片', '插入表格']);
  await page.getByText('视图', { exact: true }).click();
  await page.getByText('设置', { exact: true }).click();
  await page.waitForFunction(() => document.querySelectorAll('.menu[open]').length === 1);
  assert.equal(await page.locator('.menu[open]').count(), 1);
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('.menu[open]').count(), 0);
  const sample = '# 标题\nneedle NEEDLE\n' + '正文\n'.repeat(50) + '## 中段\n' + '正文\n'.repeat(50) + '## 末尾\nneedle';
  await page.evaluate(sample => {
    window.pywebview = { api: {
      render: async source => ({ ok: true, html: '<h1 id="source-0">标题</h1><p>needle NEEDLE</p>' + '<p>正文</p>'.repeat(50)
        + `<h2 id="source-${source.indexOf('## 中段')}">中段</h2>` + '<p>正文</p>'.repeat(50) + `<h2 id="source-${source.indexOf('## 末尾')}">末尾</h2><p>needle</p>` }),
      set_dirty: async () => {},
    } };
    applyDocument({ content: sample, name: 'sample.md' });
  }, sample);
  await page.locator('#preview h2').first().waitFor();
  await page.evaluate(async sample => {
    editor.scrollTop = editor.scrollHeight;
    previewPane.scrollTop = previewPane.scrollHeight;
    applyDocument({ content: sample, name: 'another.md' });
    await new Promise(requestAnimationFrame);
    editor.focus();
  }, sample);
  assert.deepEqual(await page.evaluate(() => [editor.scrollTop, previewPane.scrollTop, editor.selectionStart]), [0, 0, 0]);
  await page.evaluate(() => editor.setSelectionRange(2, 4, 'backward'));
  await page.locator('#preview h2').first().evaluate(el => el.scrollIntoView({ block: 'start' }));
  await page.waitForFunction(() => Math.abs(editor.scrollTop - 52 * parseFloat(getComputedStyle(editor).lineHeight)) < 5);
  await page.locator('#previewPane').hover();
  await page.mouse.wheel(0, 9000);
  await page.waitForFunction(() => editor.scrollTop >= editor.scrollHeight - editor.clientHeight - 1);
  assert.deepEqual(await page.evaluate(() => [
    editor.selectionStart, editor.selectionEnd, editor.selectionDirection, document.activeElement === editor, appState.dirty,
  ]), [2, 4, 'backward', true, false]);
  // Move partway into the middle section. The preview's scroll event must
  // not snap the editor back to the start of the section.
  const dragTop = await page.evaluate(() => {
    editor.scrollTop = 58 * parseFloat(getComputedStyle(editor).lineHeight);
    return editor.scrollTop;
  });
  await page.waitForFunction(() => Math.abs(preview.querySelector('h2').getBoundingClientRect().top - previewPane.getBoundingClientRect().top) < 2);
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  assert.deepEqual(await page.evaluate(() => [editor.scrollTop, editor.selectionStart, editor.selectionEnd, editor.selectionDirection]), [dragTop, 2, 4, 'backward']);
  await page.locator('#editor').hover();
  await page.mouse.wheel(0, -9000);
  await page.waitForFunction(() => previewPane.scrollTop === 0 && editor.scrollTop === 0);
  await page.evaluate(async () => {
    editor.scrollTop = 100;
    previewPane.scrollTop = 100;
    await renderPreview();
  });
  assert.deepEqual(await page.evaluate(() => [editor.scrollTop, previewPane.scrollTop]), [100, 100]);
  await page.keyboard.press('Control+f');
  await page.locator('#findInput').fill('needle');
  assert.equal(await page.locator('#findCount').innerText(), '0 / 3');
  await page.keyboard.press('Enter');
  assert.equal(await page.locator('#findCount').innerText(), '1 / 3');
  assert.equal(await page.locator('#editor').evaluate(el => el.value.slice(el.selectionStart, el.selectionEnd)), 'needle');
  await page.locator('#findPrev').click();
  assert.equal(await page.locator('#findCount').innerText(), '3 / 3');
  assert.ok(await page.locator('#editor').evaluate(el => el.scrollTop) > 0);
  await menuClick('#editModeBtn');
  assert.equal(await page.locator('#preview mark').count(), 3);
  await page.locator('#findNext').click();
  assert.equal(await page.locator('#preview mark.current').innerText(), 'needle');
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#preview mark').count(), 0);
  await menuClick('#editModeBtn');
  const handle = await page.locator('.splitter').boundingBox();
  await page.mouse.move(handle.x + 3, handle.y + 100);
  await page.mouse.down();
  await page.mouse.move(850, handle.y + 100);
  await page.mouse.up();
  assert.ok((await page.locator('#editorPane').boundingBox()).width > 800);
  await menuClick('#outlineBtn');
  const outlineBounds = await page.locator('#outline').boundingBox();
  const previewBounds = await page.locator('#previewPane').boundingBox();
  assert.ok(outlineBounds.x >= previewBounds.x + previewBounds.width - 1);
  assert.equal(await page.locator('#outline button').count(), 3);
  await page.locator('#outline button').last().click();
  assert.ok(await page.locator('#previewPane').evaluate(el => el.scrollTop) > 0);
  await page.setViewportSize({ width: 820, height: 560 });
  await page.locator('#outline button').last().click();
  assert.equal(await page.locator('#previewPane').isVisible(), true);
  assert.equal(await page.evaluate(() => window.appState.dirty), false);
  await menuClick('#syntaxBtn');
  const syntax = await page.locator('#syntaxPane').boundingBox();
  const outline = await page.locator('#outline').boundingBox();
  assert.ok(syntax.x > outline.x);
  await menuClick('#readerModeBtn');
  assert.equal(await page.locator('#outline').isVisible(), false);
  assert.equal(await page.locator('#syntaxPane').isVisible(), true);
  await menuClick('#editModeBtn');
  assert.equal(await page.locator('#editorPane').isVisible(), true);
  await menuClick('#syntaxBtn');
  assert.equal(await page.locator('#editor').inputValue(), sample);
  for (const [source, expected] of [
    ['1. 项目', '1. 项目\n2. '], ['- 项目', '- 项目\n- '],
    ['    + 项目', '    + 项目\n    + '], ['- [x] 完成', '- [x] 完成\n- [ ] '],
    ['2) 项目', '2) 项目\n3) '], ['- ', ''], ['    1. ', ''],
    ['普通正文', '普通正文\n'], ['```\n- 代码', '```\n- 代码\n'],
  ]) {
    await page.locator('#editor').fill(source);
    await page.locator('#editor').press('Control+End');
    await page.locator('#editor').press('Enter');
    assert.equal(await page.locator('#editor').inputValue(), expected);
    if (expected !== source + '\n') {
      await page.locator('#editor').press('Control+z');
      assert.equal(await page.locator('#editor').inputValue(), source);
    }
  }
  await page.locator('#editor').fill('- 项目');
  await page.locator('#editor').press('Control+End');
  await page.locator('#editor').press('Shift+Enter');
  assert.equal(await page.locator('#editor').inputValue(), '- 项目\n');
  assert.equal(await page.evaluate(() => window.appState.dirty), true);
  await page.evaluate(() => {
    window.appState.path = 'C:/example.md';
    window.pywebview.api.insert_image = async () => ({ ok: true, markdown: '![图片](example.assets/image.png)' });
    window.pywebview.api.paste_clipboard = async () => ({ ok: true, text: '普通粘贴' });
  });
  await page.locator('#editor').fill('原文');
  await page.locator('#editor').press('Control+End');
  await menuClick('#imageBtn');
  await page.waitForFunction(() => editor.value.includes('![图片]'));
  assert.equal(await page.locator('#editor').inputValue(), '原文![图片](example.assets/image.png)');
  await page.locator('#editor').press('Control+z');
  assert.equal(await page.locator('#editor').inputValue(), '原文');
  await page.locator('#editor').press('Control+v');
  await page.waitForFunction(() => editor.value.includes('普通粘贴'));
  assert.equal(await page.locator('#editor').inputValue(), '原文普通粘贴');
  const field = page.locator('#editor');
  const headerOnly = '| 11 | 22 | 22 |\n| --- | :---: | ---: |';
  const blankBody = '|  |  |  |';
  await field.fill(headerOnly);
  await field.press('Control+End');
  await field.press('Enter');
  assert.equal(await field.inputValue(), headerOnly + '\n' + blankBody);
  await page.keyboard.insertText('阿萨德');
  await field.press('End');
  await field.press('Enter');
  const firstRow = '|  |  | 阿萨德 |';
  assert.equal(await field.inputValue(), [headerOnly, firstRow, blankBody].join('\n'));
  await field.press('Control+z');
  assert.equal(await field.inputValue(), headerOnly + '\n' + firstRow);
  await field.fill('Intro');
  await field.press('Control+End');
  await menuClick('#tableBtn');
  assert.equal(await field.inputValue(), 'Intro\n\n|  |\n| --- |\n|  |');
  for (const key of ['A', 'Tab', 'B', 'Enter', '1', 'Tab', '2', 'Enter', '4', 'Shift+Tab', '3']) {
    await page.keyboard.press(key);
  }
  const grid = 'Intro\n\n| A | B |\n| --- | --- |\n| 1 | 2 |\n| 3 | 4 |';
  assert.equal(await field.inputValue(), grid);
  // Right-click cell "2" with the caret elsewhere, as in normal mouse use.
  const cell = await field.evaluate(el => {
    const style = getComputedStyle(el);
    const ctx = document.createElement('canvas').getContext('2d');
    ctx.font = style.font;
    return { x: parseFloat(style.paddingLeft) + ctx.measureText('| 1 | ').width + 2,
      y: parseFloat(style.paddingTop) + 4.5 * parseFloat(style.lineHeight) };
  });
  for (const [action, expected] of [
    ['col-before', 'Intro\n\n| A |  | B |\n| --- | --- | --- |\n| 1 |  | 2 |\n| 3 |  | 4 |'],
    ['row-before', grid.replace('| 1 |', '|  |  |\n| 1 |')],
    ['delete-row', grid.replace('| 1 | 2 |\n', '')],
    ['delete-col', 'Intro\n\n| A |\n| --- |\n| 1 |\n| 3 |'],
  ]) {
    await field.press('Control+Home');
    await field.click({ button: 'right', position: cell });
    await page.locator('#tableMenu [data-action="' + action + '"]').click();
    assert.equal(await field.inputValue(), expected);
    await field.press('Control+z');
    assert.equal(await field.inputValue(), grid);
  }
  await menuClick('#syntaxBtn');
  assert.match(await page.locator('#syntaxPane').innerText(), /右键单元格/);
  assert.deepEqual(errors, []);
  await page.evaluate(() => { window.print = () => { window.printCalled = true; }; });
  await menuClick('#printBtn');
  await page.waitForFunction(() => window.printCalled);
  await page.emulateMedia({ media: 'print' });
  assert.equal(await page.locator('#toolbar').isVisible(), false);
  assert.equal(await page.locator('#editorPane').isVisible(), false);
  assert.equal(await page.locator('#syntaxPane').isVisible(), false);
  assert.equal(await page.locator('#previewPane').isVisible(), true);
  const pdf = await page.pdf();
  assert.ok(pdf.length > 1000);
  await browser.close();
  console.log('PASS: navigation, heading follow, table entry, cell context actions and undo, syntax reference, images and print');
})().catch(error => { console.error(error); process.exitCode = 1; });
