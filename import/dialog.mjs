import {parse, suggestions, merge} from './profile.mjs';
import {readFile} from './reader.mjs';

export function openImport({draft, hero, apply}) {
  const dialog = document.querySelector('#importDialog');
  const get = id => dialog.querySelector('#'+id);
  const file = get('resume'), source = get('sourceText'), link = get('sourceLink');
  const error = get('importError'), review = get('reviewImport'), choices = get('importRows');
  const next = get('readImport'), save = get('saveImport'), style = get('starterStyle');
  let rows = [], active = true;
  function page(showReview) {
    get('importSource').hidden = showReview;
    review.hidden = !showReview;
    error.textContent = '';
    dialog.scrollTop = 0;
    get('importTitle').textContent = showReview ? 'Review your card' : 'Import your profile';
    get('importTitle').focus();
  }
  dialog.onclose = () => {
    active = false;
    file.value = source.value = link.value = '';
    choices.replaceChildren();
    file.onchange = next.onclick = save.onclick = style.onchange = null;
    dialog.onclose = null;
  };
  get('cancelImport').onclick = () => dialog.close();
  get('editImport').onclick = () => page(false);
  next.disabled = false;
  file.onchange = async () => {
    const input = file.files[0];
    if (!input) return;
    next.disabled = file.disabled = source.disabled = true;
    source.value = '';
    error.textContent = 'Reading on this device…';
    try {
      const text = await readFile(input);
      if (active) {
        source.value = text;
        error.textContent = '';
      }
    } catch (e) {
      if (active) {
        file.value = '';
        error.textContent = /^(Choose |No readable|Paste )/.test(e.message) ? e.message : 'Could not read this file. Try an unlocked PDF or paste the text.';
      }
    } finally {
      if (active) next.disabled = file.disabled = source.disabled = false;
    }
  };
  file.disabled = source.disabled = false;
  next.onclick = () => {
    const data = parse(source.value);
    data.linkedin = linkedInProfile(link.value.trim() || data.linkedin);
    if (link.value.trim() && !data.linkedin) {
      error.textContent = 'Enter a LinkedIn profile URL like https://www.linkedin.com/in/your-name.';
      link.focus();
      return;
    }
    try { rows = suggestions(draft,data); }
    catch (e) { error.textContent = e.message; return; }
    if (!rows.length) {
      error.textContent = 'No new details found. Check your text and add headings like Skills, Education or Projects.';
      return;
    }
    choices.replaceChildren();
    for (const row of rows) {
      const label = document.createElement('label'), input = document.createElement('input');
      input.type = 'checkbox';
      input.checked = row.checked;
      input.onchange = () => row.checked = input.checked;
      const title = document.createElement('b'), detail = document.createElement('span');
      title.textContent = row.label;
      detail.textContent = row.display;
      if (row.previous) detail.append(' (replaces '+row.previous+')');
      label.append(input,title,detail);
      choices.append(label);
    }
    get('starter').hidden = !!hero || !source.value.trim();
    style.value = 'short';
    style.onchange = () => {
      const img = get('starterPreview');
      img.hidden = !style.value;
      if (style.value) img.src = Avatar3D.clay(style.value).color;
    };
    if (!get('starter').hidden) style.onchange();
    get('refreshNotes').hidden = !draft.persona || !rows.some(row => Array.isArray(row.value));
    get('replaceNotes').checked = false;
    page(true);
  };
  save.onclick = () => {
    const selected = rows.filter(row => row.checked);
    if (!selected.length) {
      error.textContent = 'Select at least one detail to add.';
      return;
    }
    let result;
    try { result = merge(draft, selected); }
    catch (e) { error.textContent = e.message; return; }
    if (selected.some(row => Array.isArray(row.value)) && (!draft.persona || get('replaceNotes').checked)) {
      result.persona = Persona.local(result);
    }
    const avatar = !get('starter').hidden && style.value ? {kind:'img',src:get('starterPreview').src} : null;
    dialog.close();
    apply(result, avatar);
  };
  dialog.showModal();
  page(false);
}
