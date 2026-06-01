<script>
  import MathEditor from './lib/MathEditor.svelte'

  let lang = $state('fa') // default to Persian as requested
  let editorRef = $state(null)
  let output = $state('')

  const t = $derived(
    lang === 'fa'
      ? {
          title: 'تایپ ریاضی راست‌به‌چپ',
          subtitle: 'متن فارسی یا انگلیسی را همراه با معادله‌های ریاضی تایپ کنید.',
          language: 'زبان',
          persian: 'فارسی (راست‌به‌چپ)',
          english: 'English (LTR)',
          insert: '➕ درج معادله',
          clear: '🗑 پاک کردن',
          show: '👁 نمایش خروجی',
          outputTitle: 'خروجی (متن + LaTeX):',
          hint: 'راهنما: متن را عادی تایپ کنید؛ برای ریاضی روی «درج معادله» بزنید و داخل کادر آبی فرمول بنویسید. Enter شما را به متن برمی‌گرداند.',
        }
      : {
          title: 'RTL Math Typing',
          subtitle: 'Type Persian or English text together with math equations.',
          language: 'Language',
          persian: 'Persian (RTL)',
          english: 'English (LTR)',
          insert: '➕ Insert equation',
          clear: '🗑 Clear',
          show: '👁 Show output',
          outputTitle: 'Output (text + LaTeX):',
          hint: 'Tip: type text normally; press “Insert equation” and write the formula inside the blue box. Enter returns you to text.',
        },
  )

  function showOutput() {
    output = editorRef?.getContent() ?? ''
  }
</script>

<main dir={lang === 'fa' ? 'rtl' : 'ltr'}>
  <header>
    <h1>{t.title}</h1>
    <p class="subtitle">{t.subtitle}</p>
  </header>

  <div class="toolbar">
    <label class="lang-picker">
      <span>{t.language}:</span>
      <select bind:value={lang}>
        <option value="fa">{t.persian}</option>
        <option value="en">{t.english}</option>
      </select>
    </label>

    <div class="actions">
      <button class="primary" onmousedown={(e) => e.preventDefault()} onclick={() => editorRef.insertEquation()}>
        {t.insert}
      </button>
      <button onclick={showOutput}>{t.show}</button>
      <button class="ghost" onclick={() => editorRef.clearEditor()}>{t.clear}</button>
    </div>
  </div>

  <MathEditor bind:this={editorRef} bind:lang />

  <p class="hint">{t.hint}</p>

  {#if output}
    <section class="output">
      <h2>{t.outputTitle}</h2>
      <pre dir="auto">{output}</pre>
    </section>
  {/if}
</main>

<style>
  :global(body) {
    margin: 0;
    background: #f4f6fb;
  }
  main {
    max-width: 760px;
    margin: 2.5rem auto;
    padding: 0 1.25rem 3rem;
    font-family: 'Vazirmatn', 'Segoe UI', Tahoma, system-ui, sans-serif;
    color: #1c1f26;
  }
  header h1 {
    margin: 0 0 0.25rem;
    font-size: 1.9rem;
  }
  .subtitle {
    margin: 0 0 1.5rem;
    color: #5b6172;
  }
  .toolbar {
    display: flex;
    flex-wrap: wrap;
    gap: 1rem;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 0.9rem;
  }
  .lang-picker {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    font-weight: 600;
  }
  select {
    padding: 0.45rem 0.6rem;
    border: 1px solid #cdd2de;
    border-radius: 8px;
    font-size: 1rem;
    background: #fff;
  }
  .actions {
    display: inline-flex;
    gap: 0.5rem;
    flex-wrap: wrap;
  }
  button {
    padding: 0.55rem 0.9rem;
    border: 1px solid #cdd2de;
    border-radius: 8px;
    background: #fff;
    font-size: 0.95rem;
    cursor: pointer;
    transition: all 0.12s ease;
  }
  button:hover {
    border-color: #5b8def;
  }
  button.primary {
    background: #5b8def;
    border-color: #5b8def;
    color: #fff;
  }
  button.primary:hover {
    background: #3f74e0;
  }
  button.ghost {
    color: #b13b3b;
  }
  .hint {
    margin: 0.8rem 0 0;
    font-size: 0.9rem;
    color: #6b7280;
  }
  .output {
    margin-top: 1.75rem;
  }
  .output h2 {
    font-size: 1.05rem;
    margin-bottom: 0.5rem;
  }
  .output pre {
    background: #1c2230;
    color: #e6ebf5;
    padding: 1rem;
    border-radius: 10px;
    white-space: pre-wrap;
    word-break: break-word;
    font-size: 1.05rem;
    line-height: 1.9;
  }
</style>
