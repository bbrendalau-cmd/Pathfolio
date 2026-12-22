import {cover,portrait} from './art.mjs';
import {linkedinText} from './linkedin.mjs';
import {parse, suggestions, merge} from './profile.mjs';
import {readFile} from './reader.mjs';

export function openImport({draft, hero, apply}) {
  const dialog = document.querySelector('#importDialog');
  const get = id => dialog.querySelector('#'+id);
  const file = get('resume'), source = get('sourceText'), link = get('sourceLink');
  const error = get('importError'), review = get('reviewImport'), choices = get('importRows');
  const next = get('readImport'), save = get('saveImport'), style = get('starterStyle');
  let rows = [], active = true, revision = 0;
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
    get('generateCovers').onchange = get('pasteLinkedIn').onclick = file.onchange = next.onclick = save.onclick = style.onchange = null;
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
  get('pasteLinkedIn').onclick = async () => {
    try {
      const text=await navigator.clipboard.readText();
      if (!active || file.disabled) return;
      if (!/^(Experience|Education|Skills|About)\s*$/im.test(text) || text.length>80000) {
        error.textContent='Copy your LinkedIn profile sections first, or paste selected details below.';
        return;
      }
      file.value='';
      source.value=linkedinText(text);
      next.click();
    } catch { error.textContent='Clipboard unavailable. Paste your profile text below.'; }
  };
  next.onclick = () => {
    if (/^(?:Add profile section|Enhance profile|Add section|TECHNICAL STACK|SELECTED WORK|Full-time · .+)$/m.test(source.value))
      source.value=linkedinText(source.value);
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
    let coverIndex=draft.projects.length;
    for (const row of rows) {
      const label = document.createElement('label'), input = document.createElement('input');
      input.type = 'checkbox';
      input.checked = row.checked;
      input.onchange = () => { row.checked=input.checked; if(row.id==='name'&&!get('starter').hidden) style.onchange(); };
      if (row.id==='projects') {
        row.value.autoPath=true;
        row.value.img=cover(row.value,coverIndex++);
        const img=document.createElement('img');
        img.src=row.value.img;img.width=120;img.height=80;img.alt='Suggested project cover';img.style.gridColumn='2';
        label.append(img);
      }
      const title = document.createElement('b'), detail = document.createElement('span');
      title.textContent = row.label;
      detail.textContent = row.display;
      if (row.previous) detail.append(' (replaces '+row.previous+')');
      label.prepend(input,title,detail);
      choices.append(label);
    }
    get('starter').hidden = !!hero || !source.value.trim();
    style.value = 'short';
    get('covers').hidden=!rows.some(r=>r.id==='projects');
    get('generateCovers').checked=true;
    get('generateCovers').onchange=()=>choices.querySelectorAll('img').forEach(img=>img.hidden=!get('generateCovers').checked);
    style.onchange = async () => {
      const img = get('starterPreview');
      img.hidden = !style.value;
      const current=++revision;
      save.disabled=false;
      if (!style.value) return;
      const choice=style.value;
      save.disabled=true;
      const name=rows.find(r=>r.id==='name'&&r.checked)?.value || draft.name;
      try {
        const src=await portrait(choice,name);
        if (active && current===revision) img.src=src;
      } catch { if(active && current===revision){style.value='';img.hidden=true;} }
      finally { if(active && current===revision) save.disabled=false; }
    };
    save.disabled=false;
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
    if (!get('generateCovers').checked) for (const j of result.projects.slice(draft.projects.length)) j.img='';
    const avatar = !get('starter').hidden && style.value ? {kind:'img',src:get('starterPreview').src} : null;
    dialog.close();
    apply(result, avatar);
  };
  dialog.showModal();
  page(false);
}
